import "server-only";
import type { createClient } from "@/lib/supabase/server";
import type { Track } from "../questionnaire";
import {
  parseCandidateRow,
  parseOutcomeRow,
  type Candidate,
  type ProgramOutcome,
  type ProgramRepository,
  type ProgramScope,
  type TagLink,
} from "./candidates";
import { checked, chunks, IDS_PER_REQUEST, PAGE_SIZE, readPages, type Page, type RowsResult } from "./supabase-pages";
import { likePattern } from "./text-match";

type ServerClient = Awaited<ReturnType<typeof createClient>>;

const COLUMNS =
  "id,institution_id,name,degree_type,duration_years,admission_platform,access_rate,applicants,apprenticeship," +
  "description,source,license,is_demo,institutions(name,city,sector),program_tags(tag_id)";

/** Plateformes d'admission par parcours : Parcoursup = post-bac, Mon Master = master. */
export const PLATFORMS: Record<Track, readonly string[]> = {
  post_bac: ["parcoursup", "direct"],
  master: ["monmaster"],
};

/**
 * Spécialisations après un bac + 5 (C2 v1.2 : mastères spécialisés, MSc, ingénieurs spécialisés) :
 * rangées en « direct » comme les formations ONISEP post-bac, elles ne sont jamais proposées à un lycéen.
 */
export const SPECIALIZATION_TYPES: readonly string[] = ["specialized_master", "master_of_science", "specialized_engineering_degree"];

/** Plateformes de chaque périmètre ; `null` après un bac + 5 : filtré par niveau d'entrée, toutes plateformes. */
const SCOPE_PLATFORMS: Record<ProgramScope, readonly string[] | null> = {
  post_bac: PLATFORMS.post_bac,
  master: PLATFORMS.master,
  post_master: null,
};
const SCOPE_EXCLUDED_TYPES: Record<ProgramScope, readonly string[]> = {
  post_bac: SPECIALIZATION_TYPES,
  master: [],
  post_master: [],
};
/** C2 v1.2 : niveau d'entrée minimal après un bac + 5 (4 = MSc, 5 = mastère ou ingénieur spécialisé ; 3 = M1). */
const POST_MASTER_MIN_ENTRY_LEVEL = 4;

/** Valeur PostgREST `in.(…)` des types exclus du périmètre ; `null` s'il n'y en a aucun. */
function excludedTypes(scope: ProgramScope): string | null {
  const types = SCOPE_EXCLUDED_TYPES[scope];
  return types.length > 0 ? `(${types.join(",")})` : null;
}

/**
 * Part de la limite réservée aux formations sans taux d'accès (8 523 formations ONISEP hors
 * Parcoursup). Lues à part : triées après les autres, elles étaient toujours coupées par la limite.
 */
const UNRATED_SHARE = 0.4;
/** Borne de sécurité sur les liens lus (une douzaine de pages au plus). */
const MAX_TAG_LINKS = 12_000;

/** Filtre PostgREST `or` : chaque mot-clé cherché dans l'intitulé et dans la description. */
function keywordFilter(keywords: readonly string[]): string {
  return keywords
    .flatMap((keyword) => {
      const pattern = likePattern(keyword);
      return [`name.ilike."*${pattern}*"`, `description.ilike."*${pattern}*"`];
    })
    .join(",");
}

function toCandidates(result: RowsResult): Candidate[] {
  return checked(result).map(parseCandidateRow).filter((candidate): candidate is Candidate => candidate !== null);
}

function toTagLink(row: unknown): TagLink | null {
  if (typeof row !== "object" || row === null) return null;
  const { program_id: programId, tag_id: tagId, programs } = row as Record<string, unknown>;
  const programName = typeof programs === "object" && programs !== null ? (programs as Record<string, unknown>).name : null;
  if (typeof programId !== "string" || typeof tagId !== "string" || typeof programName !== "string") return null;
  return { programId, tagId, programName };
}

/** Insertion à 18 mois : le critère « insertion » de reco (Q-DAT-04). */
const OUTCOME_MONTHS = 18;
/** Toute la table tient en mémoire (environ 5 000 masters) : lue une fois, gardée 15 minutes. */
const OUTCOMES_TTL_MS = 15 * 60_000;
/** Table absente ou en panne : nouvel essai une minute plus tard. */
const OUTCOMES_RETRY_MS = 60_000;
const MAX_OUTCOMES = 20_000;
let outcomesCache: { outcomes: ReadonlyMap<string, ProgramOutcome>; expiresAt: number } | null = null;

/** Lecture des formations dans Supabase (lecture publique, RLS de data). Toujours avec une limite. */
export function createSupabaseProgramRepository(client: ServerClient): ProgramRepository {
  return {
    async findCandidates({ scope, keywords, names, ids, limit }): Promise<Candidate[]> {
      if (ids) {
        const results = await Promise.all(
          chunks(ids.slice(0, limit), IDS_PER_REQUEST).map((group) => client.from("programs").select(COLUMNS).in("id", group)),
        );
        return results.flatMap(toCandidates);
      }
      const baseQuery = () => {
        const platforms = SCOPE_PLATFORMS[scope];
        let query = client.from("programs").select(COLUMNS);
        query = platforms === null ? query.gte("entry_level", POST_MASTER_MIN_ENTRY_LEVEL) : query.in("admission_platform", [...platforms]);
        const excluded = excludedTypes(scope);
        if (excluded) query = query.not("degree_type", "in", excluded);
        if (keywords.length > 0) query = query.or(keywordFilter(keywords));
        if (names && names.length > 0) query = query.in("name", [...names]);
        return query;
      };
      // Les plus sélectives d'abord (critère prioritaire), puis, à part, celles sans taux d'accès
      // ou à 0 % (taux fragile, compté comme inconnu : en tête du tri, il prenait des places).
      // Renvoie donc au plus `limit` + 40 % de lignes.
      const [rated, unrated] = await Promise.all([
        baseQuery().gt("access_rate", 0).order("access_rate", { ascending: true }).limit(limit),
        baseQuery().or("access_rate.is.null,access_rate.eq.0").order("id").limit(Math.ceil(limit * UNRATED_SHARE)),
      ]);
      return [...toCandidates(rated), ...toCandidates(unrated)];
    },

    async findTagLinks({ scope, tagIds }): Promise<TagLink[]> {
      if (tagIds.length === 0) return [];
      // Tri sur la clé primaire : des pages stables, lues en parallèle après la première.
      const platforms = SCOPE_PLATFORMS[scope];
      const excluded = excludedTypes(scope);
      const page = (from: number, withCount: boolean) => {
        let query = client
          .from("program_tags")
          .select(
            "program_id,tag_id,programs!inner(name,admission_platform,degree_type,entry_level)",
            withCount ? { count: "exact" } : undefined,
          )
          .in("tag_id", [...tagIds]);
        query =
          platforms === null
            ? query.gte("programs.entry_level", POST_MASTER_MIN_ENTRY_LEVEL)
            : query.in("programs.admission_platform", [...platforms]);
        if (excluded) query = query.not("programs.degree_type", "in", excluded);
        return query.order("program_id").order("tag_id").range(from, from + PAGE_SIZE - 1);
      };
      const rows = await readPages(page, MAX_TAG_LINKS, "liens d'étiquettes");
      const links = rows.map(toTagLink).filter((link): link is TagLink => link !== null);
      if (links.length < rows.length) console.warn(`[reco] ${rows.length - links.length} liens d'étiquettes illisibles écartés`);
      return links;
    },

    async findOutcomes(): Promise<ReadonlyMap<string, ProgramOutcome>> {
      if (outcomesCache !== null && outcomesCache.expiresAt > Date.now()) return outcomesCache.outcomes;
      const page: Page = (from, withCount) =>
        client
          .from("program_outcomes")
          .select(
            "program_id,employment_rate,stable_employment_rate,graduates,cohort_year,scope,source,license",
            withCount ? { count: "exact" } : undefined,
          )
          .eq("months_after", OUTCOME_MONTHS)
          .order("program_id")
          .range(from, from + PAGE_SIZE - 1);
      try {
        const rows = await readPages(page, MAX_OUTCOMES, "insertion");
        const outcomes = new Map(rows.map(parseOutcomeRow).filter((entry): entry is [string, ProgramOutcome] => entry !== null));
        outcomesCache = { outcomes, expiresAt: Date.now() + OUTCOMES_TTL_MS };
      } catch (error: unknown) {
        // Avant le chargement par data (C2 v1.1), la table n'existe pas : le critère reste « non renseigné ».
        console.warn("[reco] insertion des masters indisponible :", error instanceof Error ? error.message : error);
        outcomesCache = { outcomes: new Map(), expiresAt: Date.now() + OUTCOMES_RETRY_MS };
      }
      return outcomesCache.outcomes;
    },
  };
}

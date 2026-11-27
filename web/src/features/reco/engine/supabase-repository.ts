import "server-only";
import type { createClient } from "@/lib/supabase/server";
import type { Track } from "../questionnaire";
import {
  parseCandidateRow,
  parseOutcomeRow,
  type Candidate,
  type ProgramOutcome,
  type ProgramRepository,
  type TagLink,
} from "./candidates";
import { likePattern } from "./text-match";

type ServerClient = Awaited<ReturnType<typeof createClient>>;

const COLUMNS =
  "id,institution_id,name,degree_type,duration_years,admission_platform,access_rate,applicants,apprenticeship," +
  "description,source,license,is_demo,institutions(name,city,sector),program_tags(tag_id)";

/** Plateformes d'admission par parcours : Parcoursup = post-bac, Mon Master = master. */
const PLATFORMS: Record<Track, readonly string[]> = {
  post_bac: ["parcoursup", "direct"],
  master: ["monmaster"],
};

/**
 * Spécialisations après un bac + 5 (C2 v1.2 : mastères spécialisés, MSc, ingénieurs spécialisés) :
 * rangées en « direct » comme les formations ONISEP post-bac, elles ne sont jamais proposées à un lycéen.
 */
const EXCLUDED_TYPES: Record<Track, readonly string[]> = {
  post_bac: ["specialized_master", "master_of_science", "specialized_engineering_degree"],
  master: [],
};

/** Valeur PostgREST `in.(…)` des types exclus du parcours ; `null` s'il n'y en a aucun. */
function excludedTypes(track: Track): string | null {
  return EXCLUDED_TYPES[track].length > 0 ? `(${EXCLUDED_TYPES[track].join(",")})` : null;
}

/**
 * Part de la limite réservée aux formations sans taux d'accès (8 523 formations ONISEP hors
 * Parcoursup). Lues à part : triées après les autres, elles étaient toujours coupées par la limite.
 */
const UNRATED_SHARE = 0.4;
/** Lignes renvoyées au plus par requête (réglage `max_rows` de Supabase) : les liens se lisent par pages. */
const PAGE_SIZE = 1000;
/** Borne de sécurité sur les liens lus (une douzaine de pages au plus). */
const MAX_TAG_LINKS = 12_000;
/** Identifiants par requête `in.(…)` : l'URL reste courte. */
const IDS_PER_REQUEST = 150;

/** Filtre PostgREST `or` : chaque mot-clé cherché dans l'intitulé et dans la description. */
function keywordFilter(keywords: readonly string[]): string {
  return keywords
    .flatMap((keyword) => {
      const pattern = likePattern(keyword);
      return [`name.ilike."*${pattern}*"`, `description.ilike."*${pattern}*"`];
    })
    .join(",");
}

interface RowsResult {
  data: unknown[] | null;
  error: { code: string; message: string } | null;
}

function checked({ data, error }: RowsResult): unknown[] {
  if (error) throw new Error(`Lecture des formations impossible (${error.code}) : ${error.message}`);
  return data ?? [];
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

function chunks<T>(values: readonly T[], size: number): T[][] {
  return Array.from({ length: Math.ceil(values.length / size) }, (_, index) => values.slice(index * size, (index + 1) * size));
}

type Page = (from: number, withCount: boolean) => PromiseLike<RowsResult & { count: number | null }>;

/** Lit toutes les pages d'une requête triée (la première donne le total), `maxRows` lignes au plus. */
async function readPages(page: Page, maxRows: number, label: string): Promise<unknown[]> {
  const first = await page(0, true);
  const count = first.count ?? 0;
  if (count > maxRows) console.warn(`[reco] ${count} lignes de ${label}, lecture tronquée à ${maxRows}`);
  const total = Math.min(count, maxRows);
  const starts = Array.from({ length: Math.max(0, Math.ceil(total / PAGE_SIZE) - 1) }, (_, index) => (index + 1) * PAGE_SIZE);
  const rest = await Promise.all(starts.map((from) => page(from, false)));
  return [first, ...rest].flatMap(checked);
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
    async findCandidates({ track, keywords, names, ids, limit }): Promise<Candidate[]> {
      if (ids) {
        const results = await Promise.all(
          chunks(ids.slice(0, limit), IDS_PER_REQUEST).map((group) => client.from("programs").select(COLUMNS).in("id", group)),
        );
        return results.flatMap(toCandidates);
      }
      const baseQuery = () => {
        let query = client.from("programs").select(COLUMNS).in("admission_platform", [...PLATFORMS[track]]);
        const excluded = excludedTypes(track);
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

    async findTagLinks({ track, tagIds }): Promise<TagLink[]> {
      if (tagIds.length === 0) return [];
      // Tri sur la clé primaire : des pages stables, lues en parallèle après la première.
      const excluded = excludedTypes(track);
      const page = (from: number, withCount: boolean) => {
        let query = client
          .from("program_tags")
          .select("program_id,tag_id,programs!inner(name,admission_platform,degree_type)", withCount ? { count: "exact" } : undefined)
          .in("tag_id", [...tagIds])
          .in("programs.admission_platform", [...PLATFORMS[track]]);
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

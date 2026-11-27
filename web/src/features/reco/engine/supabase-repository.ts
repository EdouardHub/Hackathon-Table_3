import "server-only";
import type { createClient } from "@/lib/supabase/server";
import type { Track } from "../questionnaire";
import { parseCandidateRow, type Candidate, type ProgramRepository, type TagLink } from "./candidates";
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
      const page = (from: number, withCount: boolean) =>
        client
          .from("program_tags")
          .select("program_id,tag_id,programs!inner(name,admission_platform)", withCount ? { count: "exact" } : undefined)
          .in("tag_id", [...tagIds])
          .in("programs.admission_platform", [...PLATFORMS[track]])
          .order("program_id")
          .order("tag_id")
          .range(from, from + PAGE_SIZE - 1);
      const first = await page(0, true);
      const count = first.count ?? 0;
      if (count > MAX_TAG_LINKS) console.warn(`[reco] ${count} liens d'étiquettes, lecture tronquée à ${MAX_TAG_LINKS}`);
      const total = Math.min(count, MAX_TAG_LINKS);
      const starts = Array.from({ length: Math.max(0, Math.ceil(total / PAGE_SIZE) - 1) }, (_, index) => (index + 1) * PAGE_SIZE);
      const rest = await Promise.all(starts.map((from) => page(from, false)));
      const rows = [first, ...rest].flatMap(checked);
      const links = rows.map(toTagLink).filter((link): link is TagLink => link !== null);
      if (links.length < rows.length) console.warn(`[reco] ${rows.length - links.length} liens d'étiquettes illisibles écartés`);
      return links;
    },
  };
}

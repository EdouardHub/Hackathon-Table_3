import "server-only";
import type { createClient } from "@/lib/supabase/server";
import type { Track } from "../questionnaire";
import { parseCandidateRow, type Candidate, type ProgramRepository } from "./candidates";
import { likePattern } from "./text-match";

type ServerClient = Awaited<ReturnType<typeof createClient>>;

const COLUMNS =
  "id,institution_id,name,degree_type,duration_years,admission_platform,access_rate,apprenticeship," +
  "description,source,license,is_demo,institutions(name,city,sector)";

/** Plateformes d'admission par parcours : Parcoursup = post-bac, Mon Master = master. */
const PLATFORMS: Record<Track, readonly string[]> = {
  post_bac: ["parcoursup", "direct"],
  master: ["monmaster"],
};

/** Filtre PostgREST `or` : chaque mot-clé cherché dans l'intitulé et dans la description. */
function keywordFilter(keywords: readonly string[]): string {
  return keywords
    .flatMap((keyword) => {
      const pattern = likePattern(keyword);
      return [`name.ilike."*${pattern}*"`, `description.ilike."*${pattern}*"`];
    })
    .join(",");
}

/**
 * Part de la limite réservée aux formations sans taux d'accès (8 523 formations ONISEP hors
 * Parcoursup). Lues à part : triées après les autres, elles étaient toujours coupées par la limite.
 */
const UNRATED_SHARE = 0.4;

interface RowsResult {
  data: unknown[] | null;
  error: { code: string; message: string } | null;
}

function toCandidates({ data, error }: RowsResult): Candidate[] {
  if (error) throw new Error(`Lecture des formations impossible (${error.code}) : ${error.message}`);
  return (data ?? []).map(parseCandidateRow).filter((candidate): candidate is Candidate => candidate !== null);
}

/** Lecture des formations dans Supabase (lecture publique, RLS de data). Toujours avec une limite. */
export function createSupabaseProgramRepository(client: ServerClient): ProgramRepository {
  return {
    async findCandidates({ track, keywords, names, limit }): Promise<Candidate[]> {
      const baseQuery = () => {
        let query = client.from("programs").select(COLUMNS).in("admission_platform", [...PLATFORMS[track]]);
        if (keywords.length > 0) query = query.or(keywordFilter(keywords));
        if (names && names.length > 0) query = query.in("name", [...names]);
        return query;
      };
      // Les plus sélectives d'abord (critère prioritaire), puis, à part, celles sans taux d'accès.
      const [rated, unrated] = await Promise.all([
        baseQuery().not("access_rate", "is", null).order("access_rate", { ascending: true }).limit(limit),
        baseQuery().is("access_rate", null).order("id").limit(Math.ceil(limit * UNRATED_SHARE)),
      ]);
      return [...toCandidates(rated), ...toCandidates(unrated)];
    },
  };
}

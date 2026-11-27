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

/** Lecture des formations dans Supabase (lecture publique, RLS de data). Toujours avec une limite. */
export function createSupabaseProgramRepository(client: ServerClient): ProgramRepository {
  return {
    async findCandidates({ track, keywords, names, limit }): Promise<Candidate[]> {
      let query = client.from("programs").select(COLUMNS).in("admission_platform", [...PLATFORMS[track]]);
      if (keywords.length > 0) query = query.or(keywordFilter(keywords));
      if (names && names.length > 0) query = query.in("name", [...names]);
      const { data, error } = await query.order("access_rate", { ascending: true, nullsFirst: false }).limit(limit);
      if (error) throw new Error(`Lecture des formations impossible (${error.code}) : ${error.message}`);
      return (data ?? []).map(parseCandidateRow).filter((candidate): candidate is Candidate => candidate !== null);
    },
  };
}

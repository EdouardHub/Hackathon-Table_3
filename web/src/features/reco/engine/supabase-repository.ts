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
import type { OnisepJob } from "../jobs";
import { MOCK_ONISEP_JOBS } from "../mocks/onisep-jobs";
import { checked, chunks, IDS_PER_REQUEST, PAGE_SIZE, readPages, type Page, type RowsResult } from "./supabase-pages";
import { likePattern } from "./text-match";

type ServerClient = Awaited<ReturnType<typeof createClient>>;

const COLUMNS =
  "id,institution_id,name,degree_type,duration_years,entry_level,level_after_bac,admission_platform,access_rate,applicants,apprenticeship," +
  "is_state_recognized,tuition_per_year_eur,has_boarding,has_star_class," +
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

/**
 * Formations de chaque périmètre, en filtre PostgREST `or` (sur `programs` ou sur sa table liée).
 * C2 v1.2 : `entry_level` 3 = M1, 4 = M2 à entrée directe ou MSc, 5 = mastère ou ingénieur spécialisé.
 */
const SCOPE_FILTERS: Record<ProgramScope, string> = {
  post_bac: `admission_platform.in.(${PLATFORMS.post_bac.join(",")})`,
  // C5 v1.5 : licences pro, écoles d'ingénieurs et autres diplômes qui recrutent après un bac + 2.
  after_bac2: "entry_level.eq.2",
  master: `admission_platform.in.(${PLATFORMS.master.join(",")})`,
  after_m1: `admission_platform.in.(${PLATFORMS.master.join(",")}),entry_level.eq.4`,
  post_master: "entry_level.gte.4",
};
/** Un lycéen ne voit ni master à entrée directe (Q-DAT-08) ni spécialisation après un bac + 5. */
const SCOPE_EXCLUDED_TYPES: Record<ProgramScope, readonly string[]> = {
  post_bac: [...SPECIALIZATION_TYPES, "master"],
  after_bac2: [],
  master: [],
  after_m1: [],
  post_master: [],
};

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

/** Liens métier → étiquette lus au plus pour l'écran des métiers (environ 1 000 métiers ONISEP). */
const MAX_JOB_LINKS = 10_000;
const MOCK_JOBS = new Map(MOCK_ONISEP_JOBS.map((job) => [job.id, job]));

function field(row: unknown, name: string): string | null {
  const value = typeof row === "object" && row !== null ? (row as Record<string, unknown>)[name] : null;
  return typeof value === "string" ? value : null;
}

/** Identifiants triés par nombre de liens (étiquettes en commun), puis par identifiant (départage stable). */
function rankByOverlap(jobIds: readonly string[], limit: number): string[] {
  const counts = new Map<string, number>();
  for (const id of jobIds) counts.set(id, (counts.get(id) ?? 0) + 1);
  return [...counts]
    .sort(([idA, countA], [idB, countB]) => countB - countA || idA.localeCompare(idB))
    .slice(0, limit)
    .map(([id]) => id);
}

/** Maquette de C3 v1.1, tant que `job_tags` n'existe pas sur la base. */
function mockJobsForTags(tagIds: readonly string[], limit: number): OnisepJob[] {
  const wanted = new Set(tagIds);
  const links = MOCK_ONISEP_JOBS.flatMap((job) => job.tagIds.filter((tagId) => wanted.has(tagId)).map(() => job.id));
  return rankByOverlap(links, limit).flatMap((id) => {
    const job = MOCK_JOBS.get(id);
    return job ? [{ ...job, tagIds: [...job.tagIds] }] : [];
  });
}

/** Lecture des formations dans Supabase (lecture publique, RLS de data). Toujours avec une limite. */
export function createSupabaseProgramRepository(client: ServerClient): ProgramRepository {
  return {
    async findCandidates({ scope, keywords, names, ids, degreeTypes, limit }): Promise<Candidate[]> {
      if (ids) {
        const results = await Promise.all(
          chunks(ids.slice(0, limit), IDS_PER_REQUEST).map((group) => client.from("programs").select(COLUMNS).in("id", group)),
        );
        return results.flatMap(toCandidates);
      }
      const baseQuery = () => {
        let query = client.from("programs").select(COLUMNS).or(SCOPE_FILTERS[scope]);
        const excluded = excludedTypes(scope);
        if (excluded) query = query.not("degree_type", "in", excluded);
        if (keywords.length > 0) query = query.or(keywordFilter(keywords));
        if (names && names.length > 0) query = query.in("name", [...names]);
        if (degreeTypes && degreeTypes.length > 0) query = query.in("degree_type", [...degreeTypes]);
        return query;
      };
      // Jamais par taux d'accès : la sélectivité ne choisit plus quelles formations entrent dans la
      // liste (D-REC-04 ; avant, seules les plus sélectives étaient lues). Les plus demandées d'abord
      // (candidats Parcoursup ou Mon Master) : PASS ou IFSI pour « soigner », sans juger leur niveau.
      // Celles sans taux d'accès ou à 0 % à part, pour garder leur part de la limite.
      // Une requête « intitulé seul » a été essayée : plus de 3 s avec des mots rares (délai de la base).
      // Renvoie donc au plus `limit` + 40 % de lignes.
      const [rated, unrated] = await Promise.all([
        baseQuery().gt("access_rate", 0).order("applicants", { ascending: false, nullsFirst: false }).order("id").limit(limit),
        baseQuery().or("access_rate.is.null,access_rate.eq.0").order("id").limit(Math.ceil(limit * UNRATED_SHARE)),
      ]);
      return [...toCandidates(rated), ...toCandidates(unrated)];
    },

    async findTagLinks({ scope, tagIds }): Promise<TagLink[]> {
      if (tagIds.length === 0) return [];
      // Tri sur la clé primaire : des pages stables, lues en parallèle après la première.
      const excluded = excludedTypes(scope);
      const page = (from: number, withCount: boolean) => {
        let query = client
          .from("program_tags")
          .select(
            "program_id,tag_id,programs!inner(name,admission_platform,degree_type,entry_level)",
            withCount ? { count: "exact" } : undefined,
          )
          .in("tag_id", [...tagIds])
          .or(SCOPE_FILTERS[scope], { referencedTable: "programs" });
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

    async findJobTags(jobIds): Promise<ReadonlyMap<string, string[]>> {
      const result = new Map<string, string[]>();
      for (const id of jobIds) {
        const mock = MOCK_JOBS.get(id);
        if (mock) result.set(id, [...mock.tagIds]);
      }
      const realIds = jobIds.filter((id) => !MOCK_JOBS.has(id));
      if (realIds.length === 0) return result;
      const { data, error } = await client.from("job_tags").select("job_id,tag_id").in("job_id", [...realIds]);
      if (error) {
        // Avant le chargement des métiers ONISEP (C3 v1.1) : métier ignoré, la recommandation continue.
        console.warn(`[reco] étiquettes des métiers indisponibles (${error.code}) : ${error.message}`);
        return result;
      }
      for (const row of data ?? []) {
        const jobId = field(row, "job_id");
        const tagId = field(row, "tag_id");
        if (jobId && tagId) result.set(jobId, [...(result.get(jobId) ?? []), tagId]);
      }
      return result;
    },

    async findJobsForTags(tagIds, limit): Promise<{ jobs: OnisepJob[]; isMock: boolean }> {
      if (tagIds.length === 0) return { jobs: [], isMock: false };
      const page: Page = (from, withCount) =>
        client
          .from("job_tags")
          .select("job_id,tag_id", withCount ? { count: "exact" } : undefined)
          .in("tag_id", [...tagIds])
          .order("job_id")
          .order("tag_id")
          .range(from, from + PAGE_SIZE - 1);
      try {
        const links = await readPages(page, MAX_JOB_LINKS, "liens métier");
        const ids = rankByOverlap(links.map((row) => field(row, "job_id")).filter((id): id is string => id !== null), limit);
        if (ids.length === 0) return { jobs: [], isMock: false };
        const [labels, jobLinks] = await Promise.all([
          client.from("tags").select("id,label").in("id", ids).eq("is_obsolete", false),
          client.from("job_tags").select("job_id,tag_id").in("job_id", ids).limit(PAGE_SIZE),
        ]);
        const labelOf = new Map(checked(labels).map((row) => [field(row, "id"), field(row, "label")]));
        const tagsOf = new Map<string, string[]>();
        for (const row of checked(jobLinks)) {
          const jobId = field(row, "job_id");
          const tagId = field(row, "tag_id");
          if (jobId && tagId) tagsOf.set(jobId, [...(tagsOf.get(jobId) ?? []), tagId]);
        }
        const jobs = ids.flatMap((id) => {
          const label = labelOf.get(id);
          return label ? [{ id, label, tagIds: tagsOf.get(id) ?? [] }] : [];
        });
        return { jobs, isMock: false };
      } catch (error: unknown) {
        // Table `job_tags` absente (avant C3 v1.1 sur la base) : métiers de maquette, badge « Exemple ».
        console.warn("[reco] métiers ONISEP indisponibles, maquette :", error instanceof Error ? error.message : error);
        return { jobs: mockJobsForTags(tagIds, limit), isMock: true };
      }
    },
  };
}

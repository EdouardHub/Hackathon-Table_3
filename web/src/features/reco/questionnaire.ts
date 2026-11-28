import { MAX_PROJECT_LENGTH, parseRecoRequest } from "./request-validation";
import { JOBS, ONISEP_DOMAINS, ONISEP_SUBJECTS, keepSubjectsOf } from "./taxonomy";
import { isOnisepJob, jobOptionsKey, type JobOptions, type OnisepJob } from "./jobs";
import type { FormatPreferences, MasterProfile, Pathway, PostBacProfile, RecoRequest } from "./types";

/**
 * Modèle du questionnaire `/orientation` : une question par écran, deux parcours
 * selon la réponse à « Où en es-tu ? ». Fonctions pures, sans interface.
 */

export type Level = PostBacProfile["currentLevel"] | MasterProfile["currentLevel"];
export type Track = RecoRequest["track"];

export type StepId =
  | "level"
  | "bacType"
  | "specialties"
  | "favoriteSubjects"
  | "interestDomains"
  | "currentProgram"
  | "disciplines"
  | "specialization"
  | "targetJobs"
  | "pathways"
  | "orientation"
  | "format"
  | "project";

export const LEVELS = [
  "seconde",
  "premiere",
  "terminale",
  "bac_plus_1",
  "bac_plus_2",
  "bac_plus_3",
  "bac_plus_4",
  "bac_plus_5",
] as const satisfies readonly Level[];

export const MAX_SPECIALTIES = 3;

/**
 * Valeurs de `?niveau=` envoyées par l'accueil de front (Q-FRT-06) et parcours correspondant.
 * lycee, prepa, licence → post-bac (Parcoursup) ; master → master (Mon Master).
 */
const NIVEAU_TO_TRACK: Readonly<Record<string, RecoRequest["track"]>> = {
  lycee: "post_bac",
  prepa: "post_bac",
  licence: "post_bac",
  master: "master",
};

/** Parcours suggéré par `?niveau=` ; `null` si absent ou inconnu (tous les niveaux sont proposés). */
export function trackFromNiveau(niveau: unknown): RecoRequest["track"] | null {
  return typeof niveau === "string" && Object.hasOwn(NIVEAU_TO_TRACK, niveau) ? NIVEAU_TO_TRACK[niveau] : null;
}

/**
 * Étiquettes suggérées d'après la formation actuelle du parcours master (T-REC-24) :
 * affichées en tête de liste avec un repère, jamais cochées d'office.
 */
export interface ProgramSuggestions {
  /** Intitulé lu : on ne relit qu'après un changement */
  program: string;
  domains: string[];
  subjects: string[];
  jobs: string[];
}

const DOMAIN_IDS = new Set(ONISEP_DOMAINS.map((tag) => tag.id));
const SUBJECT_IDS = new Set(ONISEP_SUBJECTS.map((tag) => tag.id));
const JOB_IDS = new Set(JOBS.map((tag) => tag.id));

function knownIds(value: unknown, allowed: ReadonlySet<string>): string[] {
  return Array.isArray(value) ? value.filter((id): id is string => typeof id === "string" && allowed.has(id)) : [];
}

/** Réponse de `POST /api/reco/formation-actuelle` → suggestions ; identifiants inconnus écartés. */
export function parseProgramSuggestions(program: string, data: unknown): ProgramSuggestions | null {
  if (typeof data !== "object" || data === null) return null;
  const { domains, subjects, jobs } = data as Record<string, unknown>;
  return {
    program,
    domains: knownIds(domains, DOMAIN_IDS),
    subjects: knownIds(subjects, SUBJECT_IDS),
    jobs: knownIds(jobs, JOB_IDS),
  };
}

/**
 * Sous-domaines gardés : ceux des domaines choisis, plus les sous-domaines suggérés que
 * l'étudiant a cochés même sans cocher leur domaine.
 */
export function keepSpecialization(
  specialization: readonly string[],
  disciplines: readonly string[],
  suggestions: ProgramSuggestions | null,
): string[] {
  const kept = new Set(keepSubjectsOf(specialization, disciplines));
  const suggested = new Set(suggestions?.subjects ?? []);
  return specialization.filter((id) => kept.has(id) || suggested.has(id));
}

/** Centres d'intérêt qui déterminent les métiers proposés : domaines et sous-domaines du parcours. */
export function jobInterests(answers: OrientationAnswers): { track: Track; domains: string[]; subjects: string[] } | null {
  const track = trackOf(answers.level);
  if (track === null) return null;
  return track === "master"
    ? { track, domains: answers.disciplines, subjects: answers.specialization }
    : { track, domains: answers.interestDomains, subjects: answers.favoriteSubjects };
}

/** Clé de la liste des métiers pour les réponses actuelles (`null` sans parcours). */
export function currentJobOptionsKey(answers: OrientationAnswers): string | null {
  const interests = jobInterests(answers);
  return interests === null ? null : jobOptionsKey(interests.track, interests.domains, interests.subjects);
}

const ONISEP_JOB_ID = /^met\.onisep-[a-z0-9-]{1,50}$/;
const MAX_JOB_LABEL_LENGTH = 200;

function parseJob(value: unknown): OnisepJob | null {
  if (typeof value !== "object" || value === null) return null;
  const { id, label, tagIds } = value as Record<string, unknown>;
  if (typeof id !== "string" || !ONISEP_JOB_ID.test(id)) return null;
  if (typeof label !== "string" || label.trim() === "" || label.length > MAX_JOB_LABEL_LENGTH) return null;
  return { id, label, tagIds: knownIds(tagIds, new Set([...DOMAIN_IDS, ...SUBJECT_IDS])) };
}

/** Réponse de `POST /api/reco/metiers` → liste de métiers ; métiers mal formés écartés. */
export function parseJobOptions(key: string, data: unknown): JobOptions | null {
  if (typeof data !== "object" || data === null) return null;
  const { jobs, isMock, viaLlm } = data as Record<string, unknown>;
  if (!Array.isArray(jobs)) return null;
  return {
    key,
    jobs: jobs.map(parseJob).filter((job): job is OnisepJob => job !== null),
    isMock: isMock === true,
    viaLlm: viaLlm === true,
  };
}

/** Métiers gardés : les familles de reco, et les métiers ONISEP encore proposés pour ce profil. */
export function keepTargetJobs(targetJobs: readonly string[], jobOptions: JobOptions | null): string[] {
  const offered = new Set(jobOptions?.jobs.map((job) => job.id) ?? []);
  return targetJobs.filter((id) => (isOnisepJob(id) ? offered.has(id) : JOB_IDS.has(id)));
}

export interface OrientationAnswers {
  level: Level | null;
  bacType: PostBacProfile["bacType"] | null;
  specialties: string[];
  favoriteSubjects: string[];
  interestDomains: string[];
  currentProgram: string;
  disciplines: string[];
  specialization: string[];
  targetJobs: string[];
  /** Voies envisagées après le bac (C5 v1.4), parcours post-bac ; vide = pas encore d'idée */
  pathways: Pathway[];
  orientation: MasterProfile["orientation"];
  format: FormatPreferences;
  project: string;
  /** Suggestions tirées de la formation actuelle (parcours master), `null` tant qu'elle n'est pas lue */
  suggestions: ProgramSuggestions | null;
  /** Métiers ONISEP proposés à l'écran des métiers (D-REC-02), `null` tant qu'ils ne sont pas lus */
  jobOptions: JobOptions | null;
}

const MASTER_LEVELS: readonly Level[] = ["bac_plus_3", "bac_plus_4", "bac_plus_5"];

/** Les domaines ONISEP d'abord, puis leurs sous-domaines (C3 v1), puis les métiers ONISEP (C3 v1.1). */
const POST_BAC_STEPS: readonly StepId[] = [
  "level",
  "bacType",
  "specialties",
  "interestDomains",
  "favoriteSubjects",
  "targetJobs",
  "pathways",
  "format",
  "project",
];

const MASTER_STEPS: readonly StepId[] = [
  "level",
  "currentProgram",
  "disciplines",
  "specialization",
  "targetJobs",
  "orientation",
  "format",
  "project",
];

export function initialAnswers(project: string): OrientationAnswers {
  return {
    level: null,
    bacType: null,
    specialties: [],
    favoriteSubjects: [],
    interestDomains: [],
    currentProgram: "",
    disciplines: [],
    specialization: [],
    targetJobs: [],
    pathways: [],
    orientation: "any",
    format: { duration: "any", apprenticeship: "any", sector: "any" },
    project: project.slice(0, MAX_PROJECT_LENGTH),
    suggestions: null,
    jobOptions: null,
  };
}

/** Parcours déduit du niveau ; `null` tant que le niveau n'est pas choisi. */
export function trackOf(level: Level | null): Track | null {
  if (level === null) return null;
  return MASTER_LEVELS.includes(level) ? "master" : "post_bac";
}

/** Niveaux proposés au premier écran : ceux du parcours suggéré, ou tous. */
export function levelsFor(track: Track | null): readonly Level[] {
  if (track === null) return LEVELS;
  return LEVELS.filter((level) => trackOf(level) === track);
}

/**
 * Écrans à parcourir. Les spécialités ne concernent que le bac général ; l'écran des
 * sous-domaines n'apparaît que si au moins un domaine a été choisi (ou, en master,
 * si des sous-domaines sont suggérés d'après la formation actuelle).
 */
export function stepsFor(answers: OrientationAnswers): readonly StepId[] {
  if (trackOf(answers.level) === "master") {
    const hasSubjects = answers.disciplines.length > 0 || (answers.suggestions?.subjects.length ?? 0) > 0;
    return hasSubjects ? MASTER_STEPS : MASTER_STEPS.filter((step) => step !== "specialization");
  }
  return POST_BAC_STEPS.filter((step) => {
    if (step === "specialties") return answers.bacType === null || answers.bacType === "general";
    if (step === "favoriteSubjects") return answers.interestDomains.length > 0;
    return true;
  });
}

/** Les questions à choix multiples sont facultatives ; le niveau, le bac et la formation actuelle non. */
export function canContinue(step: StepId, answers: OrientationAnswers): boolean {
  switch (step) {
    case "level":
      return answers.level !== null;
    case "bacType":
      return answers.bacType !== null;
    case "currentProgram":
      return answers.currentProgram.trim() !== "";
    default:
      return true;
  }
}

/** Construit la requête C5 à partir des réponses ; `null` si une réponse obligatoire manque. */
export function buildRecoRequest(answers: OrientationAnswers): RecoRequest | null {
  const track = trackOf(answers.level);
  const project = answers.project.trim() || undefined;
  const draft =
    track === "master"
      ? {
          track,
          profile: {
            currentLevel: answers.level,
            currentProgram: answers.currentProgram,
            disciplines: answers.disciplines,
            specialization: keepSpecialization(answers.specialization, answers.disciplines, answers.suggestions),
            targetJobs: keepTargetJobs(answers.targetJobs, answers.jobOptions),
            orientation: answers.orientation,
            format: answers.format,
          },
          project,
        }
      : {
          track,
          profile: {
            currentLevel: answers.level,
            bacType: answers.bacType,
            specialties: answers.bacType === "general" ? answers.specialties : [],
            favoriteSubjects: keepSubjectsOf(answers.favoriteSubjects, answers.interestDomains),
            interestDomains: answers.interestDomains,
            targetJobs: keepTargetJobs(answers.targetJobs, answers.jobOptions),
            pathways: answers.pathways,
            format: answers.format,
          },
          project,
        };
  // La même validation que pour une requête venue de l'extérieur garantit un résultat conforme à C5.
  return parseRecoRequest(draft);
}

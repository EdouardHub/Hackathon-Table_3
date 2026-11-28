import {
  CRITERIA,
  PATHWAYS,
  type CurrentStudies,
  type FormatPreferences,
  type MasterProfile,
  type Pathway,
  type PostBacProfile,
  type RecoRequest,
  type StudyGoal,
  type Weights,
} from "./types";

/**
 * Validation d'une requête C5 venue de l'extérieur (URL, corps de `POST /api/reco`).
 * Tout ce qui n'est pas exactement au format renvoie `null` : jamais de donnée non vérifiée
 * dans le moteur de score ni dans la page.
 */

export const MAX_PROJECT_LENGTH = 300;
export const MAX_PROGRAM_LENGTH = 200;
export const MAX_TAGS = 20;
const MAX_WEIGHT = 10;
const TAG_ID = /^(dom|mat|met|spe)\.[a-z0-9-]{1,60}$/;

const POST_BAC_LEVELS = ["seconde", "premiere", "terminale", "bac_plus_1", "bac_plus_2"] as const satisfies readonly PostBacProfile["currentLevel"][];
const MASTER_LEVELS = ["bac_plus_3", "bac_plus_4", "bac_plus_5"] as const satisfies readonly MasterProfile["currentLevel"][];
const BAC_TYPES = ["general", "technological", "vocational"] as const satisfies readonly PostBacProfile["bacType"][];
export const CURRENT_STUDIES = ["licence", "cpge", "health", "bts_but", "other"] as const satisfies readonly CurrentStudies[];
export const STUDY_GOALS = ["continue", "reorient"] as const satisfies readonly StudyGoal[];
const ORIENTATIONS = ["professional", "research", "any"] as const satisfies readonly MasterProfile["orientation"][];
const DURATIONS = ["short", "long", "any"] as const satisfies readonly FormatPreferences["duration"][];
const YES_NO_ANY = ["yes", "no", "any"] as const satisfies readonly FormatPreferences["apprenticeship"][];
const SECTORS = ["public", "private", "any"] as const satisfies readonly FormatPreferences["sector"][];

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function oneOf<T extends string>(value: unknown, allowed: readonly T[]): T | null {
  return typeof value === "string" && (allowed as readonly string[]).includes(value) ? (value as T) : null;
}

/** Liste d'identifiants C3 valides, sans doublon ; `null` si un élément est invalide. */
function tagList(value: unknown): string[] | null {
  if (!Array.isArray(value) || value.length > MAX_TAGS) return null;
  if (!value.every((tag) => typeof tag === "string" && TAG_ID.test(tag))) return null;
  return [...new Set(value as string[])];
}

/** Texte court facultatif : `undefined` si absent ou vide, `null` si invalide. */
function optionalText(value: unknown, maxLength: number): string | undefined | null {
  if (value === undefined) return undefined;
  if (typeof value !== "string" || value.length > maxLength) return null;
  const trimmed = value.trim();
  return trimmed === "" ? undefined : trimmed;
}

function parseFormat(value: unknown): FormatPreferences | null {
  if (!isRecord(value)) return null;
  const duration = oneOf(value.duration, DURATIONS);
  const apprenticeship = oneOf(value.apprenticeship, YES_NO_ANY);
  const sector = oneOf(value.sector, SECTORS);
  return duration && apprenticeship && sector ? { duration, apprenticeship, sector } : null;
}

/** Poids facultatifs : `undefined` si absents, `null` si invalides. */
function parseWeights(value: unknown): Partial<Weights> | undefined | null {
  if (value === undefined) return undefined;
  if (!isRecord(value)) return null;
  const weights: Partial<Weights> = {};
  for (const [key, weight] of Object.entries(value)) {
    const criterion = oneOf(key, CRITERIA);
    if (!criterion || typeof weight !== "number" || !Number.isFinite(weight)) return null;
    if (weight < 0 || weight > MAX_WEIGHT) return null;
    weights[criterion] = weight;
  }
  return weights;
}

function parsePostBacProfile(value: unknown): PostBacProfile | null {
  if (!isRecord(value)) return null;
  const currentLevel = oneOf(value.currentLevel, POST_BAC_LEVELS);
  const bacType = oneOf(value.bacType, BAC_TYPES);
  const specialties = tagList(value.specialties);
  const favoriteSubjects = tagList(value.favoriteSubjects);
  const interestDomains = tagList(value.interestDomains);
  // C5 v1.2 : facultatif (absent = aucun métier) ; invalide s'il est présent et mal formé.
  const targetJobs = value.targetJobs === undefined ? [] : tagList(value.targetJobs);
  // C5 v1.4 : voies envisagées, facultatives, dans la liste fermée `PATHWAYS`.
  const pathways = value.pathways === undefined ? [] : pathwayList(value.pathways);
  const format = parseFormat(value.format);
  // C5 v1.5 : facultatifs ; invalides s'ils sont présents et hors liste ; gardés en bac + 1 et bac + 2 seulement.
  const currentStudies = value.currentStudies === undefined ? undefined : oneOf(value.currentStudies, CURRENT_STUDIES);
  const goal = value.goal === undefined ? undefined : oneOf(value.goal, STUDY_GOALS);
  if (!currentLevel || !bacType || !specialties || !favoriteSubjects || !interestDomains || !targetJobs || !pathways || !format) return null;
  if (currentStudies === null || goal === null) return null;
  const afterBac = currentLevel === "bac_plus_1" || currentLevel === "bac_plus_2";
  return {
    currentLevel,
    bacType,
    specialties,
    favoriteSubjects,
    interestDomains,
    ...(targetJobs.length > 0 ? { targetJobs } : {}),
    ...(pathways.length > 0 ? { pathways } : {}),
    ...(afterBac && currentStudies !== undefined ? { currentStudies } : {}),
    ...(afterBac && goal !== undefined ? { goal } : {}),
    format,
  };
}

/** Voies de la liste fermée, sans doublon ; `null` si un élément est inconnu. */
function pathwayList(value: unknown): Pathway[] | null {
  if (!Array.isArray(value) || value.length > PATHWAYS.length) return null;
  const pathways = value.map((item) => oneOf(item, PATHWAYS));
  return pathways.every((item): item is Pathway => item !== null) ? [...new Set(pathways)] : null;
}

function parseMasterProfile(value: unknown): MasterProfile | null {
  if (!isRecord(value)) return null;
  const currentLevel = oneOf(value.currentLevel, MASTER_LEVELS);
  const currentProgram = optionalText(value.currentProgram, MAX_PROGRAM_LENGTH);
  const disciplines = tagList(value.disciplines);
  const specialization = tagList(value.specialization);
  const targetJobs = tagList(value.targetJobs);
  const orientation = oneOf(value.orientation, ORIENTATIONS);
  const format = parseFormat(value.format);
  if (!currentLevel || !currentProgram || !disciplines || !specialization || !targetJobs || !orientation || !format) {
    return null;
  }
  return { currentLevel, currentProgram, disciplines, specialization, targetJobs, orientation, format };
}

/** Renvoie la requête validée, ou `null` si la valeur n'est pas une requête C5 valide. */
export function parseRecoRequest(value: unknown): RecoRequest | null {
  if (!isRecord(value)) return null;
  const project = optionalText(value.project, MAX_PROJECT_LENGTH);
  const weights = parseWeights(value.weights);
  if (project === null || weights === null) return null;
  const extras = { ...(project ? { project } : {}), ...(weights ? { weights } : {}) };

  if (value.track === "post_bac") {
    const profile = parsePostBacProfile(value.profile);
    return profile ? { track: "post_bac", profile, ...extras } : null;
  }
  if (value.track === "master") {
    const profile = parseMasterProfile(value.profile);
    return profile ? { track: "master", profile, ...extras } : null;
  }
  return null;
}

import type { CriterionScores, FormatPreferences } from "../types";
import type { Candidate, ProgramOutcome } from "./candidates";
import { tagMatchStrength } from "./keywords";
import { pathwayFit, type PathwayContext, type PathwayReason } from "./pathways";
import { PREREQUISITE_FIT_FACTOR, prerequisiteGap, type BacType, type PrerequisiteGap } from "./prerequisites";
import type { ProfileTag } from "./profile";
import { normalizeText } from "./text-match";

/**
 * Sous-scores de 0 à 1 d'une formation. `null` = donnée absente ou critère indifférent :
 * le critère est alors retiré de la moyenne (`computeTotalScore`), jamais inventé.
 */

const PRECISION = 1000;
/** Durée « longue » de référence (années) : 5 ans ou plus = 1 */
const LONG_STUDIES_YEARS = 5;
/** Durée « courte » : 2 ans = 1, puis -0,25 par année supplémentaire */
const SHORT_STUDIES_YEARS = 2;
const SHORT_STUDIES_SPAN = 4;

function round(value: number): number {
  return Math.round(value * PRECISION) / PRECISION;
}

function clamp01(value: number): number {
  return Math.min(1, Math.max(0, value));
}

/** En dessous de cette force, une étiquette compte dans le score mais n'est pas citée dans l'explication. */
const CITED_MATCH_STRENGTH = 0.5;

/** Nombre d'étiquettes « ordinaire » d'une formation : au-delà, chacune compte moins (dilution). */
const TYPICAL_TAG_COUNT = 4;
/** Force d'une étiquette ONISEP portée par la formation, selon que l'intitulé la confirme ou non. */
const TAG_CONFIRMED_STRENGTH = 1;
const TAG_UNCONFIRMED_STRENGTH = 0.5;

/**
 * Force d'une étiquette posée par l'ONISEP (`program_tags`, T-REC-19) : entière si l'intitulé la
 * confirme, à moitié sinon, divisée par √(nombre d'étiquettes ÷ 4) quand la formation en porte
 * beaucoup (23 pour l'ENSAI : chacune dit moins sur la formation).
 */
export function tagLinkStrength(tagCount: number, confirmedByName: boolean): number {
  const dilution = Math.max(1, Math.sqrt(tagCount / TYPICAL_TAG_COUNT));
  return (confirmedByName ? TAG_CONFIRMED_STRENGTH : TAG_UNCONFIRMED_STRENGTH) / dilution;
}

/** Force d'une étiquette du profil pour une formation : la meilleure preuve, mots-clés ou ONISEP. */
function profileTagStrength(tagId: string, normalizedName: string, normalizedDescription: string, tagIds: readonly string[]): number {
  const keywordStrength = tagMatchStrength(normalizedName, normalizedDescription, tagId);
  if (!tagIds.includes(tagId)) return keywordStrength;
  const confirmedByName = tagMatchStrength(normalizedName, "", tagId) > 0;
  return Math.max(keywordStrength, tagLinkStrength(tagIds.length, confirmedByName));
}

/**
 * Adéquation = part pondérée du profil retrouvée dans la formation, chaque étiquette comptant
 * selon la force de sa correspondance (mot fort ou faible, intitulé ou description seule,
 * étiquette ONISEP confirmée ou non par l'intitulé). Essayé le 27/11 : donner 70 % à la
 * meilleure correspondance par type d'étiquette fait chuter l'évaluation (23 → 18 attendus
 * sur 47) : l'adéquation ne départage plus et la sélectivité décide seule.
 */
export function fitScore(
  profile: readonly ProfileTag[],
  normalizedName: string,
  normalizedDescription: string,
  tagIds: readonly string[] = [],
): { score: number | null; matchedTagIds: string[] } {
  const totalWeight = profile.reduce((sum, tag) => sum + tag.weight, 0);
  if (totalWeight === 0) return { score: null, matchedTagIds: [] };
  const strengths = profile.map((tag) => ({
    tag,
    strength: profileTagStrength(tag.id, normalizedName, normalizedDescription, tagIds),
  }));
  const matchedWeight = strengths.reduce((sum, { tag, strength }) => sum + tag.weight * strength, 0);
  return {
    score: round(matchedWeight / totalWeight),
    matchedTagIds: strengths.filter(({ strength }) => strength >= CITED_MATCH_STRENGTH).map(({ tag }) => tag.id),
  };
}

/** Sous ce nombre de propositions (taux d'accès × candidats ÷ 100), le taux est fragile (Q-REC-08). */
export const MIN_RELIABLE_OFFERS = 5;

/** Vrai si le taux d'accès repose sur moins de 5 propositions (510 masters, dont les 159 à 0 %). */
export function isFragileAccessRate(accessRate: number | null, applicants: number | null): boolean {
  if (accessRate === null) return false;
  // 0 % = aucune proposition : toujours fragile, même sans nombre de candidats.
  if (accessRate === 0) return true;
  return applicants !== null && (accessRate * applicants) / 100 < MIN_RELIABLE_OFFERS;
}

/**
 * Plus la formation est sélective, plus le score est haut (décision du 27/11).
 * Un taux fragile compte comme inconnu (médiane de la liste au classement) ; il reste affiché.
 */
export function selectivityScore(accessRate: number | null, applicants: number | null = null): number | null {
  if (accessRate === null || isFragileAccessRate(accessRate, applicants)) return null;
  return round(1 - clamp01(accessRate / 100));
}

export function sectorScore(preference: FormatPreferences["sector"], sector: Candidate["sector"]): number | null {
  if (preference === "any" || sector === null) return null;
  return preference === sector ? 1 : 0;
}

export function apprenticeshipScore(preference: FormatPreferences["apprenticeship"], apprenticeship: boolean | null): number | null {
  if (preference === "any" || apprenticeship === null) return null;
  return (preference === "yes") === apprenticeship ? 1 : 0;
}

export function durationScore(preference: FormatPreferences["duration"], years: number | null): number | null {
  if (preference === "any" || years === null) return null;
  if (preference === "long") return round(clamp01(years / LONG_STUDIES_YEARS));
  return round(clamp01(1 - (years - SHORT_STUDIES_YEARS) / SHORT_STUDIES_SPAN));
}

/** Insertion (0 à 1) : part des diplômés en emploi salarié 18 mois après ; `null` sans chiffre. */
export function successScore(outcome: ProgramOutcome | null): number | null {
  return outcome === null ? null : round(clamp01(outcome.employmentRate / 100));
}

/** Ce que le score d'une formation doit savoir de l'élève et des données annexes. */
export interface ScoringContext {
  format: FormatPreferences;
  /** `null` pour le parcours master (pas de prérequis du bac) */
  bacType: BacType | null;
  /** Insertion des diplômés de cette formation (C2 v1.1), `null` sans chiffre */
  outcome: ProgramOutcome | null;
  /** Voies de l'élève (C5 v1.4) ; `null` pour le parcours master */
  pathway: PathwayContext | null;
}

/**
 * Tous les sous-scores d'une formation, les étiquettes du profil qu'elle reprend, l'éventuel
 * écart avec le bac de l'élève (qui divise l'adéquation) et la raison tenant à sa voie.
 */
export function scoreCandidate(
  candidate: Candidate,
  profile: readonly ProfileTag[],
  { format, bacType, outcome, pathway }: ScoringContext,
): { scores: CriterionScores; matchedTagIds: string[]; gap: PrerequisiteGap | null; pathwayReason: PathwayReason | null } {
  const normalizedName = normalizeText(candidate.name);
  const fit = fitScore(profile, normalizedName, normalizeText(candidate.description ?? ""), candidate.tagIds);
  // Une prépa vaut par sa destination, une voie demandée remonte (T-REC-27) ; le parcours master n'a pas de voie.
  const reviewed =
    pathway !== null && fit.score !== null ? pathwayFit(candidate, normalizedName, fit.score, pathway) : { fit: fit.score, reason: null };
  const gap = bacType === null ? null : prerequisiteGap(bacType, candidate.degreeType, normalizedName);
  const fitValue = reviewed.fit === null ? null : round(gap !== null ? reviewed.fit * PREREQUISITE_FIT_FACTOR : reviewed.fit);
  return {
    matchedTagIds: fit.matchedTagIds,
    gap,
    pathwayReason: reviewed.reason,
    scores: {
      fit: fitValue,
      selectivity: selectivityScore(candidate.accessRate, candidate.applicants),
      success: successScore(outcome),
      sector: sectorScore(format.sector, candidate.sector),
      apprenticeship: apprenticeshipScore(format.apprenticeship, candidate.apprenticeship),
      duration: durationScore(format.duration, candidate.durationYears),
    },
  };
}

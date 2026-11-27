import type { CriterionScores, FormatPreferences } from "../types";
import type { Candidate } from "./candidates";
import { tagMatchStrength } from "./keywords";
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

/**
 * Adéquation = part pondérée du profil retrouvée dans la formation, chaque étiquette comptant
 * selon la force de sa correspondance (mot fort ou faible, intitulé ou description seule).
 */
export function fitScore(
  profile: readonly ProfileTag[],
  normalizedName: string,
  normalizedDescription: string,
): { score: number | null; matchedTagIds: string[] } {
  const totalWeight = profile.reduce((sum, tag) => sum + tag.weight, 0);
  if (totalWeight === 0) return { score: null, matchedTagIds: [] };
  const strengths = profile.map((tag) => ({ tag, strength: tagMatchStrength(normalizedName, normalizedDescription, tag.id) }));
  const matchedWeight = strengths.reduce((sum, { tag, strength }) => sum + tag.weight * strength, 0);
  return {
    score: round(matchedWeight / totalWeight),
    matchedTagIds: strengths.filter(({ strength }) => strength >= CITED_MATCH_STRENGTH).map(({ tag }) => tag.id),
  };
}

/** Plus la formation est sélective, plus le score est haut (décision du 27/11). */
export function selectivityScore(accessRate: number | null): number | null {
  return accessRate === null ? null : round(1 - clamp01(accessRate / 100));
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

/** Tous les sous-scores d'une formation, et les étiquettes du profil qu'elle reprend. */
export function scoreCandidate(
  candidate: Candidate,
  profile: readonly ProfileTag[],
  format: FormatPreferences,
): { scores: CriterionScores; matchedTagIds: string[] } {
  const fit = fitScore(profile, normalizeText(candidate.name), normalizeText(candidate.description ?? ""));
  return {
    matchedTagIds: fit.matchedTagIds,
    scores: {
      fit: fit.score,
      selectivity: selectivityScore(candidate.accessRate),
      success: null,
      sector: sectorScore(format.sector, candidate.sector),
      apprenticeship: apprenticeshipScore(format.apprenticeship, candidate.apprenticeship),
      duration: durationScore(format.duration, candidate.durationYears),
    },
  };
}

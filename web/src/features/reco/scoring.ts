import { CRITERIA, type Criterion, type CriterionScores, type FormatPreferences, type Weights } from "./types";

/**
 * Poids par défaut (cadrage du 27/11) : l'adéquation au projet d'abord, la sélectivité
 * en priorité parmi les critères personnalisables, puis les autres à parts égales.
 */
export const DEFAULT_WEIGHTS: Weights = {
  fit: 3,
  selectivity: 2,
  success: 1,
  sector: 1,
  apprenticeship: 1,
  duration: 1,
};

const SCORE_PRECISION = 1000;

/** Poids par défaut adaptés au profil : un critère de format « indifférent » ne compte pas (poids 0). */
export function weightsForFormat(format: FormatPreferences): Weights {
  return {
    ...DEFAULT_WEIGHTS,
    sector: format.sector === "any" ? 0 : DEFAULT_WEIGHTS.sector,
    apprenticeship: format.apprenticeship === "any" ? 0 : DEFAULT_WEIGHTS.apprenticeship,
    duration: format.duration === "any" ? 0 : DEFAULT_WEIGHTS.duration,
  };
}

/**
 * Score total = moyenne pondérée des sous-scores connus, entre 0 et 1.
 * Un sous-score `null` (donnée absente ou critère indifférent) est retiré de la moyenne :
 * il ne pénalise pas la formation. Renvoie 0 si aucun critère ne compte.
 */
export function computeTotalScore(scores: CriterionScores, weights: Weights): number {
  let weightedSum = 0;
  let weightTotal = 0;
  for (const criterion of CRITERIA) {
    const score = scores[criterion];
    const weight = weights[criterion];
    if (score === null || weight <= 0) continue;
    weightedSum += score * weight;
    weightTotal += weight;
  }
  if (weightTotal === 0) return 0;
  return Math.round((weightedSum / weightTotal) * SCORE_PRECISION) / SCORE_PRECISION;
}

/**
 * Critères qui ont au moins une donnée parmi les résultats : seuls ceux-là ont un curseur
 * (un curseur sans effet, comme « insertion » sans source, serait trompeur).
 */
export function criteriaWithData(results: readonly { scores: CriterionScores }[]): Criterion[] {
  return CRITERIA.filter((criterion) => results.some((result) => result.scores[criterion] !== null));
}

/**
 * Recalcule le score total de chaque résultat et les trie du meilleur au moins bon.
 * Ex-aequo : la meilleure adéquation passe devant, puis l'ordre reçu est conservé (tri stable).
 * Sert aux curseurs de la page résultats (côté client). Ne modifie pas le tableau reçu.
 */
export function rankResults<T extends { scores: CriterionScores }>(
  results: readonly T[],
  weights: Weights,
): (T & { totalScore: number })[] {
  return results
    .map((result) => ({ ...result, totalScore: computeTotalScore(result.scores, weights) }))
    .sort((a, b) => b.totalScore - a.totalScore || (b.scores.fit ?? -1) - (a.scores.fit ?? -1));
}

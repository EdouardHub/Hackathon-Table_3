import { CRITERIA, type Criterion, type CriterionScores, type FormatPreferences, type Weights } from "./types";

/**
 * Poids par défaut : l'adéquation au projet d'abord, puis les autres critères à parts égales.
 * La sélectivité ne compte plus (D-REC-04, 28/11, après le test « pilote + prépa » d'Edouard) :
 * elle mettait en tête des formations que presque personne n'atteint. Le taux d'accès reste
 * affiché comme un fait sur chaque carte.
 */
export const DEFAULT_WEIGHTS: Weights = {
  fit: 3,
  selectivity: 0,
  success: 1,
  sector: 1,
  apprenticeship: 1,
  duration: 1,
};

/** Critères affichés comme des faits, jamais réglables par un curseur (D-REC-04). */
const DISPLAY_ONLY_CRITERIA: ReadonlySet<Criterion> = new Set(["selectivity"]);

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

function median(values: readonly number[]): number | null {
  if (values.length === 0) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 1 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2;
}

/**
 * Valeur neutre de chaque critère : la médiane des sous-scores renseignés parmi les formations
 * classées ensemble (décision du 27/11, T-REC-06). Une formation sans taux d'accès ne gagne
 * ni ne perd face à la formation du milieu de la liste. `null` si aucune n'est renseignée.
 */
export function neutralScores(results: readonly { scores: CriterionScores }[]): CriterionScores {
  const entries = CRITERIA.map((criterion) => {
    const known = results.map((result) => result.scores[criterion]).filter((score): score is number => score !== null);
    return [criterion, median(known)] as const;
  });
  return Object.fromEntries(entries) as CriterionScores;
}

/**
 * Score total = moyenne pondérée des sous-scores, entre 0 et 1.
 * Un sous-score `null` (donnée absente) prend la valeur neutre `neutral` s'il y en a une ;
 * sinon (critère indifférent ou sans aucune donnée) il est retiré de la moyenne.
 * L'affichage garde « non renseigné » : la valeur neutre ne sert qu'au classement.
 * Renvoie 0 si aucun critère ne compte.
 */
export function computeTotalScore(scores: CriterionScores, weights: Weights, neutral?: CriterionScores): number {
  let weightedSum = 0;
  let weightTotal = 0;
  for (const criterion of CRITERIA) {
    const score = scores[criterion] ?? neutral?.[criterion] ?? null;
    const weight = weights[criterion];
    if (score === null || weight <= 0) continue;
    weightedSum += score * weight;
    weightTotal += weight;
  }
  if (weightTotal === 0) return 0;
  return Math.round((weightedSum / weightTotal) * SCORE_PRECISION) / SCORE_PRECISION;
}

/**
 * Critères réglables qui ont au moins une donnée parmi les résultats : seuls ceux-là ont un curseur
 * (un curseur sans effet, comme « insertion » sans source, serait trompeur). La sélectivité n'en a pas.
 */
export function criteriaWithData(results: readonly { scores: CriterionScores }[]): Criterion[] {
  return CRITERIA.filter(
    (criterion) => !DISPLAY_ONLY_CRITERIA.has(criterion) && results.some((result) => result.scores[criterion] !== null),
  );
}

/**
 * Recalcule le score total de chaque résultat et les trie du meilleur au moins bon.
 * Les données manquantes prennent la médiane de la liste reçue (`neutralScores`) : le serveur
 * reclasse la liste renvoyée de la même façon, donc le navigateur retrouve le même ordre.
 * Ex-aequo : la meilleure adéquation passe devant, puis l'ordre reçu est conservé (tri stable).
 * Sert aux curseurs de la page résultats (côté client). Ne modifie pas le tableau reçu.
 */
export function rankResults<T extends { scores: CriterionScores }>(
  results: readonly T[],
  weights: Weights,
): (T & { totalScore: number })[] {
  const neutral = neutralScores(results);
  return results
    .map((result) => ({ ...result, totalScore: computeTotalScore(result.scores, weights, neutral) }))
    .sort((a, b) => b.totalScore - a.totalScore || (b.scores.fit ?? -1) - (a.scores.fit ?? -1));
}

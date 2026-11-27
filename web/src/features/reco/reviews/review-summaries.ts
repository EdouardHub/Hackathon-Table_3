import { isRecord, numberOrNull, stringOrNull } from "../engine/candidates";

/** Les 4 critères des avis vérifiés (C8), dans l'ordre d'affichage. */
export const REVIEW_CRITERIA = ["atmosphere", "teaching", "support", "campus"] as const;
export type ReviewCriterion = (typeof REVIEW_CRITERIA)[number];

/** C8 : jamais de moyenne publiée sous 3 avis. */
const MIN_REVIEWS = 3;

/**
 * Synthèse des avis vérifiés affichée sur un résultat (C8). Affichage seulement :
 * jamais utilisée dans le score (Q-SOC-02, les avis de démo sont fictifs).
 */
export interface ResultReviews {
  /** `program` : avis sur cette formation ; `institution` : avis sur tout l'établissement */
  scope: "program" | "institution";
  count: number;
  /** Moyennes de 1 à 5 (5 = meilleur ressenti), arrondies à une décimale par la vue */
  averages: Readonly<Record<ReviewCriterion, number>>;
  /** Au moins un avis de démo dans la moyenne : badge « Exemple » obligatoire */
  hasDemo: boolean;
}

/** Ligne de la vue `review_aggregates` (C8). */
export interface ReviewAggregateRow {
  institutionId: string;
  /** `null` : tout l'établissement */
  programId: string | null;
  count: number;
  averages: Readonly<Record<ReviewCriterion, number>>;
  hasDemo: boolean;
}

/** Ligne de la vue → `ReviewAggregateRow` ; `null` si elle est incomplète ou sous 3 avis. */
export function parseReviewAggregate(row: unknown): ReviewAggregateRow | null {
  if (!isRecord(row)) return null;
  const institutionId = stringOrNull(row.institution_id);
  const count = numberOrNull(row.review_count);
  const values = REVIEW_CRITERIA.map((criterion) => numberOrNull(row[`avg_${criterion}`]));
  if (!institutionId || count === null || count < MIN_REVIEWS || values.some((value) => value === null)) return null;
  return {
    institutionId,
    programId: stringOrNull(row.program_id),
    count,
    averages: Object.fromEntries(REVIEW_CRITERIA.map((criterion, index) => [criterion, values[index]])) as Record<ReviewCriterion, number>,
    hasDemo: row.has_demo === true,
  };
}

/**
 * Synthèse à afficher pour chaque résultat, par identifiant de formation : les avis sur la formation
 * quand il y en a, sinon ceux sur l'établissement. Pas de ligne = pas assez d'avis (et non « mauvais »).
 */
export function reviewsForResults(
  rows: readonly ReviewAggregateRow[],
  results: readonly { programId: string; institutionId: string }[],
): Record<string, ResultReviews> {
  const byProgram = new Map(rows.filter((row) => row.programId !== null).map((row) => [row.programId, row]));
  const byInstitution = new Map(rows.filter((row) => row.programId === null).map((row) => [row.institutionId, row]));
  return Object.fromEntries(
    results.flatMap(({ programId, institutionId }) => {
      const programRow = byProgram.get(programId);
      const row = programRow ?? byInstitution.get(institutionId);
      if (row === undefined) return [];
      const reviews: ResultReviews = {
        scope: programRow ? "program" : "institution",
        count: row.count,
        averages: row.averages,
        hasDemo: row.hasDemo,
      };
      return [[programId, reviews]];
    }),
  );
}

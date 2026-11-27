import "server-only";
import type { createClient } from "@/lib/supabase/server";
import { checked } from "../engine/supabase-pages";
import type { RecoResult } from "../types";
import { parseReviewAggregate, reviewsForResults, type ReviewAggregateRow, type ResultReviews } from "./review-summaries";

type ServerClient = Awaited<ReturnType<typeof createClient>>;

const COLUMNS = "institution_id,program_id,review_count,avg_atmosphere,avg_teaching,avg_support,avg_campus,has_demo";
/** Borne de sécurité : une ligne par établissement, plus une par formation avec 3 avis ou plus. */
const MAX_ROWS = 1000;

/**
 * Avis vérifiés des résultats affichés (vue `review_aggregates` de social, C8, lecture publique) :
 * une seule requête pour tous les établissements de la liste.
 */
export async function readResultReviews(client: ServerClient, results: readonly RecoResult[]): Promise<Record<string, ResultReviews>> {
  const institutionIds = [...new Set(results.map((result) => result.institutionId))];
  if (institutionIds.length === 0) return {};
  const response = await client.from("review_aggregates").select(COLUMNS).in("institution_id", institutionIds).limit(MAX_ROWS);
  const rows = checked(response)
    .map(parseReviewAggregate)
    .filter((row): row is ReviewAggregateRow => row !== null);
  return reviewsForResults(rows, results);
}

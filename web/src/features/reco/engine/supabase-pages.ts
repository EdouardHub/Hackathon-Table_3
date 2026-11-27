import "server-only";

/** Lignes renvoyées au plus par requête (réglage `max_rows` de Supabase) : les longues listes se lisent par pages. */
export const PAGE_SIZE = 1000;
/** Identifiants par requête `in.(…)` : l'URL reste courte. */
export const IDS_PER_REQUEST = 150;

export interface RowsResult {
  data: unknown[] | null;
  error: { code: string; message: string } | null;
}

/** Lignes d'une réponse Supabase ; une erreur de la base devient une exception explicite. */
export function checked({ data, error }: RowsResult): unknown[] {
  if (error) throw new Error(`Lecture des formations impossible (${error.code}) : ${error.message}`);
  return data ?? [];
}

export function chunks<T>(values: readonly T[], size: number): T[][] {
  return Array.from({ length: Math.ceil(values.length / size) }, (_, index) => values.slice(index * size, (index + 1) * size));
}

/** Une page d'une requête triée, à partir de la ligne `from` ; `withCount` demande le total. */
export type Page = (from: number, withCount: boolean) => PromiseLike<RowsResult & { count: number | null }>;

/** Lit toutes les pages d'une requête triée (la première donne le total), `maxRows` lignes au plus. */
export async function readPages(page: Page, maxRows: number, label: string): Promise<unknown[]> {
  const first = await page(0, true);
  const count = first.count ?? 0;
  if (count > maxRows) console.warn(`[reco] ${count} lignes de ${label}, lecture tronquée à ${maxRows}`);
  const total = Math.min(count, maxRows);
  const starts = Array.from({ length: Math.max(0, Math.ceil(total / PAGE_SIZE) - 1) }, (_, index) => (index + 1) * PAGE_SIZE);
  const rest = await Promise.all(starts.map((from) => page(from, false)));
  return [first, ...rest].flatMap(checked);
}

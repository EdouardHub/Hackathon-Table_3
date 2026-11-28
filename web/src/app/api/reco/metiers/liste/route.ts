import { ONISEP_JOB_PREFIX } from "@/features/reco/jobs";
import { readPages, type Page } from "@/features/reco/engine/supabase-pages";
import { createClient } from "@/lib/supabase/server";

/** Métiers ONISEP lus au plus (1 138 sur dev). */
const MAX_JOBS = 3000;
/** La liste change rarement : gardée en mémoire 15 min. */
const CACHE_TTL_MS = 15 * 60_000;

interface JobEntry {
  id: string;
  label: string;
}

let cache: { jobs: JobEntry[]; expiresAt: number } | null = null;

function toEntry(row: unknown): JobEntry | null {
  if (typeof row !== "object" || row === null) return null;
  const { id, label } = row as Record<string, unknown>;
  return typeof id === "string" && typeof label === "string" && label.trim() !== "" ? { id, label } : null;
}

/**
 * `GET /api/reco/metiers/liste` : tous les métiers ONISEP (C3 v1.1, `tags` `met.onisep-*`, hors métiers
 * obsolètes), pour la recherche de l'écran « Quels métiers t'intéressent ? ». Réponse : `{ jobs: [{ id, label }] }`,
 * libellés ONISEP tels quels, triés par libellé. Le filtrage se fait dans le navigateur (sans accents).
 */
export async function GET(): Promise<Response> {
  if (cache !== null && cache.expiresAt > Date.now()) return Response.json({ jobs: cache.jobs });
  try {
    const client = await createClient();
    const page: Page = (from, withCount) =>
      client
        .from("tags")
        .select("id,label", withCount ? { count: "exact" } : undefined)
        .like("id", `${ONISEP_JOB_PREFIX}%`)
        .eq("is_obsolete", false)
        .order("label")
        .order("id")
        .range(from, from + 999);
    const jobs = (await readPages(page, MAX_JOBS, "métiers ONISEP")).map(toEntry).filter((job): job is JobEntry => job !== null);
    cache = { jobs, expiresAt: Date.now() + CACHE_TTL_MS };
    return Response.json({ jobs });
  } catch (error: unknown) {
    console.error("[api/reco/metiers/liste] lecture impossible :", error);
    return Response.json({ error: "La liste des métiers est momentanément indisponible." }, { status: 503 });
  }
}

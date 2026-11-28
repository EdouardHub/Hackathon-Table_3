import { createSupabaseProgramRepository } from "@/features/reco/engine/supabase-repository";
import type { OnisepJob } from "@/features/reco/jobs";
import { MAX_SHOWN_JOBS, rankJobs } from "@/features/reco/llm/rank-jobs";
import { MAX_PROGRAM_LENGTH, MAX_PROJECT_LENGTH } from "@/features/reco/request-validation";
import { TAG_LABELS } from "@/features/reco/taxonomy";
import { createClient } from "@/lib/supabase/server";

/** Métiers lus au plus avant le tri par le LLM (les plus reliés aux étiquettes choisies). */
const CANDIDATE_LIMIT = 60;
const MAX_TAGS = 20;
const INTEREST_TAG = /^(dom|mat)\.[a-z0-9-]{1,60}$/;

function tagList(value: unknown): string[] | null {
  if (!Array.isArray(value) || value.length > MAX_TAGS) return null;
  return value.every((tag) => typeof tag === "string" && INTEREST_TAG.test(tag)) ? [...new Set(value as string[])] : null;
}

/** Texte facultatif : `undefined` si absent ou vide, `null` si invalide. */
function optionalText(value: unknown, maxLength: number): string | undefined | null {
  if (value === undefined) return undefined;
  if (typeof value !== "string" || value.length > maxLength) return null;
  return value.trim() || undefined;
}

/** Les choix du LLM d'abord, puis l'ordre par étiquettes en commun pour compléter. */
function shownJobs(candidates: readonly OnisepJob[], ranked: readonly string[] | null): OnisepJob[] {
  if (ranked === null) return candidates.slice(0, MAX_SHOWN_JOBS);
  const byId = new Map(candidates.map((job) => [job.id, job]));
  const picked = ranked.flatMap((id) => byId.get(id) ?? []);
  const rest = candidates.filter((job) => !ranked.includes(job.id));
  return [...picked, ...rest].slice(0, MAX_SHOWN_JOBS);
}

/**
 * `POST /api/reco/metiers` (D-REC-02) : métiers ONISEP proposés à l'écran « Quels métiers
 * t'intéressent ? ». Corps : `{ track, domains, subjects, program?, project? }`.
 * Réponse : `{ jobs: [{ id, label, tagIds }], isMock, viaLlm }` ; libellés ONISEP, aucun texte du LLM.
 */
export async function POST(request: Request): Promise<Response> {
  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return Response.json({ error: "Le corps de la requête doit être du JSON." }, { status: 400 });
  }
  const track = body?.track === "post_bac" || body?.track === "master" ? body.track : null;
  const domains = tagList(body?.domains);
  const subjects = tagList(body?.subjects);
  const program = optionalText(body?.program, MAX_PROGRAM_LENGTH);
  const project = optionalText(body?.project, MAX_PROJECT_LENGTH);
  if (!track || !domains || !subjects || program === null || project === null) {
    return Response.json({ error: "Attendu : { track, domains, subjects, program?, project? }." }, { status: 400 });
  }

  try {
    const repository = createSupabaseProgramRepository(await createClient());
    // Les sous-domaines sont précis ; sans eux, les domaines (plus larges).
    const { jobs: candidates, isMock } = await repository.findJobsForTags(subjects.length > 0 ? subjects : domains, CANDIDATE_LIMIT);
    const interests = [...domains, ...subjects].map((id) => TAG_LABELS.get(id)).filter((label): label is string => label !== undefined);
    const ranked = candidates.length > MAX_SHOWN_JOBS ? await rankJobs({ track, program, project, interests }, candidates) : null;
    return Response.json({ jobs: shownJobs(candidates, ranked), isMock, viaLlm: ranked !== null });
  } catch (error: unknown) {
    console.error("[api/reco/metiers] lecture impossible :", error);
    return Response.json({ error: "Les métiers sont momentanément indisponibles." }, { status: 503 });
  }
}

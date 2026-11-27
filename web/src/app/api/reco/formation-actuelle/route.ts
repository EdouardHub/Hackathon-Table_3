import { suggestFromProgram } from "@/features/reco/llm/interpret-program";
import { MAX_PROGRAM_LENGTH } from "@/features/reco/request-validation";

/**
 * `POST /api/reco/formation-actuelle` (T-REC-24) : suggestions d'étiquettes C3 d'après la formation
 * actuelle d'un étudiant du parcours master. Corps : `{ "text": string }` (200 caractères au plus).
 * Réponse : `{ domains, subjects, jobs, viaLlm }`, identifiants seulement (aucun texte du LLM).
 */
export async function POST(request: Request): Promise<Response> {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Le corps de la requête doit être du JSON." }, { status: 400 });
  }
  const text = (body as { text?: unknown } | null)?.text;
  if (typeof text !== "string" || text.trim() === "" || text.length > MAX_PROGRAM_LENGTH) {
    return Response.json({ error: `Attendu : { "text": "…" }, ${MAX_PROGRAM_LENGTH} caractères au plus.` }, { status: 400 });
  }

  try {
    return Response.json(await suggestFromProgram(text));
  } catch (error: unknown) {
    console.error("[api/reco/formation-actuelle] lecture impossible :", error);
    return Response.json({ error: "La lecture de la formation est momentanément indisponible." }, { status: 503 });
  }
}

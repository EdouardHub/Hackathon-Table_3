import { createSupabaseProgramRepository } from "@/features/reco/engine/supabase-repository";
import { recommend } from "@/features/reco/engine/recommend";
import { interpretProject } from "@/features/reco/llm/interpret-project";
import { parseRecoRequest } from "@/features/reco/request-validation";
import { createClient } from "@/lib/supabase/server";

/**
 * `POST /api/reco` : contrat C5 (types dans `features/reco/types.ts`).
 * 400 si le corps n'est pas une requête C5 valide ; un résultat vide n'est jamais une erreur.
 */
export async function POST(request: Request): Promise<Response> {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Le corps de la requête doit être du JSON." }, { status: 400 });
  }

  const recoRequest = parseRecoRequest(body);
  if (!recoRequest) {
    return Response.json({ error: "Requête non conforme au contrat C5." }, { status: 400 });
  }

  try {
    const repository = createSupabaseProgramRepository(await createClient());
    return Response.json(await recommend(recoRequest, repository, interpretProject));
  } catch (error: unknown) {
    // Détail dans les journaux du serveur seulement ; le client reçoit un message générique.
    console.error("[api/reco] recommandation impossible :", error);
    return Response.json({ error: "La recommandation est momentanément indisponible." }, { status: 503 });
  }
}

import { NextResponse, type NextRequest } from "next/server";
import { intituleComplet, nomEtablissement } from "@/lib/data/intitules";
import { rechercher } from "@/lib/data/recherche";

/** Nombre de suggestions renvoyées, et longueur maximale du texte tapé. */
const MAX_SUGGESTIONS = 8;
const MAX_REQUETE = 120;

/**
 * GET /api/catalogue/suggestions?q=… : formations du catalogue qui correspondent au texte tapé
 * (même pertinence que /recherche), en libellés « Intitulé · Établissement ». Sert à compléter
 * un champ en cours de frappe (formation actuelle du questionnaire de reco). Rien n'est inventé :
 * tout vient de la base, ou de la maquette quand Supabase n'est pas configuré (`isDemo`).
 */
export async function GET(request: NextRequest) {
  const q = (request.nextUrl.searchParams.get("q") ?? "").trim().slice(0, MAX_REQUETE);
  if (q.length < 2) return NextResponse.json({ suggestions: [], isDemo: false });

  try {
    const resultats = await rechercher({ q, type: null, domaine: null, niveau: null, tri: "pertinence" });
    const vus = new Set<string>();
    const suggestions: { id: string; libelle: string }[] = [];
    for (const f of resultats.formations) {
      const etablissement = nomEtablissement(f.etablissement.shortName ?? f.etablissement.name);
      const libelle = `${intituleComplet(f.name)} · ${etablissement}`;
      if (vus.has(libelle)) continue;
      vus.add(libelle);
      suggestions.push({ id: f.id, libelle });
      if (suggestions.length === MAX_SUGGESTIONS) break;
    }
    return NextResponse.json({ suggestions, isDemo: resultats.isDemo });
  } catch {
    // Base indisponible : le champ reste utilisable sans suggestion.
    return NextResponse.json({ suggestions: [], isDemo: false }, { status: 503 });
  }
}

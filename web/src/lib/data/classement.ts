import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import { intituleComplet, nomEtablissement } from "@/lib/data/intitules";
import { isSupabaseConfigured, requireSupabaseEnv } from "@/lib/supabase/env";

/**
 * Classement « sans pub » de l'accueil : les formations les mieux notées par leurs étudiants
 * vérifiés, d'après la vue publique `review_aggregates` de social (C8). Aucune école ne peut
 * payer pour y figurer : seul l'avis des étudiants compte.
 */
export type LigneClassement = {
  programId: string;
  institutionId: string;
  formation: string;
  etablissement: string;
  ville: string | null;
  /** Moyenne des 4 critères (1 à 5), arrondie à une décimale. */
  note: number;
  nombreAvis: number;
  /** Au moins un avis de démonstration dans la moyenne : badge « Exemple » (C8). */
  isDemo: boolean;
};

/** Critère du classement : la moyenne des 4 (« global ») ou un seul critère de C8. */
export const CRITERES_CLASSEMENT = ["global", "atmosphere", "teaching", "support", "campus"] as const;
export type CritereClassement = (typeof CRITERES_CLASSEMENT)[number];

export function estCritereClassement(valeur: string): valeur is CritereClassement {
  return (CRITERES_CLASSEMENT as readonly string[]).includes(valeur);
}

type Agregat = {
  institution_id: string;
  program_id: string;
  review_count: number;
  avg_atmosphere: number;
  avg_teaching: number;
  avg_support: number;
  avg_campus: number;
  has_demo: boolean;
};

/**
 * Les `limite` formations les mieux notées (C8 : 3 avis au moins, sinon aucune ligne) ; `null` = toutes.
 * Note = moyenne des 4 critères, ou le critère choisi ; à égalité, la formation qui a le plus d'avis passe devant.
 * `null` si la base ne répond pas (l'accueil affiche alors un message, sans erreur).
 */
export async function classementAvis(limite: number | null = 5, critere: CritereClassement = "global"): Promise<LigneClassement[] | null> {
  if (!isSupabaseConfigured) return [];
  try {
    const { url, key } = requireSupabaseEnv();
    const supabase = createSupabaseClient(url, key, { auth: { persistSession: false } });

    const { data: agregats, error } = await supabase
      .from("review_aggregates")
      .select("institution_id, program_id, review_count, avg_atmosphere, avg_teaching, avg_support, avg_campus, has_demo")
      .not("program_id", "is", null);
    if (error) throw error;

    const classes = ((agregats ?? []) as Agregat[])
      .map((a) => ({
        ...a,
        note: critere === "global" ? (a.avg_atmosphere + a.avg_teaching + a.avg_support + a.avg_campus) / 4 : Number(a[`avg_${critere}`]),
      }))
      .sort((a, b) => b.note - a.note || b.review_count - a.review_count)
      .slice(0, limite ?? undefined);
    if (classes.length === 0) return [];

    const [formations, etablissements] = await Promise.all([
      supabase.from("programs").select("id, name").in("id", classes.map((c) => c.program_id)),
      supabase.from("institutions").select("id, name, short_name, city").in("id", classes.map((c) => c.institution_id)),
    ]);
    if (formations.error) throw formations.error;
    if (etablissements.error) throw etablissements.error;
    const nomFormation = new Map((formations.data ?? []).map((f) => [f.id as string, f.name as string]));
    const parId = new Map((etablissements.data ?? []).map((e) => [e.id as string, e]));

    return classes.flatMap((c) => {
      const formation = nomFormation.get(c.program_id);
      const etablissement = parId.get(c.institution_id);
      if (!formation || !etablissement) return [];
      return [
        {
          programId: c.program_id,
          institutionId: c.institution_id,
          formation: intituleComplet(formation),
          etablissement: nomEtablissement((etablissement.short_name as string | null) ?? (etablissement.name as string)),
          ville: (etablissement.city as string | null) ?? null,
          note: Math.round(c.note * 10) / 10,
          nombreAvis: c.review_count,
          isDemo: c.has_demo,
        },
      ];
    });
  } catch (erreur) {
    console.warn("[accueil] classement indisponible :", erreur instanceof Error ? erreur.message : erreur);
    return null;
  }
}

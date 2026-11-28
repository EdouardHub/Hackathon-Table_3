import "server-only";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";
import { getCurrentUser } from "./current-user";

export { GROUPES_NIVEAUX, NIVEAUX_CURSUS, estNiveauCursus, type NiveauCursus } from "./niveaux";
import type { NiveauCursus } from "./niveaux";

/** Années de promo proposées : de 10 ans en arrière (diplômés) à 6 ans en avant. */
export function anneesDePromo(aujourdhui = new Date()): number[] {
  const annee = aujourdhui.getFullYear();
  return Array.from({ length: 17 }, (_, i) => annee + 6 - i);
}

/** Cursus déclaré pour un établissement où l'utilisateur est vérifié (son affiliation). */
export type Cursus = {
  affiliationId: string;
  institutionId: string;
  institutionName: string;
  /** Abréviation (short_name, C1), utilisée en priorité dans le badge. */
  institutionShortName: string | null;
  programId: string | null;
  level: NiveauCursus | null;
  promoYear: number | null;
  showProgram: boolean;
  showLevel: boolean;
  showPromo: boolean;
};

export type FormationCursus = { id: string; name: string; degreeType: string; composante: string | null };

const STATUTS_VERIFIES = ["email_verified", "sponsored", "manual_verified"];

/** Cursus de l'utilisateur connecté, un par établissement où il est vérifié. */
export async function mesCursus(): Promise<Cursus[]> {
  const utilisateur = await getCurrentUser();
  if (!isSupabaseConfigured || !utilisateur?.profileComplete) return [];
  const supabase = await createClient();
  const { data } = await supabase
    .from("affiliations")
    .select(
      "id, institution_id, program_id, level_label, promo_year, show_program, show_level, show_promo, verification_status, institutions(name, short_name)",
    )
    .eq("user_id", utilisateur.id)
    .in("verification_status", STATUTS_VERIFIES);
  return ((data ?? []) as unknown as {
    id: string;
    institution_id: string;
    program_id: string | null;
    level_label: string | null;
    promo_year: number | null;
    show_program: boolean;
    show_level: boolean;
    show_promo: boolean;
    institutions: { name: string; short_name: string | null } | null;
  }[]).map((a) => ({
    affiliationId: a.id,
    institutionId: a.institution_id,
    institutionName: a.institutions?.name ?? a.institution_id,
    institutionShortName: a.institutions?.short_name ?? null,
    programId: a.program_id,
    level: a.level_label as NiveauCursus | null,   // la base n'accepte que la liste (is_known_level)
    promoYear: a.promo_year,
    showProgram: a.show_program,
    showLevel: a.show_level,
    showPromo: a.show_promo,
  }));
}

/**
 * Formations qu'un étudiant de cet établissement peut déclarer : celles de l'établissement et de ses
 * composantes (IUT, UFR…), comme program_belongs_to en base. Triées par nom.
 */
export async function formationsPourCursus(institutionId: string): Promise<FormationCursus[]> {
  if (!isSupabaseConfigured) return [];
  const supabase = await createClient();
  const { data: composantes } = await supabase
    .from("institutions")
    .select("id, name, short_name")
    .eq("parent_id", institutionId)
    .limit(200);
  const noms = new Map(
    ((composantes ?? []) as { id: string; name: string; short_name: string | null }[]).map((c) => [
      c.id,
      c.short_name ?? c.name,
    ]),
  );
  const { data } = await supabase
    .from("programs")
    .select("id, name, degree_type, institution_id")
    .in("institution_id", [institutionId, ...noms.keys()])
    .order("name")
    .limit(1000);
  return ((data ?? []) as { id: string; name: string; degree_type: string; institution_id: string }[]).map((p) => ({
    id: p.id,
    name: p.name,
    degreeType: p.degree_type,
    composante: p.institution_id === institutionId ? null : (noms.get(p.institution_id) ?? null),
  }));
}

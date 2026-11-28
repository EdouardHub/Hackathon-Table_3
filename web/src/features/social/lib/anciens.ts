import "server-only";
import { intituleComplet } from "@/lib/data/intitules";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";

/*
 * « Où vont les anciens » (D-SOC-09, idée D1 de data). Un étudiant vérifié déclare sa formation
 * précédente dans « Mon cursus » ; la base n'en publie que des agrégats, à partir de 3 étudiants
 * distincts par paire (fonctions alumni_destinations et alumni_origins).
 */

/** Seuil d'affichage d'une paire origine → arrivée (même règle que C8). */
export const SEUIL_ANCIENS = 3;

export type Destination = {
  /** null : la ligne « ailleurs » (paires de moins de 3 étudiants). */
  institutionId: string | null;
  institutionName: string | null;
  students: number;
  /** Au moins un compte de démo dans le compte : afficher « Exemple ». */
  isDemo: boolean;
};

export type Origine = {
  /** null : la ligne « ailleurs ». */
  programId: string | null;
  programName: string | null;
  institutionName: string | null;
  students: number;
  isDemo: boolean;
};

export type FormationPrecedente = {
  id: string;
  affiliationId: string;
  programId: string;
  programName: string;
  institutionName: string;
  exitYear: number | null;
};

/** Où sont arrivés les anciens étudiants vérifiés d'une formation (vide s'il n'y en a aucun). */
export async function getDestinations(programId: string): Promise<{ destinations: Destination[]; total: number }> {
  if (!isSupabaseConfigured) return { destinations: [], total: 0 };
  const supabase = await createClient();
  const { data } = await supabase.rpc("alumni_destinations", { p_program: programId });
  const destinations = ((data ?? []) as { institution_id: string | null; institution_name: string | null; students: number; demo: boolean }[]).map(
    (l) => ({ institutionId: l.institution_id, institutionName: l.institution_name, students: l.students, isDemo: l.demo }),
  );
  return { destinations, total: destinations.reduce((n, d) => n + d.students, 0) };
}

/** D'où viennent les étudiants vérifiés d'un établissement, ou d'une de ses formations. */
export async function getOrigines(institutionId: string, programId?: string): Promise<{ origines: Origine[]; total: number }> {
  if (!isSupabaseConfigured) return { origines: [], total: 0 };
  const supabase = await createClient();
  const { data } = await supabase.rpc("alumni_origins", { p_institution: institutionId, p_program: programId ?? null });
  const origines = (
    (data ?? []) as { program_id: string | null; program_name: string | null; institution_name: string | null; students: number; demo: boolean }[]
  ).map((l) => ({
    programId: l.program_id,
    programName: l.program_name ? intituleComplet(l.program_name) : null,
    institutionName: l.institution_name,
    students: l.students,
    isDemo: l.demo,
  }));
  return { origines, total: origines.reduce((n, o) => n + o.students, 0) };
}

/** Formations précédentes déclarées par l'utilisateur connecté, rangées par affiliation d'arrivée. */
export async function mesFormationsPrecedentes(): Promise<Map<string, FormationPrecedente[]>> {
  const parAffiliation = new Map<string, FormationPrecedente[]>();
  if (!isSupabaseConfigured) return parAffiliation;
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("previous_programs")
    .select("id, affiliation_id, program_id, exit_year, programs(name, institutions(name, short_name))")
    .order("created_at");
  if (error) return parAffiliation; // migration *_social_anciens pas encore appliquée
  type Ligne = {
    id: string;
    affiliation_id: string;
    program_id: string;
    exit_year: number | null;
    programs: { name: string; institutions: { name: string; short_name: string | null } | null } | null;
  };
  for (const l of (data ?? []) as unknown as Ligne[]) {
    const liste = parAffiliation.get(l.affiliation_id) ?? [];
    liste.push({
      id: l.id,
      affiliationId: l.affiliation_id,
      programId: l.program_id,
      programName: l.programs?.name ? intituleComplet(l.programs.name) : l.program_id,
      institutionName: l.programs?.institutions?.short_name ?? l.programs?.institutions?.name ?? "",
      exitYear: l.exit_year,
    });
    parAffiliation.set(l.affiliation_id, liste);
  }
  return parAffiliation;
}

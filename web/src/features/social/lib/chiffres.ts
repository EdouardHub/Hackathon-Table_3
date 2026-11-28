import "server-only";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";
import { textesSocial } from "../textes";
import { typeDeFormation, type TypeFaq } from "./faq";

/*
 * Chiffres des étudiants (D-SOC-09, idée D2 de data) : quelques questions factuelles selon le type de
 * formation, remplies dans « Mon cursus » pour sa formation actuelle ou précédente. La base n'en publie
 * que des agrégats à partir de 3 étudiants (student_fact_stats).
 */

export type CleChiffre =
  | "heures_travail" | "colles" | "ambiance" | "internat_prix" | "part_pratique" | "alternance"
  | "taille_td" | "accompagnement_l1" | "heures_cours" | "cout_annuel" | "admission";

export type QuestionChiffre =
  | { cle: CleChiffre; type: "nombre"; min: number; max: number }
  | { cle: CleChiffre; type: "choix"; options: string[] };

const Q: Record<CleChiffre, QuestionChiffre> = {
  heures_travail: { cle: "heures_travail", type: "nombre", min: 0, max: 80 },
  colles: { cle: "colles", type: "nombre", min: 0, max: 10 },
  ambiance: { cle: "ambiance", type: "choix", options: ["entraide", "plutot_entraide", "plutot_competition", "competition"] },
  internat_prix: { cle: "internat_prix", type: "nombre", min: 0, max: 2000 },
  part_pratique: { cle: "part_pratique", type: "choix", options: ["moins_25", "25_50", "50_75", "plus_75"] },
  alternance: { cle: "alternance", type: "choix", options: ["facile", "moyen", "difficile"] },
  taille_td: { cle: "taille_td", type: "nombre", min: 0, max: 200 },
  accompagnement_l1: { cle: "accompagnement_l1", type: "choix", options: ["bon", "moyen", "faible"] },
  heures_cours: { cle: "heures_cours", type: "nombre", min: 0, max: 60 },
  cout_annuel: { cle: "cout_annuel", type: "nombre", min: 0, max: 100000 },
  admission: { cle: "admission", type: "choix", options: ["concours", "dossier", "entretien", "mixte"] },
};

/** Questions posées selon le type de formation (liste de data, D2 ; T-SOC-32 dans social.md). */
export const CHIFFRES_PAR_TYPE: Record<TypeFaq, QuestionChiffre[]> = {
  cpge: [Q.heures_travail, Q.colles, Q.ambiance, Q.internat_prix],
  bts: [Q.part_pratique, Q.alternance, Q.heures_cours],
  but: [Q.part_pratique, Q.alternance, Q.heures_cours],
  licence: [Q.taille_td, Q.accompagnement_l1, Q.heures_cours],
  sante: [Q.heures_travail, Q.accompagnement_l1, Q.cout_annuel],
  master: [Q.heures_cours, Q.alternance, Q.cout_annuel],
  ingenieur: [Q.cout_annuel, Q.admission, Q.heures_cours],
  commerce: [Q.cout_annuel, Q.admission, Q.alternance],
  iep: [Q.heures_travail, Q.cout_annuel, Q.admission],
  art: [Q.cout_annuel, Q.admission, Q.heures_travail],
  paramedical: [Q.cout_annuel, Q.admission, Q.heures_cours],
  autres: [Q.cout_annuel, Q.admission, Q.heures_cours],
};

export type FormationDecrite = { programId: string; nom: string; etablissement: string; type: TypeFaq };

/** Type de chaque formation (pour savoir quelles questions poser), avec son nom et son établissement. */
export async function decrireFormations(programIds: string[]): Promise<Map<string, FormationDecrite>> {
  const resultat = new Map<string, FormationDecrite>();
  const ids = [...new Set(programIds)];
  if (!isSupabaseConfigured || ids.length === 0) return resultat;
  const supabase = await createClient();
  const colonnes = "id, name, degree_type, capacity, access_rate, apprenticeship, source, institutions(name, short_name, kind)";
  const avecPiste = await supabase.from("programs").select(`${colonnes}, parcoursup_track`).in("id", ids);
  const lignes = avecPiste.error
    ? (await supabase.from("programs").select(colonnes).in("id", ids)).data
    : avecPiste.data;
  type Ligne = Parameters<typeof typeDeFormation>[0] & {
    institutions: { name: string; short_name: string | null; kind: string } | null;
  };
  for (const l of (lignes ?? []) as unknown as Ligne[]) {
    const etablissement = l.institutions ?? { name: "", short_name: null, kind: "other" };
    resultat.set(l.id, {
      programId: l.id,
      nom: l.name,
      etablissement: etablissement.short_name ?? etablissement.name,
      type: typeDeFormation(l, etablissement),
    });
  }
  return resultat;
}

/** Réponses de l'utilisateur connecté : formation → question → valeur (texte du formulaire). */
export async function mesChiffres(): Promise<Map<string, Record<string, string>>> {
  const parFormation = new Map<string, Record<string, string>>();
  if (!isSupabaseConfigured) return parFormation;
  const supabase = await createClient();
  const { data, error } = await supabase.from("student_facts").select("program_id, fact, value_num, value_choice");
  if (error) return parFormation; // migration *_social_chiffres pas encore appliquée
  for (const l of (data ?? []) as { program_id: string; fact: string; value_num: number | null; value_choice: string | null }[]) {
    const valeurs = parFormation.get(l.program_id) ?? {};
    valeurs[l.fact] = l.value_choice ?? String(l.value_num ?? "");
    parFormation.set(l.program_id, valeurs);
  }
  return parFormation;
}

export type ChiffreAgrege = {
  cle: CleChiffre;
  libelle: string;
  /** Phrase prête à afficher : « 32 h par semaine (médiane) », « Plutôt entraide : 4 sur 6 ». */
  valeur: string;
  students: number;
  isDemo: boolean;
};

const nombre = new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 1 });

/** Agrégats d'une formation, à partir de 3 étudiants par question (pour la page de chaque formation). */
export async function getChiffres(programId: string): Promise<ChiffreAgrege[]> {
  if (!isSupabaseConfigured) return [];
  const textes = textesSocial.chiffres;
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("student_fact_stats", { p_program: programId });
  if (error) return [];
  return ((data ?? []) as { fact: CleChiffre; students: number; median: number | null; distribution: Record<string, number> | null; demo: boolean }[])
    .filter((l) => Q[l.fact])
    .map((l) => {
      const question = Q[l.fact];
      let valeur = "";
      if (question.type === "nombre" && l.median != null) {
        valeur = textes.mediane(nombre.format(Number(l.median)), textes.unites[l.fact] ?? "");
      } else if (l.distribution) {
        const [choix, compte] = Object.entries(l.distribution).sort((a, b) => b[1] - a[1])[0] ?? [];
        if (choix) valeur = textes.majorite(textes.options[choix] ?? choix, compte, l.students);
      }
      return { cle: l.fact, libelle: textes.questions[l.fact], valeur, students: l.students, isDemo: l.demo };
    })
    .filter((c) => c.valeur);
}

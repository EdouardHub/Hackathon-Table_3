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
  | "taille_td" | "accompagnement_l1" | "heures_cours" | "cout_annuel" | "frais_annexes" | "admission";

/**
 * Une question = une liste de tranches fixes (jamais un nombre libre, remarque de data), dans l'ordre.
 * `ordonnee` : la page affiche la tranche médiane ; sinon la réponse la plus fréquente.
 * Même liste que is_known_student_fact en base.
 */
export type QuestionChiffre = { cle: CleChiffre; options: string[]; ordonnee: boolean };

const Q: Record<CleChiffre, QuestionChiffre> = {
  heures_travail: { cle: "heures_travail", options: ["moins_20", "20_30", "30_40", "40_50", "plus_50"], ordonnee: true },
  colles: { cle: "colles", options: ["0_1", "2", "3", "4_plus"], ordonnee: true },
  ambiance: { cle: "ambiance", options: ["entraide", "plutot_entraide", "plutot_competition", "competition"], ordonnee: true },
  internat_prix: { cle: "internat_prix", options: ["moins_300", "300_500", "500_700", "plus_700"], ordonnee: true },
  part_pratique: { cle: "part_pratique", options: ["moins_25", "25_50", "50_75", "plus_75"], ordonnee: true },
  alternance: { cle: "alternance", options: ["facile", "moyen", "difficile"], ordonnee: true },
  taille_td: { cle: "taille_td", options: ["moins_25", "25_35", "35_45", "plus_45"], ordonnee: true },
  accompagnement_l1: { cle: "accompagnement_l1", options: ["bon", "moyen", "faible"], ordonnee: true },
  heures_cours: { cle: "heures_cours", options: ["moins_15", "15_20", "20_25", "25_30", "plus_30"], ordonnee: true },
  cout_annuel: { cle: "cout_annuel", options: ["moins_1000", "1000_5000", "5000_10000", "10000_15000", "plus_15000"], ordonnee: true },
  frais_annexes: { cle: "frais_annexes", options: ["moins_200", "200_500", "500_1000", "plus_1000"], ordonnee: true },
  admission: { cle: "admission", options: ["concours", "dossier", "entretien", "mixte"], ordonnee: false },
};

/** Questions posées selon le type de formation (idée D2 de data, relue par Edouard ; T-SOC-32). */
export const CHIFFRES_PAR_TYPE: Record<TypeFaq, QuestionChiffre[]> = {
  cpge: [Q.heures_travail, Q.colles, Q.ambiance, Q.internat_prix],
  bts: [Q.part_pratique, Q.alternance, Q.heures_cours],
  but: [Q.part_pratique, Q.alternance, Q.heures_cours],
  licence: [Q.taille_td, Q.accompagnement_l1, Q.heures_cours],
  sante: [Q.heures_travail, Q.accompagnement_l1, Q.cout_annuel],
  master: [Q.heures_cours, Q.alternance, Q.cout_annuel],
  ingenieur: [Q.cout_annuel, Q.admission, Q.heures_cours],
  // Écoles le plus souvent privées : les frais annexes (matériel, dossier) que l'ONISEP ne donne pas.
  commerce: [Q.cout_annuel, Q.frais_annexes, Q.admission, Q.alternance],
  iep: [Q.heures_travail, Q.cout_annuel, Q.admission],
  art: [Q.cout_annuel, Q.frais_annexes, Q.admission, Q.heures_travail],
  paramedical: [Q.cout_annuel, Q.admission, Q.heures_cours],
  autres: [Q.cout_annuel, Q.frais_annexes, Q.admission],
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

/** Réponses de l'utilisateur connecté : formation → question → tranche choisie. */
export async function mesChiffres(): Promise<Map<string, Record<string, string>>> {
  const parFormation = new Map<string, Record<string, string>>();
  if (!isSupabaseConfigured) return parFormation;
  const supabase = await createClient();
  const { data, error } = await supabase.from("student_facts").select("program_id, fact, value");
  if (error) return parFormation; // migration *_social_chiffres pas encore appliquée
  for (const l of (data ?? []) as { program_id: string; fact: string; value: string }[]) {
    const valeurs = parFormation.get(l.program_id) ?? {};
    valeurs[l.fact] = l.value;
    parFormation.set(l.program_id, valeurs);
  }
  return parFormation;
}

export type ChiffreAgrege = {
  cle: CleChiffre;
  libelle: string;
  /** Phrase prête à afficher : « 30 à 40 h (réponse médiane) », « Concours : 2 sur 3 ». */
  valeur: string;
  students: number;
  isDemo: boolean;
};

/** Tranche médiane d'une répartition sur des tranches ordonnées. */
function trancheMediane(options: string[], repartition: Record<string, number>): string | null {
  const total = options.reduce((n, o) => n + (repartition[o] ?? 0), 0);
  let cumul = 0;
  for (const o of options) {
    cumul += repartition[o] ?? 0;
    if (cumul * 2 >= total && total > 0) return o;
  }
  return null;
}

/** Agrégats d'une formation, à partir de 3 étudiants par question (pour la page de chaque formation). */
export async function getChiffres(programId: string): Promise<ChiffreAgrege[]> {
  if (!isSupabaseConfigured) return [];
  const textes = textesSocial.chiffres;
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("student_fact_stats", { p_program: programId });
  if (error) return [];
  return ((data ?? []) as { fact: CleChiffre; students: number; distribution: Record<string, number>; demo: boolean }[])
    .filter((l) => Q[l.fact] && l.distribution)
    .map((l) => {
      const question = Q[l.fact];
      const libelleTranche = (o: string) => textes.options[l.fact]?.[o] ?? o;
      let valeur = "";
      if (question.ordonnee) {
        const mediane = trancheMediane(question.options, l.distribution);
        if (mediane) valeur = textes.mediane(libelleTranche(mediane));
      } else {
        const [choix, compte] = Object.entries(l.distribution).sort((a, b) => b[1] - a[1])[0] ?? [];
        if (choix) valeur = textes.majorite(libelleTranche(choix), compte, l.students);
      }
      return { cle: l.fact, libelle: textes.questions[l.fact], valeur, students: l.students, isDemo: l.demo };
    })
    .filter((c) => c.valeur);
}

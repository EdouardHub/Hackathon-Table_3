/**
 * Niveaux déclarables dans un badge (C6 v2.1, cursus déclaré), rangés par famille pour le menu de /profil.
 * Même liste que is_known_level() en base : la base refuse toute autre valeur (pas de texte libre dans
 * un badge public). Modifier les deux ensemble, par une migration `*_social_*`.
 */
export const GROUPES_NIVEAUX = [
  { libelle: "Licence", niveaux: ["L1", "L2", "L3", "LP"] },
  { libelle: "Master", niveaux: ["M1", "M2"] },
  { libelle: "BUT et BTS", niveaux: ["BUT 1", "BUT 2", "BUT 3", "BTS 1", "BTS 2"] },
  { libelle: "Classe préparatoire", niveaux: ["CPGE 1", "CPGE 2"] },
  {
    libelle: "Études de santé",
    niveaux: ["PASS", "LAS 1", "LAS 2", "LAS 3", "DFGSM 2", "DFGSM 3", "DFASM 1", "DFASM 2", "DFASM 3", "Internat"],
  },
  { libelle: "Art et design", niveaux: ["DN MADE 1", "DN MADE 2", "DN MADE 3"] },
  // Aussi pour les formations sans niveau à elles : IFSI, pharmacie, dentaire, sages-femmes (Edouard, #158).
  { libelle: "École et autres formations (1re, 2e… année)", niveaux: ["1A", "2A", "3A", "4A", "5A"] },
  { libelle: "Après le diplôme", niveaux: ["Doctorat", "Diplômé"] },
] as const;

/** Un niveau de la liste : « L3 », « M1 », « PASS », « 2A »… */
export type NiveauCursus = (typeof GROUPES_NIVEAUX)[number]["niveaux"][number];

export const NIVEAUX_CURSUS: readonly NiveauCursus[] = GROUPES_NIVEAUX.flatMap((g) => g.niveaux);

export function estNiveauCursus(valeur: string | null | undefined): valeur is NiveauCursus {
  return typeof valeur === "string" && (NIVEAUX_CURSUS as readonly string[]).includes(valeur);
}

/**
 * Niveau actuel du profil (C6 v3.1, demande de Milyan) : les classes du lycée, puis la même liste que le cursus.
 * Même liste que la contrainte de profiles.current_level (migration *_social_profil_niveaux_domaines).
 */
export const GROUPES_NIVEAUX_ACTUELS = [
  { libelle: "Lycée", niveaux: ["Seconde", "Première", "Terminale"] },
  ...GROUPES_NIVEAUX,
] as const;

export const NIVEAUX_ACTUELS: readonly string[] = GROUPES_NIVEAUX_ACTUELS.flatMap((g) => g.niveaux);

/** Anciennes valeurs de la v3 (lycee, prepa, licence, master), toujours acceptées par la base et affichées. */
const ANCIENS_NIVEAUX: Record<string, string> = { lycee: "Lycée", prepa: "Prépa", licence: "Licence", master: "Master" };

export function estNiveauActuel(valeur: string | null | undefined): valeur is string {
  return typeof valeur === "string" && (NIVEAUX_ACTUELS.includes(valeur) || valeur in ANCIENS_NIVEAUX);
}

/** Libellé affiché d'un niveau actuel (« M1 », « Terminale »… ; « Master » pour une ancienne valeur). */
export function libelleNiveauActuel(valeur: string): string {
  return ANCIENS_NIVEAUX[valeur] ?? valeur;
}

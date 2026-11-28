/**
 * Niveau où l'élève EN EST (« Je suis en … ») : il filtre la recherche sur les diplômes
 * qu'on peut viser depuis ce niveau, et adapte le contenu de l'accueil.
 */
export const NIVEAUX = ["lycee", "prepa", "licence", "master"] as const;

export type Niveau = (typeof NIVEAUX)[number];

/** Niveau choisi, ou null pour « Tous » (aucun filtre) : le choix par défaut de l'accueil. */
export type ChoixNiveau = Niveau | null;

export const LIBELLES_NIVEAU: Record<Niveau, string> = {
  lycee: "Lycée",
  prepa: "Prépa",
  licence: "Licence",
  master: "Master",
};

/** Libellés d'ÉTAT (« Où en es-tu ? ») : impossible de les lire comme un niveau visé. */
export const LIBELLES_ETAT: Record<Niveau, string> = {
  lycee: "Au lycée",
  prepa: "En prépa",
  licence: "En licence",
  master: "En master",
};

export function estNiveau(valeur: unknown): valeur is Niveau {
  return typeof valeur === "string" && (NIVEAUX as readonly string[]).includes(valeur);
}

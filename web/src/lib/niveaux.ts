/** Niveau d'études choisi sur l'accueil : il filtre la recherche et le contenu de la page. */
export const NIVEAUX = ["lycee", "prepa", "licence", "master"] as const;

export type Niveau = (typeof NIVEAUX)[number];

export const NIVEAU_PAR_DEFAUT: Niveau = "lycee";

export const LIBELLES_NIVEAU: Record<Niveau, string> = {
  lycee: "Lycée",
  prepa: "Prépa",
  licence: "Licence",
  master: "Master",
};

export function estNiveau(valeur: unknown): valeur is Niveau {
  return typeof valeur === "string" && (NIVEAUX as readonly string[]).includes(valeur);
}

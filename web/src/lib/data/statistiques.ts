import type { FicheEtablissement, Formation } from "./types";

/** Chiffres de l'onglet École, calculés à partir des formations de C2 (`null` = inconnu). */
export type StatistiquesEtablissement = {
  nombreFormations: number;
  places: number | null;
  tauxAccesMedian: number | null;
  /** Nombre de formations dont le taux d'accès est connu (base du médian). */
  formationsAvecTaux: number;
  formationsAlternance: number;
  niveauMin: number | null;
  niveauMax: number | null;
  composantes: number;
};

function mediane(valeurs: number[]): number | null {
  if (valeurs.length === 0) return null;
  const triees = [...valeurs].sort((a, b) => a - b);
  const milieu = Math.floor(triees.length / 2);
  return triees.length % 2 ? triees[milieu] : (triees[milieu - 1] + triees[milieu]) / 2;
}

export function statistiques(fiche: FicheEtablissement): StatistiquesEtablissement {
  const f: Formation[] = fiche.formations;
  const capacites = f.map((x) => x.capacity).filter((x): x is number => x !== null);
  const taux = f.map((x) => x.accessRate).filter((x): x is number => x !== null);
  const niveaux = f.map((x) => x.levelAfterBac).filter((x): x is number => x !== null && x > 0);
  return {
    nombreFormations: f.length,
    places: capacites.length > 0 ? capacites.reduce((a, b) => a + b, 0) : null,
    tauxAccesMedian: mediane(taux),
    formationsAvecTaux: taux.length,
    formationsAlternance: f.filter((x) => x.apprenticeship === true).length,
    niveauMin: niveaux.length > 0 ? Math.min(...niveaux) : null,
    niveauMax: niveaux.length > 0 ? Math.max(...niveaux) : null,
    composantes: fiche.composantes.length,
  };
}

const MOTS_IGNORES = new Set(["de", "du", "des", "la", "le", "les", "l", "d", "et", "en", "a", "au", "aux", "sur"]);

/** Monogramme de l'établissement (pas de logo dans les données ouvertes) : le sigle, sinon les initiales. */
export function monogramme(nom: string, sigle: string | null): string {
  if (sigle && sigle.length <= 5) return sigle.toUpperCase();
  const mots = nom
    .replace(/[’']/g, " ")
    .split(/[\s\-–]+/)
    .filter((m) => m && !MOTS_IGNORES.has(m.toLowerCase()) && /\p{L}/u.test(m[0]));
  return mots
    .slice(0, 3)
    .map((m) => m[0].toUpperCase())
    .join("");
}

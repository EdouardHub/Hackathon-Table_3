/**
 * Raccourcir les morceaux d'un badge (demande de Milyan, 28/11) : un badge doit tenir sur une
 * ou deux lignes. On garde l'essentiel : l'abréviation de l'établissement quand elle existe
 * (short_name, C1), le type de diplôme sans le nom de l'école répété, puis le niveau et la promo.
 */

/** Longueurs maximales, en caractères. */
const MAX_ETABLISSEMENT = 40;
const MAX_FORMATION = 45;

/** Début d'un complément qui répète l'établissement : « … de l'École nationale… », « … du groupe… ». */
const REPETITION_ETABLISSEMENT = /\s+(de l['’]|de la |du |des )(école|ecole|institut|université|universite|groupe|faculté|conservatoire|académie)\b/i;

function majuscule(texte: string): string {
  return texte.charAt(0).toUpperCase() + texte.slice(1);
}

/** Coupe à la fin d'un mot et ajoute « … » au-delà de `max` caractères. */
export function tronquer(texte: string, max: number): string {
  if (texte.length <= max) return texte;
  const coupe = texte.slice(0, max - 1);
  const espace = coupe.lastIndexOf(" ");
  return `${(espace > max / 2 ? coupe.slice(0, espace) : coupe).replace(/[\s,·:–-]+$/, "")}…`;
}

/** Nom d'établissement pour un badge : l'abréviation si elle existe, sinon le nom, tronqué. */
export function etablissementCourt(nom: string, abreviation?: string | null): string {
  return tronquer((abreviation?.trim() || nom).replace(/\s+/g, " ").trim(), MAX_ETABLISSEMENT);
}

/**
 * Formation pour un badge : « diplôme d'ingénieur de l'École nationale de la statistique… spécialité X »
 * → « Diplôme d'ingénieur, spécialité X » ; sinon l'intitulé tronqué.
 */
export function formationCourte(nom: string): string {
  const propre = nom.replace(/\s+/g, " ").trim();
  const repetition = REPETITION_ETABLISSEMENT.exec(propre);
  let court = propre;
  if (repetition && repetition.index >= 8) {
    court = propre.slice(0, repetition.index);
    const specialite = /\bspécialité\s+(.+)$/i.exec(propre.slice(repetition.index));
    if (specialite) court = `${court}, spécialité ${specialite[1]}`;
  }
  // Trop long avec une précision (« Licence X · Parcours Y ») : on garde le premier segment.
  if (court.length > MAX_FORMATION && court.includes(" · ")) court = court.split(" · ")[0];
  return tronquer(majuscule(court), MAX_FORMATION);
}

/**
 * Morceaux du badge après « Étudiant vérifié » : établissement (abréviation d'abord), formation courte,
 * niveau, promo ; les morceaux vides sont retirés. Une seule fonction pour l'aperçu de « Mon cursus » et la
 * carte du profil (demande de Milyan : le même badge partout).
 */
export function morceauxBadge(b: {
  etablissement: string;
  abreviation?: string | null;
  formation?: string | null;
  niveau?: string | null;
  promo?: string | null;
}): string[] {
  return [
    etablissementCourt(b.etablissement, b.abreviation),
    b.formation ? formationCourte(b.formation) : null,
    b.niveau || null,
    b.promo || null,
  ].filter((morceau): morceau is string => Boolean(morceau));
}

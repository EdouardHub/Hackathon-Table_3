/**
 * Mise en forme des intitulés de formation pour l'affichage (les données de
 * data ne changent pas). Les sources écrivent « BTS - Services - Métiers de
 * l'audio-visuel opt : métiers de l'image », « responsable du développement… »
 * ou « Master MIAGE - MIAGE » : on affiche un titre court et propre, et la
 * précision (parcours, option) à part.
 */

/** Premiers segments qui ne sont qu'un type de diplôme : on les colle au segment suivant. */
const DIPLOME_SEUL = /^(bts|but|bachelor|cpge|deust|dn made|dnmade|licence|licence professionnelle|licence pro|double licence|double diplôme|master|mastère|diplôme|dut|bpjeps|cpes|classe préparatoire)$/i;

/** Catégories de Parcoursup sans intérêt pour l'élève (« BTS - Services - … »). */
const CATEGORIES_BTS = /^(services|production)$/i;

function majuscule(texte: string) {
  return texte.charAt(0).toLocaleUpperCase("fr-FR") + texte.slice(1);
}

function nettoyer(texte: string) {
  return texte
    .replace(/\s+/g, " ")
    .replace(/\s+opt\.?\s*:\s*/gi, ", option ")
    .replace(/\s+:\s*$/, "")
    .trim();
}

export type Intitule = { titre: string; precision: string | null };

export function decouperIntitule(brut: string): Intitule {
  const segments = nettoyer(brut)
    .split(/\s+-\s+/)
    .map((s) => s.trim())
    .filter(Boolean)
    // Segments répétés à la suite : « MIAGE - MIAGE », « Portail Psychologie - Portail Psychologie ».
    .filter((s, i, liste) => i === 0 || s.toLocaleLowerCase("fr-FR") !== liste[i - 1].toLocaleLowerCase("fr-FR"));

  if (segments.length === 0) return { titre: majuscule(nettoyer(brut)), precision: null };

  // « BTS - Services - Comptabilité » : on retire la catégorie.
  if (segments.length > 2 && /^bts$/i.test(segments[0]) && CATEGORIES_BTS.test(segments[1])) segments.splice(1, 1);

  let titre = segments.shift() as string;
  if (DIPLOME_SEUL.test(titre) && segments.length > 0) titre = `${titre} ${segments.shift()}`;

  // « option … » (avec ou sans deux-points dans la source) : elle passe en précision.
  const option = titre.match(/^(.*?),? (option .*)$/i);
  if (option) {
    titre = option[1];
    segments.unshift(option[2]);
  }

  // « BTS métiers de… » : majuscule au mot qui suit le sigle du diplôme.
  titre = titre.replace(/^(BTS|BUT|CPGE|DEUST|DUT|DN MADE|Licence|Master|Bachelor|Mastère)\s+(\p{Ll})/u, (_, sigle: string, lettre: string) =>
    `${sigle} ${lettre.toLocaleUpperCase("fr-FR")}`,
  );

  const precision = segments.length > 0 ? segments.map(majuscule).join(" · ") : null;
  return { titre: majuscule(titre), precision };
}

/** Intitulé sur une ligne (titre, puis précision), pour un texte simple ou un attribut. */
export function intituleComplet(brut: string) {
  const { titre, precision } = decouperIntitule(brut);
  return precision ? `${titre} · ${precision}` : titre;
}

/** Nom d'établissement : seulement la majuscule initiale et les espaces (les noms officiels restent tels quels). */
export function nomEtablissement(brut: string) {
  return majuscule(brut.replace(/\s+/g, " ").trim());
}

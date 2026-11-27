import { containsKeyword, normalizeText } from "./text-match";

/**
 * Mots-clés par étiquette C3 provisoire (`taxonomy-draft.ts`), en attendant les étiquettes
 * des formations (`program_tags`, T-DAT-11 / T-REC-09). Écrits avec leurs accents :
 * ils servent à la fois au filtre de la base et à la vérification dans le code.
 * - `strong` : le cœur de l'étiquette (« statistique » pour Statistiques) ;
 * - `weak` : un mot lié mais partagé avec d'autres étiquettes (« données »).
 * Pas de mot-clé de moins de 4 lettres : trop de faux positifs (« art » dans « départ »).
 */
interface TagKeywords {
  strong: readonly string[];
  weak?: readonly string[];
}

const TAG_KEYWORDS: Readonly<Record<string, TagKeywords>> = {
  // Domaines
  "dom.sciences": { strong: ["mathématique", "physique", "chimie", "sciences exactes"] },
  "dom.numerique": { strong: ["informatique", "numérique", "intelligence artificielle", "cybersécurité", "réseaux"], weak: ["données", "data", "miashs"] },
  "dom.ingenierie": { strong: ["ingénieur", "ingénierie", "génie"], weak: ["mécanique", "électronique", "industriel"] },
  "dom.sante": { strong: ["santé", "médecine", "infirmier", "pharmacie", "kinésithérapie", "paramédical"] },
  "dom.vivant-environnement": { strong: ["biologie", "environnement", "écologie", "agronomie", "agriculture", "sciences de la vie"] },
  "dom.economie-gestion": { strong: ["économie", "gestion", "comptabilité", "finance", "management"] },
  "dom.commerce-marketing": { strong: ["commerce", "marketing", "vente", "négociation", "commercial"] },
  "dom.droit-science-po": { strong: ["droit", "juridique", "science politique", "sciences politiques", "administration publique"] },
  "dom.lettres-langues": { strong: ["lettres", "langues", "littérature", "llcer"], weak: ["philosophie"] },
  "dom.sciences-humaines": { strong: ["sociologie", "psychologie", "histoire", "géographie", "sciences humaines", "sciences sociales"] },
  "dom.arts-design": { strong: ["arts", "artistique", "design", "made"], weak: ["cinéma", "audiovisuel", "audio-visuel"] },
  "dom.communication-medias": { strong: ["communication", "médias", "journalisme"], weak: ["audiovisuel", "audio-visuel"] },
  "dom.education-social": { strong: ["éducation", "enseignement", "carrières sociales"], weak: ["animation"] },
  "dom.sport": { strong: ["staps", "sport", "activités physiques"] },
  "dom.architecture-btp": { strong: ["architecture", "bâtiment", "génie civil", "travaux publics", "urbanisme"] },
  "dom.tourisme-hotellerie": { strong: ["tourisme", "hôtellerie", "hôtelier"], weak: ["restauration"] },
  // Matières
  "mat.mathematiques": { strong: ["mathématique", "maths"], weak: ["miashs", "statistique"] },
  "mat.statistiques": { strong: ["statistique", "économétrie", "actuariat"], weak: ["données", "data", "miashs"] },
  "mat.informatique": { strong: ["informatique", "programmation"], weak: ["données", "data", "numérique", "miashs"] },
  "mat.physique": { strong: ["physique"] },
  "mat.chimie": { strong: ["chimie"] },
  "mat.biologie": { strong: ["biologie", "sciences de la vie"] },
  "mat.sciences-de-la-terre": { strong: ["sciences de la terre", "géologie", "géosciences"] },
  "mat.electronique": { strong: ["électronique", "électrique"] },
  "mat.economie": { strong: ["économie", "économique", "économétrie"] },
  "mat.gestion": { strong: ["gestion", "comptabilité", "management"] },
  "mat.droit": { strong: ["droit", "juridique"] },
  "mat.histoire": { strong: ["histoire"] },
  "mat.geographie": { strong: ["géographie"], weak: ["aménagement"] },
  "mat.philosophie": { strong: ["philosophie"] },
  "mat.sociologie": { strong: ["sociologie"], weak: ["sciences sociales"] },
  "mat.psychologie": { strong: ["psychologie"] },
  "mat.lettres": { strong: ["lettres", "littérature"] },
  "mat.langues-etrangeres": { strong: ["langues", "anglais", "espagnol", "allemand", "llcer"] },
  "mat.arts-plastiques": { strong: ["arts plastiques", "beaux-arts"], weak: ["made", "arts"] },
  "mat.cinema-audiovisuel": { strong: ["cinéma", "audiovisuel", "audio-visuel", "film"], weak: ["réalisation", "montage"] },
  "mat.musique": { strong: ["musique", "musicologie"], weak: ["sonore"] },
  "mat.design": { strong: ["design"], weak: ["made"] },
  "mat.communication": { strong: ["communication"] },
  "mat.sport": { strong: ["staps", "sport"] },
  // Familles de métiers
  "met.data-ia": { strong: ["data", "données", "intelligence artificielle", "machine learning"], weak: ["statistique"] },
  "met.developpement-logiciel": { strong: ["développement", "logiciel", "programmation", "développeur"], weak: ["informatique"] },
  "met.finance-actuariat": { strong: ["finance", "actuariat", "banque", "assurance"], weak: ["comptabilité"] },
  "met.soin-sante": { strong: ["infirmier", "soins", "médecine", "paramédical"], weak: ["santé"] },
  "met.recherche": { strong: ["recherche"] },
  "met.enseignement": { strong: ["enseignement", "professorat"], weak: ["éducation"] },
  "met.justice-droit": { strong: ["notariat", "justice", "juridique"], weak: ["droit"] },
  "met.industrie-ingenierie": { strong: ["ingénieur", "ingénierie", "génie", "industriel"], weak: ["mécanique", "production"] },
  "met.audiovisuel-cinema": { strong: ["cinéma", "audiovisuel", "audio-visuel", "réalisation", "montage"], weak: ["image"] },
  "met.art-design": { strong: ["design", "graphisme", "arts"], weak: ["artistique", "made"] },
  "met.commerce-marketing": { strong: ["commerce", "marketing", "vente", "commercial"] },
  "met.communication-journalisme": { strong: ["communication", "journalisme", "médias"] },
  "met.social-humanitaire": { strong: ["humanitaire", "solidarité", "carrières sociales"], weak: ["social", "sociales"] },
  "met.environnement-agriculture": { strong: ["environnement", "agriculture", "agronomie", "écologie"] },
  "met.batiment-architecture": { strong: ["bâtiment", "architecture", "génie civil", "travaux publics"] },
  "met.sport-animation": { strong: ["staps", "sport"], weak: ["animation"] },
};

/** Force d'une correspondance, selon le type de mot-clé et l'endroit où il est trouvé. */
export const MATCH_STRENGTH = {
  strongInName: 1,
  weakInName: 0.5,
  strongInDescription: 0.5,
  weakInDescription: 0.25,
} as const;

interface NormalizedKeywords {
  strong: readonly string[];
  weak: readonly string[];
}

const NORMALIZED_KEYWORDS: ReadonlyMap<string, NormalizedKeywords> = new Map(
  Object.entries(TAG_KEYWORDS).map(([tagId, { strong, weak = [] }]) => [
    tagId,
    { strong: strong.map(normalizeText), weak: weak.map(normalizeText) },
  ]),
);

function containsAny(normalizedText: string, keywords: readonly string[]): boolean {
  return keywords.some((keyword) => containsKeyword(normalizedText, keyword));
}

/** Mots-clés (avec accents, forts et faibles) de toutes les étiquettes données, sans doublon. */
export function keywordsForTags(tagIds: readonly string[]): string[] {
  return [...new Set(tagIds.flatMap((tagId) => [...(TAG_KEYWORDS[tagId]?.strong ?? []), ...(TAG_KEYWORDS[tagId]?.weak ?? [])]))];
}

/**
 * Force de la correspondance entre une étiquette et une formation, de 0 à 1 :
 * un mot-clé fort dans l'intitulé vaut plus qu'un mot faible ou trouvé seulement dans la description.
 */
export function tagMatchStrength(normalizedName: string, normalizedDescription: string, tagId: string): number {
  const keywords = NORMALIZED_KEYWORDS.get(tagId);
  if (keywords === undefined) return 0;
  if (containsAny(normalizedName, keywords.strong)) return MATCH_STRENGTH.strongInName;
  if (containsAny(normalizedName, keywords.weak)) return MATCH_STRENGTH.weakInName;
  if (containsAny(normalizedDescription, keywords.strong)) return MATCH_STRENGTH.strongInDescription;
  if (containsAny(normalizedDescription, keywords.weak)) return MATCH_STRENGTH.weakInDescription;
  return 0;
}

/**
 * Étiquettes repérées dans un texte libre (phrase de projet), en attendant le LLM (T-REC-10).
 * Mots-clés forts seulement : « data » donne le métier Data et IA, pas aussi Statistiques et Informatique.
 */
export function tagsInText(text: string): string[] {
  const normalized = normalizeText(text);
  return [...NORMALIZED_KEYWORDS.entries()]
    .filter(([, keywords]) => containsAny(normalized, keywords.strong))
    .map(([tagId]) => tagId);
}

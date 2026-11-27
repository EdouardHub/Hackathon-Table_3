import { containsKeyword, normalizeText } from "./text-match";

/**
 * Mots-clés par étiquette C3 provisoire (`taxonomy-draft.ts`), en attendant les étiquettes
 * des formations (`program_tags`, T-DAT-11 / T-REC-09). Écrits avec leurs accents :
 * ils servent à la fois au filtre de la base et à la vérification dans le code.
 * Pas de mot-clé de moins de 4 lettres : trop de faux positifs (« art » dans « départ »).
 */
const TAG_KEYWORDS: Readonly<Record<string, readonly string[]>> = {
  // Domaines
  "dom.sciences": ["mathématique", "physique", "chimie", "sciences exactes"],
  "dom.numerique": ["informatique", "numérique", "données", "data", "réseaux", "cybersécurité", "intelligence artificielle", "miashs"],
  "dom.ingenierie": ["ingénieur", "ingénierie", "génie", "mécanique", "électronique", "industriel"],
  "dom.sante": ["santé", "médecine", "infirmier", "pharmacie", "kinésithérapie", "paramédical"],
  "dom.vivant-environnement": ["biologie", "environnement", "écologie", "agronomie", "agriculture", "sciences de la vie"],
  "dom.economie-gestion": ["économie", "gestion", "comptabilité", "finance", "management"],
  "dom.commerce-marketing": ["commerce", "marketing", "vente", "négociation", "commercial"],
  "dom.droit-science-po": ["droit", "juridique", "science politique", "sciences politiques", "administration publique"],
  "dom.lettres-langues": ["lettres", "langues", "littérature", "llcer", "philosophie"],
  "dom.sciences-humaines": ["sociologie", "psychologie", "histoire", "géographie", "sciences humaines", "sciences sociales"],
  "dom.arts-design": ["arts", "artistique", "design", "made", "cinéma", "audiovisuel"],
  "dom.communication-medias": ["communication", "médias", "journalisme", "audiovisuel"],
  "dom.education-social": ["éducation", "enseignement", "carrières sociales", "animation"],
  "dom.sport": ["staps", "sport", "activités physiques"],
  "dom.architecture-btp": ["architecture", "bâtiment", "génie civil", "travaux publics", "urbanisme"],
  "dom.tourisme-hotellerie": ["tourisme", "hôtellerie", "hôtelier", "restauration"],
  // Matières
  "mat.mathematiques": ["mathématique", "maths", "miashs"],
  "mat.statistiques": ["statistique", "données", "data", "économétrie", "actuariat", "miashs"],
  "mat.informatique": ["informatique", "données", "data", "numérique", "programmation", "miashs"],
  "mat.physique": ["physique"],
  "mat.chimie": ["chimie"],
  "mat.biologie": ["biologie", "sciences de la vie"],
  "mat.sciences-de-la-terre": ["sciences de la terre", "géologie", "géosciences"],
  "mat.electronique": ["électronique", "électrique"],
  "mat.economie": ["économie", "économique", "économétrie"],
  "mat.gestion": ["gestion", "comptabilité", "management"],
  "mat.droit": ["droit", "juridique"],
  "mat.histoire": ["histoire"],
  "mat.geographie": ["géographie", "aménagement"],
  "mat.philosophie": ["philosophie"],
  "mat.sociologie": ["sociologie", "sciences sociales"],
  "mat.psychologie": ["psychologie"],
  "mat.lettres": ["lettres", "littérature"],
  "mat.langues-etrangeres": ["langues", "anglais", "espagnol", "allemand", "llcer"],
  "mat.arts-plastiques": ["arts plastiques", "beaux-arts", "made", "arts"],
  "mat.cinema-audiovisuel": ["cinéma", "audiovisuel", "réalisation", "montage", "film"],
  "mat.musique": ["musique", "musicologie", "sonore"],
  "mat.design": ["design", "made"],
  "mat.communication": ["communication"],
  "mat.sport": ["staps", "sport"],
  // Familles de métiers
  "met.data-ia": ["data", "données", "intelligence artificielle", "statistique"],
  "met.developpement-logiciel": ["informatique", "développement", "logiciel", "programmation"],
  "met.finance-actuariat": ["finance", "actuariat", "banque", "assurance", "comptabilité"],
  "met.soin-sante": ["santé", "infirmier", "soins", "médecine", "paramédical"],
  "met.recherche": ["recherche"],
  "met.enseignement": ["enseignement", "professorat", "éducation"],
  "met.justice-droit": ["droit", "juridique", "notariat", "justice"],
  "met.industrie-ingenierie": ["ingénieur", "ingénierie", "industriel", "génie", "mécanique", "production"],
  "met.audiovisuel-cinema": ["cinéma", "audiovisuel", "réalisation", "montage", "image"],
  "met.art-design": ["design", "arts", "artistique", "made", "graphisme"],
  "met.commerce-marketing": ["commerce", "marketing", "vente", "commercial"],
  "met.communication-journalisme": ["communication", "journalisme", "médias"],
  "met.social-humanitaire": ["social", "sociales", "humanitaire", "solidarité"],
  "met.environnement-agriculture": ["environnement", "agriculture", "agronomie", "écologie"],
  "met.batiment-architecture": ["bâtiment", "architecture", "génie civil", "travaux publics"],
  "met.sport-animation": ["staps", "sport", "animation"],
};

const NORMALIZED_KEYWORDS: ReadonlyMap<string, readonly string[]> = new Map(
  Object.entries(TAG_KEYWORDS).map(([tagId, keywords]) => [tagId, keywords.map(normalizeText)]),
);

/** Mots-clés (avec accents) de toutes les étiquettes données, sans doublon. */
export function keywordsForTags(tagIds: readonly string[]): string[] {
  return [...new Set(tagIds.flatMap((tagId) => TAG_KEYWORDS[tagId] ?? []))];
}

/** Vrai si le texte normalisé contient un mot-clé de l'étiquette. */
export function textMatchesTag(normalizedText: string, tagId: string): boolean {
  return (NORMALIZED_KEYWORDS.get(tagId) ?? []).some((keyword) => containsKeyword(normalizedText, keyword));
}

/** Étiquettes repérées dans un texte libre (phrase de projet), en attendant le LLM (T-REC-10). */
export function tagsInText(text: string): string[] {
  const normalized = normalizeText(text);
  return [...NORMALIZED_KEYWORDS.keys()].filter((tagId) => textMatchesTag(normalized, tagId));
}

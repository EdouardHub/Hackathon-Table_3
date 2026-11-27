import { ONISEP_DOMAINS, ONISEP_SUBJECTS } from "../taxonomy";
import { containsKeyword, normalizeText } from "./text-match";

/**
 * Mots-clés par étiquette C3, pour repérer une étiquette dans un intitulé de formation
 * (en attendant la preuve croisée avec `program_tags`) et dans la phrase de projet.
 * - Sous-domaines ONISEP : mots-clés tirés du libellé (forts), plus des synonymes ajoutés à la main.
 * - Domaines ONISEP : leur libellé et les mots-clés de leurs sous-domaines (faibles : un domaine est large).
 * - Familles de métiers (reco) : liste écrite à la main.
 * Écrits avec leurs accents : ils servent aussi au filtre de la base. Pas de mot de moins de 4 lettres.
 */
interface TagKeywords {
  strong: readonly string[];
  weak: readonly string[];
}

const MIN_KEYWORD_LENGTH = 4;
/** Borne du filtre envoyé à la base (2 conditions par mot-clé) */
const MAX_DATABASE_KEYWORDS = 60;

/** Synonymes que le libellé ONISEP ne contient pas (« statistique » pour Mathématiques…). */
const SYNONYMS: Readonly<Record<string, Partial<TagKeywords>>> = {
  "mat.mathematiques": { strong: ["maths", "statistique", "économétrie", "actuariat"], weak: ["miashs", "données", "data"] },
  "mat.bases-de-donnees": { strong: ["données", "data", "science des données"], weak: ["statistique"] },
  "mat.informatique-generalites": { strong: ["informatique"], weak: ["numérique", "miashs"] },
  "mat.informatique-pour-la-recherche": { strong: ["intelligence artificielle", "machine learning", "science des données"], weak: ["données", "data"] },
  "mat.developpement-programmation-logiciel": { strong: ["développeur", "développement web"] },
  "mat.systemes-et-reseaux": { strong: ["réseaux", "cybersécurité"] },
  "mat.audiovisuel": { strong: ["audio-visuel", "cinéma", "film", "réalisation", "montage"], weak: ["image", "sonore"] },
  "mat.arts-du-spectacle": { strong: ["cinéma", "théâtre", "danse", "musique", "spectacle"] },
  "mat.arts-appliques": { strong: ["design", "made"] },
  "mat.arts-graphiques": { strong: ["graphisme", "graphique", "illustration", "animation"] },
  "mat.sciences-economiques": { strong: ["économie", "économique", "économétrie"] },
  "mat.finances": { strong: ["finance", "actuariat"] },
  "mat.droit-generalites": { strong: ["droit", "juridique"] },
  "mat.medical": { strong: ["médecine", "pharmacie", "odontologie", "maïeutique"], weak: ["santé"] },
  "mat.paramedical": { strong: ["infirmier", "kinésithérapie", "orthophonie"] },
  "mat.sport": { strong: ["staps"] },
  "mat.langues": { strong: ["anglais", "espagnol", "allemand", "llcer"] },
  "mat.lettres-linguistique": { strong: ["littérature"] },
  "mat.journalisme-edition-publicite": { strong: ["journalisme", "édition", "publicité"] },
  "mat.enseignement": { strong: ["professorat"] },
  "mat.sciences-sociales": { strong: ["sociologie"] },
  "mat.travail-social": { strong: ["carrières sociales", "éducateur"] },
  "mat.soins-aux-animaux": { strong: ["vétérinaire", "animaux", "animalier", "soigneur", "équin"] },
  "mat.elevage-aquaculture": { strong: ["élevage", "aquaculture", "productions animales"] },
};

/** Familles de métiers de reco (pas d'équivalent ONISEP dans la taxonomie chargée). */
const JOB_KEYWORDS: Readonly<Record<string, TagKeywords>> = {
  "met.data-ia": { strong: ["data", "données", "intelligence artificielle", "machine learning"], weak: ["statistique"] },
  "met.developpement-logiciel": {
    strong: ["logiciel", "programmation", "développeur", "développement web", "développement logiciel", "applications"],
    weak: ["développement", "informatique"],
  },
  "met.finance-actuariat": { strong: ["finance", "actuariat", "banque", "assurance"], weak: ["comptabilité"] },
  "met.soin-sante": { strong: ["infirmier", "soins", "médecine", "paramédical"], weak: ["santé"] },
  "met.recherche": { strong: ["recherche"], weak: [] },
  "met.enseignement": { strong: ["enseignement", "professorat"], weak: ["éducation"] },
  "met.justice-droit": { strong: ["notariat", "justice", "juridique"], weak: ["droit"] },
  "met.industrie-ingenierie": { strong: ["ingénieur", "ingénierie", "génie", "industriel"], weak: ["mécanique", "production"] },
  "met.audiovisuel-cinema": { strong: ["cinéma", "audiovisuel", "audio-visuel", "réalisation", "montage"], weak: ["image"] },
  "met.art-design": { strong: ["design", "graphisme", "arts"], weak: ["artistique", "made"] },
  "met.commerce-marketing": { strong: ["commerce", "marketing", "vente", "commercial"], weak: [] },
  "met.communication-journalisme": { strong: ["communication", "journalisme", "médias"], weak: [] },
  "met.social-humanitaire": { strong: ["humanitaire", "solidarité", "carrières sociales"], weak: ["social", "sociales"] },
  "met.environnement-agriculture": { strong: ["environnement", "agriculture", "agronomie", "écologie"], weak: [] },
  "met.batiment-architecture": { strong: ["bâtiment", "architecture", "génie civil", "travaux publics"], weak: [] },
  "met.sport-animation": { strong: ["staps", "sport"], weak: ["animation"] },
  "met.animaux": { strong: ["vétérinaire", "animaux", "animalier", "soigneur", "élevage", "équin"], weak: ["agricole"] },
};

/** « Développement, programmation, logiciel » → ["développement", "programmation", "logiciel"]. */
function labelKeywords(label: string): string[] {
  return label
    .replace(/\([^)]*\)/g, " ")
    .split(/,| et |\//)
    .map((part) => part.trim().toLowerCase())
    .filter((part) => normalizeText(part).length >= MIN_KEYWORD_LENGTH);
}

function unique(values: readonly string[]): string[] {
  return [...new Set(values)];
}

/**
 * Mots de libellés ONISEP trop ambigus pour être forts : « développement » se lit aussi dans
 * « développement de marque » ou « recherche et développement ».
 */
const AMBIGUOUS_LABEL_WORDS: ReadonlySet<string> = new Set(["développement", "études"]);

function buildKeywords(): Map<string, TagKeywords> {
  const map = new Map<string, TagKeywords>();
  for (const subject of ONISEP_SUBJECTS) {
    const fromLabel = labelKeywords(subject.label);
    const isGeneral = subject.label.includes("généralités");
    const isStrong = (word: string) => !isGeneral && !AMBIGUOUS_LABEL_WORDS.has(word);
    const extra = SYNONYMS[subject.id] ?? {};
    map.set(subject.id, {
      strong: unique([...fromLabel.filter(isStrong), ...(extra.strong ?? [])]),
      weak: unique([...fromLabel.filter((word) => !isStrong(word)), ...(extra.weak ?? [])]),
    });
  }
  for (const domain of ONISEP_DOMAINS) {
    const children = ONISEP_SUBJECTS.filter((subject) => subject.parentId === domain.id);
    map.set(domain.id, {
      strong: [],
      weak: unique([...labelKeywords(domain.label), ...children.flatMap((child) => map.get(child.id)?.strong ?? [])]),
    });
  }
  for (const [tagId, keywords] of Object.entries(JOB_KEYWORDS)) map.set(tagId, keywords);
  return map;
}

const TAG_KEYWORDS: ReadonlyMap<string, TagKeywords> = buildKeywords();

const NORMALIZED_KEYWORDS: ReadonlyMap<string, TagKeywords> = new Map(
  [...TAG_KEYWORDS].map(([tagId, { strong, weak }]) => [tagId, { strong: strong.map(normalizeText), weak: weak.map(normalizeText) }]),
);

/** Force d'une correspondance, selon le type de mot-clé et l'endroit où il est trouvé. */
export const MATCH_STRENGTH = {
  strongInName: 1,
  weakInName: 0.5,
  strongInDescription: 0.5,
  weakInDescription: 0.25,
} as const;

function containsAny(normalizedText: string, keywords: readonly string[]): boolean {
  return keywords.some((keyword) => containsKeyword(normalizedText, keyword));
}

/** Mots-clés (avec accents) pour le filtre de la base : les forts d'abord, borné. */
export function keywordsForTags(tagIds: readonly string[]): string[] {
  const strong = tagIds.flatMap((tagId) => TAG_KEYWORDS.get(tagId)?.strong ?? []);
  const weak = tagIds.flatMap((tagId) => TAG_KEYWORDS.get(tagId)?.weak ?? []);
  return unique([...strong, ...weak]).slice(0, MAX_DATABASE_KEYWORDS);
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
 * Mots-clés forts seulement, sous-domaines et métiers (un domaine seul serait trop large).
 */
export function tagsInText(text: string): string[] {
  const normalized = normalizeText(text);
  return [...NORMALIZED_KEYWORDS.entries()]
    .filter(([, keywords]) => keywords.strong.length > 0 && containsAny(normalized, keywords.strong))
    .map(([tagId]) => tagId);
}

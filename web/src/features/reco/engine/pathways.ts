import { ONISEP_SUBJECTS } from "../taxonomy";
import type { Pathway, PostBacProfile } from "../types";
import type { Candidate } from "./candidates";
import type { ProfileTag } from "./profile";
import { normalizeText } from "./text-match";

/**
 * Voies post-bac (C5 v1.4) : le « comment » d'un projet, à côté du « quoi ».
 * Une prépa (CPGE) est un tremplin : son intitulé (« CPGE - MPSI ») ne dit rien du métier visé, mais
 * elle prépare aux concours d'une famille d'écoles. On la juge donc sur sa destination (écoles
 * d'ingénieurs, de commerce, véto-agro, ENS lettres), pas sur ses mots-clés. Règles écrites et
 * expliquées sur la carte, comme les prérequis du bac (`prerequisites.ts`).
 */

export type CpgeFamily = "engineering" | "life_sciences" | "business" | "humanities";

/** Filière d'une prépa d'après son intitulé normalisé (Parcoursup, ONISEP, CUPGE des universités). */
const CPGE_FAMILY_PATTERNS: readonly (readonly [CpgeFamily, RegExp])[] = [
  ["engineering", /^cpge (mpsi|mp2i|pcsi|ptsi|tsi|tpc)\b|^classe preparatoire (physique|ats (ingenierie|genie|metiers de la chimie))|^cupge\b.*\b(ingenieur|mathematique|physique)/],
  ["life_sciences", /^cpge (bcpst|tb)\b|^classe (preparatoire )?agro veto/],
  ["business", /^cpge (ecg|ect|ens rennes d1|ens cachan d2|ens paris saclay d2)\b|^classe preparatoire (economique|economie)|^cupge\b.*\b(commerce|economie|gestion)/],
  ["humanities", /^cpge (lettres|b l|option lettres|ecole nationale des chartes)\b|^classe preparatoire (de )?lettres/],
];

export function cpgeFamily(normalizedName: string): CpgeFamily | null {
  return CPGE_FAMILY_PATTERNS.find(([, pattern]) => pattern.test(normalizedName))?.[0] ?? null;
}

const CUPGE_NAME = /^cupge\b/;
const ENGINEERING_PREP_NAME = /\b(cycle preparatoire integre|prepa integree|prepa ingenieur|cycle pre ingenieur)\b/;
const CMI_NAME = /\b(c m i|cursus master en ingenierie)\b/;

/** Voie d'une formation (type de diplôme, ou intitulé pour ce que la base range ailleurs). */
export function pathwayOf(candidate: Pick<Candidate, "degreeType">, normalizedName: string): Pathway | null {
  if (candidate.degreeType === "cpge" || CUPGE_NAME.test(normalizedName)) return "cpge";
  if (candidate.degreeType === "engineering_degree" || ENGINEERING_PREP_NAME.test(normalizedName)) return "engineering_school";
  if (candidate.degreeType === "but") return "but";
  if (candidate.degreeType === "bts") return "bts";
  if (candidate.degreeType === "licence" || CMI_NAME.test(normalizedName)) return "licence";
  if (candidate.degreeType === "dn_made") return "art_school";
  return null;
}

/** « Prépa intégrée » n'est pas une CPGE : retirée avant de chercher une prépa. */
const INTEGRATED_PREP = /\b(prepas? integrees?|cycles? preparatoires? integres?)\b/;
const INTEGRATED_PREP_ALL = new RegExp(INTEGRATED_PREP.source, "g");
const PATHWAY_PATTERNS: readonly (readonly [Pathway, RegExp])[] = [
  ["cpge", /\b(prepas?|classes? preparatoires?|cpge|cupge|mpsi|mp2i|pcsi|ptsi|bcpst|ecg|hypokhagne|khagne|maths? sup)\b/],
  ["bts", /\b(bts|btsa)\b/],
  ["licence", /\b(licence|fac|faculte)\b/],
  ["art_school", /\b(dn made|ecoles? d arts?|beaux arts)\b/],
];
/** « BUT » en capitales seulement : en minuscules, « but » est un nom commun (« mon but est… »). */
const BUT_PATTERN = /\bBUT\b|\b(DUT|IUT)\b/;

/**
 * Voies dites dans la phrase de projet, en repli du LLM (même logique que `tagsInText`).
 * « Prépa puis école d'ingénieur » → `cpge` ; « prépa intégrée » → `engineering_school`.
 */
export function pathwaysInText(text: string): Pathway[] {
  const normalized = normalizeText(text);
  const withoutIntegrated = normalized.replace(INTEGRATED_PREP_ALL, " ");
  const found = PATHWAY_PATTERNS.filter(([, pattern]) => pattern.test(withoutIntegrated)).map(([pathway]) => pathway);
  if (INTEGRATED_PREP.test(normalized)) found.push("engineering_school");
  if (BUT_PATTERN.test(text)) found.push("but");
  return [...new Set(found)];
}

type FamilyShares = Readonly<Record<CpgeFamily, number>>;
type FamilyWeights = Partial<Record<CpgeFamily, number>>;

/** Destination « naturelle » d'un domaine ONISEP pour une prépa. Les autres domaines ne mènent à aucune. */
const DOMAIN_FAMILIES: Readonly<Record<string, FamilyWeights>> = {
  "dom.construction-architecture-travaux-publics": { engineering: 1 },
  "dom.electricite-electronique-robotique": { engineering: 1 },
  "dom.informatique-internet": { engineering: 1 },
  "dom.matieres-premieres-fabrication-industries": { engineering: 1 },
  "dom.mecanique": { engineering: 1 },
  "dom.sciences": { engineering: 0.7, life_sciences: 0.3 },
  "dom.logistique-transport": { engineering: 0.5, business: 0.5 },
  "dom.environnement-energies-proprete": { engineering: 0.5, life_sciences: 0.5 },
  "dom.agriculture-animaux": { life_sciences: 1 },
  "dom.banque-assurances-immobilier": { business: 1 },
  "dom.commerce-marketing-vente": { business: 1 },
  "dom.gestion-des-entreprises-comptabilite": { business: 1 },
  "dom.economie-droit-politique": { business: 0.6, humanities: 0.4 },
  "dom.histoire-geographie-psychologie-sociologie": { humanities: 1 },
  "dom.lettres-langues-enseignement": { humanities: 1 },
};
/** Sous-domaines des Sciences : maths et physique vers les écoles d'ingénieurs, biologie vers l'agro-véto. */
const SUBJECT_FAMILIES: Readonly<Record<string, FamilyWeights>> = {
  "mat.mathematiques": { engineering: 1 },
  "mat.physique": { engineering: 1 },
  "mat.sciences-de-l-univers": { engineering: 1 },
  "mat.chimie": { engineering: 0.6, life_sciences: 0.4 },
  "mat.biologie": { life_sciences: 1 },
  "mat.sciences-de-la-terre": { life_sciences: 1 },
};
const JOB_FAMILIES: Readonly<Record<string, FamilyWeights>> = {
  "met.industrie-ingenierie": { engineering: 1 },
  "met.data-ia": { engineering: 1 },
  "met.developpement-logiciel": { engineering: 1 },
  "met.batiment-architecture": { engineering: 1 },
  "met.finance-actuariat": { business: 0.6, engineering: 0.4 },
  "met.commerce-marketing": { business: 1 },
  "met.environnement-agriculture": { life_sciences: 1 },
  "met.animaux": { life_sciences: 1 },
  "met.recherche": { engineering: 0.5, life_sciences: 0.25, humanities: 0.25 },
  "met.enseignement": { humanities: 1 },
  "met.justice-droit": { humanities: 0.5, business: 0.5 },
};
/** Destination dite en toutes lettres dans la phrase de projet : le signal le plus fort. */
const PROJECT_FAMILY_PATTERNS: readonly (readonly [CpgeFamily, RegExp])[] = [
  ["engineering", /\bingenieure?s?\b/],
  ["business", /\b(ecoles? de commerce|business|management)\b/],
  ["life_sciences", /\b(veterinaires?|agronomes?|agronomie)\b/],
  ["humanities", /\b(normale sup|ens lettres|sciences po|chartes)\b/],
];
const PROJECT_FAMILY_WEIGHT = 3;

const SUBJECT_PARENT = new Map(ONISEP_SUBJECTS.map((subject) => [subject.id, subject.parentId]));
const NO_FAMILY: FamilyShares = { engineering: 0, life_sciences: 0, business: 0, humanities: 0 };

function familiesOfTag(tagId: string): FamilyWeights {
  if (tagId.startsWith("met.")) return JOB_FAMILIES[tagId] ?? {};
  if (tagId.startsWith("dom.")) return DOMAIN_FAMILIES[tagId] ?? {};
  return SUBJECT_FAMILIES[tagId] ?? DOMAIN_FAMILIES[SUBJECT_PARENT.get(tagId) ?? ""] ?? {};
}

/**
 * Part du profil qui mène à chaque famille d'écoles (0 à 1), pondérée comme l'adéquation.
 * Un profil « aéronautique, mécanique, ingénieur » mène presque entièrement aux écoles d'ingénieurs.
 */
export function profileFamilies(profile: readonly ProfileTag[], project: string | undefined): FamilyShares {
  const contributions: [CpgeFamily, number][] = profile.flatMap((tag) =>
    (Object.entries(familiesOfTag(tag.id)) as [CpgeFamily, number][]).map(([family, share]): [CpgeFamily, number] => [family, share * tag.weight]),
  );
  const normalizedProject = normalizeText(project ?? "");
  const fromProject = PROJECT_FAMILY_PATTERNS.filter(([, pattern]) => pattern.test(normalizedProject)).map(
    ([family]): [CpgeFamily, number] => [family, PROJECT_FAMILY_WEIGHT],
  );
  const totals = [...contributions, ...fromProject].reduce(
    (acc, [family, value]) => ({ ...acc, [family]: acc[family] + value }),
    NO_FAMILY,
  );
  const sum = Object.values(totals).reduce((a, b) => a + b, 0);
  if (sum === 0) return NO_FAMILY;
  return Object.fromEntries(Object.entries(totals).map(([family, value]) => [family, value / sum])) as FamilyShares;
}

/** Spécialités conseillées par filière (une des combinaisons suffit), pour un bac général. */
const RECOMMENDED_SPECIALTIES: readonly (readonly [RegExp, readonly (readonly string[])[]])[] = [
  [/^cpge mp2i\b/, [["spe.maths", "spe.nsi"], ["spe.maths", "spe.physique-chimie"], ["spe.maths", "spe.si"]]],
  [/^cpge mpsi\b/, [["spe.maths", "spe.physique-chimie"], ["spe.maths", "spe.si"], ["spe.maths", "spe.nsi"]]],
  [/^cpge pcsi\b/, [["spe.maths", "spe.physique-chimie"]]],
  [/^cpge ptsi\b/, [["spe.maths", "spe.physique-chimie"], ["spe.maths", "spe.si"]]],
  [/^cpge bcpst\b/, [["spe.svt", "spe.maths"], ["spe.svt", "spe.physique-chimie"], ["spe.bio-ecologie", "spe.maths"]]],
  [/^cpge ecg\b/, [["spe.maths"]]],
];

export type SpecialtyFit = "recommended" | "other" | "unknown";

/** Les spécialités de l'élève sont-elles celles que la filière conseille ? `unknown` sans règle ou sans spécialité. */
export function specialtyFit(normalizedName: string, specialties: readonly string[]): SpecialtyFit {
  if (specialties.length === 0) return "unknown";
  const rule = RECOMMENDED_SPECIALTIES.find(([pattern]) => pattern.test(normalizedName));
  if (rule === undefined) return "unknown";
  return rule[1].some((combination) => combination.every((specialty) => specialties.includes(specialty))) ? "recommended" : "other";
}

/** Ce que le score d'une formation doit savoir des voies de l'élève. */
export interface PathwayContext {
  /** Voies dites par l'élève (questionnaire, phrase de projet) */
  stated: ReadonlySet<Pathway>;
  families: FamilyShares;
  specialties: readonly string[];
}

/** Part de destination minimale pour qu'une prépa soit dite « dans ta voie ». */
export const MIN_FAMILY_SHARE = 0.3;
/** Prépa voulue et dans la bonne famille : adéquation d'au moins 40 %, jusqu'à 100 % selon la part du profil. */
const STATED_CPGE_FLOOR = 0.4;
/** Prépa non demandée (aucune voie dite) : proposée, mais sans dépasser 70 % d'adéquation. */
const IMPLICIT_CPGE_FACTOR = 0.7;
/** Filière moins adaptée aux spécialités de l'élève. */
const OTHER_SPECIALTIES_FACTOR = 0.75;
/** Autre voie dite (BTS, BUT…) : l'adéquation se rapproche de 1 d'un tiers. */
const STATED_PATHWAY_PULL = 0.35;
/**
 * Formation hors des voies dites par l'élève : gardée dans la liste, mais derrière celles de sa voie
 * à adéquation égale (D-REC-04 : sans la prime de sélectivité, « prépa » demandée et certificat
 * de spécialisation aéronautique arrivaient ex aequo à 100 %).
 */
const OFF_PATHWAY_FACTOR = 0.85;

export type PathwayReason =
  | { kind: "cpge"; family: CpgeFamily; stated: boolean; specialties: SpecialtyFit }
  | { kind: "stated"; pathway: Pathway };

/** Vrai si l'élève a dit vouloir d'autres voies, mais pas la prépa. */
function prefersOtherPathways(stated: ReadonlySet<Pathway>): boolean {
  return stated.size > 0 && !stated.has("cpge");
}

/**
 * Adéquation revue par la voie : une prépa vaut par sa destination (et par la voie demandée), une
 * autre voie demandée (BTS, BUT…) remonte. Renvoie l'adéquation finale et la raison à afficher.
 */
export function pathwayFit(
  candidate: Pick<Candidate, "degreeType">,
  normalizedName: string,
  tagFit: number,
  context: PathwayContext,
): { fit: number; reason: PathwayReason | null } {
  const pathway = pathwayOf(candidate, normalizedName);
  const reviewed = fitForPathway(pathway, normalizedName, tagFit, context);
  const offPathway = context.stated.size > 0 && (pathway === null || !context.stated.has(pathway));
  return offPathway ? { fit: reviewed.fit * OFF_PATHWAY_FACTOR, reason: reviewed.reason } : reviewed;
}

function fitForPathway(
  pathway: Pathway | null,
  normalizedName: string,
  tagFit: number,
  context: PathwayContext,
): { fit: number; reason: PathwayReason | null } {
  if (pathway === "cpge") {
    const family = cpgeFamily(normalizedName);
    const share = family === null ? 0 : context.families[family];
    if (family === null || share < MIN_FAMILY_SHARE || prefersOtherPathways(context.stated)) return { fit: tagFit, reason: null };
    const stated = context.stated.has("cpge");
    const specialties = specialtyFit(normalizedName, context.specialties);
    const base = stated ? STATED_CPGE_FLOOR + (1 - STATED_CPGE_FLOOR) * share : IMPLICIT_CPGE_FACTOR * share;
    const fit = base * (specialties === "other" ? OTHER_SPECIALTIES_FACTOR : 1);
    return fit > tagFit ? { fit, reason: { kind: "cpge", family, stated, specialties } } : { fit: tagFit, reason: null };
  }
  if (pathway !== null && context.stated.has(pathway) && tagFit > 0) {
    return { fit: tagFit + (1 - tagFit) * STATED_PATHWAY_PULL, reason: { kind: "stated", pathway } };
  }
  return { fit: tagFit, reason: null };
}

/** Faut-il lire les prépas pour ce profil ? Oui s'il les demande, ou s'il ne dit aucune voie et vise une famille d'écoles. */
export function wantsCpge(context: PathwayContext): boolean {
  if (context.stated.has("cpge")) return true;
  return context.stated.size === 0 && Object.values(context.families).some((share) => share >= MIN_FAMILY_SHARE);
}

/**
 * Lycée : seulement ce qui s'ouvre après le bac. Bac + 1 et bac + 2 : jusqu'aux admissions à bac + 2
 * (licence pro, école post-prépa), la suite naturelle d'un BTS ou d'une L2 (évaluation : la licence pro
 * hôtellerie du profil BTS hôtellerie, 1re, disparaissait avec une limite à bac + 1).
 */
const MAX_ENTRY_LEVEL: Readonly<Record<PostBacProfile["currentLevel"], number>> = {
  seconde: 0,
  premiere: 0,
  terminale: 0,
  bac_plus_1: 2,
  bac_plus_2: 2,
};
const SECOND_YEAR_NAME = /\b2e annee\b/;

/**
 * Niveau d'entrée effectif : `entry_level` (C2 v1.2) s'il est connu, sinon sortie − durée
 * (un diplôme d'ingénieur de 3 ans qui sort à bac + 5 recrute à bac + 2, après une prépa).
 */
export function effectiveEntryLevel(
  candidate: Pick<Candidate, "entryLevel" | "levelAfterBac" | "durationYears">,
  normalizedName: string,
): number | null {
  if (candidate.entryLevel !== null) return candidate.entryLevel;
  if (candidate.levelAfterBac !== null && candidate.durationYears !== null) return Math.max(0, candidate.levelAfterBac - candidate.durationYears);
  return SECOND_YEAR_NAME.test(normalizedName) ? 1 : null;
}

/** Formation accessible au niveau de l'élève ; une école post-prépa n'est pas proposée à un lycéen. */
export function isReachable(
  candidate: Pick<Candidate, "entryLevel" | "levelAfterBac" | "durationYears" | "name">,
  level: PostBacProfile["currentLevel"],
): boolean {
  const entry = effectiveEntryLevel(candidate, normalizeText(candidate.name));
  return entry === null || entry <= MAX_ENTRY_LEVEL[level];
}

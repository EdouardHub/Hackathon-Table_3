import type { PostBacProfile } from "../types";

/**
 * Prérequis du bac (T-REC-22) : une formation qui recrute surtout d'autres bacs que celui de
 * l'élève garde sa place dans la liste, mais son adéquation est divisée par deux et la carte le dit.
 * Deux sources, de la plus sûre à la plus générale :
 * 1. l'intitulé (« Bacs généraux », « bac STI2D », « destinée aux bacs professionnels ») ;
 * 2. le type de formation : prépas générales pour un bac technologique ou professionnel,
 *    cycles d'ingénieurs pour un bac professionnel.
 * BTS, BUT et licences restent ouverts à tous : aucune règle.
 */

export type BacType = PostBacProfile["bacType"];

/** Écart entre le bac de l'élève et la formation ; `null` si aucun. */
export type PrerequisiteGap =
  | { kind: "name"; targeted: readonly BacType[] }
  | { kind: "generalTrack" }
  | { kind: "technologicalTrack" }
  | { kind: "engineering" };

/** Adéquation multipliée par ce facteur en cas d'écart. */
export const PREREQUISITE_FIT_FACTOR = 0.5;

/** Mentions du bac visé dans un intitulé normalisé (minuscules, sans accents ni ponctuation). */
const TARGETED_BAC_PATTERNS: readonly (readonly [BacType, RegExp])[] = [
  ["vocational", /\b(bacs? pro|bacs? professionnels?|bacheliers? professionnels?)\b/],
  ["technological", /\b(bacs? technologiques?|bacheliers? technologiques?|sti2d|stl|stmg|stav|st2s|std2a|sthr|s2tmd)\b/],
  ["general", /\b(bacs? generaux|bac general|bacheliers? generaux|series? generales?|post bac general)\b/],
];

/**
 * Filières de prépa réservées aux bacs technologiques (TSI : STI2D et STL ; ECT : STMG ; TB : STL et STAV ;
 * TPC : STL et STI2D) ; les autres (MPSI, ECG, Lettres…) visent les bacs généraux.
 */
const TECHNOLOGICAL_CPGE = /^cpge (tsi|ect|tb|tpc)\b/;
/** Cursus sélectifs pensés pour les bacs généraux, rangés en « diplôme d'école » dans la base. */
const GENERAL_TRACK_NAME = /\bcycle pluridisciplinaire d etudes superieures\b/;
/** Cycles préparatoires d'écoles d'ingénieurs, parfois rangés en « diplôme d'école ». */
const ENGINEERING_PREP_NAME = /\b(cycle preparatoire integre|prepa ingenieur|cycle pre ingenieur)\b/;

/** Bacs visés par l'intitulé, s'il le précise (plusieurs possibles : « post bac général et technologique STAV »). */
export function targetedBacs(normalizedName: string): BacType[] {
  return TARGETED_BAC_PATTERNS.filter(([, pattern]) => pattern.test(normalizedName)).map(([bac]) => bac);
}

export function prerequisiteGap(bacType: BacType, degreeType: string, normalizedName: string): PrerequisiteGap | null {
  const targeted = targetedBacs(normalizedName);
  if (targeted.length > 0) return targeted.includes(bacType) ? null : { kind: "name", targeted };
  if (degreeType === "cpge" || GENERAL_TRACK_NAME.test(normalizedName)) {
    if (TECHNOLOGICAL_CPGE.test(normalizedName)) return bacType === "technological" ? null : { kind: "technologicalTrack" };
    return bacType === "general" ? null : { kind: "generalTrack" };
  }
  const isEngineering = degreeType === "engineering_degree" || ENGINEERING_PREP_NAME.test(normalizedName);
  if (isEngineering && bacType === "vocational") return { kind: "engineering" };
  return null;
}

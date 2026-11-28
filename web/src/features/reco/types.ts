/**
 * Contrat C5 · API de recommandation (`POST /api/reco`).
 * Fournisseur : reco. Consommateur : front.
 * Proposition pas encore validée au point 0 : voir docs/equipe/reco/contrats-proposition.md.
 * Identifiants en anglais (règle de CLAUDE.md) ; textes affichés en français.
 */

/** Critères du classement. `fit` = adéquation au projet ; `success` = insertion ou réussite. */
export const CRITERIA = [
  "fit",
  "selectivity",
  "success",
  "sector",
  "apprenticeship",
  "duration",
] as const;

export type Criterion = (typeof CRITERIA)[number];

/** Importance de chaque critère (0 = ignoré). Les curseurs de la page résultats modifient ces valeurs. */
export type Weights = Record<Criterion, number>;

/** Sous-score de 0 à 1 par critère ; `null` = donnée absente ou critère indifférent, retiré du total. */
export type CriterionScores = Record<Criterion, number | null>;

export interface FormatPreferences {
  duration: "short" | "long" | "any";
  apprenticeship: "yes" | "no" | "any";
  sector: "public" | "private" | "any";
}

/**
 * Voies post-bac qu'un élève peut viser (C5 v1.4) : le « comment », à côté du « quoi » (domaines,
 * métiers). « Prépa puis école d'ingénieur » se dit `cpge` ; une prépa intégrée se dit `engineering_school`.
 */
export const PATHWAYS = ["cpge", "engineering_school", "but", "bts", "licence", "art_school"] as const;
export type Pathway = (typeof PATHWAYS)[number];

/** Parcours post-bac (Parcoursup) : lycéens et réorientation à bac+1 ou bac+2. */
export interface PostBacProfile {
  currentLevel: "seconde" | "premiere" | "terminale" | "bac_plus_1" | "bac_plus_2";
  bacType: "general" | "technological" | "vocational";
  /** Identifiants C3 `spe.*` */
  specialties: string[];
  /** Identifiants C3 `mat.*` */
  favoriteSubjects: string[];
  /** Identifiants C3 `dom.*` */
  interestDomains: string[];
  /** C5 v1.2 (facultatif) : métiers visés, ONISEP `met.onisep-*` (C3 v1.1) ou familles `met.*` de reco */
  targetJobs?: string[];
  /** C5 v1.4 (facultatif) : voies envisagées ; absent = pas de préférence (ou « je ne sais pas encore ») */
  pathways?: Pathway[];
  /** C5 v1.5 (facultatif, bac + 1 et bac + 2 seulement) : formation suivie en ce moment */
  currentStudies?: CurrentStudies;
  /**
   * C5 v1.5 (facultatif, bac + 1 et bac + 2 seulement) : `continue` = formations accessibles après un
   * bac + 2 (licences pro, écoles d'ingénieurs) ; absent ou `reorient` = formations post-bac (Parcoursup)
   */
  goal?: StudyGoal;
  format: FormatPreferences;
}

/** C5 v1.5 : formation suivie par un étudiant en bac + 1 ou bac + 2. */
export type CurrentStudies = "licence" | "cpge" | "health" | "bts_but" | "other";

/** C5 v1.5 : ce que veut un étudiant en bac + 1 ou bac + 2. */
export type StudyGoal = "continue" | "reorient";

/** Parcours master (Mon Master) : bac+3 et au-delà. */
export interface MasterProfile {
  currentLevel: "bac_plus_3" | "bac_plus_4" | "bac_plus_5";
  /** Formation actuelle, en texte court */
  currentProgram: string;
  /** Identifiants C3 `dom.*` ou `mat.*` */
  disciplines: string[];
  /** Identifiants C3 `mat.*` */
  specialization: string[];
  /** Identifiants C3 `met.*` */
  targetJobs: string[];
  orientation: "professional" | "research" | "any";
  format: FormatPreferences;
}

/** Corps de la requête `POST /api/reco`. */
export type RecoRequest =
  | {
      track: "post_bac";
      profile: PostBacProfile;
      /** Projet pro en 1 ou 2 phrases, 300 caractères au plus */
      project?: string;
      weights?: Partial<Weights>;
    }
  | {
      track: "master";
      profile: MasterProfile;
      project?: string;
      weights?: Partial<Weights>;
    };

/** Une donnée citée dans l'explication, avec sa source (jamais inventée). */
export interface Fact {
  field: string;
  value: string;
  source: string;
}

export interface RecoResult {
  /** C2 `programs.id` */
  programId: string;
  /** C1 `institutions.id` : lien vers `/etablissements/[id]` */
  institutionId: string;
  /** Champs d'affichage, recopiés de C1 et C2 pour éviter une requête par résultat */
  summary: {
    programName: string;
    institutionName: string;
    city: string | null;
    degreeType: string;
    durationYears: number | null;
    admissionPlatform: "parcoursup" | "monmaster" | "direct";
    /** C5 v1.6 (facultatif) : faits des filtres de `/resultats` */
    filters?: FilterFacts;
  };
  scores: CriterionScores;
  /** Moyenne pondérée des sous-scores connus, avec les `weights` de la réponse */
  totalScore: number;
  explanation: {
    text: string;
    source: "template" | "llm" | "cache";
    facts: Fact[];
  };
  /**
   * Même formation (même intitulé) proposée par d'autres établissements, rangés par ville, sans
   * ordre de mérite (D-REC-04 ; avant : du mieux classé au moins bien classé, 30 au plus), taux
   * d'accès fragiles à `null`. Ajout facultatif (C5 v1.1) : absent = aucun regroupement.
   */
  otherLocations?: ProgramLocation[];
  /** Nombre total d'établissements qui proposent cette formation, celui-ci compris */
  locationCount?: number;
}

/** Un autre établissement qui propose la même formation. */
export interface ProgramLocation {
  /** C2 `programs.id` dans cet établissement */
  programId: string;
  /** C1 `institutions.id` */
  institutionId: string;
  institutionName: string;
  city: string | null;
  /** Taux d'accès en %, `null` si inconnu */
  accessRate: number | null;
  /** C5 v1.6 (facultatif) : faits des filtres de `/resultats` pour cet établissement */
  filters?: FilterFacts;
}

/** C5 v1.6 : faits d'une formation qui servent aux filtres de `/resultats` (C1 `sector`, C2 v1.4) ; `null` = inconnu. */
export interface FilterFacts {
  sector: "public" | "private" | null;
  apprenticeship: boolean | null;
  stateRecognized: boolean | null;
  /** Coût par an en euros, écrit par l'ONISEP (jamais calculé) */
  tuitionPerYear: number | null;
  hasBoarding: boolean | null;
  hasStarClass: boolean | null;
}

/** Contrainte élargie automatiquement parce qu'il y avait moins de 5 résultats. */
export interface Relaxation {
  criterion: Criterion | "domain";
  message: string;
}

/** Réponse de `POST /api/reco`. */
export interface RecoResponse {
  interpretedProfile: {
    domains: string[];
    subjects: string[];
    jobs: string[];
    /** true si la phrase de projet a été interprétée par le LLM */
    viaLlm: boolean;
  };
  /** Poids utilisés : défauts adaptés au profil (critère « indifférent » → 0), ou ceux de la requête */
  weights: Weights;
  relaxations: Relaxation[];
  /** 50 au plus, triés par `totalScore` décroissant */
  results: RecoResult[];
  meta: {
    model: string | null;
    durationMs: number;
    version: 1;
    /** true pour les fausses données de maquette : l'interface doit l'indiquer */
    isMock: boolean;
  };
}

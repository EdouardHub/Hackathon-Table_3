/**
 * Types côté application des contrats de data (proposition C1 et C2,
 * docs/equipe/data/contrats-proposition.md). Colonnes SQL en snake_case,
 * champs TypeScript en camelCase ; `null` veut dire « inconnu », jamais zéro.
 */

export type TypeEtablissement =
  | "university"
  | "engineering_school"
  | "business_school"
  | "iut"
  | "ufr"
  | "lycee"
  | "art_school"
  | "other";

/** C1 · table `institutions`. */
export type Etablissement = {
  id: string;
  name: string;
  shortName: string | null;
  countryCode: string;
  city: string | null;
  region: string | null;
  latitude: number | null;
  longitude: number | null;
  kind: TypeEtablissement;
  sector: "public" | "private" | null;
  website: string | null;
  parentId: string | null;
  source: string;
  license: string;
  importedAt: string;
  isDemo: boolean;
};

export type TypeDiplome =
  | "bts"
  | "but"
  | "licence"
  | "licence_pro"
  | "cpge"
  | "dn_made"
  | "deust"
  | "master"
  | "engineering_degree"
  | "school_degree"
  | "rncp_title"
  | "other"
  // C2 v1.2 : spécialisations après un bac + 5 (Q-DAT-06).
  | "specialized_master"
  | "master_of_science"
  | "specialized_engineering_degree";

/**
 * Insertion après le diplôme (table `program_outcomes` de data, source InserSup,
 * C2 v1.1). `portee` = « mention » quand le chiffre vaut pour tous les parcours
 * de la mention, et pas pour ce parcours seul.
 */
export type Insertion = {
  /** % en emploi salarié en France. */
  tauxEmploi: number;
  /** % en emploi stable, parmi ceux qui ont un emploi salarié. */
  tauxStable: number | null;
  moisApres: number;
  diplomes: number | null;
  promotion: number | null;
  portee: "formation" | "mention";
  source: string;
  license: string;
};

/** C2 · table `programs`. */
export type Formation = {
  id: string;
  institutionId: string;
  name: string;
  degreeType: TypeDiplome;
  levelAfterBac: number | null;
  durationYears: number | null;
  admissionPlatform: "parcoursup" | "monmaster" | "direct";
  isSelective: boolean | null;
  capacity: number | null;
  applicants: number | null;
  accessRate: number | null;
  apprenticeship: boolean | null;
  url: string | null;
  source: string;
  license: string;
  importedAt: string;
  isDemo: boolean;
  /** C2 v1.4, pour les filtres de la recherche ; absent (maquette) ou null si inconnu. */
  stateRecognized?: boolean | null;
  /** Coût par an écrit par l'ONISEP (jamais calculé) ; null pour le public (droits d'inscription absents de la base). */
  tuitionPerYear?: number | null;
  hasBoarding?: boolean | null;
  hasStarClass?: boolean | null;
  /** Seulement sur la fiche (masters) ; absent ou null si inconnu. */
  insertion?: Insertion | null;
};

/** Logo ou photo d'un établissement (C1 v1.1, table `institution_media`, Wikimedia Commons). */
export type MediaEtablissement = {
  imageUrl: string;
  /** Page du fichier sur Commons : lien du crédit et de la licence complète. */
  filePage: string;
  author: string | null;
  license: string;
  /** Vrai : afficher « auteur · licence » avec un lien vers `filePage`. */
  attributionRequired: boolean;
  /** Logo déposé comme marque : à afficher tel quel, sans le modifier. */
  trademarked: boolean;
  /** Id de la maison mère dont une composante reprend le logo. */
  inheritedFrom: string | null;
};

/** Ce que la fiche établissement affiche. */
export type FicheEtablissement = {
  etablissement: Etablissement;
  parent: Etablissement | null;
  composantes: Etablissement[];
  formations: Formation[];
  /** Absents si l'établissement n'en a pas (ou si la table n'existe pas encore). */
  logo?: MediaEtablissement | null;
  photo?: MediaEtablissement | null;
};

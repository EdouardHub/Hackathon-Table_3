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
  | "other";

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
};

/** Ce que la fiche établissement affiche. */
export type FicheEtablissement = {
  etablissement: Etablissement;
  parent: Etablissement | null;
  composantes: Etablissement[];
  formations: Formation[];
};

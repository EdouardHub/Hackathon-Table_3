/**
 * MAQUETTE C1/C2 (fictive), en attendant l'échantillon de data dans Supabase.
 * Mêmes identifiants et intitulés que la maquette de reco
 * (src/features/reco/mocks/reco-responses.ts), pour que les liens de
 * /resultats mènent à une fiche. Toutes les lignes ont isDemo = true.
 */
import type { Etablissement, Formation } from "@/lib/data/types";
import type { IdDomaine } from "@/lib/mock/accueil";

const commun = { countryCode: "FR", latitude: null, longitude: null, source: "demo", license: "Données fictives", importedAt: "2026-11-27", isDemo: true };

export const etablissementsMaquette: Etablissement[] = [
  { ...commun, id: "uai-maquette-22", name: "Université de Port-Exemple", shortName: null, city: "Port-Exemple", region: "Bretagne", kind: "university", sector: "public", website: null, parentId: null },
  { ...commun, id: "uai-maquette-01", name: "IUT de Port-Exemple", shortName: null, city: "Port-Exemple", region: "Bretagne", kind: "iut", sector: "public", website: null, parentId: "uai-maquette-22" },
  { ...commun, id: "uai-maquette-02", name: "Université de Ville-Exemple", shortName: null, city: "Ville-Exemple", region: "Pays de la Loire", kind: "university", sector: "public", website: null, parentId: null },
  { ...commun, id: "uai-maquette-03", name: "Lycée Exemple-Centre", shortName: null, city: "Ville-Exemple", region: "Pays de la Loire", kind: "lycee", sector: "public", website: null, parentId: null },
  { ...commun, id: "uai-maquette-04", name: "École d'ingénieurs Exemple", shortName: null, city: "Ville-Exemple", region: "Pays de la Loire", kind: "engineering_school", sector: "private", website: null, parentId: null },
  { ...commun, id: "uai-maquette-11", name: "Lycée Exemple-des-Arts", shortName: null, city: "Ville-Exemple", region: "Pays de la Loire", kind: "lycee", sector: "public", website: null, parentId: null },
  { ...commun, id: "uai-maquette-14", name: "École privée de cinéma Exemple", shortName: null, city: "Ville-Exemple", region: "Pays de la Loire", kind: "art_school", sector: "private", website: null, parentId: null },
  { ...commun, id: "uai-maquette-24", name: "École de commerce Exemple", shortName: null, city: "Ville-Exemple", region: "Pays de la Loire", kind: "business_school", sector: "private", website: null, parentId: null },
];

type FormationCourte = Pick<Formation, "id" | "institutionId" | "name" | "degreeType" | "durationYears" | "admissionPlatform" | "accessRate"> &
  Partial<Formation>;

const formations: FormationCourte[] = [
  { id: "psup-maquette-01", institutionId: "uai-maquette-01", name: "BUT Science des données", degreeType: "but", durationYears: 3, admissionPlatform: "parcoursup", accessRate: 45, capacity: 56, applicants: 1240, apprenticeship: true },
  { id: "psup-maquette-12", institutionId: "uai-maquette-01", name: "BUT Métiers du multimédia et de l'internet (MMI)", degreeType: "but", durationYears: 3, admissionPlatform: "parcoursup", accessRate: 35, capacity: 84, applicants: 2310, apprenticeship: true },
  { id: "psup-maquette-02", institutionId: "uai-maquette-02", name: "Licence MIASHS (mathématiques et informatique appliquées aux sciences humaines et sociales)", degreeType: "licence", durationYears: 3, admissionPlatform: "parcoursup", accessRate: 70, capacity: 180, apprenticeship: false },
  { id: "psup-maquette-05", institutionId: "uai-maquette-02", name: "Licence Mathématiques", degreeType: "licence", durationYears: 3, admissionPlatform: "parcoursup", accessRate: 80, capacity: 220, apprenticeship: false },
  { id: "psup-maquette-13", institutionId: "uai-maquette-02", name: "Licence Cinéma et audiovisuel", degreeType: "licence", durationYears: 3, admissionPlatform: "parcoursup", accessRate: 60, capacity: 120, apprenticeship: false },
  { id: "mm-maquette-21", institutionId: "uai-maquette-02", name: "Master Mathématiques appliquées, statistique, parcours science des données", degreeType: "master", durationYears: 2, admissionPlatform: "monmaster", accessRate: 12, capacity: 30, apprenticeship: true },
  { id: "mm-maquette-23", institutionId: "uai-maquette-02", name: "Master Économétrie, statistiques", degreeType: "master", durationYears: 2, admissionPlatform: "monmaster", accessRate: 25, capacity: 40, apprenticeship: false },
  { id: "psup-maquette-03", institutionId: "uai-maquette-03", name: "CPGE MPSI (mathématiques, physique et sciences de l'ingénieur)", degreeType: "cpge", durationYears: 2, admissionPlatform: "parcoursup", accessRate: 20, capacity: 48, apprenticeship: false },
  { id: "psup-maquette-04", institutionId: "uai-maquette-04", name: "Cycle ingénieur post-bac, parcours data", degreeType: "engineering_degree", durationYears: 5, admissionPlatform: "parcoursup", accessRate: 30, capacity: 90, apprenticeship: true },
  { id: "psup-maquette-11", institutionId: "uai-maquette-11", name: "BTS Métiers de l'audiovisuel, option montage et post-production", degreeType: "bts", durationYears: 2, admissionPlatform: "parcoursup", accessRate: 20, capacity: 15, apprenticeship: false },
  { id: "onisep-maquette-14", institutionId: "uai-maquette-14", name: "Bachelor Réalisation et montage", degreeType: "school_degree", durationYears: 3, admissionPlatform: "direct", accessRate: null },
  { id: "mm-maquette-22", institutionId: "uai-maquette-22", name: "Master Actuariat", degreeType: "master", durationYears: 2, admissionPlatform: "monmaster", accessRate: 9, capacity: 24, apprenticeship: true },
  { id: "onisep-maquette-24", institutionId: "uai-maquette-24", name: "Mastère spécialisé Big data", degreeType: "rncp_title", durationYears: 1, admissionPlatform: "direct", accessRate: null },
];

const NIVEAU_SORTIE: Partial<Record<Formation["degreeType"], number>> = {
  bts: 2, but: 3, licence: 3, cpge: 2, master: 5, engineering_degree: 5, school_degree: 3, rncp_title: 6,
};

export const formationsMaquette: Formation[] = formations.map((f) => ({
  levelAfterBac: NIVEAU_SORTIE[f.degreeType] ?? null,
  isSelective: f.accessRate === null ? null : f.accessRate < 50,
  capacity: null,
  applicants: null,
  apprenticeship: null,
  url: null,
  ...commun,
  ...f,
}));

/**
 * Domaines de chaque formation (fictif). Remplacé plus tard par les étiquettes
 * de la taxonomie C3 (table `program_tags`, reco et data).
 */
export const domainesMaquette: Record<string, IdDomaine[]> = {
  "psup-maquette-01": ["numerique", "sciences"],
  "psup-maquette-12": ["numerique", "arts"],
  "psup-maquette-02": ["sciences", "numerique"],
  "psup-maquette-05": ["sciences"],
  "psup-maquette-13": ["arts"],
  "mm-maquette-21": ["sciences", "numerique"],
  "mm-maquette-23": ["sciences", "commerce"],
  "psup-maquette-03": ["ingenierie", "sciences"],
  "psup-maquette-04": ["ingenierie", "numerique"],
  "psup-maquette-11": ["arts"],
  "onisep-maquette-14": ["arts"],
  "mm-maquette-22": ["sciences", "commerce"],
  "onisep-maquette-24": ["numerique", "commerce"],
};

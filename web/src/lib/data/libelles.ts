import type { Etablissement, Formation, TypeDiplome, TypeEtablissement } from "./types";

export const LIBELLE_TYPE_ETABLISSEMENT: Record<TypeEtablissement, string> = {
  university: "Université",
  engineering_school: "École d'ingénieurs",
  business_school: "École de commerce",
  iut: "IUT",
  ufr: "UFR",
  lycee: "Lycée (BTS, prépas)",
  art_school: "École d'art",
  other: "Établissement",
};

export const LIBELLE_SECTEUR: Record<NonNullable<Etablissement["sector"]>, string> = {
  public: "Public",
  private: "Privé",
};

/** Groupes de l'onglet Formations, dans l'ordre d'affichage. */
export const GROUPES_DIPLOME: { titre: string; types: TypeDiplome[] }[] = [
  { titre: "BTS", types: ["bts"] },
  { titre: "BUT", types: ["but"] },
  { titre: "Classes prépas", types: ["cpge"] },
  { titre: "Licences", types: ["licence", "licence_pro", "deust"] },
  { titre: "Diplômes d'art (DN MADE)", types: ["dn_made"] },
  { titre: "Cycles ingénieur", types: ["engineering_degree"] },
  { titre: "Masters", types: ["master"] },
  {
    titre: "Spécialisations après un bac + 5",
    types: ["specialized_master", "master_of_science", "specialized_engineering_degree"],
  },
  { titre: "Diplômes d'école et titres RNCP", types: ["school_degree", "rncp_title", "other"] },
];

export const LIBELLE_PLATEFORME: Record<Formation["admissionPlatform"], string> = {
  parcoursup: "Parcoursup",
  monmaster: "Mon Master",
  direct: "Candidature auprès de l'école",
};

const nombre = new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 1 });
const date = new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "long", year: "numeric" });

export function formaterDuree(annees: number | null) {
  if (annees === null) return null;
  return `${nombre.format(annees)} an${annees >= 2 ? "s" : ""}`;
}

export function formaterTaux(taux: number | null) {
  return taux === null ? null : `${nombre.format(taux)} %`;
}

export function formaterNombre(n: number | null) {
  return n === null ? null : nombre.format(n);
}

export function formaterDate(iso: string) {
  const d = new Date(`${iso}T12:00:00`);
  return Number.isNaN(d.getTime()) ? iso : date.format(d);
}

export const LIBELLE_DIPLOME: Record<TypeDiplome, string> = {
  bts: "BTS",
  but: "BUT",
  licence: "Licence",
  licence_pro: "Licence pro",
  cpge: "Classe prépa",
  dn_made: "DN MADE",
  deust: "DEUST",
  master: "Master",
  engineering_degree: "Diplôme d'ingénieur",
  school_degree: "Diplôme d'école",
  rncp_title: "Titre RNCP",
  other: "Autre diplôme",
  specialized_master: "Mastère spécialisé",
  master_of_science: "Master of Science (MSc)",
  specialized_engineering_degree: "Diplôme d'ingénieur spécialisé",
};

/**
 * Type de diplôme lu dans la base : une valeur que front ne connaît pas encore devient « other »,
 * pour qu'un nouveau type ajouté par data ne fasse jamais planter la fiche ni la recherche.
 */
export function versTypeDiplome(valeur: string): TypeDiplome {
  return Object.hasOwn(LIBELLE_DIPLOME, valeur) ? (valeur as TypeDiplome) : "other";
}

/** « Bac + 3 » ; `null` → « Niveau non renseigné ». */
export function libelleNiveauSortie(niveau: number | null) {
  return niveau === null || niveau <= 0 ? "Niveau non renseigné" : `Bac + ${niveau}`;
}

/** Ordre d'affichage des types de diplôme à l'intérieur d'un même niveau. */
export const ORDRE_DIPLOMES: TypeDiplome[] = [
  "bts", "but", "deust", "dn_made", "cpge", "licence", "licence_pro", "engineering_degree", "master",
  "master_of_science", "specialized_master", "specialized_engineering_degree", "school_degree", "rncp_title", "other",
];

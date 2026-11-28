/**
 * Les 8 grands domaines de l'accueil et de la recherche, chacun regroupant des
 * domaines ONISEP de la taxonomie C3 (`tags`, niveau `domain`). Chacun des 20
 * domaines ONISEP appartient à exactement un groupe.
 * Les identifiants (`sante`, `numerique`…) sont ceux du paramètre `domaine` de C9.
 */
export type IdDomaine =
  | "sante"
  | "ingenierie"
  | "droit"
  | "commerce"
  | "sciences"
  | "lettres"
  | "arts"
  | "numerique";

export const DOMAINES: { id: IdDomaine; nom: string; onisep: string[] }[] = [
  { id: "sante", nom: "Santé, social & sport", onisep: ["dom.sante-social-sport"] },
  {
    id: "ingenierie",
    nom: "Ingénierie & industrie",
    onisep: [
      "dom.electricite-electronique-robotique",
      "dom.mecanique",
      "dom.construction-architecture-travaux-publics",
      "dom.matieres-premieres-fabrication-industries",
      "dom.environnement-energies-proprete",
    ],
  },
  { id: "droit", nom: "Droit, économie & politique", onisep: ["dom.economie-droit-politique", "dom.armee-securite"] },
  {
    id: "commerce",
    nom: "Commerce & gestion",
    onisep: [
      "dom.commerce-marketing-vente",
      "dom.gestion-des-entreprises-comptabilite",
      "dom.banque-assurances-immobilier",
      "dom.hotellerie-restauration-tourisme",
      "dom.logistique-transport",
    ],
  },
  { id: "sciences", nom: "Sciences & agriculture", onisep: ["dom.sciences", "dom.agriculture-animaux"] },
  {
    id: "lettres",
    nom: "Lettres, langues & sciences humaines",
    onisep: ["dom.lettres-langues-enseignement", "dom.histoire-geographie-psychologie-sociologie"],
  },
  { id: "arts", nom: "Arts, design & audiovisuel", onisep: ["dom.arts-culture-artisanat", "dom.information-communication-audiovisuel"] },
  { id: "numerique", nom: "Informatique & numérique", onisep: ["dom.informatique-internet"] },
];

const GROUPE_PAR_TAG = new Map(DOMAINES.flatMap((d) => d.onisep.map((tag) => [tag, d.id] as const)));

/** Groupe de l'accueil d'une étiquette ONISEP `dom.*`, ou null. */
export function groupeDuTag(tagId: string): IdDomaine | null {
  return GROUPE_PAR_TAG.get(tagId) ?? null;
}

/**
 * Débuts de mots (sans accents) qui signalent un domaine dans un intitulé de formation. Secours seulement :
 * quand les étiquettes ONISEP (C3) n'ont pas pu être lues, la recherche filtre un domaine par ces mots-clés
 * plutôt que de tout afficher (critique impeccable du 28/11).
 */
export const MOTS_CLES_DOMAINE: Record<IdDomaine, string[]> = {
  sante: ["sante", "soin", "infirm", "medec", "medic", "pharma", "kine", "paramedic", "sport", "staps", "social", "sociale", "educat"],
  ingenierie: ["ingenie", "genie", "mecani", "electr", "industri", "batiment", "construction", "energ", "robot", "maintenance", "travaux"],
  droit: ["droit", "juridi", "econom", "politi", "administration", "securite", "notari"],
  commerce: ["commerc", "gestion", "management", "marketing", "vente", "comptab", "banque", "assurance", "immobili", "tourisme", "hotel", "restauration", "logistique", "transport", "business", "finance"],
  sciences: ["science", "math", "physique", "chimie", "biolog", "agri", "agro", "environnement", "geolog", "animal", "statisti"],
  lettres: ["lettre", "langue", "histoire", "geograph", "psycho", "sociolog", "philosoph", "anglais", "enseignement", "meef", "llcer", "lea"],
  arts: ["art", "design", "audiovisuel", "cinema", "musique", "communication", "journalis", "graphi", "mode", "theatre", "photo", "animation"],
  numerique: ["informati", "numerique", "web", "data", "donnees", "reseau", "cyber", "logiciel", "developpe", "digital", "multimedia"],
};

export function estIdDomaine(valeur: string): valeur is IdDomaine {
  return DOMAINES.some((d) => d.id === valeur);
}

/**
 * Les 20 domaines ONISEP de la taxonomie C3 (`tags`, niveau `domain`, mêmes identifiants et libellés que le
 * questionnaire de reco). Servent aux domaines d'intérêt du profil (C6 v3.1, 5 au plus). Source : Onisep (ODbL).
 */
export const DOMAINES_ONISEP = [
  { id: "dom.agriculture-animaux", nom: "Agriculture, animaux" },
  { id: "dom.armee-securite", nom: "Armée, sécurité" },
  { id: "dom.arts-culture-artisanat", nom: "Arts, culture, artisanat" },
  { id: "dom.banque-assurances-immobilier", nom: "Banque, assurances, immobilier" },
  { id: "dom.commerce-marketing-vente", nom: "Commerce, marketing, vente" },
  { id: "dom.construction-architecture-travaux-publics", nom: "Construction, architecture, travaux publics" },
  { id: "dom.economie-droit-politique", nom: "Économie, droit, politique" },
  { id: "dom.electricite-electronique-robotique", nom: "Électricité, électronique, robotique" },
  { id: "dom.environnement-energies-proprete", nom: "Environnement, énergies, propreté" },
  { id: "dom.gestion-des-entreprises-comptabilite", nom: "Gestion des entreprises, comptabilité" },
  { id: "dom.histoire-geographie-psychologie-sociologie", nom: "Histoire-géographie, psychologie, sociologie" },
  { id: "dom.hotellerie-restauration-tourisme", nom: "Hôtellerie-restauration, tourisme" },
  { id: "dom.information-communication-audiovisuel", nom: "Information-communication, audiovisuel" },
  { id: "dom.informatique-internet", nom: "Informatique, Internet" },
  { id: "dom.lettres-langues-enseignement", nom: "Lettres, langues, enseignement" },
  { id: "dom.logistique-transport", nom: "Logistique, transport" },
  { id: "dom.matieres-premieres-fabrication-industries", nom: "Matières premières, fabrication, industries" },
  { id: "dom.mecanique", nom: "Mécanique" },
  { id: "dom.sante-social-sport", nom: "Santé, social, sport" },
  { id: "dom.sciences", nom: "Sciences" },
] as const;

export type IdDomaineOnisep = (typeof DOMAINES_ONISEP)[number]["id"];

export function estIdDomaineOnisep(valeur: string): valeur is IdDomaineOnisep {
  return DOMAINES_ONISEP.some((d) => d.id === valeur);
}

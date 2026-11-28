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

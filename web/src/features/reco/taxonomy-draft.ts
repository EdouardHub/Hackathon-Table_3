/**
 * Liste PROVISOIRE d'étiquettes C3 pour le questionnaire, en attendant la taxonomie
 * complète alignée sur l'ONISEP (T-REC-03). Identifiants de la proposition C3
 * (docs/equipe/reco/contrats-proposition.md) ; ils pourront changer avant validation.
 */
export interface TagOption {
  id: string;
  label: string;
}

/** Les 13 spécialités du bac général. */
export const DRAFT_SPECIALTIES: readonly TagOption[] = [
  { id: "spe.maths", label: "Mathématiques" },
  { id: "spe.physique-chimie", label: "Physique-chimie" },
  { id: "spe.svt", label: "SVT" },
  { id: "spe.nsi", label: "Numérique et sciences informatiques" },
  { id: "spe.si", label: "Sciences de l'ingénieur" },
  { id: "spe.ses", label: "Sciences économiques et sociales" },
  { id: "spe.hggsp", label: "Histoire-géo, géopolitique, sciences po" },
  { id: "spe.hlp", label: "Humanités, littérature, philosophie" },
  { id: "spe.llcer", label: "Langues, littératures et cultures étrangères" },
  { id: "spe.lca", label: "Littérature et langues de l'Antiquité" },
  { id: "spe.arts", label: "Arts" },
  { id: "spe.bio-ecologie", label: "Biologie-écologie" },
  { id: "spe.eppcs", label: "Éducation physique et sportive" },
];

export const DRAFT_DOMAINS: readonly TagOption[] = [
  { id: "dom.sciences", label: "Sciences (maths, physique, chimie)" },
  { id: "dom.numerique", label: "Numérique et informatique" },
  { id: "dom.ingenierie", label: "Ingénierie et industrie" },
  { id: "dom.sante", label: "Santé" },
  { id: "dom.vivant-environnement", label: "Vivant et environnement" },
  { id: "dom.economie-gestion", label: "Économie et gestion" },
  { id: "dom.commerce-marketing", label: "Commerce et marketing" },
  { id: "dom.droit-science-po", label: "Droit et science politique" },
  { id: "dom.lettres-langues", label: "Lettres et langues" },
  { id: "dom.sciences-humaines", label: "Sciences humaines et sociales" },
  { id: "dom.arts-design", label: "Arts et design" },
  { id: "dom.communication-medias", label: "Communication et médias" },
  { id: "dom.education-social", label: "Éducation et social" },
  { id: "dom.sport", label: "Sport" },
  { id: "dom.architecture-btp", label: "Architecture et bâtiment" },
  { id: "dom.tourisme-hotellerie", label: "Tourisme et hôtellerie" },
];

export const DRAFT_SUBJECTS: readonly TagOption[] = [
  { id: "mat.mathematiques", label: "Mathématiques" },
  { id: "mat.statistiques", label: "Statistiques" },
  { id: "mat.informatique", label: "Informatique" },
  { id: "mat.physique", label: "Physique" },
  { id: "mat.chimie", label: "Chimie" },
  { id: "mat.biologie", label: "Biologie" },
  { id: "mat.sciences-de-la-terre", label: "Sciences de la Terre" },
  { id: "mat.electronique", label: "Électronique" },
  { id: "mat.economie", label: "Économie" },
  { id: "mat.gestion", label: "Gestion" },
  { id: "mat.droit", label: "Droit" },
  { id: "mat.histoire", label: "Histoire" },
  { id: "mat.geographie", label: "Géographie" },
  { id: "mat.philosophie", label: "Philosophie" },
  { id: "mat.sociologie", label: "Sociologie" },
  { id: "mat.psychologie", label: "Psychologie" },
  { id: "mat.lettres", label: "Lettres" },
  { id: "mat.langues-etrangeres", label: "Langues étrangères" },
  { id: "mat.arts-plastiques", label: "Arts plastiques" },
  { id: "mat.cinema-audiovisuel", label: "Cinéma et audiovisuel" },
  { id: "mat.musique", label: "Musique" },
  { id: "mat.design", label: "Design" },
  { id: "mat.communication", label: "Communication" },
  { id: "mat.sport", label: "Sport" },
];

export const DRAFT_JOBS: readonly TagOption[] = [
  { id: "met.data-ia", label: "Data et intelligence artificielle" },
  { id: "met.developpement-logiciel", label: "Développement logiciel" },
  { id: "met.finance-actuariat", label: "Finance et actuariat" },
  { id: "met.soin-sante", label: "Soin et santé" },
  { id: "met.recherche", label: "Recherche" },
  { id: "met.enseignement", label: "Enseignement" },
  { id: "met.justice-droit", label: "Justice et droit" },
  { id: "met.industrie-ingenierie", label: "Industrie et ingénierie" },
  { id: "met.audiovisuel-cinema", label: "Audiovisuel et cinéma" },
  { id: "met.art-design", label: "Art et design" },
  { id: "met.commerce-marketing", label: "Commerce et marketing" },
  { id: "met.communication-journalisme", label: "Communication et journalisme" },
  { id: "met.social-humanitaire", label: "Social et humanitaire" },
  { id: "met.environnement-agriculture", label: "Environnement et agriculture" },
  { id: "met.batiment-architecture", label: "Bâtiment et architecture" },
  { id: "met.sport-animation", label: "Sport et animation" },
];

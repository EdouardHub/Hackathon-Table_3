import { ONISEP_DOMAINS, ONISEP_SUBJECTS, type TagOption } from "./taxonomy-onisep";

/**
 * Taxonomie C3 v1 : domaines et sous-domaines ONISEP (fichier généré `taxonomy-onisep.ts`),
 * plus ce que reco ajoute (source « manual ») : spécialités du bac et familles de métiers.
 */
export { ONISEP_ATTRIBUTION, ONISEP_DOMAINS, ONISEP_SUBJECTS, type TagOption } from "./taxonomy-onisep";

/** Les 13 spécialités du bac général (prérequis, pas utilisées dans l'adéquation). */
export const SPECIALTIES: readonly TagOption[] = [
  { id: "spe.maths", label: "Mathématiques", parentId: null },
  { id: "spe.physique-chimie", label: "Physique-chimie", parentId: null },
  { id: "spe.svt", label: "SVT", parentId: null },
  { id: "spe.nsi", label: "Numérique et sciences informatiques", parentId: null },
  { id: "spe.si", label: "Sciences de l'ingénieur", parentId: null },
  { id: "spe.ses", label: "Sciences économiques et sociales", parentId: null },
  { id: "spe.hggsp", label: "Histoire-géo, géopolitique, sciences po", parentId: null },
  { id: "spe.hlp", label: "Humanités, littérature, philosophie", parentId: null },
  { id: "spe.llcer", label: "Langues, littératures et cultures étrangères", parentId: null },
  { id: "spe.lca", label: "Littérature et langues de l'Antiquité", parentId: null },
  { id: "spe.arts", label: "Arts", parentId: null },
  { id: "spe.bio-ecologie", label: "Biologie-écologie", parentId: null },
  { id: "spe.eppcs", label: "Éducation physique et sportive", parentId: null },
];

/** Familles de métiers (l'ONISEP n'a pas de niveau métier dans la taxonomie chargée). */
export const JOBS: readonly TagOption[] = [
  { id: "met.data-ia", label: "Data et intelligence artificielle", parentId: null },
  { id: "met.developpement-logiciel", label: "Développement logiciel", parentId: null },
  { id: "met.finance-actuariat", label: "Finance et actuariat", parentId: null },
  { id: "met.soin-sante", label: "Soin et santé", parentId: null },
  { id: "met.recherche", label: "Recherche", parentId: null },
  { id: "met.enseignement", label: "Enseignement", parentId: null },
  { id: "met.justice-droit", label: "Justice et droit", parentId: null },
  { id: "met.industrie-ingenierie", label: "Industrie et ingénierie", parentId: null },
  { id: "met.audiovisuel-cinema", label: "Audiovisuel et cinéma", parentId: null },
  { id: "met.art-design", label: "Art et design", parentId: null },
  { id: "met.commerce-marketing", label: "Commerce et marketing", parentId: null },
  { id: "met.communication-journalisme", label: "Communication et journalisme", parentId: null },
  { id: "met.social-humanitaire", label: "Social et humanitaire", parentId: null },
  { id: "met.environnement-agriculture", label: "Environnement et agriculture", parentId: null },
  { id: "met.batiment-architecture", label: "Bâtiment et architecture", parentId: null },
  { id: "met.sport-animation", label: "Sport et animation", parentId: null },
  { id: "met.animaux", label: "Soin et élevage des animaux", parentId: null },
];

/** Libellé de toute étiquette C3 connue de reco. */
export const TAG_LABELS: ReadonlyMap<string, string> = new Map(
  [...ONISEP_DOMAINS, ...ONISEP_SUBJECTS, ...SPECIALTIES, ...JOBS].map((tag) => [tag.id, tag.label]),
);

/** Sous-domaines ONISEP des domaines choisis (écran qui suit le choix des domaines). */
export function subjectsOfDomains(domainIds: readonly string[]): TagOption[] {
  return ONISEP_SUBJECTS.filter((subject) => subject.parentId !== null && domainIds.includes(subject.parentId));
}

/** Garde seulement les sous-domaines qui appartiennent encore à un domaine choisi. */
export function keepSubjectsOf(subjectIds: readonly string[], domainIds: readonly string[]): string[] {
  const allowed = new Set(subjectsOfDomains(domainIds).map((subject) => subject.id));
  return subjectIds.filter((id) => allowed.has(id));
}

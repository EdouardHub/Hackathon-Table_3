/**
 * Métiers ONISEP (C3 v1.1, jeu Idéo-Métiers) : types et règles partagés par le questionnaire
 * (navigateur) et le moteur (serveur). Fonctions pures, sans accès à la base.
 */

/** Un métier ONISEP et ses étiquettes (domaines et sous-domaines ONISEP de son indexation). */
export interface OnisepJob {
  /** `tags.id` : 'met.onisep-<numéro>' */
  id: string;
  /** Libellé ONISEP, affiché tel quel */
  label: string;
  /** `job_tags.tag_id` : 'dom.*' ou 'mat.*' */
  tagIds: string[];
}

/** Métiers proposés à l'écran « Quels métiers t'intéressent ? » pour un profil donné. */
export interface JobOptions {
  /** Profil pour lequel la liste a été calculée (parcours, domaines, sous-domaines) : on ne relit qu'après un changement */
  key: string;
  jobs: OnisepJob[];
  /** true tant que la base n'a pas les métiers ONISEP : métiers de maquette, badge « Exemple » */
  isMock: boolean;
  /** true si le LLM a trié la liste (sinon : ordre par nombre de sous-domaines en commun) */
  viaLlm: boolean;
}

export const ONISEP_JOB_PREFIX = "met.onisep-";

/** Vrai pour un métier ONISEP (`met.onisep-*`), faux pour une famille de métiers de reco (`met.data-ia`…). */
export function isOnisepJob(tagId: string): boolean {
  return tagId.startsWith(ONISEP_JOB_PREFIX);
}

/** Clé d'un profil pour la liste des métiers : même parcours, mêmes domaines et sous-domaines = même liste. */
export function jobOptionsKey(track: string, domains: readonly string[], subjects: readonly string[]): string {
  return [track, [...domains].sort().join(","), [...subjects].sort().join(",")].join("|");
}

import { isOnisepJob } from "../jobs";
import type { RecoRequest } from "../types";
import { continuesInHealth } from "./candidates";

/**
 * Profil d'étiquettes pondéré de l'élève : la base du sous-score d'adéquation.
 * Poids par type d'étiquette : un métier visé est le signal le plus précis, un domaine le plus large.
 * Les spécialités (`spe.*`) n'entrent pas dans l'adéquation : elles serviront de prérequis.
 */
export interface ProfileTag {
  id: string;
  weight: number;
  /** true si l'étiquette vient de la phrase de projet (et non d'une réponse cochée) */
  fromProject: boolean;
}

export const TAG_TYPE_WEIGHTS: Readonly<Record<string, number>> = { met: 3, mat: 2, dom: 1 };

function weightOf(tagId: string): number {
  return TAG_TYPE_WEIGHTS[tagId.split(".")[0]] ?? 0;
}

/**
 * Poids d'une étiquette apportée par un métier ONISEP choisi (C3 v1.1) : ses sous-domaines comptent
 * comme un métier visé ; ses domaines, larges, gardent le poids d'un domaine.
 */
function jobTagWeight(tagId: string): number {
  return tagId.startsWith("mat.") ? TAG_TYPE_WEIGHTS.met : weightOf(tagId);
}

/** Étiquettes cochées dans le questionnaire (métiers ONISEP compris, remplacés ensuite par leurs étiquettes). */
export function answeredTags(request: RecoRequest): string[] {
  if (request.track === "master") {
    const { disciplines, specialization, targetJobs } = request.profile;
    return [...disciplines, ...specialization, ...targetJobs];
  }
  const { favoriteSubjects, interestDomains, targetJobs = [] } = request.profile;
  // Continuer en santé (C5 v1.5) : les sous-domaines de la santé comptent comme cochés.
  const health = continuesInHealth(request.profile) ? HEALTH_SUBJECTS : [];
  return [...favoriteSubjects, ...interestDomains, ...targetJobs, ...health];
}

/** Sous-domaines ONISEP (C3) d'une formation de santé : médical, paramédical, santé en général. */
export const HEALTH_SUBJECTS: readonly string[] = ["mat.medical", "mat.paramedical", "mat.sante-generalites"];

/** Métiers ONISEP choisis (`met.onisep-*`), à remplacer par leurs étiquettes (`job_tags`). */
export function onisepJobsOf(request: RecoRequest): string[] {
  return answeredTags(request).filter(isOnisepJob);
}

/**
 * Profil sans doublon. Un métier ONISEP est remplacé par ses étiquettes (`jobTags`) ; sans elles
 * il est ignoré. Une étiquette cochée l'emporte sur la même étiquette tirée du projet, et une
 * étiquette présente plusieurs fois garde son poids le plus fort.
 */
export function buildProfile(
  request: RecoRequest,
  projectTags: readonly string[],
  jobTags: ReadonlyMap<string, readonly string[]> = new Map(),
): ProfileTag[] {
  const byId = new Map<string, ProfileTag>();
  const add = (id: string, weight: number, fromProject: boolean) => {
    const current = byId.get(id);
    if (current === undefined) byId.set(id, { id, weight, fromProject });
    else if (weight > current.weight) byId.set(id, { ...current, weight });
  };
  for (const id of answeredTags(request)) {
    if (isOnisepJob(id)) {
      for (const tagId of jobTags.get(id) ?? []) add(tagId, jobTagWeight(tagId), false);
    } else {
      add(id, weightOf(id), false);
    }
  }
  for (const id of projectTags) {
    if (!byId.has(id)) add(id, weightOf(id), true);
  }
  return [...byId.values()].filter((tag) => tag.weight > 0);
}

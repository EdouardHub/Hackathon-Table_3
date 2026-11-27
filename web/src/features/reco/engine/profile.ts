import type { RecoRequest } from "../types";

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

/** Étiquettes cochées dans le questionnaire. */
export function answeredTags(request: RecoRequest): string[] {
  if (request.track === "master") {
    const { disciplines, specialization, targetJobs } = request.profile;
    return [...disciplines, ...specialization, ...targetJobs];
  }
  const { favoriteSubjects, interestDomains } = request.profile;
  return [...favoriteSubjects, ...interestDomains];
}

/** Profil sans doublon ; une étiquette cochée l'emporte sur la même étiquette tirée du projet. */
export function buildProfile(request: RecoRequest, projectTags: readonly string[]): ProfileTag[] {
  const byId = new Map<string, ProfileTag>();
  for (const id of answeredTags(request)) byId.set(id, { id, weight: weightOf(id), fromProject: false });
  for (const id of projectTags) {
    if (!byId.has(id)) byId.set(id, { id, weight: weightOf(id), fromProject: true });
  }
  return [...byId.values()].filter((tag) => tag.weight > 0);
}

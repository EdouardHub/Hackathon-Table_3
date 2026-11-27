import { ONISEP_SUBJECTS } from "../taxonomy";
import type { TagLink } from "./candidates";
import { tagMatchStrength } from "./keywords";
import type { ProfileTag } from "./profile";
import { normalizeText } from "./text-match";

/**
 * Lecture des candidats par leurs étiquettes ONISEP (`program_tags`, T-REC-19) : une formation
 * entre dans la liste parce que l'ONISEP la range dans un sous-domaine choisi, même si son
 * intitulé et sa description ne contiennent aucun mot-clé, et quelle que soit sa sélectivité.
 */

/** Force d'un lien dans le pré-classement : entière si l'intitulé confirme l'étiquette. */
const CONFIRMED_LINK = 1;
const UNCONFIRMED_LINK = 0.5;

/**
 * Étiquettes du profil qui servent à lire les candidats : les sous-domaines, et les domaines
 * dont aucun sous-domaine n'est choisi (un domaine seul est très large : 3 541 formations pour « Sciences »).
 */
export function retrievalTags(profile: readonly ProfileTag[]): string[] {
  const ids = new Set(profile.map((tag) => tag.id));
  const coveredDomains = new Set(ONISEP_SUBJECTS.filter((subject) => ids.has(subject.id)).map((subject) => subject.parentId));
  return profile
    .filter((tag) => tag.id.startsWith("mat.") || (tag.id.startsWith("dom.") && !coveredDomains.has(tag.id)))
    .map((tag) => tag.id);
}

/**
 * Pré-classe les formations d'après leurs liens, sans charger leur fiche : somme des poids des
 * étiquettes du profil qu'elles portent, en entier si l'intitulé confirme l'étiquette, à moitié sinon.
 * Renvoie les `limit` meilleures (départage stable par identifiant).
 */
export function topTaggedPrograms(links: readonly TagLink[], profile: readonly ProfileTag[], limit: number): string[] {
  const weights = new Map(profile.map((tag) => [tag.id, tag.weight]));
  const normalizedNames = new Map<string, string>();
  const scores = new Map<string, number>();
  for (const link of links) {
    const weight = weights.get(link.tagId) ?? 0;
    if (weight === 0) continue;
    let name = normalizedNames.get(link.programId);
    if (name === undefined) {
      name = normalizeText(link.programName);
      normalizedNames.set(link.programId, name);
    }
    const confirmed = tagMatchStrength(name, "", link.tagId) > 0;
    scores.set(link.programId, (scores.get(link.programId) ?? 0) + weight * (confirmed ? CONFIRMED_LINK : UNCONFIRMED_LINK));
  }
  return [...scores]
    .sort(([idA, scoreA], [idB, scoreB]) => scoreB - scoreA || idA.localeCompare(idB))
    .slice(0, limit)
    .map(([id]) => id);
}

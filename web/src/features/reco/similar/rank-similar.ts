import { decouperIntitule } from "@/lib/data/intitules";
import { tagsInText } from "../engine/keywords";
import { normalizeText } from "../engine/text-match";

/** Étiquette C3 d'une formation et son poids (`program_tags.weight` : 1 = lien ONISEP direct, 0,8 = déduit). */
export interface WeightedTag {
  tagId: string;
  weight: number;
}

/** Formation de départ : celle que l'élève regarde sur la fiche établissement. */
export interface AnchorProgram {
  id: string;
  institutionId: string;
  name: string;
  levelAfterBac: number | null;
  admissionPlatform: "parcoursup" | "monmaster" | "direct";
  degreeType: string;
  region: string | null;
  tags: readonly WeightedTag[];
}

/** Formation candidate, lue avec tout ce que la carte affiche. */
export interface SimilarCandidate {
  id: string;
  institutionId: string;
  institutionName: string;
  city: string | null;
  region: string | null;
  name: string;
  degreeType: string;
  isDemo: boolean;
  tags: readonly WeightedTag[];
}

/** Lien formation ↔ étiquette, avec ce qu'il faut pour regrouper par titre sans charger les formations. */
export interface SimilarTagLink {
  programId: string;
  programName: string;
  institutionId: string;
  region: string | null;
  tagId: string;
  weight: number;
}

/** Un titre de formation (« BUT Science des données ») et la formation qui le représente. */
export interface TitleGroup {
  representativeId: string;
  /** Établissements distincts qui proposent ce titre (hors établissement de départ) */
  institutionCount: number;
  sameName: boolean;
}

/** Une formation proche, telle que l'affiche `<SimilarFormations>`. */
export interface SimilarProgram {
  programId: string;
  institutionId: string;
  institutionName: string;
  city: string | null;
  programName: string;
  degreeType: string;
  isDemo: boolean;
  /** Proximité de 0 à 1 : part des étiquettes en commun (indice de Jaccard pondéré) */
  similarity: number;
  /** Étiquettes en commun avec la formation de départ, de la plus forte à la plus faible */
  sharedTagIds: readonly string[];
  /** Même titre que la formation de départ : la même formation, dans un autre établissement */
  sameName: boolean;
  /** Autres établissements qui proposent ce même titre */
  otherLocationCount: number;
}

/** En dessous, la formation partage trop peu d'étiquettes pour être dite « proche ». */
export const MIN_SIMILARITY = 0.25;
/** Poids d'une étiquette devinée dans l'intitulé (formation de départ sans étiquette ONISEP). */
const GUESSED_TAG_WEIGHT = 0.5;
/** Sous-domaines « (généralités) » de l'ONISEP : `mat.informatique-generalites`, `mat.droit-generalites`… */
const GENERAL_TAG_SUFFIX = "-generalites";
const GENERAL_TAG_FACTOR = 0.5;

type TagPrefix = "mat." | "dom.";

/**
 * Clé de regroupement : le titre affiché sur les cartes, sans parcours ni option
 * (les 6 parcours d'un même master MIASHS ne font qu'une formation proche).
 */
export function titleKey(name: string): string {
  return normalizeText(decouperIntitule(name).titre);
}

/** Repli sans étiquette en base : sous-domaines dont un mot-clé fort figure dans l'intitulé. */
export function anchorTags(anchor: AnchorProgram): readonly WeightedTag[] {
  if (anchor.tags.length > 0) return anchor.tags;
  return tagsInText(anchor.name)
    .filter((tagId) => tagId.startsWith("mat."))
    .map((tagId) => ({ tagId, weight: GUESSED_TAG_WEIGHT }));
}

/**
 * Niveau comparé : les sous-domaines (`mat.*`) quand la formation en a ; sinon les domaines
 * (`dom.*`), trop larges dès qu'un sous-domaine existe (« Sciences » couvre des milliers de formations).
 */
export function comparisonPrefix(tags: readonly WeightedTag[]): TagPrefix | null {
  if (tags.some((tag) => tag.tagId.startsWith("mat."))) return "mat.";
  if (tags.some((tag) => tag.tagId.startsWith("dom."))) return "dom.";
  return null;
}

/**
 * Poids comparés, au niveau choisi. Un sous-domaine « (généralités) » compte à moitié, comme dans
 * l'adéquation du moteur : partagé par des formations très différentes, il rapproche peu.
 */
export function weightsWithPrefix(tags: readonly WeightedTag[], prefix: TagPrefix): ReadonlyMap<string, number> {
  return new Map(
    tags
      .filter((tag) => tag.tagId.startsWith(prefix))
      .map((tag) => [tag.tagId, tag.tagId.endsWith(GENERAL_TAG_SUFFIX) ? tag.weight * GENERAL_TAG_FACTOR : tag.weight]),
  );
}

/** Indice de Jaccard pondéré : somme des minimums ÷ somme des maximums, de 0 (rien en commun) à 1 (identiques). */
export function weightedJaccard(a: ReadonlyMap<string, number>, b: ReadonlyMap<string, number>): number {
  const ids = [...new Set([...a.keys(), ...b.keys()])];
  const shared = ids.reduce((sum, id) => sum + Math.min(a.get(id) ?? 0, b.get(id) ?? 0), 0);
  const union = ids.reduce((sum, id) => sum + Math.max(a.get(id) ?? 0, b.get(id) ?? 0), 0);
  return union === 0 ? 0 : shared / union;
}

interface LinkedProgram {
  id: string;
  name: string;
  institutionId: string;
  region: string | null;
  /** Somme des poids en commun avec la formation de départ */
  coverage: number;
}

interface Group {
  key: string;
  representative: LinkedProgram;
  institutions: ReadonlySet<string>;
}

/** Meilleur représentant d'un titre : le plus de poids en commun, puis la même région, puis l'identifiant. */
function betterRepresentative(a: LinkedProgram, b: LinkedProgram, region: string | null): LinkedProgram {
  if (a.coverage !== b.coverage) return a.coverage > b.coverage ? a : b;
  const aNear = region !== null && a.region === region;
  const bNear = region !== null && b.region === region;
  if (aNear !== bNear) return aNear ? a : b;
  return a.id <= b.id ? a : b;
}

/**
 * Pré-classement sur les seuls liens (sans charger les formations) : regroupe par titre, compte les
 * établissements de chaque titre et garde au plus `limit` titres, les plus couverts d'abord. Le titre de
 * la formation de départ passe toujours. Les liens de l'établissement de départ sont ignorés.
 */
export function groupLinksByTitle(
  links: readonly SimilarTagLink[],
  anchorWeights: ReadonlyMap<string, number>,
  anchor: AnchorProgram,
  limit: number,
): TitleGroup[] {
  const programs = links.reduce((acc, link) => {
    const anchorWeight = anchorWeights.get(link.tagId);
    if (anchorWeight === undefined || link.institutionId === anchor.institutionId) return acc;
    const known = acc.get(link.programId);
    const coverage = (known?.coverage ?? 0) + Math.min(anchorWeight, link.weight);
    const base = known ?? { id: link.programId, name: link.programName, institutionId: link.institutionId, region: link.region };
    return acc.set(link.programId, { ...base, coverage });
  }, new Map<string, LinkedProgram>());

  const groups = [...programs.values()].reduce((acc, program) => {
    const key = titleKey(program.name);
    const group = acc.get(key);
    return acc.set(key, {
      key,
      representative: group ? betterRepresentative(group.representative, program, anchor.region) : program,
      institutions: new Set([...(group?.institutions ?? []), program.institutionId]),
    });
  }, new Map<string, Group>());

  const anchorKey = titleKey(anchor.name);
  return [...groups.values()]
    .sort(
      (a, b) =>
        Number(b.key === anchorKey) - Number(a.key === anchorKey) ||
        b.representative.coverage - a.representative.coverage ||
        b.institutions.size - a.institutions.size ||
        a.key.localeCompare(b.key),
    )
    .slice(0, limit)
    .map((group) => ({
      representativeId: group.representative.id,
      institutionCount: group.institutions.size,
      sameName: group.key === anchorKey,
    }));
}

interface Scored {
  candidate: SimilarCandidate;
  group: TitleGroup;
  similarity: number;
  sharedTagIds: string[];
  sameRegion: boolean;
}

function score(
  candidate: SimilarCandidate,
  group: TitleGroup,
  anchorWeights: ReadonlyMap<string, number>,
  prefix: TagPrefix,
  region: string | null,
): Scored {
  const weights = weightsWithPrefix(candidate.tags, prefix);
  const strength = (id: string) => Math.min(anchorWeights.get(id) ?? 0, weights.get(id) ?? 0);
  const sharedTagIds = [...anchorWeights.keys()].filter((id) => weights.has(id)).sort((a, b) => strength(b) - strength(a));
  return {
    candidate,
    group,
    similarity: weightedJaccard(anchorWeights, weights),
    sharedTagIds,
    sameRegion: region !== null && candidate.region === region,
  };
}

/** La même formation d'abord, puis la plus proche ; à proximité égale, la même région, puis la plus répandue. */
function byProximity(a: Scored, b: Scored): number {
  return (
    Number(b.group.sameName) - Number(a.group.sameName) ||
    b.similarity - a.similarity ||
    Number(b.sameRegion) - Number(a.sameRegion) ||
    b.group.institutionCount - a.group.institutionCount ||
    a.candidate.name.localeCompare(b.candidate.name, "fr")
  );
}

/**
 * Formations proches de la formation de départ : un représentant par titre (`groups`), classés par
 * proximité des étiquettes, au plus `max`. La même formation ailleurs passe toujours ; les autres
 * doivent partager au moins `MIN_SIMILARITY` de leurs étiquettes.
 */
export function rankSimilar(
  anchor: AnchorProgram,
  candidates: readonly SimilarCandidate[],
  groups: readonly TitleGroup[],
  max: number,
): SimilarProgram[] {
  const tags = anchorTags(anchor);
  const prefix = comparisonPrefix(tags);
  if (prefix === null) return [];
  const anchorWeights = weightsWithPrefix(tags, prefix);
  const groupOf = new Map(groups.map((group) => [group.representativeId, group]));

  return candidates
    .flatMap((candidate) => {
      const group = groupOf.get(candidate.id);
      return group && candidate.institutionId !== anchor.institutionId ? [score(candidate, group, anchorWeights, prefix, anchor.region)] : [];
    })
    .filter((scored) => scored.group.sameName || scored.similarity >= MIN_SIMILARITY)
    .sort(byProximity)
    .slice(0, max)
    .map(({ candidate, group, similarity, sharedTagIds }) => ({
      programId: candidate.id,
      institutionId: candidate.institutionId,
      institutionName: candidate.institutionName,
      city: candidate.city,
      programName: candidate.name,
      degreeType: candidate.degreeType,
      isDemo: candidate.isDemo,
      similarity,
      sharedTagIds,
      sameName: group.sameName,
      otherLocationCount: group.institutionCount - 1,
    }));
}

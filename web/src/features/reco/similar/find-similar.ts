import {
  anchorTags,
  comparisonPrefix,
  groupLinksByTitle,
  rankSimilar,
  weightsWithPrefix,
  type AnchorProgram,
  type SimilarCandidate,
  type SimilarProgram,
  type SimilarTagLink,
} from "./rank-similar";

/** Formations proches affichées au plus sous la formation mise en avant. */
export const MAX_SIMILAR = 6;
/** Titres distincts gardés après le pré-classement sur les liens : un représentant chacun, une seule requête. */
const PRERANK_LIMIT = 150;

/** Accès aux données (Supabase en vrai, liste en mémoire dans les tests). */
export interface SimilarRepository {
  findAnchor(programId: string): Promise<AnchorProgram | null>;
  /** Liens des formations comparables (même niveau, même famille de plateforme) qui portent une de ces étiquettes */
  findTagLinks(anchor: AnchorProgram, tagIds: readonly string[]): Promise<SimilarTagLink[]>;
  findCandidates(ids: readonly string[]): Promise<SimilarCandidate[]>;
}

export interface SimilarProgramsResult {
  anchorName: string;
  anchorLevelAfterBac: number | null;
  items: SimilarProgram[];
}

/**
 * Formations proches d'une formation (C2 `programs.id`) dans d'autres établissements.
 * `null` si la formation n'existe pas ; liste vide si rien n'est assez proche.
 */
export async function findSimilarPrograms(
  repository: SimilarRepository,
  programId: string,
  max: number = MAX_SIMILAR,
): Promise<SimilarProgramsResult | null> {
  const anchor = await repository.findAnchor(programId);
  if (anchor === null) return null;
  const result = { anchorName: anchor.name, anchorLevelAfterBac: anchor.levelAfterBac };

  const tags = anchorTags(anchor);
  const prefix = comparisonPrefix(tags);
  if (prefix === null) return { ...result, items: [] };
  const anchorWeights = weightsWithPrefix(tags, prefix);

  const links = await repository.findTagLinks(anchor, [...anchorWeights.keys()]);
  const groups = groupLinksByTitle(links, anchorWeights, anchor, PRERANK_LIMIT);
  const ids = groups.map((group) => group.representativeId);
  const candidates = ids.length > 0 ? await repository.findCandidates(ids) : [];
  return { ...result, items: rankSimilar(anchor, candidates, groups, max) };
}

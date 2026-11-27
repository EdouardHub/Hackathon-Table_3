import type { ProgramLocation, RecoResult } from "../types";
import type { Candidate } from "./candidates";
import { normalizeText } from "./text-match";

/** Autres établissements listés au plus par formation regroupée. */
export const MAX_OTHER_LOCATIONS = 30;

interface Group {
  head: RecoResult;
  others: ProgramLocation[];
  count: number;
}

function toLocation(result: RecoResult, candidate: Candidate | undefined): ProgramLocation {
  return {
    programId: result.programId,
    institutionId: result.institutionId,
    institutionName: result.summary.institutionName,
    city: result.summary.city,
    accessRate: candidate?.accessRate ?? null,
  };
}

/**
 * Regroupe les formations de même intitulé (même BUT dans 26 IUT, par exemple).
 * `ranked` doit être déjà classé : le premier de chaque intitulé devient la carte affichée,
 * les suivants vont dans `otherLocations`, dans l'ordre du classement.
 */
export function groupByProgramName(
  ranked: readonly RecoResult[],
  candidates: ReadonlyMap<string, Candidate>,
): RecoResult[] {
  const groups = new Map<string, Group>();
  for (const result of ranked) {
    const key = normalizeText(result.summary.programName);
    const group = groups.get(key);
    if (group === undefined) {
      groups.set(key, { head: result, others: [], count: 1 });
      continue;
    }
    group.count += 1;
    if (group.others.length < MAX_OTHER_LOCATIONS) {
      group.others.push(toLocation(result, candidates.get(result.programId)));
    }
  }
  return [...groups.values()].map(({ head, others, count }) => ({ ...head, otherLocations: others, locationCount: count }));
}

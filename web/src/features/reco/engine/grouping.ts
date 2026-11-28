import { compareLocations } from "../locations";
import type { ProgramLocation, RecoResult } from "../types";
import type { Candidate } from "./candidates";
import { isFragileAccessRate } from "./subscores";
import { normalizeText } from "./text-match";

/**
 * Autres établissements listés au plus par formation regroupée : tous en pratique (borne de
 * sécurité ; la relecture par intitulé en charge 2 000 au plus pour toute la liste).
 */
export const MAX_OTHER_LOCATIONS = 1000;

interface Group {
  head: RecoResult;
  others: ProgramLocation[];
  count: number;
}

function toLocation(result: RecoResult, candidate: Candidate | undefined): ProgramLocation {
  const accessRate = candidate?.accessRate ?? null;
  // Taux fragile (Q-REC-08) : pas affiché dans la liste, où il se lirait comme comparable aux autres.
  const reliable = accessRate !== null && !isFragileAccessRate(accessRate, candidate?.applicants ?? null);
  return {
    programId: result.programId,
    institutionId: result.institutionId,
    institutionName: result.summary.institutionName,
    city: result.summary.city,
    accessRate: reliable ? accessRate : null,
    filters: result.summary.filters,
  };
}

/**
 * Regroupe les formations de même intitulé (même BUT dans 26 IUT, par exemple).
 * `ranked` doit être déjà classé : le premier de chaque intitulé porte le score de la carte ;
 * les autres vont dans `otherLocations`, **rangés par ville**, sans ordre de mérite (D-REC-04).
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
  return [...groups.values()].map(({ head, others, count }) => ({
    ...head,
    otherLocations: [...others].sort(compareLocations),
    locationCount: count,
  }));
}

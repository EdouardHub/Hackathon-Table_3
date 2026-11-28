import type { FilterFacts, RecoResult } from "./types";

/**
 * Filtres de `/resultats` (proposition « résultats utiles », D-DAT-07, C5 v1.6) : ils retirent vraiment des
 * formations, là où les curseurs réordonnent. Même règle que la recherche de front (`lib/data/recherche.ts`) :
 * un coût ou une reconnaissance inconnus passent ; l'internat, la classe étoilée et l'alternance doivent être sûrs.
 */
export interface ResultFilters {
  publicOnly: boolean;
  apprenticeship: boolean;
  recognized: boolean;
  boarding: boolean;
  starClass: boolean;
  /** Coût maximal par an en euros, `null` = pas de plafond */
  maxCost: number | null;
}

export type BooleanFilter = Exclude<keyof ResultFilters, "maxCost">;

export const BOOLEAN_FILTERS: readonly BooleanFilter[] = ["publicOnly", "apprenticeship", "recognized", "boarding", "starClass"];

export const NO_FILTERS: ResultFilters = {
  publicOnly: false,
  apprenticeship: false,
  recognized: false,
  boarding: false,
  starClass: false,
  maxCost: null,
};

/** Plafonds de coût proposés, comme sur la recherche. */
export const MAX_COSTS = [3000, 5000, 10000] as const;

export function hasActiveFilters(filters: ResultFilters): boolean {
  return filters.maxCost !== null || BOOLEAN_FILTERS.some((key) => filters[key]);
}

/** Une formation (ou un établissement d'une filière) passe les filtres ; sans faits connus, elle ne passe qu'en l'absence de filtre. */
export function passesFilters(facts: FilterFacts | undefined, filters: ResultFilters): boolean {
  if (!hasActiveFilters(filters)) return true;
  if (facts === undefined) return false;
  if (filters.publicOnly && facts.sector !== "public") return false;
  if (filters.apprenticeship && facts.apprenticeship !== true) return false;
  if (filters.recognized && facts.stateRecognized === false) return false;
  if (filters.maxCost !== null && facts.tuitionPerYear !== null && facts.tuitionPerYear > filters.maxCost) return false;
  if (filters.boarding && facts.hasBoarding !== true) return false;
  if (filters.starClass && facts.hasStarClass !== true) return false;
  return true;
}

/** Faits de la formation de la carte et de tous les établissements de sa filière. */
function allFacts(result: RecoResult): (FilterFacts | undefined)[] {
  return [result.summary.filters, ...(result.otherLocations ?? []).map((location) => location.filters)];
}

/** Une carte reste si sa formation passe les filtres, ou au moins un établissement de sa filière. */
export function keepsResult(result: RecoResult, filters: ResultFilters): boolean {
  return allFacts(result).some((facts) => passesFilters(facts, filters));
}

export type AvailableFilters = Record<keyof ResultFilters, boolean>;

/** Un filtre n'est proposé que s'il retirerait au moins une formation de la liste. */
export function availableFilters(results: readonly RecoResult[]): AvailableFilters {
  const facts = results.flatMap(allFacts).filter((fact): fact is FilterFacts => fact !== undefined);
  const some = (test: (fact: FilterFacts) => boolean) => facts.some(test);
  return {
    publicOnly: some((fact) => fact.sector === "public") && some((fact) => fact.sector !== "public"),
    apprenticeship: some((fact) => fact.apprenticeship === true) && some((fact) => fact.apprenticeship !== true),
    recognized: some((fact) => fact.stateRecognized === false),
    boarding: some((fact) => fact.hasBoarding === true) && some((fact) => fact.hasBoarding !== true),
    starClass: some((fact) => fact.hasStarClass === true) && some((fact) => fact.hasStarClass !== true),
    maxCost: some((fact) => fact.tuitionPerYear !== null && fact.tuitionPerYear > MAX_COSTS[0]),
  };
}

import type { ProgramLocation, RecoResult } from "./types";

/**
 * Établissements d'une filière (D-REC-04) : aucun n'est « le meilleur » par défaut. Ils sont rangés
 * par ville, puis par nom, au serveur comme dans le navigateur ; une ville inconnue passe à la fin.
 */
const collator = new Intl.Collator("fr", { sensitivity: "base", numeric: true });

export function compareLocations(a: ProgramLocation, b: ProgramLocation): number {
  if (a.city === null || b.city === null) {
    if (a.city !== b.city) return a.city === null ? 1 : -1;
  } else {
    const byCity = collator.compare(a.city, b.city);
    if (byCity !== 0) return byCity;
  }
  // Même ville et même nom (deux sites) : l'identifiant départage, pour le même ordre partout.
  return collator.compare(a.institutionName, b.institutionName) || a.programId.localeCompare(b.programId);
}

/** Précision du sous-score de sélectivité (millièmes) : le taux retrouvé l'est au dixième de point. */
const SELECTIVITY_PRECISION = 1000;

/**
 * Taux d'accès de l'établissement de la carte, retrouvé depuis son sous-score de sélectivité
 * (1 − taux ÷ 100, C5) ; `null` s'il est inconnu ou fragile, comme dans `otherLocations`.
 */
function headAccessRate(result: RecoResult): number | null {
  const selectivity = result.scores.selectivity;
  if (selectivity === null) return null;
  return Math.round((1 - selectivity) * SELECTIVITY_PRECISION) / (SELECTIVITY_PRECISION / 100);
}

/** Tous les établissements d'une formation regroupée, celui de la carte compris, rangés par ville. */
export function locationsByCity(result: RecoResult): ProgramLocation[] {
  const head: ProgramLocation = {
    programId: result.programId,
    institutionId: result.institutionId,
    institutionName: result.summary.institutionName,
    city: result.summary.city,
    accessRate: headAccessRate(result),
    filters: result.summary.filters,
  };
  return [head, ...(result.otherLocations ?? [])].sort(compareLocations);
}

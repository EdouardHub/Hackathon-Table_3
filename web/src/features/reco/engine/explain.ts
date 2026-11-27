import { DRAFT_DOMAINS, DRAFT_JOBS, DRAFT_SUBJECTS } from "../taxonomy-draft";
import { recoTextes } from "../textes";
import type { Fact, RecoResult } from "../types";
import type { Candidate } from "./candidates";

/**
 * Explication par gabarit : elle ne cite que des données de la base (C1, C2) et les
 * étiquettes que l'élève a lui-même choisies. Jamais de chiffre inventé.
 */

const t = recoTextes.explication;
const TAG_LABELS: ReadonlyMap<string, string> = new Map(
  [...DRAFT_DOMAINS, ...DRAFT_SUBJECTS, ...DRAFT_JOBS].map((tag) => [tag.id, tag.label.toLowerCase()]),
);
const SOURCE_LABELS: Readonly<Record<string, string>> = {
  parcoursup: "Parcoursup",
  monmaster: "Mon Master",
  onisep: "ONISEP",
  mesr: "ministère de l'Enseignement supérieur",
};
/** Seuils de taux d'accès (%) pour qualifier la sélectivité */
const VERY_SELECTIVE_BELOW = 30;
const SELECTIVE_BELOW = 60;

const percentFormat = new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 1 });

function selectivityPhrase(accessRate: number): string {
  if (accessRate < VERY_SELECTIVE_BELOW) return t.tresSelective;
  if (accessRate < SELECTIVE_BELOW) return t.selective;
  return t.accessible;
}

export function buildExplanation(candidate: Candidate, matchedTagIds: readonly string[]): RecoResult["explanation"] {
  const source = `${SOURCE_LABELS[candidate.source] ?? candidate.source} (${candidate.license})`;
  const labels = matchedTagIds.map((id) => TAG_LABELS.get(id)).filter((label): label is string => label !== undefined);
  const parts = [labels.length > 0 ? t.enLien(labels.join(", ")) : t.horsSujet];
  const facts: Fact[] = [];

  if (candidate.accessRate !== null) {
    parts.push(selectivityPhrase(candidate.accessRate));
    facts.push({ field: "access_rate", value: t.pourcentage(percentFormat.format(candidate.accessRate)), source });
  }
  if (candidate.sector !== null) {
    parts.push(candidate.sector === "public" ? t.public : t.prive);
    facts.push({ field: "sector", value: candidate.sector === "public" ? t.secteurPublic : t.secteurPrive, source });
  }
  if (candidate.durationYears !== null) {
    facts.push({ field: "duration_years", value: recoTextes.resultats.annees(candidate.durationYears), source });
  }
  return { text: parts.join(" "), source: "template", facts };
}

import { ONISEP_ATTRIBUTION, ONISEP_SUBJECTS, TAG_LABELS } from "../taxonomy";
import { recoTextes } from "../textes";
import type { Fact, RecoResult } from "../types";
import type { Candidate, ProgramOutcome } from "./candidates";
import type { PathwayReason } from "./pathways";
import type { PrerequisiteGap } from "./prerequisites";
import { isFragileAccessRate } from "./subscores";

/**
 * Explication par gabarit : elle ne cite que des données de la base (C1, C2) et les
 * étiquettes que l'élève a lui-même choisies. Jamais de chiffre inventé.
 */

const t = recoTextes.explication;
/** Étiquettes ONISEP (domaines `dom.*`, sous-domaines `mat.*`) : mention « Source : Onisep » obligatoire. */
function isOnisepTag(tagId: string): boolean {
  return tagId.startsWith("dom.") || tagId.startsWith("mat.");
}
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
const LABEL_SEPARATOR = " · ";

function selectivityPhrase(accessRate: number): string {
  if (accessRate < VERY_SELECTIVE_BELOW) return t.tresSelective;
  if (accessRate < SELECTIVE_BELOW) return t.selective;
  return t.accessible;
}

/** Phrase de la carte quand la formation recrute surtout d'autres bacs (T-REC-22). */
function prerequisitePhrase(gap: PrerequisiteGap): string {
  if (gap.kind === "generalTrack") return t.cursusBacGeneral;
  if (gap.kind === "technologicalTrack") return t.prepaBacTechno;
  if (gap.kind === "engineering") return t.ingenieurBacPro;
  return t.intituleViseBacs(gap.targeted.map((bac) => t.bacs[bac]).join(t.ou));
}

/** Ligne « Insertion » (C2 v1.1, libellés convenus avec data) : jamais de chiffre sans sa source. */
function outcomeFact(outcome: ProgramOutcome): Fact {
  const format = (value: number) => percentFormat.format(value);
  const stable = outcome.stableEmploymentRate === null ? "" : t.dontStable(format(outcome.stableEmploymentRate));
  const scope = outcome.scope === "mention" ? t.toutesParcours : "";
  const cohort = outcome.cohortYear === null ? "" : t.promotion(outcome.cohortYear);
  return {
    field: "employment_rate",
    value: `${t.emploiSalarie(format(outcome.employmentRate))}${stable}${scope}`,
    source: `InserSup${cohort} (${outcome.license})`,
  };
}

/** Phrases tenant à la voie : ce que prépare une prépa, la voie demandée, les spécialités conseillées. */
function pathwayPhrases(reason: PathwayReason): string[] {
  if (reason.kind === "stated") return [t.voieIndiquee(recoTextes.options.pathway[reason.pathway])];
  const specialties = { recommended: [t.specialitesConseillees], other: [t.specialitesAutres], unknown: [] }[reason.specialties];
  return [t.prepa[reason.family], ...(reason.stated ? [t.voieDemandee] : []), ...specialties];
}

/** Taux d'accès fiables d'une filière (les taux fragiles ne sont ni qualifiés ni comparés, Q-REC-08). */
function reliableAccessRates(members: readonly Candidate[]): number[] {
  return members
    .filter((member) => member.accessRate !== null && !isFragileAccessRate(member.accessRate, member.applicants))
    .map((member) => member.accessRate as number);
}

interface WhereFacts {
  parts: string[];
  facts: Fact[];
}

/**
 * Faits d'une filière proposée par plusieurs établissements (D-REC-04) : la carte ne met aucun
 * établissement en avant, donc pas le taux d'accès ni le statut d'un seul lycée, mais leur fourchette.
 */
function groupFacts(members: readonly Candidate[], source: string): WhereFacts {
  const parts: string[] = [];
  const facts: Fact[] = [];
  const rates = reliableAccessRates(members);
  if (rates.length > 0) {
    const low = percentFormat.format(Math.min(...rates));
    const high = percentFormat.format(Math.max(...rates));
    facts.push({ field: "access_rate", value: low === high ? t.pourcentage(low) : t.fourchetteTaux(low, high), source });
  }
  const sectors = new Set(members.flatMap((member) => (member.sector === null ? [] : [member.sector])));
  if (sectors.size === 1) {
    const isPublic = sectors.has("public");
    parts.push(isPublic ? t.public : t.prive);
    facts.push({ field: "sector", value: isPublic ? t.secteurPublic : t.secteurPrive, source });
  } else if (sectors.size > 1) {
    facts.push({ field: "sector", value: t.secteurMixte, source });
  }
  return { parts, facts };
}

/** Taux d'accès et statut d'un seul établissement (formation proposée à un seul endroit). */
function institutionFacts(candidate: Candidate, source: string): WhereFacts {
  const parts: string[] = [];
  const facts: Fact[] = [];
  if (candidate.accessRate !== null) {
    // Taux fragile (moins de 5 propositions, Q-REC-08) : affiché, mais pas qualifié.
    const fragile = isFragileAccessRate(candidate.accessRate, candidate.applicants);
    parts.push(fragile ? t.tauxFragile : selectivityPhrase(candidate.accessRate));
    const value = candidate.accessRate === 0 ? t.aucuneProposition : t.pourcentage(percentFormat.format(candidate.accessRate));
    facts.push({ field: "access_rate", value, source });
  }
  if (candidate.sector !== null) {
    parts.push(candidate.sector === "public" ? t.public : t.prive);
    facts.push({ field: "sector", value: candidate.sector === "public" ? t.secteurPublic : t.secteurPrive, source });
  }
  return { parts, facts };
}

/**
 * `group` : tous les établissements qui proposent la formation (elle comprise) quand elle est
 * regroupée ; la carte parle alors de la filière, pas d'un établissement (D-REC-04).
 */
export function buildExplanation(
  candidate: Candidate,
  matchedTagIds: readonly string[],
  gap: PrerequisiteGap | null = null,
  outcome: ProgramOutcome | null = null,
  pathwayReason: PathwayReason | null = null,
  group: readonly Candidate[] | null = null,
): RecoResult["explanation"] {
  const source = `${SOURCE_LABELS[candidate.source] ?? candidate.source} (${candidate.license})`;
  // Un domaine n'est pas cité quand l'un de ses sous-domaines l'est déjà (plus précis).
  const citedParents = new Set(
    ONISEP_SUBJECTS.filter((subject) => matchedTagIds.includes(subject.id)).map((subject) => subject.parentId),
  );
  const cited = matchedTagIds.filter((id) => !citedParents.has(id));
  // Libellés tels quels, majuscule comprise : la phrase et la ligne « Domaines » les écrivent pareil.
  const labelOf = (id: string) => TAG_LABELS.get(id);
  // Les libellés ONISEP contiennent des virgules (« Informatique, Internet ») : séparateur « · ».
  const join = (ids: readonly string[]) =>
    ids.map(labelOf).filter((label): label is string => label !== undefined).join(LABEL_SEPARATOR);
  // Une prépa retenue pour sa destination n'est pas « hors sujet », même sans étiquette citée.
  const topic = cited.length > 0 ? [t.enLien(join(cited))] : pathwayReason !== null ? [] : [t.horsSujet];
  const parts = [...topic, ...(pathwayReason !== null ? pathwayPhrases(pathwayReason) : [])];
  if (gap !== null) parts.push(prerequisitePhrase(gap));
  const facts: Fact[] = [];

  const onisepCited = cited.filter(isOnisepTag);
  if (onisepCited.length > 0) {
    facts.push({ field: "onisep_tags", value: join(onisepCited), source: ONISEP_ATTRIBUTION });
  }

  const isGroup = group !== null && group.length > 1;
  const where = isGroup ? groupFacts(group, source) : institutionFacts(candidate, source);
  parts.push(...where.parts);
  facts.push(...where.facts.filter((fact) => fact.field === "access_rate"));
  // L'insertion est celle d'une formation précise : pas sur une carte de filière.
  if (outcome !== null && !isGroup) facts.push(outcomeFact(outcome));
  facts.push(...where.facts.filter((fact) => fact.field !== "access_rate"));
  if (candidate.durationYears !== null) {
    facts.push({ field: "duration_years", value: recoTextes.resultats.annees(candidate.durationYears), source });
  }
  return { text: parts.join(" "), source: "template", facts };
}

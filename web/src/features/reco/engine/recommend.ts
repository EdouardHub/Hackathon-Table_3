import { rankResults, weightsForFormat } from "../scoring";
import { recoTextes } from "../textes";
import type { RecoRequest, RecoResponse, RecoResult, Relaxation, Weights } from "../types";
import { scopeFor, type Candidate, type ProgramOutcome, type ProgramRepository, type ProgramScope } from "./candidates";
import { buildExplanation } from "./explain";
import { groupByProgramName } from "./grouping";
import { keywordsForTags, tagsInText } from "./keywords";
import { buildProfile, onisepJobsOf, type ProfileTag } from "./profile";
import { scoreCandidate } from "./subscores";
import { retrievalTags, topTaggedPrograms } from "./tag-candidates";

/** Nombre maximal de formations distinctes renvoyées (contrat C5). */
export const MAX_RESULTS = 50;
/** En dessous de ce nombre de formations distinctes, on élargit à des formations moins proches. */
export const MIN_RESULTS = 5;
/** Formations lues dans la base quand on filtre par mots-clés (borne de sécurité). */
const CANDIDATE_LIMIT = 800;
/** Formations lues par leurs étiquettes ONISEP, les mieux pré-classées (4 requêtes de 150). */
const TAG_CANDIDATE_LIMIT = 600;
/** Formations lues sans filtre de contenu, pour élargir. */
const RELAXATION_LIMIT = 50;
/** Établissements lus au plus pour compléter les formations affichées (même intitulé). */
const LOCATION_LIMIT = 2000;

const messages = recoTextes.elargissements;

/** Étiquettes tirées de la phrase de projet par le LLM, avec le modèle utilisé. */
export interface ProjectInterpretation {
  tags: string[];
  model: string;
}

/**
 * Interprète la phrase de projet ; `null` si le LLM est indisponible.
 * Injecté par la route et la page : le moteur reste testable sans réseau.
 */
export type ProjectInterpreter = (project: string) => Promise<ProjectInterpretation | null>;

interface Scored {
  candidate: Candidate;
  result: RecoResult;
}

/** Données annexes, communes à toutes les formations d'une recommandation. */
interface Annexes {
  /** Insertion à 18 mois par formation (masters, C2 v1.1) */
  outcomes: ReadonlyMap<string, ProgramOutcome>;
}

function toResult(candidate: Candidate, profile: readonly ProfileTag[], request: RecoRequest, annexes: Annexes): RecoResult {
  const bacType = request.track === "post_bac" ? request.profile.bacType : null;
  const outcome = annexes.outcomes.get(candidate.id) ?? null;
  const { scores, matchedTagIds, gap } = scoreCandidate(candidate, profile, { format: request.profile.format, bacType, outcome });
  return {
    programId: candidate.id,
    institutionId: candidate.institutionId,
    summary: {
      programName: candidate.name,
      institutionName: candidate.institutionName,
      city: candidate.city,
      degreeType: candidate.degreeType,
      durationYears: candidate.durationYears,
      admissionPlatform: candidate.admissionPlatform,
    },
    scores,
    totalScore: 0, // calculé par rankResults avec les poids de la réponse
    explanation: buildExplanation(candidate, matchedTagIds, gap, outcome),
  };
}

function scoreAll(
  candidates: readonly Candidate[],
  profile: readonly ProfileTag[],
  request: RecoRequest,
  annexes: Annexes,
): Scored[] {
  return candidates.map((candidate) => ({ candidate, result: toResult(candidate, profile, request, annexes) }));
}

/** Classe, puis regroupe les formations de même intitulé (la mieux classée représente le groupe). */
function rankAndGroup(scored: readonly Scored[], weights: Weights): RecoResult[] {
  const candidatesById = new Map(scored.map(({ candidate }) => [candidate.id, candidate]));
  return groupByProgramName(rankResults(scored.map(({ result }) => result), weights), candidatesById);
}

/**
 * Candidats du profil, lus de deux façons complémentaires : par mots-clés (intitulé, description ;
 * seule voie pour les métiers et les formations sans étiquette) et par étiquettes ONISEP
 * (`program_tags`), pré-classées sur leurs liens puis chargées par identifiant.
 */
async function findProfileCandidates(
  repository: ProgramRepository,
  scope: ProgramScope,
  profile: readonly ProfileTag[],
  keywords: readonly string[],
): Promise<Candidate[]> {
  const [byKeywords, links] = await Promise.all([
    keywords.length > 0 ? repository.findCandidates({ scope, keywords, limit: CANDIDATE_LIMIT }) : Promise.resolve([]),
    // Les étiquettes enrichissent la liste ; si leur lecture échoue, les mots-clés suffisent.
    repository.findTagLinks({ scope, tagIds: retrievalTags(profile) }).catch((error: unknown) => {
      console.error("[reco] lecture des étiquettes impossible, mots-clés seuls :", error instanceof Error ? error.message : error);
      return [];
    }),
  ]);
  const known = new Set(byKeywords.map((candidate) => candidate.id));
  const ids = topTaggedPrograms(links, profile, TAG_CANDIDATE_LIMIT).filter((id) => !known.has(id));
  const byTags = ids.length > 0 ? await repository.findCandidates({ scope, keywords: [], ids, limit: ids.length }) : [];
  return [...byKeywords, ...byTags];
}

function interpretedProfile(profile: readonly ProfileTag[], viaLlm: boolean): RecoResponse["interpretedProfile"] {
  const byType = (prefix: string) => profile.filter((tag) => tag.id.startsWith(`${prefix}.`)).map((tag) => tag.id);
  return { domains: byType("dom"), subjects: byType("mat"), jobs: byType("met"), viaLlm };
}

/**
 * Recommandation C5 : profil d'étiquettes → formations candidates (filtrées dans la base) →
 * sous-scores → classement pondéré → regroupement par intitulé → élargissement si moins
 * de 5 formations distinctes.
 */
export async function recommend(
  request: RecoRequest,
  repository: ProgramRepository,
  interpreter?: ProjectInterpreter,
): Promise<RecoResponse> {
  const startedAt = Date.now();
  const llm = request.project && interpreter ? await interpreter(request.project) : null;
  // Les mots-clés forts restent ajoutés : un mot explicite (« data ») est repéré même si le LLM l'omet.
  const projectTags = request.project ? [...new Set([...(llm?.tags ?? []), ...tagsInText(request.project)])] : [];
  // Métiers ONISEP choisis (C3 v1.1) : remplacés par leurs étiquettes dans le profil.
  const jobIds = onisepJobsOf(request);
  const jobTags = jobIds.length > 0 ? await repository.findJobTags(jobIds) : new Map<string, string[]>();
  const profile = buildProfile(request, projectTags, jobTags);
  const weights: Weights = { ...weightsForFormat(request.profile.format), ...request.weights };
  const relaxations: Relaxation[] = [];
  const keywords = keywordsForTags(profile.map((tag) => tag.id));
  const scope = scopeFor(request);

  // L'insertion ne concerne que les masters : pas de lecture pour le parcours post-bac.
  const [candidates, outcomes] = await Promise.all([
    findProfileCandidates(repository, scope, profile, keywords),
    request.track === "master" ? repository.findOutcomes() : Promise.resolve(new Map<string, ProgramOutcome>()),
  ]);
  const annexes: Annexes = { outcomes };
  let scored = scoreAll(candidates, profile, request, annexes)
    .filter(({ result }) => (result.scores.fit ?? 0) > 0);
  let groups = rankAndGroup(scored, weights);

  if (groups.length < MIN_RESULTS) {
    const known = new Set(scored.map(({ candidate }) => candidate.id));
    const extraCandidates = (await repository.findCandidates({ scope, keywords: [], limit: RELAXATION_LIMIT }))
      .filter((candidate) => !known.has(candidate.id));
    scored = [...scored, ...scoreAll(extraCandidates, profile, request, annexes)];
    groups = rankAndGroup(scored, weights);
    if (groups.length === 0 && scope === "post_master") {
      relaxations.push({ criterion: "domain", message: messages.specialisationsIndisponibles });
    } else if (groups.length === 0 && (scope === "master" || scope === "after_m1")) {
      relaxations.push({ criterion: "domain", message: messages.masterIndisponible });
    } else if (extraCandidates.length > 0) {
      const message = scope === "post_master" ? messages.peuDeSpecialisations : profile.length === 0 ? messages.sansInterets : messages.peuDeResultats;
      relaxations.push({ criterion: "domain", message });
    }
  }

  // La limite de lecture a pu couper des établissements : on relit, par intitulé exact,
  // tous ceux des formations affichées, pour des listes « Aussi proposée dans… » complètes.
  const shownNames = groups.slice(0, MAX_RESULTS).map((group) => group.summary.programName);
  if (shownNames.length > 0) {
    const known = new Set(scored.map(({ candidate }) => candidate.id));
    const sameNames = (await repository.findCandidates({ scope, keywords: [], names: shownNames, limit: LOCATION_LIMIT }))
      .filter((candidate) => !known.has(candidate.id));
    scored = [...scored, ...scoreAll(sameNames, profile, request, annexes)];
    groups = rankAndGroup(scored, weights);
  }

  return {
    interpretedProfile: interpretedProfile(profile, llm !== null),
    weights,
    relaxations,
    // Reclassée seule, comme le fera le navigateur (médianes calculées sur cette liste) : même ordre des deux côtés.
    // Les 50 ont été choisies avec les médianes de tous les candidats : écart possible près du 50e, sans effet visible.
    results: rankResults(groups.slice(0, MAX_RESULTS), weights),
    meta: { model: llm?.model ?? null, durationMs: Date.now() - startedAt, version: 1, isMock: false },
  };
}

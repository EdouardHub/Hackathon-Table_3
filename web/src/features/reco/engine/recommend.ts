import { rankResults, weightsForFormat } from "../scoring";
import { recoTextes } from "../textes";
import type { Pathway, PostBacProfile, RecoRequest, RecoResponse, RecoResult, Relaxation, Weights } from "../types";
import { continuesInHealth, scopeFor, type Candidate, type ProgramOutcome, type ProgramRepository, type ProgramScope } from "./candidates";
import { buildExplanation } from "./explain";
import { groupByProgramName } from "./grouping";
import { keywordsForTags, tagsInText } from "./keywords";
import { effectiveEntryLevel, isReachable, pathwaysInText, profileFamilies, wantsCpge, type PathwayContext, type PathwayReason } from "./pathways";
import type { PrerequisiteGap } from "./prerequisites";
import { HEALTH_SUBJECTS, buildProfile, onisepJobsOf, type ProfileTag } from "./profile";
import { scoreCandidate } from "./subscores";
import { retrievalTags, topTaggedPrograms } from "./tag-candidates";
import { normalizeText } from "./text-match";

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
/**
 * Prépas lues quand la voie prépa est demandée ou plausible : toutes (986 sur Parcoursup, avec un taux
 * d'accès, et une soixantaine d'autres, lues à part), et non plus les 400 plus sélectives (D-REC-04).
 * 1 000 = nombre maximal de lignes par requête Supabase.
 */
const CPGE_LIMIT = 1000;

const messages = recoTextes.elargissements;

/** Étiquettes (et voies, C5 v1.4) tirées de la phrase de projet par le LLM, avec le modèle utilisé. */
export interface ProjectInterpretation {
  tags: string[];
  /** Voies dites dans la phrase (« prépa puis école d'ingénieur » → `cpge`) ; absent dans les anciens caches */
  pathways?: Pathway[];
  model: string;
}

/**
 * Interprète la phrase de projet ; `null` si le LLM est indisponible.
 * Injecté par la route et la page : le moteur reste testable sans réseau.
 */
export type ProjectInterpreter = (project: string) => Promise<ProjectInterpretation | null>;

/** Ce qui sert à réécrire l'explication d'une formation quand elle devient une carte de filière. */
interface ExplanationInputs {
  matchedTagIds: string[];
  gap: PrerequisiteGap | null;
  outcome: ProgramOutcome | null;
  pathwayReason: PathwayReason | null;
}

interface Scored {
  candidate: Candidate;
  result: RecoResult;
  inputs: ExplanationInputs;
}

/** Données annexes, communes à toutes les formations d'une recommandation. */
interface Annexes {
  /** Insertion à 18 mois par formation (masters, C2 v1.1) */
  outcomes: ReadonlyMap<string, ProgramOutcome>;
  /** Voies de l'élève (C5 v1.4) ; `null` pour le parcours master */
  pathway: PathwayContext | null;
  /** Niveau post-bac de l'élève : une formation qui recrute plus haut n'est pas proposée ; `null` en master */
  postBacLevel: PostBacProfile["currentLevel"] | null;
  /** Continuer en santé (C5 v1.5) : seulement les formations de santé, sans le PASS */
  healthOnly: boolean;
}

function toScored(candidate: Candidate, profile: readonly ProfileTag[], request: RecoRequest, annexes: Annexes): Scored {
  const bacType = request.track === "post_bac" ? request.profile.bacType : null;
  const outcome = annexes.outcomes.get(candidate.id) ?? null;
  const { scores, matchedTagIds, gap, pathwayReason } = scoreCandidate(candidate, profile, {
    format: request.profile.format,
    bacType,
    outcome,
    pathway: annexes.pathway,
  });
  const result: RecoResult = {
    programId: candidate.id,
    institutionId: candidate.institutionId,
    summary: {
      programName: candidate.name,
      institutionName: candidate.institutionName,
      city: candidate.city,
      degreeType: candidate.degreeType,
      durationYears: candidate.durationYears,
      admissionPlatform: candidate.admissionPlatform,
      filters: {
        sector: candidate.sector,
        apprenticeship: candidate.apprenticeship,
        stateRecognized: candidate.stateRecognized,
        tuitionPerYear: candidate.tuitionPerYear,
        hasBoarding: candidate.hasBoarding,
        hasStarClass: candidate.hasStarClass,
      },
    },
    scores,
    totalScore: 0, // calculé par rankResults avec les poids de la réponse
    explanation: buildExplanation(candidate, matchedTagIds, gap, outcome, pathwayReason),
  };
  return { candidate, result, inputs: { matchedTagIds, gap, outcome, pathwayReason } };
}

/**
 * Sous-scores des formations accessibles : une école post-prépa (niveau d'entrée bac + 2) n'est pas
 * proposée à un lycéen comme si elle s'ouvrait après le bac (T-REC-27).
 */
function scoreAll(
  candidates: readonly Candidate[],
  profile: readonly ProfileTag[],
  request: RecoRequest,
  annexes: Annexes,
): Scored[] {
  const { postBacLevel } = annexes;
  return candidates
    .filter((candidate) => postBacLevel === null || isReachable(candidate, postBacLevel))
    .map((candidate) => toScored(candidate, profile, request, annexes))
    .filter((scored) => !annexes.healthOnly || isHealthContinuation(scored));
}

/** Le PASS ne se refait pas : on ne le propose pas à qui continue en santé. */
const PASS_NAME = /\bpass\b|acces specifique sante/;

/** Recrutement au plus après un an d'études (PASS, LAS) : pas les écoles qui recrutent à bac + 2. */
const HEALTH_MAX_ENTRY_LEVEL = 1;

/** Intitulé d'ingénierie (« ingénieur », « ingénierie ») : écarté de « continuer en santé ». */
const ENGINEERING_NAME = /ingenie/;

/** Formation de santé (sous-domaine médical, paramédical ou santé en général), hors PASS, qui recrute au plus à bac + 1. */
function isHealthContinuation({ candidate, inputs }: Scored): boolean {
  const name = normalizeText(candidate.name);
  const entry = effectiveEntryLevel(candidate, name);
  return (
    inputs.matchedTagIds.some((id) => HEALTH_SUBJECTS.includes(id)) &&
    !PASS_NAME.test(name) &&
    // Continuer en santé, ce n'est pas partir en ingénierie (cycles préparatoires, CMI, écoles d'ingénieurs).
    candidate.degreeType !== "engineering_degree" &&
    !ENGINEERING_NAME.test(name) &&
    (entry === null || entry <= HEALTH_MAX_ENTRY_LEVEL)
  );
}

/**
 * Carte de filière (D-REC-04) : l'explication parle de la formation dans tous ses établissements
 * (fourchette des taux d'accès, statut), pas de celui qui porte le score de la carte.
 */
function withGroupExplanation(group: RecoResult, byId: ReadonlyMap<string, Scored>): RecoResult {
  const head = byId.get(group.programId);
  if (head === undefined || (group.locationCount ?? 1) <= 1) return group;
  const members = [head, ...(group.otherLocations ?? []).flatMap((location) => byId.get(location.programId) ?? [])];
  const { matchedTagIds, gap, outcome, pathwayReason } = head.inputs;
  const candidates = members.map((member) => member.candidate);
  return { ...group, explanation: buildExplanation(head.candidate, matchedTagIds, gap, outcome, pathwayReason, candidates) };
}

/** Classe, puis regroupe les formations de même intitulé (la mieux classée porte le score du groupe). */
function rankAndGroup(scored: readonly Scored[], weights: Weights): RecoResult[] {
  const byId = new Map(scored.map((entry) => [entry.candidate.id, entry]));
  const candidatesById = new Map(scored.map(({ candidate }) => [candidate.id, candidate]));
  return groupByProgramName(rankResults(scored.map(({ result }) => result), weights), candidatesById).map((group) =>
    withGroupExplanation(group, byId),
  );
}

/**
 * Candidats du profil, lus de deux façons complémentaires : par mots-clés (intitulé, description ;
 * seule voie pour les métiers et les formations sans étiquette) et par étiquettes ONISEP
 * (`program_tags`), pré-classées sur leurs liens puis chargées par identifiant.
 */
/** Attente avant de relancer une lecture de la base qui a échoué. */
const RETRY_DELAY_MS = 300;

/**
 * Une lecture de la base qui échoue est relancée une fois : quand la base est chargée, une requête
 * dépasse parfois le délai de 3 s, et sans relance la liste perdait sans bruit ses formations
 * étiquetées (ou la page affichait « indisponible »).
 */
async function retriedOnce<T>(read: () => Promise<T>): Promise<T> {
  try {
    return await read();
  } catch (error: unknown) {
    console.warn("[reco] lecture de la base relancée :", error instanceof Error ? error.message : error);
    await new Promise((resolve) => setTimeout(resolve, RETRY_DELAY_MS));
    return read();
  }
}

async function findProfileCandidates(
  repository: ProgramRepository,
  scope: ProgramScope,
  profile: readonly ProfileTag[],
  keywords: readonly string[],
  withCpge: boolean,
): Promise<Candidate[]> {
  const [byKeywords, links, cpge] = await Promise.all([
    keywords.length > 0 ? retriedOnce(() => repository.findCandidates({ scope, keywords, limit: CANDIDATE_LIMIT })) : Promise.resolve([]),
    // Les étiquettes enrichissent la liste ; si leur lecture échoue deux fois, les mots-clés suffisent.
    retriedOnce(() => repository.findTagLinks({ scope, tagIds: retrievalTags(profile) })).catch((error: unknown) => {
      console.error("[reco] lecture des étiquettes impossible, mots-clés seuls :", error instanceof Error ? error.message : error);
      return [];
    }),
    // Les prépas n'ont pas les mots du projet dans leur intitulé (« CPGE - MPSI ») : lues à part (T-REC-27).
    withCpge
      ? retriedOnce(() => repository.findCandidates({ scope, keywords: [], degreeTypes: ["cpge"], limit: CPGE_LIMIT }))
      : Promise.resolve([]),
  ]);
  const known = new Set(byKeywords.map((candidate) => candidate.id));
  const ids = topTaggedPrograms(links, profile, TAG_CANDIDATE_LIMIT).filter((id) => !known.has(id));
  const byTags = ids.length > 0 ? await retriedOnce(() => repository.findCandidates({ scope, keywords: [], ids, limit: ids.length })) : [];
  const seen = new Set([...known, ...byTags.map((candidate) => candidate.id)]);
  return [...byKeywords, ...byTags, ...cpge.filter((candidate) => !seen.has(candidate.id))];
}

/** Voies de l'élève : réponses au questionnaire, lecture du LLM et mots de la phrase de projet (repli). */
function pathwayContext(
  request: RecoRequest,
  scope: ProgramScope,
  profile: readonly ProfileTag[],
  llmPathways: readonly Pathway[],
): PathwayContext | null {
  // Voies « après le bac » : pas pour un étudiant qui continue après son bac + 2 (C5 v1.5), ni en master.
  if (request.track !== "post_bac" || scope !== "post_bac") return null;
  const fromProject = request.project ? pathwaysInText(request.project) : [];
  return {
    stated: new Set([...(request.profile.pathways ?? []), ...llmPathways, ...fromProject]),
    families: profileFamilies(profile, request.project),
    specialties: request.profile.specialties,
  };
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
  const pathway = pathwayContext(request, scope, profile, llm?.pathways ?? []);

  // L'insertion ne concerne que les masters : pas de lecture pour le parcours post-bac.
  const [candidates, outcomes] = await Promise.all([
    findProfileCandidates(repository, scope, profile, keywords, pathway !== null && wantsCpge(pathway)),
    request.track === "master" ? repository.findOutcomes() : Promise.resolve(new Map<string, ProgramOutcome>()),
  ]);
  const annexes: Annexes = {
    outcomes,
    pathway,
    postBacLevel: request.track === "post_bac" ? request.profile.currentLevel : null,
    healthOnly: request.track === "post_bac" && continuesInHealth(request.profile),
  };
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

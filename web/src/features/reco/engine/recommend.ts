import { rankResults, weightsForFormat } from "../scoring";
import { recoTextes } from "../textes";
import type { RecoRequest, RecoResponse, RecoResult, Relaxation, Weights } from "../types";
import type { Candidate, ProgramRepository } from "./candidates";
import { buildExplanation } from "./explain";
import { keywordsForTags, tagsInText } from "./keywords";
import { buildProfile, type ProfileTag } from "./profile";
import { scoreCandidate } from "./subscores";

/** Nombre maximal de résultats renvoyés (contrat C5). */
export const MAX_RESULTS = 50;
/** En dessous, on élargit à des formations moins proches. */
export const MIN_RESULTS = 5;
/** Formations lues dans la base quand on filtre par mots-clés (borne de sécurité). */
const CANDIDATE_LIMIT = 800;
/** Formations lues sans filtre de contenu, pour élargir. */
const RELAXATION_LIMIT = 50;

const messages = recoTextes.elargissements;

function toResult(candidate: Candidate, profile: readonly ProfileTag[], request: RecoRequest): RecoResult {
  const { scores, matchedTagIds } = scoreCandidate(candidate, profile, request.profile.format);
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
    explanation: buildExplanation(candidate, matchedTagIds),
  };
}

function interpretedProfile(profile: readonly ProfileTag[], viaLlm: boolean): RecoResponse["interpretedProfile"] {
  const byType = (prefix: string) => profile.filter((tag) => tag.id.startsWith(`${prefix}.`)).map((tag) => tag.id);
  return { domains: byType("dom"), subjects: byType("mat"), jobs: byType("met"), viaLlm };
}

/**
 * Recommandation C5 : profil d'étiquettes → formations candidates (filtrées dans la base) →
 * sous-scores → élargissement si moins de 5 résultats → classement pondéré.
 */
export async function recommend(request: RecoRequest, repository: ProgramRepository): Promise<RecoResponse> {
  const startedAt = Date.now();
  const projectTags = request.project ? tagsInText(request.project) : [];
  const profile = buildProfile(request, projectTags);
  const weights: Weights = { ...weightsForFormat(request.profile.format), ...request.weights };
  const relaxations: Relaxation[] = [];
  const keywords = keywordsForTags(profile.map((tag) => tag.id));

  const matching =
    keywords.length > 0
      ? (await repository.findCandidates({ track: request.track, keywords, limit: CANDIDATE_LIMIT }))
          .map((candidate) => toResult(candidate, profile, request))
          .filter((result) => (result.scores.fit ?? 0) > 0)
      : [];

  let results = matching;
  if (results.length < MIN_RESULTS) {
    const known = new Set(results.map((result) => result.programId));
    const extra = (await repository.findCandidates({ track: request.track, keywords: [], limit: RELAXATION_LIMIT }))
      .filter((candidate) => !known.has(candidate.id))
      .map((candidate) => toResult(candidate, profile, request));
    results = [...results, ...extra];
    if (results.length === 0 && request.track === "master") {
      relaxations.push({ criterion: "domain", message: messages.masterIndisponible });
    } else if (extra.length > 0) {
      relaxations.push({ criterion: "domain", message: profile.length === 0 ? messages.sansInterets : messages.peuDeResultats });
    }
  }

  return {
    interpretedProfile: interpretedProfile(profile, false),
    weights,
    relaxations,
    results: rankResults(results, weights).slice(0, MAX_RESULTS),
    meta: { model: null, durationMs: Date.now() - startedAt, version: 1, isMock: false },
  };
}

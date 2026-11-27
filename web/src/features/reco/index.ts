/**
 * Vitrine de reco : front importe uniquement depuis "@/features/reco".
 * Reco organise librement le reste de ce dossier.
 */

// Contrat C5 (POST /api/reco) : types de la requête et de la réponse
export type {
  Criterion,
  CriterionScores,
  Fact,
  FormatPreferences,
  MasterProfile,
  PostBacProfile,
  ProgramLocation,
  RecoRequest,
  RecoResponse,
  RecoResult,
  Relaxation,
  Weights,
} from "./types";
export { CRITERIA } from "./types";

// Score : recalcul côté client quand l'élève bouge les curseurs
export { DEFAULT_WEIGHTS, computeTotalScore, rankResults, weightsForFormat } from "./scoring";

// Maquette C5 (fausses données, meta.isMock = true) pour coder sans attendre l'API
export type { MockProfileKey } from "./mocks/reco-responses";
export { MOCK_RECO_REQUESTS, MOCK_RECO_RESPONSES } from "./mocks/reco-responses";

/**
 * Vitrine de reco : front importe uniquement depuis "@/features/reco".
 * Reco organise librement le reste de ce dossier.
 * Comme celle de social, elle s'importe côté serveur seulement (composants serveur, routes) :
 * `<SimilarFormations>` lit la base. Les composants client de reco importent leurs voisins directement.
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

// Formations proches d'une formation, pour la fiche établissement (C5 v1.3, T-REC-18).
// Composant serveur : à placer dans un composant serveur (pas sous "use client").
export type { SimilarFormationsProps } from "./components/similar-formations";
export { SimilarFormations } from "./components/similar-formations";

// Maquette C5 (fausses données, meta.isMock = true) pour coder sans attendre l'API
export type { MockProfileKey } from "./mocks/reco-responses";
export { MOCK_RECO_REQUESTS, MOCK_RECO_RESPONSES } from "./mocks/reco-responses";

import type { RecoRequest, RecoResponse } from "../types";
import { MOCK_RECO_RESPONSES } from "./reco-responses";

/** Étiquettes qui orientent vers la maquette « audiovisuel » plutôt que « data ». */
const FILM_TAGS: readonly string[] = [
  "dom.arts-design",
  "dom.communication-medias",
  "mat.cinema-audiovisuel",
  "mat.arts-plastiques",
  "spe.arts",
];

/**
 * En attendant l'API (T-REC-07) : choisit la réponse de maquette la plus proche de la requête.
 * Parcours master → profil M1 ENSAI ; post-bac → audiovisuel ou data selon les étiquettes choisies.
 */
export function pickMockResponse(request: RecoRequest): RecoResponse {
  if (request.track === "master") return MOCK_RECO_RESPONSES.masterEnsai;
  const { interestDomains, favoriteSubjects, specialties } = request.profile;
  const chosenTags = [...interestDomains, ...favoriteSubjects, ...specialties];
  return chosenTags.some((tag) => FILM_TAGS.includes(tag))
    ? MOCK_RECO_RESPONSES.highSchoolFilm
    : MOCK_RECO_RESPONSES.highSchoolData;
}

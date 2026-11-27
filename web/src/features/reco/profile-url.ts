import { parseRecoRequest } from "./request-validation";
import type { RecoRequest } from "./types";

/**
 * Transmission des réponses du questionnaire à `/resultats` dans l'URL
 * (`/resultats?profil=<base64url du JSON>`) : la page se recharge et se partage sans perte.
 * Fonctionne côté serveur comme dans le navigateur (TextEncoder, btoa, atob).
 */

export const PROFILE_PARAM = "profil";
const MAX_PARAM_LENGTH = 6000;

export function encodeProfile(request: RecoRequest): string {
  const bytes = new TextEncoder().encode(JSON.stringify(request));
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

/** Lien complet vers la page de résultats pour cette requête. */
export function resultsHref(request: RecoRequest): string {
  return `/resultats?${PROFILE_PARAM}=${encodeProfile(request)}`;
}

/**
 * Décode et valide le paramètre `profil`. Renvoie `null` si le paramètre est absent,
 * trop long, mal encodé ou ne respecte pas le contrat C5 : la page affiche alors un
 * message et propose de refaire le questionnaire.
 */
export function decodeProfile(param: string | null | undefined): RecoRequest | null {
  if (!param || param.length > MAX_PARAM_LENGTH || !/^[A-Za-z0-9_-]+$/.test(param)) return null;
  const base64 = param.replace(/-/g, "+").replace(/_/g, "/");
  const padded = base64 + "=".repeat((4 - (base64.length % 4)) % 4);
  try {
    const binary = atob(padded);
    const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
    const json: unknown = JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(bytes));
    return parseRecoRequest(json);
  } catch {
    // Base64 ou JSON invalide : traité comme un profil absent (cas prévu, pas une panne).
    return null;
  }
}

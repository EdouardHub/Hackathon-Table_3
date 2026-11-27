/**
 * Vitrine de social : front importe uniquement depuis "@/features/social".
 * Contrats C6 (utilisateur) et C7 (composants) : docs/equipe/social/contrats-proposition.md
 */
export { getCurrentUser } from "./lib/current-user";
export type { CurrentUser, Affiliation, VerificationStatus } from "./lib/current-user";
export { LoginButton } from "./components/login-button";

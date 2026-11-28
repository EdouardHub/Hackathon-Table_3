/**
 * Vitrine de social : front importe uniquement depuis "@/features/social".
 * Contrats C6 (utilisateur) et C7 (composants) : docs/equipe/social/contrats-proposition.md
 * Tout ce qui est exporté ici s'utilise côté serveur (composants serveur, Server Actions, routes).
 */
export { getCurrentUser } from "./lib/current-user";
export type { CurrentUser, Affiliation, VerificationStatus } from "./lib/current-user";
export { NIVEAUX_CURSUS, GROUPES_NIVEAUX } from "./lib/niveaux";
export type { NiveauCursus } from "./lib/niveaux";
export { getBadge } from "./lib/badges";
export type { Badge } from "./lib/badges";
export { LoginButton } from "./components/login-button";
export { VerifiedBadge } from "./components/verified-badge";
export { SocialLink } from "./components/social-link";
export { ReviewsSummary } from "./components/reviews-summary";
export { ReviewsList } from "./components/reviews-list";
// « Où vont les anciens » (D-SOC-09) : agrégats à partir de 3 étudiants vérifiés (contrat à écrire, C10).
export { getDestinations, getOrigines, SEUIL_ANCIENS } from "./lib/anciens";
export type { Destination, Origine } from "./lib/anciens";

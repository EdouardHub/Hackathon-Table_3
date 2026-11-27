import { getBadge } from "../lib/badges";
import { BadgeLabel } from "./badge-label";

/**
 * Badge d'un utilisateur dans l'espace d'un établissement (C7).
 * Composant serveur ; pour une liste, social calcule les badges en un seul appel.
 */
export async function VerifiedBadge({ userId, institutionId }: { userId: string; institutionId: string }) {
  const badge = await getBadge(userId, institutionId);
  return <BadgeLabel badge={badge} />;
}

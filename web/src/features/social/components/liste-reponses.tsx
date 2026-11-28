import Link from "next/link";
import { Mail } from "lucide-react";
import { basculerJAime, signaler, supprimerReponse } from "../actions";
import type { Badge } from "../lib/badges";
import type { Reponse } from "../lib/questions";
import { textesSocial } from "../textes";
import { LikeButton } from "./like-button";
import { ReponseCard } from "./question-card";
import { ReportButton } from "./report-button";

const CANDIDAT: Badge = { kind: "candidate", isDemo: false };

export type ContexteLecteur = {
  utilisateurId: string | null;
  profilComplet: boolean;
  /** Vérifié pour l'établissement de la page : il répond et aime les réponses. */
  verifie: boolean;
  majeur: boolean;
};

/**
 * Réponses d'une question dans la FAQ : « J'aime » (vérifiés de l'établissement), signalement,
 * « Écrire en privé » (candidat majeur vers un étudiant vérifié) et suppression de sa propre réponse.
 */
export function ListeReponses({
  reponses,
  questionId,
  institutionId,
  chemin,
  lecteur,
  badges,
  jAime,
}: {
  reponses: Reponse[];
  questionId: string;
  institutionId: string;
  chemin: string;
  lecteur: ContexteLecteur;
  badges: Map<string, Badge>;
  jAime: Set<string>;
}) {
  const { utilisateurId, profilComplet, verifie, majeur } = lecteur;
  return (
    <ul className="flex flex-col gap-3">
      {reponses.map((reponse) => {
        const badge = badges.get(reponse.authorId) ?? CANDIDAT;
        const sienne = utilisateurId === reponse.authorId;
        const lienPrive =
          majeur && !verifie && !sienne && badge.kind === "verified"
            ? `/messages/nouveau?a=${reponse.authorId}&etablissement=${encodeURIComponent(institutionId)}`
            : null;
        return (
          <ReponseCard
            key={reponse.id}
            reponse={reponse}
            badge={badge}
            supprimer={sienne ? supprimerReponse.bind(null, institutionId, questionId, reponse.id) : undefined}
            actions={
              <>
                <LikeButton
                  nombre={reponse.likeCount}
                  aime={jAime.has(reponse.id)}
                  objet={textesSocial.jAime.reponse}
                  action={verifie && !sienne ? basculerJAime.bind(null, "answer", reponse.id, chemin) : undefined}
                />
                {profilComplet && !sienne && (
                  <ReportButton action={signaler.bind(null, "answer", reponse.id, chemin)} verifie={verifie} />
                )}
                {lienPrive && (
                  <Link
                    href={lienPrive}
                    className="inline-flex h-10 items-center gap-1.5 rounded-full px-3 text-sm font-semibold text-primary hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring"
                  >
                    <Mail aria-hidden className="size-4" />
                    {textesSocial.messages.ecrire}
                  </Link>
                )}
              </>
            }
          />
        );
      })}
    </ul>
  );
}

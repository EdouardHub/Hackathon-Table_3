import Link from "next/link";
import { DemoBadge } from "@/components/accueil/demo-badge";
import { Avatar } from "@/components/profil/avatar";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { basculerJAime, signaler } from "../actions";
import { isVerifiedFor } from "../lib/badges";
import { getCurrentUser } from "../lib/current-user";
import { mesJAime } from "../lib/likes";
import { listAvis } from "../lib/reviews";
import { textesSocial } from "../textes";
import { PseudoLink } from "./pseudo-link";
import { BadgeLabel } from "./badge-label";
import { LikeButton } from "./like-button";
import { ReportButton } from "./report-button";

const textes = textesSocial.avis;

/**
 * Derniers avis vérifiés d'un établissement (C7), et lien « Donner mon avis » pour un étudiant vérifié.
 * Composant serveur, pour l'onglet École de la fiche (même rendu que la maquette de front).
 * Les étudiants vérifiés de l'établissement peuvent aimer les avis des autres.
 * `chemin` : page qui affiche la liste, rafraîchie après un « j'aime » (par défaut, la fiche).
 */
export async function ReviewsList({
  institutionId,
  limit = 5,
  chemin,
  avecLienAvis = true,
}: {
  institutionId: string;
  limit?: number;
  chemin?: string;
  /** false sur la page des avis elle-même (le formulaire y est déjà). */
  avecLienAvis?: boolean;
}) {
  const [avis, utilisateur] = await Promise.all([listAvis(institutionId, limit), getCurrentUser()]);
  const [peutDonnerAvis, aimes] = await Promise.all([
    utilisateur?.profileComplete ? isVerifiedFor(utilisateur.id, institutionId) : Promise.resolve(false),
    utilisateur ? mesJAime("review", avis.map((a) => a.id)) : Promise.resolve(new Set<string>()),
  ]);
  const page = chemin ?? `/etablissements/${encodeURIComponent(institutionId)}`;
  const dejaDonne = Boolean(utilisateur && avis.some((a) => a.userId === utilisateur.id));
  const lienAvis = `/social/${encodeURIComponent(institutionId)}/avis`;

  return (
    <div className="space-y-4">
      {avis.length > 0 && (
        <ul className="space-y-3">
          {avis.map((un) => (
            <li key={un.id} className="rounded-2xl bg-muted p-5">
              <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm">
                <Avatar pseudo={un.pseudo} choix={un.avatar} taille="sm" />
                <PseudoLink pseudo={un.pseudo} userId={un.userId} />
                <BadgeLabel badge={{ ...un.badge, isDemo: false }} />
                {un.isDemo && <DemoBadge className="ml-auto" />}
              </p>
              <p className="mt-2 text-pretty text-foreground">{un.comment ?? textes.aucunCommentaire}</p>
              <div className="mt-2 -ml-1 flex flex-wrap items-center gap-2">
                <LikeButton
                  nombre={un.likeCount}
                  aime={aimes.has(un.id)}
                  objet={textesSocial.jAime.avis}
                  action={
                    peutDonnerAvis && un.userId !== utilisateur?.id
                      ? basculerJAime.bind(null, "review", un.id, page)
                      : undefined
                  }
                />
                {utilisateur?.profileComplete && un.userId !== utilisateur.id && (
                  <ReportButton action={signaler.bind(null, "review", un.id, page)} verifie={peutDonnerAvis} />
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
      {peutDonnerAvis && avecLienAvis && (
        <Link href={lienAvis} className={cn(buttonVariants({ variant: "outline" }), "h-11 px-5 text-base font-semibold")}>
          {dejaDonne ? textes.modifierAvis : textes.donnerAvis}
        </Link>
      )}
    </div>
  );
}

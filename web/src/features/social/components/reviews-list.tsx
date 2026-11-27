import Link from "next/link";
import { DemoBadge } from "@/components/accueil/demo-badge";
import { Avatar } from "@/components/profil/avatar";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { isVerifiedFor } from "../lib/badges";
import { getCurrentUser } from "../lib/current-user";
import { listAvis } from "../lib/reviews";
import { textesSocial } from "../textes";
import { BadgeLabel } from "./badge-label";

const textes = textesSocial.avis;

/**
 * Derniers avis vérifiés d'un établissement (C7), et lien « Donner mon avis » pour un étudiant vérifié.
 * Composant serveur, pour l'onglet École de la fiche (même rendu que la maquette de front).
 */
export async function ReviewsList({ institutionId, limit = 5 }: { institutionId: string; limit?: number }) {
  const [avis, utilisateur] = await Promise.all([listAvis(institutionId, limit), getCurrentUser()]);
  const peutDonnerAvis = utilisateur?.profileComplete ? await isVerifiedFor(utilisateur.id, institutionId) : false;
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
                <span className="font-semibold text-foreground">{un.pseudo}</span>
                <BadgeLabel badge={{ ...un.badge, isDemo: false }} />
                {un.isDemo && <DemoBadge className="ml-auto" />}
              </p>
              <p className="mt-2 text-pretty text-foreground">{un.comment ?? textes.aucunCommentaire}</p>
            </li>
          ))}
        </ul>
      )}
      {peutDonnerAvis && (
        <Link href={lienAvis} className={cn(buttonVariants({ variant: "outline" }), "h-11 px-5 text-base font-semibold")}>
          {dejaDonne ? textes.modifierAvis : textes.donnerAvis}
        </Link>
      )}
    </div>
  );
}

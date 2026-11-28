import { BadgeCheck } from "lucide-react";
import { DemoBadge } from "@/components/accueil/demo-badge";
import { cn } from "@/lib/utils";
import { etablissementCourt, formationCourte } from "../lib/badge-court";
import type { Badge } from "../lib/badges";
import { textesSocial } from "../textes";

const textes = textesSocial.badge;

/** Texte du badge : « Étudiant vérifié · IUT · 2e année », « Déclaré, non vérifié · … » ou « Candidat ». */
export function libelleBadge(badge: Badge): string {
  if (badge.kind === "candidate") return textes.candidat;
  const morceaux = [
    badge.kind === "verified" ? textes.verifie : textes.declare,
    badge.institutionName ? etablissementCourt(badge.institutionName) : undefined,
    badge.programName ? formationCourte(badge.programName) : undefined,
    badge.level,
    badge.promoYear ? textes.promo(badge.promoYear) : undefined,
  ].filter(Boolean);
  return morceaux.join(" · ");
}

/** Affichage d'un badge déjà calculé (listes de réponses, messages). */
export function BadgeLabel({ badge, className }: { badge: Badge; className?: string }) {
  const verifie = badge.kind === "verified";
  return (
    <span className={cn("inline-flex flex-wrap items-center gap-1.5", className)}>
      <span
        className={cn(
          "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-semibold",
          verifie ? "bg-accent text-accent-foreground" : "bg-muted text-muted-foreground",
        )}
      >
        {verifie && <BadgeCheck aria-hidden className="size-3.5" />}
        {libelleBadge(badge)}
      </span>
      {badge.isDemo && <DemoBadge />}
    </span>
  );
}

import { MessagesSquare } from "lucide-react";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { routes } from "@/lib/routes";
import { cn } from "@/lib/utils";
import { countQuestions } from "../lib/questions";
import { textesSocial } from "../textes";

const textes = textesSocial.espace;

/**
 * Lien vers l'onglet Social d'un établissement, avec le nombre de questions (C7).
 * Composant serveur, pour la fiche établissement de front.
 */
export async function SocialLink({ institutionId, className }: { institutionId: string; className?: string }) {
  const nombre = await countQuestions(institutionId);
  return (
    <Link href={routes.social(institutionId)} className={cn(buttonVariants(), "h-11 gap-2 px-5 text-base font-semibold", className)}>
      <MessagesSquare aria-hidden className="size-5" />
      {textes.parlerAuxEtudiants}
      {nombre > 0 && (
        <span className="rounded-full bg-primary-foreground/20 px-2 py-0.5 text-sm">
          {nombre}
          <span className="sr-only">{textes.questionsSr(nombre)}</span>
        </span>
      )}
    </Link>
  );
}

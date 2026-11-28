import Link from "next/link";
import { routes } from "@/lib/routes";
import { cn } from "@/lib/utils";

/** Pseudo d'un membre, cliquable vers son profil public (D-SOC-07) ; texte simple si l'auteur est inconnu. */
export function PseudoLink({ pseudo, userId, className }: { pseudo: string; userId?: string | null; className?: string }) {
  const classe = cn("font-semibold text-foreground", className);
  if (!userId) return <span className={classe}>{pseudo}</span>;
  return (
    <Link href={routes.membre(userId)} className={cn(classe, "underline-offset-4 hover:text-primary hover:underline")}>
      {pseudo}
    </Link>
  );
}

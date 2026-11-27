import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { routes } from "@/lib/routes";
import { cn } from "@/lib/utils";
import { getCurrentUser } from "../lib/current-user";
import { textesSocial } from "../textes";

const textes = textesSocial.entete;
const classeBouton = "h-10 px-4 text-sm font-semibold";

/**
 * Bouton de l'en-tête (C7) : « Se connecter », « Finir mon profil » ou le pseudo.
 * Composant serveur : à placer tel quel dans SiteHeader.
 */
export async function LoginButton() {
  const utilisateur = await getCurrentUser();

  if (!utilisateur) {
    return (
      <Link href={routes.connexion} className={cn(buttonVariants({ variant: "outline" }), classeBouton)}>
        {textes.seConnecter}
      </Link>
    );
  }

  if (!utilisateur.profileComplete || !utilisateur.pseudo) {
    return (
      <Link href="/profil" className={cn(buttonVariants({ variant: "outline" }), classeBouton)}>
        {textes.finirProfil}
      </Link>
    );
  }

  return (
    <Link
      href="/profil"
      aria-label={textes.monProfil(utilisateur.pseudo)}
      className={cn(buttonVariants({ variant: "outline" }), classeBouton, "gap-2 pl-1.5")}
    >
      <span
        aria-hidden
        className="flex size-7 items-center justify-center rounded-full bg-accent text-xs font-bold text-accent-foreground uppercase"
      >
        {utilisateur.pseudo.slice(0, 1)}
      </span>
      <span className="max-w-32 truncate">{utilisateur.pseudo}</span>
    </Link>
  );
}

import Link from "next/link";
import { Avatar } from "@/components/profil/avatar";
import { buttonVariants } from "@/components/ui/button";
import { routes } from "@/lib/routes";
import { cn } from "@/lib/utils";
import { getCurrentUser } from "../lib/current-user";
import { getMonProfil } from "../lib/profil-public";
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

  // Avatar choisi (C6 v2) ; sans migration appliquée, l'initiale du pseudo sur sa couleur par défaut.
  const profil = await getMonProfil();

  return (
    <Link
      href="/profil"
      aria-label={textes.monProfil(utilisateur.pseudo)}
      className={cn(buttonVariants({ variant: "outline" }), classeBouton, "gap-2 pl-1.5")}
    >
      <Avatar pseudo={utilisateur.pseudo} choix={profil?.avatar} taille="sm" />
      <span className="max-w-32 truncate">{utilisateur.pseudo}</span>
    </Link>
  );
}

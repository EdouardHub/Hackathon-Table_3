import { Mail } from "lucide-react";
import Link from "next/link";
import { Avatar } from "@/components/profil/avatar";
import { buttonVariants } from "@/components/ui/button";
import { routes } from "@/lib/routes";
import { cn } from "@/lib/utils";
import { getCurrentUser } from "../lib/current-user";
import { estMajeur, nombreDemandesEnAttente } from "../lib/messages";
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

  // Messages privés : réservés aux majeurs (pastille = demandes reçues en attente).
  const [majeur, enAttente] = await Promise.all([estMajeur(), nombreDemandesEnAttente(utilisateur.id)]);

  return (
    <div className="flex items-center gap-2">
      {majeur && (
        <Link
          href="/messages"
          aria-label={textesSocial.messages.lienEntete(enAttente)}
          className={cn(buttonVariants({ variant: "outline" }), "relative size-10 p-0")}
        >
          <Mail aria-hidden className="size-4" />
          {enAttente > 0 && (
            <span
              aria-hidden
              className="absolute -top-1 -right-1 flex size-5 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground"
            >
              {enAttente}
            </span>
          )}
        </Link>
      )}
      <Link
        href="/profil"
        aria-label={textes.monProfil(utilisateur.pseudo)}
        className={cn(buttonVariants({ variant: "outline" }), classeBouton, "gap-2 pl-1.5")}
      >
        <Avatar pseudo={utilisateur.pseudo} choix={utilisateur.avatar} taille="sm" />
        <span className="max-w-32 truncate">{utilisateur.pseudo}</span>
      </Link>
    </div>
  );
}

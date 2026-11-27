import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { routes } from "@/lib/routes";
import { t } from "@/lib/textes";
import { cn } from "@/lib/utils";

/**
 * En-tête d'un visiteur non connecté. À J1, social exporte getCurrentUser()
 * et <LoginButton /> depuis "@/features/social" (Q-FRT-04) : ils remplaceront
 * le lien provisoire « Se connecter » ci-dessous.
 */
export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur supports-backdrop-filter:bg-background/80">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
        <Link
          href={routes.accueil}
          aria-label={t.entete.accueil}
          translate="no"
          className="rounded-sm font-heading text-2xl font-extrabold tracking-tight text-primary focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
        >
          {t.site.nom}
        </Link>
        <nav className="flex items-center gap-2">
          <Link href={routes.connexion} className={cn(buttonVariants({ variant: "outline" }), "h-10 px-4 text-sm font-semibold")}>
            {t.entete.seConnecter}
          </Link>
          <Link
            href={routes.orientation()}
            className={cn(buttonVariants(), "hidden h-10 px-4 text-sm font-semibold sm:inline-flex")}
          >
            {t.entete.chercher}
          </Link>
        </nav>
      </div>
    </header>
  );
}

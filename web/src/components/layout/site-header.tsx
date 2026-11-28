import { SparklesIcon } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";
import { LoginButton } from "@/features/social";
import { Logo } from "@/components/marque/logo";
import { buttonVariants } from "@/components/ui/button";
import { routes } from "@/lib/routes";
import { t } from "@/lib/textes";
import { cn } from "@/lib/utils";

/** En-tête du site. Le bouton de compte vient de social (`<LoginButton />`, C7). */
export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur supports-backdrop-filter:bg-background/80">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
        <Link
          href={routes.accueil}
          aria-label={t.entete.accueil}
          translate="no"
          className="rounded-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
        >
          <Logo nom={t.site.nom} />
        </Link>
        <nav className="flex items-center gap-2">
          {/* C7 : « Se connecter », « Finir mon profil » ou le pseudo, selon l'utilisateur (social). */}
          <Suspense
            fallback={
              <Link href={routes.connexion} className={cn(buttonVariants({ variant: "outline" }), "h-10 px-4 text-sm font-semibold")}>
                {t.entete.seConnecter}
              </Link>
            }
          >
            <LoginButton />
          </Suspense>
          <Link
            href={routes.orientation()}
            className={cn(buttonVariants(), "hidden h-10 gap-2 px-4 text-sm font-semibold sm:inline-flex")}
          >
            <SparklesIcon aria-hidden className="size-4" />
            {t.entete.guide}
          </Link>
        </nav>
      </div>
    </header>
  );
}

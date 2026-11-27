import { ExternalLinkIcon, MapPinIcon, MessagesSquareIcon } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";
import { SocialLink } from "@/features/social";
import { DemoBadge } from "@/components/accueil/demo-badge";
import { buttonVariants } from "@/components/ui/button";
import { LIBELLE_SECTEUR, LIBELLE_TYPE_ETABLISSEMENT } from "@/lib/data/libelles";
import type { FicheEtablissement } from "@/lib/data/types";
import { routes } from "@/lib/routes";
import { t } from "@/lib/textes";
import { cn } from "@/lib/utils";

const textes = t.fiche;

export function FicheEntete({ fiche }: { fiche: FicheEtablissement }) {
  const { etablissement: e, parent } = fiche;
  const lieu = [e.city, e.region].filter(Boolean).join(", ");

  return (
    <header className="border-b border-border bg-muted/60">
      <div className="mx-auto w-full max-w-6xl px-4 pt-10 pb-8 sm:px-6 md:pt-14">
        <p className="flex flex-wrap items-center gap-2 text-sm font-medium text-muted-foreground">
          <span>{LIBELLE_TYPE_ETABLISSEMENT[e.kind]}</span>
          {e.sector && (
            <span className="rounded-full border border-border bg-background px-2.5 py-0.5 text-xs font-semibold text-foreground">
              {LIBELLE_SECTEUR[e.sector]}
            </span>
          )}
          {e.isDemo && <DemoBadge />}
        </p>
        <h1 className="mt-3 max-w-[24ch] text-3xl leading-tight font-extrabold tracking-tight text-foreground sm:text-4xl md:text-5xl">
          {e.name}
        </h1>
        <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-muted-foreground">
          {lieu && (
            <span className="inline-flex items-center gap-1.5">
              <MapPinIcon aria-hidden className="size-4" />
              {lieu}
            </span>
          )}
          {parent && (
            <span>
              {textes.rattache}{" "}
              <Link
                href={routes.etablissement(parent.id)}
                className="font-medium text-primary underline-offset-4 hover:underline focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                {parent.name}
              </Link>
            </span>
          )}
        </div>
        <div className="mt-6 flex flex-wrap gap-2">
          {/* C7 : lien vers l'onglet Social avec le nombre de questions (social). */}
          <Suspense
            fallback={
              <Link href={routes.social(e.id)} className={cn(buttonVariants({ size: "lg" }), "h-11 px-5 text-base font-semibold")}>
                <MessagesSquareIcon aria-hidden />
                {textes.parler}
              </Link>
            }
          >
            <SocialLink institutionId={e.id} />
          </Suspense>
          {e.website && (
            <a
              href={e.website}
              target="_blank"
              rel="noopener noreferrer"
              className={cn(buttonVariants({ variant: "outline", size: "lg" }), "h-11 px-5 text-base")}
            >
              {textes.siteOfficiel}
              <ExternalLinkIcon aria-hidden />
              <span className="sr-only">{textes.nouvelOnglet}</span>
            </a>
          )}
        </div>
      </div>
    </header>
  );
}

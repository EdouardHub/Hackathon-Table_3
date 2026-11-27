import { MapPinIcon, MessagesSquareIcon } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";
import { SocialLink } from "@/features/social";
import { DemoBadge } from "@/components/accueil/demo-badge";
import { buttonVariants } from "@/components/ui/button";
import { getFicheEtablissement } from "@/lib/data/etablissements";
import { LIBELLE_SECTEUR, LIBELLE_TYPE_ETABLISSEMENT } from "@/lib/data/libelles";
import { monogramme } from "@/lib/data/statistiques";
import type { Etablissement, FicheEtablissement } from "@/lib/data/types";
import { nomEtablissement } from "@/lib/data/intitules";
import { routes } from "@/lib/routes";
import { t } from "@/lib/textes";
import { cn } from "@/lib/utils";

const textes = t.fiche;

/** Pastille du « logo » : aucune source ouverte de logos, on affiche le sigle ou les initiales. */
export function Monogramme({ etablissement: e, className }: { etablissement: Etablissement; className?: string }) {
  const lettres = monogramme(e.name, e.shortName);
  return (
    <span
      aria-hidden
      className={cn(
        "flex shrink-0 items-center justify-center rounded-full border border-border bg-background font-heading font-extrabold tracking-tight text-primary",
        lettres.length > 3 ? "text-base" : "text-xl",
        className,
      )}
    >
      {lettres}
    </span>
  );
}

/**
 * En-tête commun aux 3 onglets de la fiche (École, Formations, Social) :
 * monogramme, type, nom, lieu, rattachement et accès aux étudiants.
 */
export function FicheEntete({ fiche }: { fiche: FicheEtablissement }) {
  const { etablissement: e, parent } = fiche;
  const lieu = [e.city, e.region].filter(Boolean).join(", ");

  return (
    <header className="border-b border-border bg-muted/60">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 pt-8 pb-7 sm:px-6 md:flex-row md:items-end md:justify-between md:pt-10">
        <div className="flex min-w-0 items-start gap-4 sm:gap-5">
          <Monogramme etablissement={e} className="size-16 sm:size-20" />
          <div className="min-w-0">
            <p className="flex flex-wrap items-center gap-2 text-sm font-medium text-muted-foreground">
              <span>{LIBELLE_TYPE_ETABLISSEMENT[e.kind]}</span>
              {e.sector && (
                <span className="rounded-full border border-border bg-background px-2.5 py-0.5 text-xs font-semibold text-foreground">
                  {LIBELLE_SECTEUR[e.sector]}
                </span>
              )}
              {e.isDemo && <DemoBadge />}
            </p>
            <h1 className="mt-1.5 max-w-[30ch] text-2xl leading-tight font-extrabold tracking-tight text-pretty text-foreground sm:text-3xl md:text-4xl">
              {nomEtablissement(e.name)}
            </h1>
            <div className="mt-2 flex flex-wrap items-center gap-x-5 gap-y-1 text-muted-foreground">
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
          </div>
        </div>
        {/* C7 : lien vers l'onglet Social avec le nombre de questions (social). */}
        <Suspense
          fallback={
            <Link
              href={routes.social(e.id)}
              className={cn(buttonVariants({ size: "lg" }), "h-11 shrink-0 self-start px-5 text-base font-semibold md:self-auto")}
            >
              <MessagesSquareIcon aria-hidden />
              {textes.parler}
            </Link>
          }
        >
          <SocialLink institutionId={e.id} className="shrink-0 self-start md:self-auto" />
        </Suspense>
      </div>
    </header>
  );
}

/**
 * Même en-tête, chargé à partir de l'id : pour la page Social (social), qui
 * l'affiche au-dessus de `<FicheOnglets>` pour que les 3 onglets se ressemblent.
 */
export async function FicheEnteteParId({ id }: { id: string }) {
  const fiche = await getFicheEtablissement(id);
  return fiche ? <FicheEntete fiche={fiche} /> : null;
}

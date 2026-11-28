"use client";

import { BadgeCheckIcon, ChevronRightIcon, ShieldCheckIcon, StarIcon } from "lucide-react";
import Link from "next/link";
import { Suspense, use } from "react";
import { DemoBadge } from "./demo-badge";
import { useNiveau } from "./niveau-context";
import { IconeIA } from "@/components/marque/icone-ia";
import { buttonVariants } from "@/components/ui/button";
import type { LigneClassement } from "@/lib/data/classement";
import { routes } from "@/lib/routes";
import { t } from "@/lib/textes";
import { cn } from "@/lib/utils";

const textes = t.accueil.classement;
const formatNote = new Intl.NumberFormat("fr-FR", { minimumFractionDigits: 1, maximumFractionDigits: 1 });

function Ligne({ ligne, rang }: { ligne: LigneClassement; rang: number }) {
  return (
    <li className="grid grid-cols-[1.75rem_minmax(0,1fr)] items-center gap-x-4 gap-y-1.5 border-t border-border py-4 first:border-t-0 sm:grid-cols-[1.75rem_minmax(0,1fr)_auto]">
      <span aria-hidden className="w-7 shrink-0 font-heading text-3xl font-extrabold text-primary tabular-nums">
        {rang}
      </span>
      <div className="min-w-0 flex-1">
        <Link
          href={routes.etablissement(ligne.institutionId, "formations", { formation: ligne.programId })}
          className="rounded-sm font-heading text-lg leading-snug font-bold text-pretty text-foreground underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          <span className="sr-only">{textes.rang(rang)} </span>
          {ligne.formation}
        </Link>
        <p className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-muted-foreground">
          <span>
            {ligne.etablissement}
            {ligne.ville && ` · ${ligne.ville}`}
          </span>
          {ligne.isDemo && <DemoBadge />}
        </p>
      </div>
      <div className="col-start-2 flex items-center gap-3 sm:col-start-auto sm:block sm:text-right">
        <p className="inline-flex items-center gap-1 text-base font-bold text-foreground tabular-nums">
          <StarIcon aria-hidden className="size-4 fill-current" />
          {formatNote.format(ligne.note)}
          <span className="font-normal text-muted-foreground">{textes.surCinq}</span>
        </p>
        <p className="flex items-center gap-1 text-sm text-accent-foreground sm:justify-end">
          <BadgeCheckIcon aria-hidden className="size-3.5" />
          {textes.avis(ligne.nombreAvis)}
        </p>
      </div>
    </li>
  );
}

function Liste({ classement, lienToutVoir }: { classement: Promise<LigneClassement[] | null>; lienToutVoir: boolean }) {
  const lignes = use(classement);
  if (lignes === null) return <p className="py-6 text-base text-muted-foreground">{textes.indisponible}</p>;
  if (lignes.length === 0) return <p className="py-6 text-base text-muted-foreground">{textes.vide}</p>;
  return (
    <>
      <ol aria-label={textes.titreListe}>
        {lignes.map((ligne, i) => (
          <Ligne key={ligne.programId} ligne={ligne} rang={i + 1} />
        ))}
      </ol>
      {/* Peu de formations ont déjà 3 avis : on dit pourquoi la liste est courte. */}
      {lignes.length < 3 && <p className="border-t border-border py-4 text-sm text-muted-foreground">{textes.bientot}</p>}
      {lienToutVoir && (
        <Link
          href={routes.classement()}
          className="-mx-5 flex min-h-12 items-center justify-between gap-2 border-t border-border px-5 py-3 text-base font-semibold text-primary hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-ring"
        >
          {textes.voirTout}
          <ChevronRightIcon aria-hidden className="size-5" />
        </Link>
      )}
    </>
  );
}

function Chargement() {
  return (
    <ul aria-hidden className="flex flex-col">
      {[0, 1, 2].map((i) => (
        <li key={i} className="flex items-center gap-4 border-t border-border py-4 first:border-t-0">
          <span className="h-7 w-7 animate-pulse rounded bg-muted" />
          <span className="flex flex-1 flex-col gap-2">
            <span className="h-4 w-2/3 animate-pulse rounded bg-muted" />
            <span className="h-3 w-1/3 animate-pulse rounded bg-muted" />
          </span>
        </li>
      ))}
    </ul>
  );
}

/** Liste classée seule (page `/classement`), avec son squelette de chargement. */
export function ListeClassement({ classement }: { classement: Promise<LigneClassement[] | null> }) {
  return (
    <Suspense fallback={<Chargement />}>
      <Liste classement={classement} lienToutVoir={false} />
    </Suspense>
  );
}

/**
 * « Le classement, puis le tien » (maquette C, choix de Milyan du 28/11) : à gauche, les 5 formations
 * les mieux notées et le lien vers le classement complet par leurs étudiants vérifiés (C8) ; à droite, l'entrée vers la recommandation
 * qui reclasse pour le profil de l'élève. Remplace « Explorer par domaine ».
 */
export function ClassementAvis({ classement }: { classement: Promise<LigneClassement[] | null> }) {
  const { niveau } = useNiveau();
  return (
    <section aria-labelledby="titre-classement" className="mx-auto w-full max-w-6xl px-4 sm:px-6">
      <p className="flex items-center gap-2 text-sm font-semibold text-accent-foreground">
        <ShieldCheckIcon aria-hidden className="size-4" />
        {textes.surtitre}
      </p>
      <h2 id="titre-classement" className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
        {textes.titre}
      </h2>
      <p className="mt-2 max-w-[70ch] text-base text-muted-foreground">{textes.intro}</p>

      <div className="mt-6 grid gap-4 lg:grid-cols-[1.45fr_1fr] lg:items-start lg:gap-5">
        <div className="rounded-2xl border border-border px-5 py-2">
          <Suspense fallback={<Chargement />}>
            <Liste classement={classement} lienToutVoir />
          </Suspense>
        </div>
        <div className="flex flex-col justify-between gap-5 rounded-2xl bg-accent p-6 sm:p-7">
          <div>
            <IconeIA className="size-8 text-accent-foreground" />
            <h3 className="mt-3 text-2xl font-bold">{textes.tien.titre}</h3>
            <p className="mt-2 text-base leading-relaxed text-pretty text-accent-foreground">{textes.tien.texte}</p>
          </div>
          <Link
            href={routes.orientation(niveau ?? undefined)}
            className={cn(buttonVariants({ size: "lg" }), "h-12 gap-2 self-start px-6 text-base font-semibold")}
          >
            <IconeIA className="size-5" />
            {textes.tien.bouton}
          </Link>
        </div>
      </div>
      <p className="mt-3 text-sm text-muted-foreground">{textes.methode}</p>
    </section>
  );
}

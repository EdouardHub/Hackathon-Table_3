"use client";

import { LockIcon, MessageCircleIcon } from "lucide-react";
import Link from "next/link";
import { useAuthModal, useConnecte } from "./auth-modal";
import { DemoBadge } from "./demo-badge";
import { useNiveau } from "./niveau-context";
import { initiales } from "./story-viewer";
import { Button, buttonVariants } from "@/components/ui/button";
import { parcours, pourNiveau, type Parcours } from "@/lib/mock/accueil";
import { routes } from "@/lib/routes";
import { t } from "@/lib/textes";
import { cn } from "@/lib/utils";

const textes = t.accueil.parcours;

export function PathCard({ parcours: p }: { parcours: Parcours }) {
  const demanderCompte = useAuthModal();
  const connecte = useConnecte();

  return (
    <article className="flex h-full flex-col gap-5 rounded-2xl border border-border bg-background p-5">
      <header className="flex items-center gap-3">
        <span
          aria-hidden
          className="flex size-12 shrink-0 items-center justify-center rounded-full bg-accent font-heading text-xl font-bold text-accent-foreground"
        >
          {initiales(p.prenom)}
        </span>
        <div className="min-w-0 flex-1">
          <h3 className="font-heading text-lg leading-tight font-bold">{p.prenom}</h3>
          <p className="truncate text-sm text-muted-foreground">{p.formationActuelle}</p>
        </div>
        <DemoBadge />
      </header>

      {/* Frise du parcours : une étape par point, la dernière en couleur. */}
      <ol className="flex items-start" aria-label={`Parcours de ${p.prenom}`}>
        {p.etapes.map((etape, i) => {
          const derniere = i === p.etapes.length - 1;
          return (
            <li key={etape} className="relative flex flex-1 flex-col items-center gap-2 text-center">
              {i > 0 && <span aria-hidden className="absolute top-[5px] right-1/2 h-0.5 w-full bg-border" />}
              <span
                aria-hidden
                className={
                  derniere
                    ? "relative size-3 rounded-full bg-primary"
                    : "relative size-3 rounded-full border-2 border-muted-foreground bg-background"
                }
              />
              <span className="px-1 text-xs leading-tight font-medium text-foreground sm:text-sm">{etape}</span>
            </li>
          );
        })}
      </ol>

      <blockquote className="flex-1 text-pretty text-foreground">« {p.temoignage} »</blockquote>

      {/* Membre connecté : la vraie messagerie (Q-FRT-05 modifiée) ; visiteur : la modale de compte. */}
      {connecte ? (
        <Link
          href={routes.messages}
          aria-label={textes.echangerAvec(p.prenom)}
          className={cn(buttonVariants({ variant: "outline" }), "h-10 self-start px-4")}
        >
          <MessageCircleIcon aria-hidden className="text-primary" />
          {textes.echanger}
        </Link>
      ) : (
        <Button
          variant="outline"
          onClick={() => demanderCompte({ raison: `Pour échanger avec ${p.prenom} en message privé.` })}
          aria-label={textes.echangerAvec(p.prenom)}
          className="h-10 self-start px-4"
        >
          <LockIcon aria-hidden className="text-primary" />
          {textes.echanger}
        </Button>
      )}
    </article>
  );
}

export function PathsSection() {
  const { niveau } = useNiveau();
  const liste = pourNiveau(parcours, niveau).slice(0, 3);

  return (
    <section aria-labelledby="titre-parcours" className="mx-auto w-full max-w-6xl px-4 sm:px-6">
      <h2 id="titre-parcours" className="text-2xl font-bold tracking-tight sm:text-3xl">
        {textes.titre}
      </h2>
      <p className="mt-2 text-muted-foreground">{textes.intro}</p>
      {/* Carrousel horizontal sur mobile, grille à partir de md. */}
      <ul className="-mx-4 mt-6 flex snap-x snap-mandatory gap-3 overflow-x-auto overscroll-x-contain px-4 pb-2 md:mx-0 md:grid md:grid-cols-3 md:overflow-visible md:px-0">
        {liste.map((p) => (
          <li key={p.id} className="w-[85%] shrink-0 snap-center md:w-auto">
            <PathCard parcours={p} />
          </li>
        ))}
      </ul>
    </section>
  );
}

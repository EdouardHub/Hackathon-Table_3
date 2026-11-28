"use client";

import { useId, useRef, type KeyboardEvent } from "react";
import { useNiveau } from "./niveau-context";
import { LIBELLES_ETAT, NIVEAUX, type ChoixNiveau, type Niveau } from "@/lib/niveaux";
import { t } from "@/lib/textes";
import { cn } from "@/lib/utils";

const textes = t.accueil.frise;

/** « Tous les niveaux » d'abord (aucun filtre, choix par défaut), puis les quatre étapes de la frise. */
const CHOIX: ChoixNiveau[] = [null, ...NIVEAUX];

/** Repère de chaque étape sur la frise Bac → Bac+5. */
const REPERES: Record<Niveau, string> = { lycee: "Bac", prepa: "Bac+1·2", licence: "Bac+3", master: "Bac+4·5" };

/** Centre de chaque étape sur la frise, en % de la largeur (4 colonnes égales). */
const centre = (index: number) => 12.5 + index * 25;

/**
 * Frise « Où en es-tu ? » (piste A de la critique impeccable, choix de Milyan) : Bac → Bac+5 avec un repère
 * « Tu es ici », et la suite de la frise colorée comme « ce que tu peux viser ». Remplace les pastilles de niveau.
 * Un seul groupe radio (Tous les niveaux + 4 étapes) : flèches pour changer, Tab pour sortir.
 */
export function FriseNiveau({ className }: { className?: string }) {
  const { niveau, choisirNiveau } = useNiveau();
  const boutons = useRef<(HTMLButtonElement | null)[]>([]);
  const idEtiquette = useId();
  const indexActif = niveau ? NIVEAUX.indexOf(niveau) : -1;

  function surTouche(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const decalage = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key];
    if (!decalage) return;
    event.preventDefault();
    const suivant = (index + decalage + CHOIX.length) % CHOIX.length;
    choisirNiveau(CHOIX[suivant]);
    boutons.current[suivant]?.focus();
  }

  return (
    <div className={cn("w-full", className)}>
      <div role="radiogroup" aria-labelledby={idEtiquette}>
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-2">
          <span id={idEtiquette} className="font-heading text-lg font-bold text-foreground">
            {t.accueil.niveauLabel}
          </span>
          <button
            ref={(element) => {
              boutons.current[0] = element;
            }}
            type="button"
            role="radio"
            aria-checked={niveau === null}
            tabIndex={niveau === null ? 0 : -1}
            onClick={() => choisirNiveau(null)}
            onKeyDown={(event) => surTouche(event, 0)}
            className={cn(
              "min-h-10 rounded-full px-4 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
              niveau === null
                ? "bg-foreground text-background"
                : "text-muted-foreground underline underline-offset-4 hover:text-foreground",
            )}
          >
            {t.accueil.tousNiveaux}
          </button>
        </div>

        <div className="relative mt-4">
          {/* Le trait de la frise : parcouru jusqu'à l'étape choisie, puis « ce que tu peux viser ». */}
          <div aria-hidden className="absolute inset-x-[12.5%] top-[2.375rem] h-1 rounded-full bg-border" />
          {indexActif >= 0 && (
            <>
              <div
                aria-hidden
                className="absolute top-[2.375rem] left-[12.5%] h-1 rounded-full bg-primary transition-[width] duration-300 ease-out motion-reduce:transition-none"
                style={{ width: `${centre(indexActif) - 12.5}%` }}
              />
              <div
                aria-hidden
                className="absolute top-[2.375rem] h-1 rounded-full bg-primary/30"
                style={{ left: `${centre(indexActif)}%`, right: "12.5%" }}
              />
            </>
          )}

          <div className="relative grid grid-cols-4">
            {NIVEAUX.map((valeur, i) => {
              const actif = i === indexActif;
              const passe = indexActif >= 0 && i < indexActif;
              return (
                <button
                  key={valeur}
                  ref={(element) => {
                    boutons.current[i + 1] = element;
                  }}
                  type="button"
                  role="radio"
                  aria-checked={actif}
                  tabIndex={actif ? 0 : -1}
                  onClick={() => choisirNiveau(valeur)}
                  onKeyDown={(event) => surTouche(event, i + 1)}
                  className="group flex flex-col items-center gap-1.5 rounded-xl px-1 pt-1 pb-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                >
                  <span className={cn("text-xs font-semibold tabular-nums", actif ? "text-primary" : "text-muted-foreground")}>
                    {REPERES[valeur]}
                  </span>
                  <span
                    aria-hidden
                    className={cn(
                      "flex size-5 items-center justify-center rounded-full border-[3px] transition-all duration-200 motion-reduce:transition-none",
                      actif
                        ? "scale-140 border-primary bg-primary ring-4 ring-accent"
                        : passe
                          ? "border-primary bg-primary"
                          : "border-input bg-background group-hover:border-primary",
                    )}
                  />
                  <span
                    className={cn(
                      "text-sm leading-tight sm:text-base",
                      actif ? "font-bold text-foreground" : "font-medium text-muted-foreground group-hover:text-foreground",
                    )}
                  >
                    {LIBELLES_ETAT[valeur]}
                  </span>
                  {actif && (
                    <span className="rounded-md bg-foreground px-2 py-0.5 text-xs font-bold text-background">{textes.ici}</span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <p aria-live="polite" className="mt-3 text-sm text-muted-foreground">
        {niveau ? textes.viser(LIBELLES_ETAT[niveau].toLowerCase()) : textes.tous}
      </p>
    </div>
  );
}

"use client";

import { useRef, type KeyboardEvent } from "react";
import { useNiveau } from "./niveau-context";
import { LIBELLES_NIVEAU, NIVEAUX } from "@/lib/niveaux";
import { t } from "@/lib/textes";
import { cn } from "@/lib/utils";

/** Choix du niveau (groupe radio : flèches pour changer, Tab pour sortir). */
export function LevelChips({ className }: { className?: string }) {
  const { niveau, choisirNiveau } = useNiveau();
  const boutons = useRef<(HTMLButtonElement | null)[]>([]);

  function surTouche(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const decalage = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key];
    if (!decalage) return;
    event.preventDefault();
    const suivant = (index + decalage + NIVEAUX.length) % NIVEAUX.length;
    choisirNiveau(NIVEAUX[suivant]);
    boutons.current[suivant]?.focus();
  }

  return (
    <div
      role="radiogroup"
      aria-label={t.accueil.niveauLabel}
      className={cn("inline-flex rounded-full bg-muted p-1", className)}
    >
      {NIVEAUX.map((valeur, index) => {
        const actif = valeur === niveau;
        return (
          <button
            key={valeur}
            ref={(element) => {
              boutons.current[index] = element;
            }}
            type="button"
            role="radio"
            aria-checked={actif}
            tabIndex={actif ? 0 : -1}
            onClick={() => choisirNiveau(valeur)}
            onKeyDown={(event) => surTouche(event, index)}
            className={cn(
              "min-h-10 rounded-full px-4 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:px-5 sm:text-base",
              actif
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:bg-background hover:text-foreground",
            )}
          >
            {LIBELLES_NIVEAU[valeur]}
          </button>
        );
      })}
    </div>
  );
}

"use client";

import { useId, useRef, type KeyboardEvent } from "react";
import { useNiveau } from "./niveau-context";
import { LIBELLES_ETAT, NIVEAUX, type ChoixNiveau } from "@/lib/niveaux";
import { t } from "@/lib/textes";
import { cn } from "@/lib/utils";

/** « Tous » d'abord (aucun filtre, choix par défaut), puis les niveaux. */
const CHOIX: ChoixNiveau[] = [null, ...NIVEAUX];

/**
 * « Où en es-tu ? Tous les niveaux · Au lycée · En prépa · En licence · En master » : le niveau où l'élève EN EST,
 * pas celui qu'il vise. Groupe radio (flèches pour changer, Tab pour sortir), étiquette visible.
 */
export function LevelChips({ className }: { className?: string }) {
  const { niveau, choisirNiveau } = useNiveau();
  const boutons = useRef<(HTMLButtonElement | null)[]>([]);
  const idEtiquette = useId();

  function surTouche(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const decalage = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key];
    if (!decalage) return;
    event.preventDefault();
    const suivant = (index + decalage + CHOIX.length) % CHOIX.length;
    choisirNiveau(CHOIX[suivant]);
    boutons.current[suivant]?.focus();
  }

  return (
    <div className={cn("flex flex-wrap items-center gap-x-3 gap-y-2", className)}>
      <span id={idEtiquette} className="text-base font-semibold text-foreground">
        {t.accueil.niveauLabel}
      </span>
      <div role="radiogroup" aria-labelledby={idEtiquette} className="inline-flex flex-wrap rounded-full bg-muted p-1">
        {CHOIX.map((valeur, index) => {
          const actif = valeur === niveau;
          return (
            <button
              key={valeur ?? "tous"}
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
              {valeur ? LIBELLES_ETAT[valeur] : t.accueil.tousNiveaux}
            </button>
          );
        })}
      </div>
    </div>
  );
}

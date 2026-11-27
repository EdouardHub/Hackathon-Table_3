"use client";

import { Button } from "@/components/ui/button";
import { recoTextes } from "../textes";
import type { Criterion, Weights } from "../types";

export const MAX_SLIDER_WEIGHT = 5;

const t = recoTextes.curseurs;

interface WeightSlidersProps {
  /** Critères qui ont des données (les autres n'ont pas de curseur) */
  criteria: readonly Criterion[];
  weights: Weights;
  onChange: (criterion: Criterion, weight: number) => void;
  onReset: () => void;
  /** true si les poids sont ceux de départ : le bouton de réinitialisation est alors inactif */
  isDefault: boolean;
}

function importanceLabel(weight: number): string {
  const index = Math.min(Math.max(Math.round(weight), 0), MAX_SLIDER_WEIGHT);
  return t.importance[index];
}

/** Curseurs d'importance des critères (étape 3 du parcours de démo). */
export function WeightSliders({ criteria, weights, onChange, onReset, isDefault }: WeightSlidersProps) {
  return (
    <section aria-labelledby="curseurs-titre" className="rounded-xl border border-border p-4 sm:p-6">
      <h2 id="curseurs-titre" className="text-xl font-bold tracking-tight">
        {t.titre}
      </h2>
      <p className="mt-1 text-base text-muted-foreground">{t.aide}</p>
      <div className="mt-5 grid gap-x-8 gap-y-4 sm:grid-cols-2">
        {criteria.map((criterion) => {
          const id = `poids-${criterion}`;
          const value = Math.min(weights[criterion], MAX_SLIDER_WEIGHT);
          const label = importanceLabel(value);
          return (
            <div key={criterion} className="flex flex-col">
              <div className="flex items-baseline justify-between gap-3">
                <label htmlFor={id} className="text-base font-medium">
                  {recoTextes.criteresTitre[criterion]}
                </label>
                <span aria-hidden="true" className="text-sm text-muted-foreground">
                  {label}
                </span>
              </div>
              <input
                id={id}
                type="range"
                min={0}
                max={MAX_SLIDER_WEIGHT}
                step={1}
                value={value}
                aria-valuetext={label}
                onChange={(event) => onChange(criterion, Number(event.target.value))}
                className="h-10 w-full cursor-pointer accent-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              />
            </div>
          );
        })}
      </div>
      <Button type="button" variant="outline" onClick={onReset} disabled={isDefault} className="mt-4">
        {t.reinitialiser}
      </Button>
    </section>
  );
}

"use client";

import { useMemo, useState } from "react";
import { DemoBadge } from "@/components/accueil/demo-badge";
import { cn } from "@/lib/utils";
import {
  BOOLEAN_FILTERS,
  MAX_COSTS,
  NO_FILTERS,
  availableFilters,
  hasActiveFilters,
  keepsResult,
  type AvailableFilters,
  type ResultFilters,
} from "../results-filters";
import { criteriaWithData, rankResults } from "../scoring";
import { recoTextes } from "../textes";
import type { ResultReviews } from "../reviews/review-summaries";
import { CRITERIA, type Criterion, type RecoResponse, type Weights } from "../types";
import { RecoResultsList } from "./reco-results-list";
import { WeightSliders } from "./weight-sliders";

const t = recoTextes.resultats;
const tf = recoTextes.resultats.filtres;
const euros = new Intl.NumberFormat("fr-FR");

const PILL_CLASS =
  "inline-flex min-h-10 items-center rounded-full border px-4 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none";

function Pill({ pressed, onClick, children }: { pressed: boolean; onClick: () => void; children: string }) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      onClick={onClick}
      className={cn(PILL_CLASS, pressed ? "border-primary bg-primary text-primary-foreground" : "border-border bg-background text-foreground hover:border-primary/60")}
    >
      {children}
    </button>
  );
}

/** Pastilles de filtres (D-DAT-07) : seuls ceux qui retireraient une formation de la liste sont proposés. */
function ResultFilterBar({ available, filters, onChange }: { available: AvailableFilters; filters: ResultFilters; onChange: (filters: ResultFilters) => void }) {
  const shown = BOOLEAN_FILTERS.filter((key) => available[key]);
  if (shown.length === 0 && !available.maxCost) return null;
  return (
    <div role="group" aria-label={tf.titre} className="flex flex-col gap-2">
      <p className="text-sm font-medium text-muted-foreground">{tf.titre}</p>
      <div className="flex flex-wrap gap-2">
        {shown.map((key) => (
          <Pill key={key} pressed={filters[key]} onClick={() => onChange({ ...filters, [key]: !filters[key] })}>
            {tf[key]}
          </Pill>
        ))}
        {available.maxCost &&
          MAX_COSTS.map((cost) => (
            <Pill key={cost} pressed={filters.maxCost === cost} onClick={() => onChange({ ...filters, maxCost: filters.maxCost === cost ? null : cost })}>
              {tf.maxCost(euros.format(cost))}
            </Pill>
          ))}
        {hasActiveFilters(filters) && (
          <button type="button" onClick={() => onChange(NO_FILTERS)} className="min-h-10 px-2 text-sm font-medium text-primary underline-offset-4 hover:underline">
            {tf.retirer}
          </button>
        )}
      </div>
    </div>
  );
}

/**
 * Page de résultats interactive : curseurs d'importance et classement recalculé
 * dans le navigateur (`rankResults`), sans rappeler l'API ni le LLM (T-REC-08).
 * `reviews` : avis vérifiés (C8) par formation, affichés sans entrer dans le classement (T-REC-16).
 */
export function RecoResultsView({ response, reviews = {} }: { response: RecoResponse; reviews?: Readonly<Record<string, ResultReviews>> }) {
  const [weights, setWeights] = useState<Weights>(response.weights);
  const criteria = useMemo(() => criteriaWithData(response.results), [response.results]);
  const ranked = useMemo(() => rankResults(response.results, weights), [response.results, weights]);
  const isDefault = CRITERIA.every((criterion) => weights[criterion] === response.weights[criterion]);
  const [filters, setFilters] = useState<ResultFilters>(NO_FILTERS);
  const available = useMemo(() => availableFilters(response.results), [response.results]);
  const shownResults = useMemo(() => ranked.filter((result) => keepsResult(result, filters)), [ranked, filters]);
  const filtering = hasActiveFilters(filters);
  const leader = ranked[0]?.summary.programName;

  function changeWeight(criterion: Criterion, weight: number): void {
    setWeights((previous) => ({ ...previous, [criterion]: weight }));
  }

  return (
    <div className="flex flex-col gap-6">
      {response.meta.isMock && (
        <p role="note" className="flex flex-wrap items-center gap-2 rounded-lg bg-muted px-4 py-3 text-base text-muted-foreground">
          <DemoBadge />
          {t.maquette}
        </p>
      )}
      {response.relaxations.length > 0 && (
        <div role="note" className="border-l-2 border-primary pl-4 text-base">
          <p className="font-medium">{t.elargi}</p>
          <ul className="mt-1 list-disc pl-5 text-muted-foreground">
            {response.relaxations.map((relaxation) => (
              <li key={relaxation.criterion}>{relaxation.message}</li>
            ))}
          </ul>
        </div>
      )}
      {/* Un curseur seul ne change rien (seul le rapport entre les poids compte) : pas de panneau. */}
      {criteria.length > 1 && (
        <WeightSliders
          criteria={criteria}
          weights={weights}
          onChange={changeWeight}
          onReset={() => setWeights(response.weights)}
          isDefault={isDefault}
        />
      )}
      <p aria-live="polite" className="sr-only">
        {!isDefault && leader ? recoTextes.curseurs.annonce(leader) : ""}
      </p>
      <ResultFilterBar available={available} filters={filters} onChange={setFilters} />
      <p aria-live="polite" className="sr-only">
        {filtering ? tf.annonce(shownResults.length) : ""}
      </p>
      {ranked.length === 0 ? (
        <p className="text-base text-muted-foreground">{t.aucunResultat}</p>
      ) : shownResults.length === 0 ? (
        <div className="flex flex-col items-start gap-2">
          <p className="text-base text-muted-foreground">{tf.aucun}</p>
          <button type="button" onClick={() => setFilters(NO_FILTERS)} className="min-h-10 text-sm font-medium text-primary underline-offset-4 hover:underline">
            {tf.retirer}
          </button>
        </div>
      ) : (
        <RecoResultsList results={shownResults} weights={weights} isMock={response.meta.isMock} reviews={reviews} filters={filters} />
      )}
    </div>
  );
}

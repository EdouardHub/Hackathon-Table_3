"use client";

import { useMemo, useState } from "react";
import { DemoBadge } from "@/components/accueil/demo-badge";
import { intituleComplet } from "@/lib/data/intitules";
import { criteriaWithData, rankResults } from "../scoring";
import { recoTextes } from "../textes";
import type { ResultReviews } from "../reviews/review-summaries";
import { CRITERIA, type Criterion, type RecoResponse, type Weights } from "../types";
import { RecoResultsList } from "./reco-results-list";
import { WeightSliders } from "./weight-sliders";

const t = recoTextes.resultats;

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
        {!isDefault && leader ? recoTextes.curseurs.annonce(intituleComplet(leader)) : ""}
      </p>
      {ranked.length === 0 ? (
        <p className="text-base text-muted-foreground">{t.aucunResultat}</p>
      ) : (
        <RecoResultsList results={ranked} weights={weights} isMock={response.meta.isMock} reviews={reviews} />
      )}
    </div>
  );
}

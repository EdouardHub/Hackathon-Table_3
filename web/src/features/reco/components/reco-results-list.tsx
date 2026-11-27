import Link from "next/link";
import { Fragment } from "react";
import { DemoBadge } from "@/components/accueil/demo-badge";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { routes } from "@/lib/routes";
import type { ResultReviews } from "../reviews/review-summaries";
import { recoTextes } from "../textes";
import { CRITERIA, type ProgramLocation, type RecoResult, type Weights } from "../types";
import { ResultReviewsSummary } from "./result-reviews";

const t = recoTextes.resultats;
const percentFormat = new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 1 });

interface RecoResultsListProps {
  /** Résultats déjà classés (par `rankResults`) */
  results: readonly RecoResult[];
  /** Poids en cours : un critère inconnu n'est signalé que s'il compte */
  weights: Weights;
  isMock: boolean;
  /** Avis vérifiés (C8) par identifiant de formation ; absent = pas assez d'avis */
  reviews: Readonly<Record<string, ResultReviews>>;
}

/** Liste classée des formations (présentation seule ; l'état des curseurs est dans `RecoResultsView`). */
export function RecoResultsList({ results, weights, isMock, reviews }: RecoResultsListProps) {
  return (
    <ol className="flex flex-col gap-4">
      {results.map((result, position) => (
        <li key={result.programId}>
          <ResultCard result={result} rank={position + 1} weights={weights} isMock={isMock} reviews={reviews[result.programId]} />
        </li>
      ))}
    </ol>
  );
}

interface ResultCardProps {
  result: RecoResult;
  rank: number;
  weights: Weights;
  /** Donnée fictive : badge « Exemple » obligatoire (DESIGN.md) */
  isMock: boolean;
  reviews: ResultReviews | undefined;
}

function ResultCard({ result, rank, weights, isMock, reviews }: ResultCardProps) {
  const { summary, explanation } = result;
  const unknownCriteria = CRITERIA.filter((criterion) => result.scores[criterion] === null && weights[criterion] > 0);
  const details = [summary.city, summary.durationYears === null ? null : t.annees(summary.durationYears)]
    .filter((detail): detail is string => detail !== null)
    .join(" · ");

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
              {t.rang(rank)}
              {isMock && <DemoBadge />}
            </p>
            <CardTitle className="mt-1 text-lg leading-snug">{summary.programName}</CardTitle>
            <CardDescription className="mt-1">
              <Link
                href={routes.etablissement(result.institutionId, "formations", { formation: result.programId })}
                className="font-medium text-primary underline-offset-4 hover:underline"
              >
                {summary.institutionName}
              </Link>
              {details && ` · ${details}`}
            </CardDescription>
          </div>
          <Badge variant="secondary" className="shrink-0">
            {t.score(Math.round(result.totalScore * 100))}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        <p className="text-base leading-relaxed">{explanation.text}</p>
        {explanation.facts.length > 0 && (
          <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-sm text-muted-foreground">
            {explanation.facts.map((fact) => (
              <Fragment key={fact.field}>
                <dt className="font-medium text-foreground/80">{recoTextes.champs[fact.field] ?? fact.field}</dt>
                <dd>
                  {fact.value} <span className="text-xs">({fact.source})</span>
                </dd>
              </Fragment>
            ))}
          </dl>
        )}
        {unknownCriteria.length > 0 && (
          <p className="text-sm text-muted-foreground">
            {t.nonRenseigne} {unknownCriteria.map((criterion) => recoTextes.criteres[criterion]).join(", ")}
          </p>
        )}
        {reviews && <ResultReviewsSummary reviews={reviews} institutionId={result.institutionId} />}
        {result.otherLocations && result.otherLocations.length > 0 && (
          <OtherLocations locations={result.otherLocations} total={(result.locationCount ?? 1) - 1} />
        )}
      </CardContent>
    </Card>
  );
}

/** Autres établissements qui proposent la même formation (liste dépliable, sans JavaScript). */
function OtherLocations({ locations, total }: { locations: readonly ProgramLocation[]; total: number }) {
  return (
    <details className="rounded-lg border border-border">
      <summary className="flex min-h-10 cursor-pointer items-center px-3 text-sm font-medium text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">
        {t.aussiDans(total)}
      </summary>
      <ul className="divide-y divide-border px-3 pb-2 text-sm">
        {locations.map((location) => {
          const details = [
            location.city,
            location.accessRate === null ? null : t.tauxAcces(percentFormat.format(location.accessRate)),
          ].filter((detail): detail is string => detail !== null);
          return (
            <li key={location.programId} className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 py-2">
              <Link
                href={routes.etablissement(location.institutionId, "formations", { formation: location.programId })}
                className="text-primary underline-offset-4 hover:underline"
              >
                {location.institutionName}
              </Link>
              <span className="text-muted-foreground">{details.join(" · ")}</span>
            </li>
          );
        })}
      </ul>
      {total > locations.length && <p className="px-3 pb-3 text-sm text-muted-foreground">{t.etAutres(total - locations.length)}</p>}
    </details>
  );
}

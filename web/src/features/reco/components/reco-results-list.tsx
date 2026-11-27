import Link from "next/link";
import { Fragment } from "react";
import { DemoBadge } from "@/components/accueil/demo-badge";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { recoTextes } from "../textes";
import { CRITERIA, type RecoResponse, type RecoResult, type Weights } from "../types";

const t = recoTextes.resultats;

/** Liste classée des formations d'une réponse C5 (sans curseurs : T-REC-08). */
export function RecoResultsList({ response }: { response: RecoResponse }) {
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
      <ol className="flex flex-col gap-4">
        {response.results.map((result, position) => (
          <li key={result.programId}>
            <ResultCard result={result} rank={position + 1} weights={response.weights} isMock={response.meta.isMock} />
          </li>
        ))}
      </ol>
    </div>
  );
}

interface ResultCardProps {
  result: RecoResult;
  rank: number;
  weights: Weights;
  /** Donnée fictive : badge « Exemple » obligatoire (DESIGN.md) */
  isMock: boolean;
}

function ResultCard({ result, rank, weights, isMock }: ResultCardProps) {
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
              <Link href={`/etablissements/${result.institutionId}`} className="font-medium text-primary underline-offset-4 hover:underline">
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
      </CardContent>
    </Card>
  );
}

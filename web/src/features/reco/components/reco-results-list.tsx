import Link from "next/link";
import { Fragment } from "react";
import { DemoBadge } from "@/components/accueil/demo-badge";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { intituleComplet, nomEtablissement } from "@/lib/data/intitules";
import { sourcesAffichees } from "@/lib/data/sources";
import { routes } from "@/lib/routes";
import type { ResultReviews } from "../reviews/review-summaries";
import { locationsByCity } from "../locations";
import { NO_FILTERS, hasActiveFilters, passesFilters, type ResultFilters } from "../results-filters";
import { recoTextes } from "../textes";
import { CRITERIA, type ProgramLocation, type RecoResult, type Weights } from "../types";
import { ResultReviewsSummary } from "./result-reviews";

const t = recoTextes.resultats;
const percentFormat = new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 1 });
/** Titre en noir (front), souligné au survol ; il ouvre la page de la formation (social, D-SOC-09). */
const TITLE_LINK_CLASS =
  "rounded-sm underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

/** Majuscule initiale, comme les autres pages du site (recherche, fiche). */
function capitalized(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/**
 * Source d'un fait en clair : « parcoursup-2025 (Licence Ouverte v2.0 (Etalab)) » → « Parcoursup 2025 »,
 * « Source : Onisep (ODbL 1.0) » → « Onisep (ODbL 1.0) » ; même table que la fiche (`lib/data/sources.ts`).
 */
function readableSource(source: string): string {
  const coded = /^([a-z0-9+-]+) \((.+)\)$/.exec(source.trim());
  if (coded) return sourcesAffichees(coded[1], coded[2]).map((s) => s.nom).join(", ");
  return source.replace(/^Source\s*:\s*/i, "");
}

interface RecoResultsListProps {
  /** Résultats déjà classés (par `rankResults`) */
  results: readonly RecoResult[];
  /** Poids en cours : un critère inconnu n'est signalé que s'il compte */
  weights: Weights;
  isMock: boolean;
  /** Avis vérifiés (C8) par identifiant de formation ; absent = pas assez d'avis */
  reviews: Readonly<Record<string, ResultReviews>>;
  /** Filtres actifs : une carte de filière n'affiche que les établissements qui les passent */
  filters?: ResultFilters;
}

/** Liste classée des formations (présentation seule ; l'état des curseurs est dans `RecoResultsView`). */
export function RecoResultsList({ results, weights, isMock, reviews, filters = NO_FILTERS }: RecoResultsListProps) {
  return (
    <ol className="flex flex-col gap-4">
      {results.map((result, position) => (
        <li key={result.programId}>
          <ResultCard result={result} rank={position + 1} weights={weights} isMock={isMock} reviews={reviews[result.programId]} filters={filters} />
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
  filters: ResultFilters;
}

/**
 * Une carte par formation. Proposée par plusieurs établissements, c'est une carte de filière
 * (D-REC-04) : aucun établissement en tête, tous listés par ville.
 */
function ResultCard({ result, rank, weights, isMock, reviews, filters }: ResultCardProps) {
  const { summary, explanation } = result;
  const locationCount = result.locationCount ?? 1;
  const isFiliere = locationCount > 1;
  const unknownCriteria = CRITERIA.filter((criterion) => result.scores[criterion] === null && weights[criterion] > 0);
  const duration = summary.durationYears === null ? null : t.annees(summary.durationYears);
  const details = [isFiliere ? null : summary.city, duration].filter((detail): detail is string => detail !== null).join(" · ");

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
              {t.rang(rank)}
              {isMock && <DemoBadge />}
            </p>
            <CardTitle className="mt-1 text-lg leading-snug">
              {/* Carte de filière : pas une formation précise, chaque établissement de la liste ouvre la sienne. */}
              {isFiliere ? (
                intituleComplet(summary.programName)
              ) : (
                <Link href={routes.formation(result.programId)} className={TITLE_LINK_CLASS}>
                  {intituleComplet(summary.programName)}
                </Link>
              )}
            </CardTitle>
            <CardDescription className="mt-1">
              {isFiliere ? (
                <span className="font-medium text-foreground/80">{t.proposeeDans(locationCount)}</span>
              ) : (
                <Link
                  href={routes.etablissement(result.institutionId)}
                  className="font-medium text-primary underline-offset-4 hover:underline"
                >
                  {nomEtablissement(summary.institutionName)}
                </Link>
              )}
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
                  {capitalized(fact.value)} <span className="text-xs">· {readableSource(fact.source)}</span>
                </dd>
              </Fragment>
            ))}
          </dl>
        )}
        {unknownCriteria.length > 0 && (
          <p className="text-sm text-muted-foreground">
            {t.nonRenseigne} {unknownCriteria.map((criterion) => recoTextes.criteresTitre[criterion]).join(", ")}
          </p>
        )}
        {/* Avis d'un seul établissement : pas sur une carte de filière, où il le mettrait en avant. */}
        {reviews && !isFiliere && <ResultReviewsSummary reviews={reviews} institutionId={result.institutionId} />}
        {isFiliere && <FiliereLocations {...filteredLocations(result, locationCount, filters)} />}
      </CardContent>
    </Card>
  );
}

/** Établissements d'une filière à afficher : tous, ou seulement ceux qui passent les filtres actifs. */
function filteredLocations(result: RecoResult, locationCount: number, filters: ResultFilters): { locations: ProgramLocation[]; total: number } {
  const all = locationsByCity(result);
  if (!hasActiveFilters(filters)) return { locations: all, total: locationCount };
  const kept = all.filter((location) => passesFilters(location.filters, filters));
  return { locations: kept, total: kept.length };
}

/** Établissements d'une filière, rangés par ville (liste dépliable, sans JavaScript). */
function FiliereLocations({ locations, total }: { locations: readonly ProgramLocation[]; total: number }) {
  return (
    <details className="rounded-lg border border-border">
      <summary className="flex min-h-10 cursor-pointer items-center px-3 text-sm font-medium text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">
        {t.voirEtablissements(total)}
      </summary>
      <ul className="divide-y divide-border px-3 pb-2 text-sm">
        {locations.map((location) => {
          const details = [
            location.city,
            location.accessRate === null ? null : t.tauxAcces(percentFormat.format(location.accessRate)),
          ].filter((detail): detail is string => detail !== null);
          return (
            <li key={location.programId} className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 py-2">
              {/* Chaque ligne est la formation dans cet établissement : elle ouvre la page de la formation. */}
              <Link href={routes.formation(location.programId)} className="text-primary underline-offset-4 hover:underline">
                {nomEtablissement(location.institutionName)}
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

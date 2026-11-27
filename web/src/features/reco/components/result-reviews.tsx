import Link from "next/link";
import { DemoBadge } from "@/components/accueil/demo-badge";
import { routes } from "@/lib/routes";
import { REVIEW_CRITERIA, type ResultReviews } from "../reviews/review-summaries";
import { recoTextes } from "../textes";

const t = recoTextes.avis;
const noteFormat = new Intl.NumberFormat("fr-FR", { minimumFractionDigits: 1, maximumFractionDigits: 1 });

interface ResultReviewsSummaryProps {
  reviews: ResultReviews;
  institutionId: string;
}

/**
 * Synthèse des avis vérifiés d'un résultat (C8, T-REC-16) : présentée comme un ressenti,
 * sans effet sur le classement, avec le badge « Exemple » si un avis de démo y figure.
 */
export function ResultReviewsSummary({ reviews, institutionId }: ResultReviewsSummaryProps) {
  return (
    <div className="rounded-lg bg-muted px-4 py-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm font-medium text-foreground">
          {reviews.scope === "program" ? t.surFormation(reviews.count) : t.surEtablissement(reviews.count)}
        </p>
        {reviews.hasDemo && <DemoBadge />}
      </div>
      <dl className="mt-2 grid gap-x-6 gap-y-1 text-sm sm:grid-cols-2">
        {REVIEW_CRITERIA.map((criterion) => (
          <div key={criterion} className="flex items-baseline justify-between gap-3">
            <dt className="text-muted-foreground">{t.criteres[criterion]}</dt>
            <dd className="shrink-0 font-semibold text-foreground tabular-nums">
              {noteFormat.format(reviews.averages[criterion])}
              <span className="font-normal text-muted-foreground"> {t.surCinq}</span>
            </dd>
          </div>
        ))}
      </dl>
      <p className="mt-2 text-xs text-muted-foreground">
        {t.horsClassement}{" "}
        <Link
          href={routes.etablissement(institutionId)}
          className="font-medium text-primary underline-offset-4 hover:underline focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          {t.lire}
        </Link>
      </p>
    </div>
  );
}

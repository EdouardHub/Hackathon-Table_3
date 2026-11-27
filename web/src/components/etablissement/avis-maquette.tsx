import { BadgeCheckIcon } from "lucide-react";
import { DemoBadge } from "@/components/accueil/demo-badge";
import { avisAgregesMaquette, avisDetailMaquette, avisInsuffisantsMaquette, CRITERES_AVIS } from "@/lib/mock/avis";
import { t } from "@/lib/textes";

const textes = t.fiche.avis;
const note = new Intl.NumberFormat("fr-FR", { minimumFractionDigits: 1, maximumFractionDigits: 1 });

/**
 * Remplaçant de <ReviewsSummary> + <ReviewsList> (C7, social) tant qu'ils ne
 * sont pas exportés par "@/features/social". Même règle : rien sous 3 avis.
 */
export function AvisMaquette({ institutionId }: { institutionId: string }) {
  const agreges = avisAgregesMaquette[institutionId];
  const details = avisDetailMaquette[institutionId] ?? [];

  if (!agreges) {
    const n = avisInsuffisantsMaquette[institutionId] ?? 0;
    return (
      <p className="rounded-2xl border border-dashed border-border p-5 text-muted-foreground">
        {textes.insuffisant(n)}
      </p>
    );
  }

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-border p-5 sm:p-6">
        <div className="flex items-start justify-between gap-3">
          <p className="text-muted-foreground">{textes.selon(agreges.reviewCount)}</p>
          <DemoBadge />
        </div>
        <dl className="mt-5 grid gap-x-10 gap-y-5 md:grid-cols-2">
          {CRITERES_AVIS.map((critere) => {
            const valeur = agreges[critere.id];
            return (
              <div key={critere.id}>
                <div className="flex items-baseline justify-between gap-3">
                  <dt className="font-semibold text-foreground">{critere.nom}</dt>
                  <dd className="shrink-0 font-heading text-lg font-bold text-foreground tabular-nums">
                    {note.format(valeur)}
                    <span className="text-sm font-medium text-muted-foreground">{" / 5"}</span>
                  </dd>
                </div>
                <div aria-hidden className="mt-2 h-2 overflow-hidden rounded-full bg-muted">
                  <div className="h-full rounded-full bg-primary" style={{ width: `${(valeur / 5) * 100}%` }} />
                </div>
                <p className="mt-1.5 text-sm text-muted-foreground">{critere.description}</p>
              </div>
            );
          })}
        </dl>
      </div>

      {details.length > 0 && (
        <ul className="space-y-3">
          {details.map((avis) => (
            <li key={avis.id} className="rounded-2xl bg-muted p-5">
              <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm">
                <span className="font-semibold text-foreground">{avis.auteur}</span>
                <BadgeCheckIcon aria-hidden className="size-4 text-primary" />
                <span className="text-muted-foreground">{avis.statut}</span>
                {avis.isDemo && <DemoBadge className="ml-auto" />}
              </p>
              <p className="mt-2 text-pretty text-foreground">{avis.commentaire}</p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

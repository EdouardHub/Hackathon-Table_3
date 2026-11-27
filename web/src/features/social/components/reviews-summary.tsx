import { DemoBadge } from "@/components/accueil/demo-badge";
import { getSyntheseAvis } from "../lib/reviews";
import { textesSocial } from "../textes";

const textes = textesSocial.avis;
const note = new Intl.NumberFormat("fr-FR", { minimumFractionDigits: 1, maximumFractionDigits: 1 });

/**
 * Synthèse des avis vérifiés (C7, C8) : moyenne des 4 critères, à partir de 3 avis.
 * Composant serveur, pour l'onglet École de la fiche (même rendu que la maquette de front).
 */
export async function ReviewsSummary({ institutionId, programId }: { institutionId: string; programId?: string }) {
  const synthese = await getSyntheseAvis(institutionId, programId);

  if (!synthese.moyennes) {
    return (
      <p className="rounded-2xl border border-dashed border-border p-5 text-muted-foreground">
        {textes.insuffisant(synthese.count)}
      </p>
    );
  }

  const moyennes = synthese.moyennes;
  return (
    <div className="rounded-2xl border border-border p-5 sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <p className="text-muted-foreground">{textes.selon(synthese.count)}</p>
        {synthese.hasDemo && <DemoBadge />}
      </div>
      <dl className="mt-5 grid gap-x-10 gap-y-5 md:grid-cols-2">
        {textes.criteres.map((critere) => {
          const valeur = moyennes[critere.id];
          return (
            <div key={critere.id}>
              <div className="flex items-baseline justify-between gap-3">
                <dt className="font-semibold text-foreground">{critere.nom}</dt>
                <dd className="shrink-0 font-heading text-lg font-bold text-foreground tabular-nums">
                  {note.format(valeur)}
                  <span className="text-sm font-medium text-muted-foreground"> {textes.surCinq}</span>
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
  );
}

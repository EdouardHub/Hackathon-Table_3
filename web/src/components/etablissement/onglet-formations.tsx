import { ChevronDownIcon, ExternalLinkIcon } from "lucide-react";
import Link from "next/link";
import { SourceDonnees } from "./source-donnees";
import {
  formaterDuree,
  formaterNombre,
  formaterTaux,
  GROUPES_DIPLOME,
  LIBELLE_PLATEFORME,
} from "@/lib/data/libelles";
import type { FicheEtablissement, Formation } from "@/lib/data/types";
import { routes } from "@/lib/routes";
import { t } from "@/lib/textes";

const textes = t.fiche.formations;

function CarteFormation({ formation: f }: { formation: Formation }) {
  const faits = [
    { terme: textes.duree, valeur: formaterDuree(f.durationYears) },
    { terme: textes.niveau, valeur: f.levelAfterBac === null ? null : `Bac + ${f.levelAfterBac}` },
    { terme: textes.admission, valeur: LIBELLE_PLATEFORME[f.admissionPlatform] },
    { terme: textes.tauxAcces, valeur: formaterTaux(f.accessRate) },
    { terme: textes.places, valeur: formaterNombre(f.capacity) },
    { terme: textes.alternance, valeur: f.apprenticeship === null ? null : f.apprenticeship ? textes.oui : textes.non },
  ].filter((fait) => fait.valeur !== null);

  return (
    <article className="rounded-2xl border border-border bg-background p-5">
      <h4 className="font-heading text-lg leading-snug font-bold text-pretty">{f.name}</h4>
      <dl className="mt-3 flex flex-wrap gap-x-6 gap-y-2 text-sm">
        {faits.map(({ terme, valeur }) => (
          <div key={terme}>
            <dt className="text-muted-foreground">{terme}</dt>
            <dd className="font-semibold text-foreground tabular-nums">{valeur}</dd>
          </div>
        ))}
      </dl>
      {f.accessRate === null && f.admissionPlatform === "direct" && (
        <p className="mt-3 text-sm text-muted-foreground">{textes.horsPlateforme}</p>
      )}
      <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm font-medium">
        <Link
          href={routes.social(f.institutionId, { formation: f.id })}
          className="text-primary underline-offset-4 hover:underline focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          {textes.questions}
        </Link>
        {f.url && (
          <a
            href={f.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-primary underline-offset-4 hover:underline focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            {textes.ficheOfficielle}
            <ExternalLinkIcon aria-hidden className="size-3.5" />
            <span className="sr-only">{t.fiche.nouvelOnglet}</span>
          </a>
        )}
      </div>
    </article>
  );
}

/** Formations groupées par type de diplôme, en menus dépliables (Q-SOC-01). */
export function OngletFormations({ fiche }: { fiche: FicheEtablissement }) {
  const groupes = GROUPES_DIPLOME.map((g) => ({
    ...g,
    formations: fiche.formations.filter((f) => g.types.includes(f.degreeType)),
  })).filter((g) => g.formations.length > 0);

  if (groupes.length === 0) {
    return <p className="rounded-2xl border border-dashed border-border p-6 text-muted-foreground">{textes.aucune}</p>;
  }

  return (
    <section aria-labelledby="titre-formations" className="space-y-4">
      <h2 id="titre-formations" className="sr-only">
        {t.fiche.onglets.formations}
      </h2>
      {groupes.map((groupe, index) => (
        <details key={groupe.titre} open={index === 0 || groupes.length <= 2} className="group rounded-2xl bg-muted">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-3 rounded-2xl px-5 py-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring [&::-webkit-details-marker]:hidden">
            <h3 className="font-heading text-xl font-bold">
              {groupe.titre}{" "}
              <span className="font-sans text-base font-medium text-muted-foreground tabular-nums">
                ({groupe.formations.length})
              </span>
            </h3>
            <ChevronDownIcon
              aria-hidden
              className="size-5 shrink-0 text-muted-foreground transition-transform group-open:rotate-180 motion-reduce:transition-none"
            />
          </summary>
          <div className="grid gap-3 px-3 pb-3 md:grid-cols-2">
            {groupe.formations.map((f) => (
              <CarteFormation key={f.id} formation={f} />
            ))}
          </div>
        </details>
      ))}
      <SourceDonnees lignes={fiche.formations} />
    </section>
  );
}

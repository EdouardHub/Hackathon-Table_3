import Link from "next/link";
import { AvisMaquette } from "./avis-maquette";
import { SourceDonnees } from "./source-donnees";
import { LIBELLE_PLATEFORME, LIBELLE_SECTEUR, LIBELLE_TYPE_ETABLISSEMENT } from "@/lib/data/libelles";
import type { FicheEtablissement } from "@/lib/data/types";
import { routes } from "@/lib/routes";
import { t } from "@/lib/textes";

const textes = t.fiche.ecole;

export function OngletEcole({ fiche }: { fiche: FicheEtablissement }) {
  const { etablissement: e, composantes, formations } = fiche;
  const plateformes = [...new Set(formations.map((f) => LIBELLE_PLATEFORME[f.admissionPlatform]))];
  const enBref = [
    { terme: textes.type, valeur: LIBELLE_TYPE_ETABLISSEMENT[e.kind] },
    { terme: textes.statut, valeur: e.sector ? LIBELLE_SECTEUR[e.sector] : null },
    { terme: textes.ville, valeur: [e.city, e.region].filter(Boolean).join(", ") || null },
    { terme: textes.formations, valeur: String(formations.length) },
    { terme: textes.admission, valeur: plateformes.join(", ") || null },
  ];

  return (
    <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_20rem] lg:gap-16">
      <section aria-labelledby="titre-avis" className="order-2 lg:order-1">
        <h2 id="titre-avis" className="text-2xl font-bold tracking-tight">
          {textes.avisTitre}
        </h2>
        <p className="mt-2 max-w-[62ch] text-muted-foreground">{textes.avisIntro}</p>
        <div className="mt-6">
          <AvisMaquette institutionId={e.id} />
        </div>
      </section>

      <aside className="order-1 space-y-8 lg:order-2">
        <section aria-labelledby="titre-en-bref">
          <h2 id="titre-en-bref" className="text-lg font-bold">
            {textes.enBref}
          </h2>
          <dl className="mt-3 divide-y divide-border rounded-2xl border border-border">
            {enBref.map(({ terme, valeur }) => (
              <div key={terme} className="flex justify-between gap-4 px-4 py-3 text-sm">
                <dt className="text-muted-foreground">{terme}</dt>
                <dd className="text-right font-medium text-foreground">{valeur ?? textes.inconnu}</dd>
              </div>
            ))}
          </dl>
        </section>

        {composantes.length > 0 && (
          <section aria-labelledby="titre-composantes">
            <h2 id="titre-composantes" className="text-lg font-bold">
              {textes.composantes}
            </h2>
            <ul className="mt-3 space-y-2">
              {composantes.map((c) => (
                <li key={c.id}>
                  <Link
                    href={routes.etablissement(c.id)}
                    className="font-medium text-primary underline-offset-4 hover:underline focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                  >
                    {c.name}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}

        <SourceDonnees lignes={[e]} />
      </aside>
    </div>
  );
}

import { ChevronDownIcon, ExternalLinkIcon } from "lucide-react";
import { Pastilles } from "@/components/navigation/onglets";
import { SimilarFormations } from "@/features/reco";
import Link from "next/link";
import {
  formaterDuree,
  formaterNombre,
  formaterTaux,
  LIBELLE_DIPLOME,
  LIBELLE_PLATEFORME,
  libelleNiveauSortie,
  ORDRE_DIPLOMES,
} from "@/lib/data/libelles";
import { decouperIntitule } from "@/lib/data/intitules";
import type { FicheEtablissement, Formation } from "@/lib/data/types";
import { routes } from "@/lib/routes";
import { t } from "@/lib/textes";
import { cn } from "@/lib/utils";

const textes = t.fiche.formations;
const lien =
  "text-primary underline-offset-4 hover:underline focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

/** Clé de niveau : 0 = non renseigné, sinon le nombre d'années après le bac. */
const cleNiveau = (f: Formation) => (f.levelAfterBac && f.levelAfterBac > 0 ? f.levelAfterBac : 0);

function CarteFormation({ formation: f, miseEnAvant }: { formation: Formation; miseEnAvant: boolean }) {
  const { titre, precision } = decouperIntitule(f.name);
  const faits = [
    { terme: textes.duree, valeur: formaterDuree(f.durationYears) },
    { terme: textes.admission, valeur: LIBELLE_PLATEFORME[f.admissionPlatform] },
    { terme: textes.tauxAcces, valeur: formaterTaux(f.accessRate) },
    { terme: textes.places, valeur: formaterNombre(f.capacity) },
    { terme: textes.alternance, valeur: f.apprenticeship === null ? null : f.apprenticeship ? textes.oui : textes.non },
  ].filter((fait) => fait.valeur !== null);

  return (
    <article
      id={`formation-${f.id}`}
      aria-current={miseEnAvant ? "true" : undefined}
      className={cn(
        "scroll-mt-32 rounded-2xl border bg-background p-5",
        miseEnAvant ? "border-primary ring-3 ring-ring/25" : "border-border",
      )}
    >
      {miseEnAvant && <p className="mb-2 text-xs font-semibold text-primary">{textes.selectionnee}</p>}
      <h4 className="font-heading text-lg leading-snug font-bold text-pretty">
        <Link href={routes.formation(f.id)} className="rounded-sm hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">
          {titre}
        </Link>
      </h4>
      {precision && <p className="mt-1 text-sm text-pretty text-muted-foreground">{precision}</p>}
      <dl className="mt-3 flex flex-wrap gap-x-6 gap-y-2 text-sm">
        {faits.map(({ terme, valeur }) => (
          <div key={terme}>
            <dt className="text-muted-foreground">{terme}</dt>
            <dd className="font-semibold text-foreground tabular-nums">{valeur}</dd>
          </div>
        ))}
      </dl>
      {f.insertion && (
        <p className="mt-3 text-sm text-pretty text-foreground">
          <span className="font-semibold tabular-nums">{formaterTaux(Math.round(f.insertion.tauxEmploi))}</span>{" "}
          {textes.insertion(f.insertion.moisApres)}
          {f.insertion.tauxStable !== null && <>{textes.insertionStable(formaterTaux(Math.round(f.insertion.tauxStable)) ?? "")}</>}
          {f.insertion.portee === "mention" && <span className="text-muted-foreground"> {textes.insertionMention}</span>}
          {f.insertion.diplomes !== null && (
            <span className="block text-xs text-muted-foreground">
              {textes.insertionBase(f.insertion.diplomes, f.insertion.promotion)}
            </span>
          )}
        </p>
      )}
      {f.accessRate === null && f.admissionPlatform === "direct" && (
        <p className="mt-3 text-sm text-muted-foreground">{textes.horsPlateforme}</p>
      )}
      <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm font-medium">
        {/* Page de la formation (social, D-SOC-09) : chiffres officiels, anciens, chiffres des étudiants. */}
        <Link href={routes.formation(f.id)} className={lien}>
          {textes.voirFormation}
        </Link>
        <Link href={routes.social(f.institutionId, { formation: f.id })} className={lien}>
          {textes.questions}
        </Link>
        {f.url && (
          <a href={f.url} target="_blank" rel="noopener noreferrer" className={cn(lien, "inline-flex items-center gap-1")}>
            {textes.ficheOfficielle}
            <ExternalLinkIcon aria-hidden className="size-3.5" />
            <span className="sr-only">{t.fiche.nouvelOnglet}</span>
          </a>
        )}
      </div>
    </article>
  );
}

/**
 * Onglet Formations, trié par niveau de sortie puis par type de diplôme
 * (schéma de Milyan). `bac` filtre un niveau ; `formation` met une formation
 * en avant (clic depuis la recherche ou les résultats de reco).
 */
export function OngletFormations({
  fiche,
  bac,
  formationId,
}: {
  fiche: FicheEtablissement;
  bac: number | null;
  formationId: string | null;
}) {
  const formations = fiche.formations;
  if (formations.length === 0) {
    return <p className="rounded-2xl border border-dashed border-border p-6 text-muted-foreground">{textes.aucune}</p>;
  }

  const selectionnee = formations.find((f) => f.id === formationId) ?? null;
  const niveaux = [...new Set(formations.map(cleNiveau))].sort((a, b) => (a || 99) - (b || 99));
  // Un filtre qui cacherait la formation sélectionnée est ignoré.
  const filtre = bac !== null && niveaux.includes(bac) && (!selectionnee || cleNiveau(selectionnee) === bac) ? bac : null;
  const visibles = niveaux.filter((n) => filtre === null || n === filtre);

  const groupes = visibles.map((niveau) => {
    const duNiveau = formations.filter((f) => cleNiveau(f) === niveau);
    const parType = ORDRE_DIPLOMES.map((type) => ({
      type,
      formations: duNiveau.filter((f) => f.degreeType === type).sort((a, b) => a.name.localeCompare(b.name, "fr")),
    })).filter((g) => g.formations.length > 0);
    return { niveau, total: duNiveau.length, parType };
  });

  const id = fiche.etablissement.id;

  return (
    <section aria-labelledby="titre-formations" className="flex flex-col gap-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h2 id="titre-formations" className="text-2xl font-bold tracking-tight">
          {textes.titre(formations.length)}
        </h2>
        {niveaux.length > 1 && (
          <Pastilles
            label={textes.filtreNiveau}
            elements={[
              { cle: "tous", libelle: textes.tous, href: routes.etablissement(id, "formations"), actif: filtre === null },
              ...niveaux.map((n) => ({
                cle: String(n),
                libelle: n === 0 ? textes.autresNiveaux : libelleNiveauSortie(n),
                href: routes.etablissement(id, "formations", { bac: n }),
                actif: filtre === n,
              })),
            ]}
          />
        )}
      </div>

      {groupes.map((groupe, index) => {
        const ouvert =
          filtre !== null ||
          groupes.length <= 2 ||
          (selectionnee ? cleNiveau(selectionnee) === groupe.niveau : index === 0);
        return (
          <details key={groupe.niveau} open={ouvert} className="group rounded-2xl bg-muted">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-3 rounded-2xl px-5 py-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring [&::-webkit-details-marker]:hidden">
              <h3 className="font-heading text-xl font-bold">
                {groupe.niveau === 0 ? textes.autresNiveaux : libelleNiveauSortie(groupe.niveau)}{" "}
                <span className="font-sans text-base font-medium text-muted-foreground tabular-nums">({groupe.total})</span>
              </h3>
              <ChevronDownIcon
                aria-hidden
                className="size-5 shrink-0 text-muted-foreground transition-transform group-open:rotate-180 motion-reduce:transition-none"
              />
            </summary>
            <div className="flex flex-col gap-5 px-3 pb-4">
              {groupe.parType.map(({ type, formations: liste }) => (
                <div key={type}>
                  <p className="px-2 pb-2 text-sm font-semibold text-muted-foreground">
                    {LIBELLE_DIPLOME[type]} · {liste.length}
                  </p>
                  <div className="grid gap-3 md:grid-cols-2">
                    {liste.map((f) => (
                      <CarteFormation key={f.id} formation={f} miseEnAvant={f.id === selectionnee?.id} />
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </details>
        );
      })}
      {/* C5 v1.3 (reco) : formations proches dans d'autres établissements, pour la formation mise en avant. */}
      {selectionnee && <SimilarFormations programId={selectionnee.id} className="mt-6" />}
    </section>
  );
}

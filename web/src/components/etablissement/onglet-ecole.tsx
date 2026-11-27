import { ExternalLinkIcon, MapIcon } from "lucide-react";
import Link from "next/link";
import { ReviewsList, ReviewsSummary } from "@/features/social";
import { CreditMedia, LogoOuMonogramme, PhotoEtablissement } from "./medias";
import { formaterNombre, formaterTaux, LIBELLE_PLATEFORME, LIBELLE_SECTEUR, LIBELLE_TYPE_ETABLISSEMENT, libelleNiveauSortie } from "@/lib/data/libelles";
import { statistiques } from "@/lib/data/statistiques";
import type { FicheEtablissement } from "@/lib/data/types";
import { nomEtablissement } from "@/lib/data/intitules";
import { routes } from "@/lib/routes";
import { t } from "@/lib/textes";

const textes = t.fiche.ecole;
const lien =
  "inline-flex items-center gap-1 font-medium text-primary underline-offset-4 hover:underline focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

function nomDomaine(url: string) {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

/** Une carte de chiffre : le chiffre en grand, ce qu'il mesure en dessous (pas de tableau, schéma de Milyan). */
function Chiffre({ valeur, libelle, detail }: { valeur: string; libelle: string; detail?: string }) {
  return (
    <div className="flex flex-col gap-1 rounded-2xl bg-muted p-5">
      <dd className="order-1 font-heading text-3xl leading-none font-extrabold tracking-tight text-foreground tabular-nums">
        {valeur}
      </dd>
      <dt className="order-2 mt-1 text-sm font-semibold text-foreground">{libelle}</dt>
      {detail && <dd className="order-3 text-xs text-muted-foreground">{detail}</dd>}
    </div>
  );
}

/** Onglet École : spécificités et logo, chiffres de l'établissement, avis des étudiants vérifiés. */
export function OngletEcole({ fiche }: { fiche: FicheEtablissement }) {
  const { etablissement: e, composantes, formations } = fiche;
  const stats = statistiques(fiche);
  const plateformes = [...new Set(formations.map((f) => LIBELLE_PLATEFORME[f.admissionPlatform]))];
  const lieu = [e.city, e.region].filter(Boolean).join(", ");
  const carte =
    e.latitude !== null && e.longitude !== null
      ? `https://www.openstreetmap.org/?mlat=${e.latitude}&mlon=${e.longitude}#map=15/${e.latitude}/${e.longitude}`
      : null;

  const chiffres = [
    { valeur: formaterNombre(stats.nombreFormations) ?? "0", libelle: textes.chiffres.formations(stats.nombreFormations) },
    stats.niveauMin !== null && {
      valeur:
        stats.niveauMin === stats.niveauMax
          ? libelleNiveauSortie(stats.niveauMin)
          : `${libelleNiveauSortie(stats.niveauMin)} à ${stats.niveauMax}`,
      libelle: textes.chiffres.niveaux(stats.niveauMin !== stats.niveauMax),
    },
    stats.places !== null && { valeur: formaterNombre(stats.places) ?? "", libelle: textes.chiffres.places },
    stats.tauxAccesMedian !== null && {
      valeur: formaterTaux(Math.round(stats.tauxAccesMedian)) ?? "",
      libelle: textes.chiffres.tauxAcces,
      detail: textes.chiffres.tauxAccesDetail(stats.formationsAvecTaux),
    },
    stats.formationsAlternance > 0 && {
      valeur: formaterNombre(stats.formationsAlternance) ?? "",
      libelle: textes.chiffres.alternance(stats.formationsAlternance),
    },
    stats.composantes > 0 && { valeur: formaterNombre(stats.composantes) ?? "", libelle: textes.chiffres.composantes(stats.composantes) },
  ].filter((c) => c !== false);

  return (
    <div className="flex flex-col gap-12">
      {/* Spécificités, avec le logo à droite (schéma). */}
      <section aria-labelledby="titre-specificites" className="rounded-3xl border border-border p-6 sm:p-8">
        <div className="flex items-start justify-between gap-6">
          <div className="min-w-0 flex-1">
            <h2 id="titre-specificites" className="text-2xl font-bold tracking-tight">
              {textes.specificites}
            </h2>
            <dl className="mt-5 grid gap-x-10 gap-y-4 sm:grid-cols-2">
              <div>
                <dt className="text-sm text-muted-foreground">{textes.nom}</dt>
                <dd className="mt-0.5 font-semibold text-pretty text-foreground">
                  {nomEtablissement(e.name)}
                  {e.shortName && e.shortName !== e.name && <span className="font-normal text-muted-foreground"> ({e.shortName})</span>}
                </dd>
              </div>
              <div>
                <dt className="text-sm text-muted-foreground">{textes.localisation}</dt>
                <dd className="mt-0.5 font-semibold text-foreground">
                  {lieu || textes.inconnu}
                  {carte && (
                    <>
                      {" · "}
                      <a href={carte} target="_blank" rel="noopener noreferrer" className={lien}>
                        <MapIcon aria-hidden className="size-4" />
                        {textes.voirCarte}
                        <span className="sr-only">{t.fiche.nouvelOnglet}</span>
                      </a>
                    </>
                  )}
                </dd>
              </div>
              <div>
                <dt className="text-sm text-muted-foreground">{textes.siteOfficiel}</dt>
                <dd className="mt-0.5 font-semibold text-foreground">
                  {e.website ? (
                    <a href={e.website} target="_blank" rel="noopener noreferrer" className={lien}>
                      {nomDomaine(e.website)}
                      <ExternalLinkIcon aria-hidden className="size-3.5" />
                      <span className="sr-only">{t.fiche.nouvelOnglet}</span>
                    </a>
                  ) : (
                    textes.inconnu
                  )}
                </dd>
              </div>
              <div>
                <dt className="text-sm text-muted-foreground">{textes.statut}</dt>
                <dd className="mt-0.5 font-semibold text-foreground">
                  {LIBELLE_TYPE_ETABLISSEMENT[e.kind]}
                  {e.sector && ` · ${LIBELLE_SECTEUR[e.sector]}`}
                </dd>
              </div>
              {plateformes.length > 0 && (
                <div className="sm:col-span-2">
                  <dt className="text-sm text-muted-foreground">{textes.admission}</dt>
                  <dd className="mt-0.5 font-semibold text-foreground">{plateformes.join(", ")}</dd>
                </div>
              )}
            </dl>
            {fiche.photo && (
              <PhotoEtablissement photo={fiche.photo} nom={nomEtablissement(e.name)} className="mt-6 sm:hidden" />
            )}
            {fiche.logo && (fiche.logo.attributionRequired || fiche.logo.trademarked) && (
              <p className="mt-4">
                <CreditMedia media={fiche.logo} type="logo" />
                {fiche.logo.trademarked && <span className="text-xs text-muted-foreground"> · {t.fiche.medias.marque}</span>}
              </p>
            )}
          </div>
          {/* Schéma : le logo (ou la photo de l'établissement) à droite des spécificités. */}
          {fiche.photo ? (
            <PhotoEtablissement photo={fiche.photo} nom={nomEtablissement(e.name)} className="hidden w-72 shrink-0 sm:flex" />
          ) : (
            <LogoOuMonogramme etablissement={e} logo={fiche.logo} className="hidden size-24 text-2xl sm:flex" />
          )}
        </div>
      </section>

      {/* Statistiques et infos, en cartes plutôt qu'en tableau (schéma). */}
      {chiffres.length > 0 && (
        <section aria-labelledby="titre-chiffres">
          <h2 id="titre-chiffres" className="text-2xl font-bold tracking-tight">
            {textes.chiffresTitre}
          </h2>
          <dl className="mt-5 grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-6">
            {chiffres.map((c) => (
              <Chiffre key={c.libelle} {...c} />
            ))}
          </dl>
        </section>
      )}

      {composantes.length > 0 && (
        <section aria-labelledby="titre-composantes">
          <h2 id="titre-composantes" className="text-2xl font-bold tracking-tight">
            {textes.composantes}
          </h2>
          <ul className="mt-4 grid gap-x-8 gap-y-2 sm:grid-cols-2 lg:grid-cols-3">
            {composantes.map((c) => (
              <li key={c.id}>
                <Link href={routes.etablissement(c.id)} className={lien}>
                  {c.name}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section aria-labelledby="titre-avis">
        <h2 id="titre-avis" className="text-2xl font-bold tracking-tight">
          {textes.avisTitre}
        </h2>
        <p className="mt-2 max-w-[62ch] text-muted-foreground">{textes.avisIntro}</p>
        {/* C7, C8 (social) : synthèse à partir de 3 avis vérifiés, puis les derniers avis et « Donner mon avis ». */}
        <div className="mt-6 flex max-w-4xl flex-col gap-4">
          <ReviewsSummary institutionId={e.id} />
          <ReviewsList institutionId={e.id} />
        </div>
      </section>
    </div>
  );
}

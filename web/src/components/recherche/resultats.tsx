import { MapPinIcon, SearchXIcon } from "lucide-react";
import { IconeIA } from "@/components/marque/icone-ia";
import Link from "next/link";
import { urlRecherche } from "./filtres";
import { buttonVariants } from "@/components/ui/button";
import {
  formaterDuree,
  formaterTaux,
  LIBELLE_DIPLOME,
  LIBELLE_PLATEFORME,
  LIBELLE_SECTEUR,
  LIBELLE_TYPE_ETABLISSEMENT,
} from "@/lib/data/libelles";
import { filtresActifs, SANS_FILTRES, type CriteresRecherche, type ResultatEtablissement, type ResultatFormation } from "@/lib/data/recherche";
import { decouperIntitule, nomEtablissement } from "@/lib/data/intitules";
import { routes } from "@/lib/routes";
import { t } from "@/lib/textes";
import { cn } from "@/lib/utils";

const textes = t.recherche;
const lienCarte =
  "after:absolute after:inset-0 after:rounded-2xl focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-offset-2 focus-visible:after:outline-ring";

/**
 * Carte de formation : toute la carte mène à la page de la formation (social, D-SOC-09) ; le nom de
 * l'établissement mène à sa fiche, onglet École (choix de Milyan, 28/11 : la fiche d'abord).
 */
export function CarteFormationResultat({ formation: f }: { formation: ResultatFormation }) {
  const { titre, precision } = decouperIntitule(f.name);
  const faits = [
    // Le type de diplôme n'est rappelé que s'il n'ouvre pas déjà le titre (« BTS Métiers… »).
    titre.toLowerCase().startsWith(LIBELLE_DIPLOME[f.degreeType].toLowerCase()) ? null : LIBELLE_DIPLOME[f.degreeType],
    formaterDuree(f.durationYears),
    LIBELLE_PLATEFORME[f.admissionPlatform],
    f.accessRate === null ? null : `Taux d’accès ${formaterTaux(f.accessRate)}`,
    f.apprenticeship ? "Alternance possible" : null,
  ].filter(Boolean);

  return (
    <article className="relative flex h-full flex-col gap-3 rounded-2xl border border-border bg-background p-5 transition-colors hover:border-primary/50 hover:bg-accent/40">
      <h3 className="font-heading text-lg leading-snug font-bold text-pretty">
        <Link href={routes.formation(f.id)} className={lienCarte}>
          {titre}
        </Link>
      </h3>
      {precision && <p className="-mt-2 text-sm text-pretty text-muted-foreground">{precision}</p>}
      <p className="flex flex-wrap items-center gap-x-1.5 text-sm text-muted-foreground">
        {/* Au-dessus du lien de la carte (z-10) : un clic sur le nom ouvre la fiche de l'établissement. */}
        <Link
          href={routes.etablissement(f.etablissement.id)}
          className="relative z-10 rounded-sm font-medium text-foreground underline-offset-4 hover:text-primary hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          {nomEtablissement(f.etablissement.name)}
        </Link>
        {f.etablissement.city && (
          <>
            <MapPinIcon aria-hidden className="ml-1 size-3.5" />
            {f.etablissement.city}
          </>
        )}
      </p>
      <ul className="mt-auto flex flex-wrap gap-1.5 pt-1">
        {faits.map((fait) => (
          <li key={fait} className="rounded-full bg-muted px-2.5 py-1 text-xs font-medium text-foreground tabular-nums">
            {fait}
          </li>
        ))}
      </ul>
    </article>
  );
}

/** `tri` : avec « Plus sélectives » ou « Plus accessibles », la carte montre le taux qui justifie son rang. */
export function CarteEtablissementResultat({ etablissement: e, tri }: { etablissement: ResultatEtablissement; tri?: string }) {
  const taux = tri === "selectives" ? e.tauxMin : tri === "accessibles" ? e.tauxMax : null;
  return (
    <article className="relative flex h-full flex-col gap-2 rounded-2xl border border-border bg-background p-5 transition-colors hover:border-primary/50 hover:bg-accent/40">
      <p className="text-sm text-muted-foreground">
        {LIBELLE_TYPE_ETABLISSEMENT[e.kind]}
        {e.sector && ` · ${LIBELLE_SECTEUR[e.sector]}`}
      </p>
      <h3 className="font-heading text-lg leading-snug font-bold text-pretty">
        <Link href={routes.etablissement(e.id)} className={lienCarte}>
          {nomEtablissement(e.name)}
        </Link>
      </h3>
      <p className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-1 text-sm">
        {e.city && (
          <span className="inline-flex items-center gap-1 text-muted-foreground">
            <MapPinIcon aria-hidden className="size-3.5" />
            {e.city}
          </span>
        )}
        <span className="font-semibold text-foreground tabular-nums">{textes.compteFormations(e.nombreFormations)}</span>
      </p>
      {taux !== null && (
        <p className="text-sm text-muted-foreground tabular-nums">
          {tri === "selectives" ? textes.tauxLePlusBas(formaterTaux(taux) ?? "") : textes.tauxLePlusHaut(formaterTaux(taux) ?? "")}
        </p>
      )}
    </article>
  );
}

export function EtatVide({ criteres }: { criteres: CriteresRecherche }) {
  return (
    <div className="flex flex-col items-start gap-4 rounded-3xl bg-muted px-6 py-10 sm:px-10">
      <SearchXIcon aria-hidden className="size-8 text-muted-foreground" strokeWidth={1.6} />
      <h2 className="text-2xl font-bold tracking-tight">{textes.vide.titre}</h2>
      <p className="max-w-[56ch] text-muted-foreground">{textes.vide.texte}</p>
      <div className="flex flex-wrap gap-2">
        <Link
          href={routes.orientation(criteres.niveau ?? undefined)}
          className={cn(buttonVariants({ size: "lg" }), "h-11 gap-2 px-5 text-base font-semibold")}
        >
          <IconeIA className="size-5" />
          {textes.vide.questionnaire}
        </Link>
        {(criteres.niveau || criteres.domaine || filtresActifs(criteres)) && (
          <Link
            href={urlRecherche(criteres, { niveau: null, domaine: null, ...SANS_FILTRES })}
            className={cn(buttonVariants({ variant: "outline", size: "lg" }), "h-11 px-5 text-base")}
          >
            {textes.vide.effacer}
          </Link>
        )}
      </div>
    </div>
  );
}

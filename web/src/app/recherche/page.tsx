import type { Metadata } from "next";
import Link from "next/link";
import { DemoBadge } from "@/components/accueil/demo-badge";
import { SourceDonnees } from "@/components/etablissement/source-donnees";
import { OngletsSoulignes } from "@/components/navigation/onglets";
import { BarreRecherche, FiltresRecherche, TriRecherche as ChoixTri, urlRecherche } from "@/components/recherche/filtres";
import { CarteEtablissementResultat, CarteFormationResultat, EtatVide } from "@/components/recherche/resultats";
import { COUTS_MAX, rechercher, TRIS, type CoutMax, type CriteresRecherche, type TriRecherche } from "@/lib/data/recherche";
import { DOMAINES, estIdDomaine } from "@/lib/data/domaines";
import { estNiveau } from "@/lib/niveaux";
import { t } from "@/lib/textes";

const textes = t.recherche;

export const metadata: Metadata = { title: textes.titreMeta };

function premier(valeur: string | string[] | undefined) {
  return (Array.isArray(valeur) ? valeur[0] : valeur)?.trim() ?? "";
}

/** Lit les critères de l'URL ; toute valeur inconnue est ignorée. */
function lireCriteres(params: Record<string, string | string[] | undefined>): CriteresRecherche {
  const type = premier(params.type);
  const domaine = premier(params.domaine);
  const niveau = premier(params.niveau);
  const tri = premier(params.tri);
  const secteur = premier(params.secteur);
  const cout = Number(premier(params.cout));
  const actif = (cle: string) => premier(params[cle]) === "1";
  return {
    q: premier(params.q).slice(0, 200),
    type: type === "formation" || type === "ecole" || type === "ville" ? type : null,
    domaine: estIdDomaine(domaine) ? domaine : null,
    niveau: estNiveau(niveau) ? niveau : null,
    tri: (TRIS as string[]).includes(tri) ? (tri as TriRecherche) : "pertinence",
    secteur: secteur === "public" ? "public" : secteur === "prive" ? "private" : null,
    alternance: actif("alternance"),
    reconnu: actif("reconnu"),
    coutMax: (COUTS_MAX as readonly number[]).includes(cout) ? (cout as CoutMax) : null,
    internat: actif("internat"),
    etoilee: actif("etoilee"),
  };
}

export default async function RecherchePage({ searchParams }: PageProps<"/recherche">) {
  const criteres = lireCriteres(await searchParams);
  const { formations, etablissements, totalFormations, totalEtablissements, domaineDisponible, isDemo, motsAjoutes, totalSansNiveau, filtresDisponibles } =
    await rechercher(criteres);
  // Formations que le niveau choisi écarte : on le dit, avec un lien pour tout voir (critique impeccable, P1).
  const masquees = totalSansNiveau === null ? 0 : totalSansNiveau - totalFormations;

  const vueEtablissements = criteres.type === "ecole";
  const nomDomaine = DOMAINES.find((d) => d.id === criteres.domaine)?.nom;
  const titre = criteres.q
    ? textes.titre(criteres.q)
    : nomDomaine
      ? textes.titreDomaine(nomDomaine)
      : textes.titreVide;
  const nombre = vueEtablissements ? totalEtablissements : totalFormations;
  const affiches = vueEtablissements ? etablissements.length : formations.length;

  const vues = [
    // Établissements d'abord dans l'ordre d'apparition (choix de Milyan, 28/11) ; la vue par défaut reste Formations.
    { cle: "etablissements", libelle: textes.vues.etablissements, n: totalEtablissements, actif: vueEtablissements, href: urlRecherche(criteres, { type: "ecole" }) },
    { cle: "formations", libelle: textes.vues.formations, n: totalFormations, actif: !vueEtablissements, href: urlRecherche(criteres, { type: criteres.type === "ecole" ? null : criteres.type }) },
  ];

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 md:py-12">
      <h1 className="text-3xl font-extrabold tracking-tight text-pretty break-words sm:text-4xl">{titre}</h1>
      <div className="mt-6 max-w-3xl">
        <BarreRecherche criteres={criteres} />
      </div>
      <div className="mt-6">
        <FiltresRecherche criteres={criteres} domaineDisponible={domaineDisponible} disponibles={filtresDisponibles} />
      </div>

      <div className="mt-4">
        <ChoixTri criteres={criteres} />
      </div>

      <OngletsSoulignes
        label={textes.vues.label}
        className="mt-8"
        elements={vues.map((vue) => ({ cle: vue.cle, libelle: vue.libelle, compte: vue.n, href: vue.href, actif: vue.actif }))}
      />

      <div className="mt-4 flex min-h-8 flex-wrap items-center justify-between gap-3">
        <p role="status" className="text-sm text-muted-foreground">
          {vueEtablissements ? textes.compteEtablissements(nombre) : textes.formationsCorrespondantes(nombre)}
          {affiches < nombre && ` · ${textes.premiers(affiches)}`}
          {masquees > 0 && !vueEtablissements && (
            <>
              <br />
              {textes.masquees(masquees)} ·{" "}
              <Link href={urlRecherche(criteres, { niveau: null })} className="font-semibold text-primary underline underline-offset-4">
                {textes.toutVoir}
              </Link>
            </>
          )}
          {motsAjoutes.length > 0 && (
            <>
              <br />
              {textes.elargie(motsAjoutes)}
            </>
          )}
        </p>
        {isDemo && <DemoBadge />}
      </div>

      <div className="mt-4">
        {nombre === 0 ? (
          <EtatVide criteres={criteres} />
        ) : (
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {vueEtablissements
              ? etablissements.map((e) => (
                  <li key={e.id}>
                    <CarteEtablissementResultat etablissement={e} tri={criteres.tri} />
                  </li>
                ))
              : formations.map((f) => (
                  <li key={f.id}>
                    <CarteFormationResultat formation={f} />
                  </li>
                ))}
          </ul>
        )}
      </div>

      {isDemo ? (
        <p className="mt-8 text-sm text-muted-foreground">{textes.demo}</p>
      ) : (
        <SourceDonnees
          lignes={[
            ...(vueEtablissements ? etablissements : formations.flatMap((f) => [f, f.etablissement])),
            // Le classement par domaine vient des étiquettes ONISEP (C3) : attribution ODbL.
            ...(criteres.domaine ? [{ source: "onisep", license: "ODbL 1.0 (Onisep)", isDemo: false }] : []),
          ]}
          className="mt-8"
        />
      )}
    </div>
  );
}

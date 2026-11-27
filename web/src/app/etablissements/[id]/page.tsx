import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { cache } from "react";
import { FicheEntete } from "@/components/etablissement/fiche-entete";
import { FicheOnglets } from "@/components/etablissement/fiche-onglets";
import { OngletEcole } from "@/components/etablissement/onglet-ecole";
import { OngletFormations } from "@/components/etablissement/onglet-formations";
import { SourceDonnees } from "@/components/etablissement/source-donnees";
import { getFicheEtablissement, resoudreAlias } from "@/lib/data/etablissements";
import { routes } from "@/lib/routes";

// Une seule lecture par requête, partagée par les métadonnées et la page.
const lireFiche = cache(getFicheEtablissement);

export async function generateMetadata({ params }: PageProps<"/etablissements/[id]">): Promise<Metadata> {
  const { id } = await params;
  const fiche = await lireFiche(decodeURIComponent(id));
  return fiche ? { title: fiche.etablissement.name } : {};
}

/** Fiche établissement : onglets École et Formations ici, Social chez social. */
export default async function EtablissementPage({ params, searchParams }: PageProps<"/etablissements/[id]">) {
  const [{ id }, { onglet, bac, formation }] = await Promise.all([params, searchParams]);
  const premier = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? null;
  const formationId = premier(formation);
  // Une formation demandée ouvre l'onglet Formations (clic depuis la recherche ou les résultats).
  const actif = onglet === "formations" || formationId ? "formations" : "ecole";
  const bacDemande = Number.parseInt(premier(bac) ?? "", 10);
  const niveauBac = Number.isInteger(bacDemande) && bacDemande >= 0 && bacDemande <= 8 ? bacDemande : null;
  const fiche = await lireFiche(decodeURIComponent(id));
  if (!fiche) {
    // Établissement fusionné par data : l'ancien id redirige vers le nouveau.
    const actuel = await resoudreAlias(decodeURIComponent(id));
    if (actuel) permanentRedirect(
        routes.etablissement(actuel, actif === "formations" ? "formations" : undefined, {
          formation: formationId ?? undefined,
          bac: niveauBac ?? undefined,
        }),
      );
    notFound();
  }

  return (
    <>
      <FicheEntete fiche={fiche} />
      <FicheOnglets id={fiche.etablissement.id} actif={actif} nombreFormations={fiche.formations.length} />
      <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 md:py-12">
        {actif === "formations" ? <OngletFormations fiche={fiche} bac={niveauBac} formationId={formationId} /> : <OngletEcole fiche={fiche} />}
        <SourceDonnees
          lignes={[
            fiche.etablissement,
            ...fiche.formations,
            ...fiche.formations.flatMap((f) => (f.insertion ? [{ ...f.insertion, isDemo: false }] : [])),
          ]} className="mt-10 border-t border-border pt-4" />
      </div>
    </>
  );
}

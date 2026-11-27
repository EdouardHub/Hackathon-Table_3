import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cache } from "react";
import { FicheEntete } from "@/components/etablissement/fiche-entete";
import { FicheOnglets } from "@/components/etablissement/fiche-onglets";
import { OngletEcole } from "@/components/etablissement/onglet-ecole";
import { OngletFormations } from "@/components/etablissement/onglet-formations";
import { getFicheEtablissement } from "@/lib/data/etablissements";

// Une seule lecture par requête, partagée par les métadonnées et la page.
const lireFiche = cache(getFicheEtablissement);

export async function generateMetadata({ params }: PageProps<"/etablissements/[id]">): Promise<Metadata> {
  const { id } = await params;
  const fiche = await lireFiche(decodeURIComponent(id));
  return fiche ? { title: fiche.etablissement.name } : {};
}

/** Fiche établissement : onglets École et Formations ici, Social chez social. */
export default async function EtablissementPage({ params, searchParams }: PageProps<"/etablissements/[id]">) {
  const [{ id }, { onglet }] = await Promise.all([params, searchParams]);
  const fiche = await lireFiche(decodeURIComponent(id));
  if (!fiche) notFound();

  const actif = onglet === "formations" ? "formations" : "ecole";

  return (
    <>
      <FicheEntete fiche={fiche} />
      <FicheOnglets id={fiche.etablissement.id} actif={actif} nombreFormations={fiche.formations.length} />
      <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 md:py-12">
        {actif === "formations" ? <OngletFormations fiche={fiche} /> : <OngletEcole fiche={fiche} />}
      </div>
    </>
  );
}

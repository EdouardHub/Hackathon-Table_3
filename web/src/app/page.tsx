import { Accueil } from "@/components/accueil/accueil";
import { nombresParDomaine } from "@/lib/data/recherche";
import { estNiveau, NIVEAU_PAR_DEFAUT } from "@/lib/niveaux";

export default async function AccueilPage({ searchParams }: PageProps<"/">) {
  const { niveau } = await searchParams;
  // Pas d'await : l'accueil s'affiche tout de suite, les nombres par domaine arrivent ensuite.
  const nombres = nombresParDomaine();
  return <Accueil niveauInitial={estNiveau(niveau) ? niveau : NIVEAU_PAR_DEFAUT} nombresDomaines={nombres} />;
}

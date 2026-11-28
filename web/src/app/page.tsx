import { Accueil } from "@/components/accueil/accueil";
import { nombresParDomaine } from "@/lib/data/recherche";
import { estNiveau } from "@/lib/niveaux";

export default async function AccueilPage({ searchParams }: PageProps<"/">) {
  const { niveau } = await searchParams;
  // Pas d'await : l'accueil s'affiche tout de suite, les nombres par domaine arrivent ensuite.
  const nombres = nombresParDomaine();
  // Sans ?niveau= : « Tous » (aucun filtre), pour ne pas restreindre la recherche sans que l'élève l'ait choisi.
  return <Accueil niveauInitial={estNiveau(niveau) ? niveau : null} nombresDomaines={nombres} />;
}

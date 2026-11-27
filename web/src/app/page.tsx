import { Accueil } from "@/components/accueil/accueil";
import { estNiveau, NIVEAU_PAR_DEFAUT } from "@/lib/niveaux";

export default async function AccueilPage({ searchParams }: PageProps<"/">) {
  const { niveau } = await searchParams;
  return <Accueil niveauInitial={estNiveau(niveau) ? niveau : NIVEAU_PAR_DEFAUT} />;
}

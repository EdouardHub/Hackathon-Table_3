import { Suspense } from "react";
import { Accueil } from "@/components/accueil/accueil";
import { RappelCursus } from "@/components/accueil/rappel-cursus";
import { getCurrentUser } from "@/features/social";
import { nombresParDomaine } from "@/lib/data/recherche";
import { estNiveau } from "@/lib/niveaux";

export default async function AccueilPage({ searchParams }: PageProps<"/">) {
  const { niveau } = await searchParams;
  // Pas d'await : l'accueil s'affiche tout de suite, les nombres par domaine arrivent ensuite.
  const nombres = nombresParDomaine();
  // Lecture en cache par requête (l'en-tête la fait déjà) : sert à ne plus flouter l'accueil pour un membre.
  const utilisateur = await getCurrentUser();
  // Sans ?niveau= : « Tous » (aucun filtre), pour ne pas restreindre la recherche sans que l'élève l'ait choisi.
  return (
    <>
      {/* Étudiant vérifié sans formation déclarée : rappel discret (Q-SOC-09). Ne bloque pas l'affichage. */}
      <Suspense fallback={null}>
        <RappelCursus />
      </Suspense>
      <Accueil
        niveauInitial={estNiveau(niveau) ? niveau : null}
        nombresDomaines={nombres}
        connecte={utilisateur !== null}
      />
    </>
  );
}

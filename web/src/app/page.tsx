import { Suspense } from "react";
import { Accueil } from "@/components/accueil/accueil";
import { RappelCursus } from "@/components/accueil/rappel-cursus";
import { getCurrentUser } from "@/features/social";
import { classementAvis } from "@/lib/data/classement";
import { estNiveau } from "@/lib/niveaux";

export default async function AccueilPage({ searchParams }: PageProps<"/">) {
  const { niveau } = await searchParams;
  // Pas d'await : l'accueil s'affiche tout de suite, le classement arrive ensuite.
  const classement = classementAvis(5);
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
        classement={classement}
        connecte={utilisateur !== null}
      />
    </>
  );
}

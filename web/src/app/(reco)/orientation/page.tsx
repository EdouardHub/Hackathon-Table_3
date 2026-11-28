import type { Metadata } from "next";
import { OrientationWizard } from "@/features/reco/components/orientation-wizard";
import { getCurrentUser } from "@/features/social";
import { levelScopeFromNiveau } from "@/features/reco/questionnaire";
import { MAX_PROJECT_LENGTH } from "@/features/reco/request-validation";
import { recoTextes } from "@/features/reco/textes";

export const metadata: Metadata = { title: recoTextes.orientation.metaTitre };

interface OrientationPageProps {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

/**
 * `/orientation` : questionnaire de reco.
 * `?niveau=lycee|prepa|licence|master` restreint les niveaux du premier écran (Q-FRT-06 ; licence :
 * bac + 1 à bac + 3, Q-FRT-10) ;
 * `?projet=` pré-remplit la phrase de projet.
 */
export default async function OrientationPage({ searchParams }: OrientationPageProps) {
  const { projet, niveau } = await searchParams;
  const initialProject = typeof projet === "string" ? projet.trim().slice(0, MAX_PROJECT_LENGTH) : "";
  // Le questionnaire reste public ; on prévient seulement qu'un compte sera demandé pour les résultats.
  const user = await getCurrentUser();

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6 md:py-16">
      <OrientationWizard
        initialProject={initialProject}
        suggestedTrack={levelScopeFromNiveau(niveau)}
        isLoggedIn={user !== null}
      />
    </div>
  );
}

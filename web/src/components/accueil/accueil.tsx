"use client";

import { AuthModalProvider } from "./auth-modal";
import { CtaQuestionnaire } from "./cta-questionnaire";
import { DomainGrid } from "./domain-grid";
import { NiveauProvider } from "./niveau-context";
import { PathsSection } from "./path-card";
import { QuestionsSection } from "./question-card";
import { SearchHero } from "./search-hero";
import type { NombresParDomaine } from "@/lib/data/recherche";
import type { ChoixNiveau } from "@/lib/niveaux";

/**
 * Page d'accueil, version « recherche d'abord ». Pour un visiteur, les contenus réservés aux membres
 * sont floutés et ouvrent la modale de compte ; pour un membre connecté, ils s'affichent en clair.
 */
export function Accueil({
  niveauInitial,
  nombresDomaines,
  connecte,
}: {
  niveauInitial: ChoixNiveau;
  nombresDomaines: Promise<NombresParDomaine | null>;
  connecte: boolean;
}) {
  return (
    <NiveauProvider niveauInitial={niveauInitial}>
      <AuthModalProvider connecte={connecte}>
        <SearchHero />
        <div className="flex flex-col gap-16 pb-20 md:gap-20">
          {/* Stories masquées (décision de Milyan, 28/11) : on décidera plus tard si on les garde.
              Pour les remettre : importer StoriesBar de "./stories-bar" et l'ajouter ici. */}
          <DomainGrid nombres={nombresDomaines} />
          <QuestionsSection />
          <PathsSection />
          <CtaQuestionnaire />
        </div>
      </AuthModalProvider>
    </NiveauProvider>
  );
}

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

/** Page d'accueil d'un visiteur non connecté, version « recherche d'abord ». */
export function Accueil({
  niveauInitial,
  nombresDomaines,
}: {
  niveauInitial: ChoixNiveau;
  nombresDomaines: Promise<NombresParDomaine | null>;
}) {
  return (
    <NiveauProvider niveauInitial={niveauInitial}>
      <AuthModalProvider>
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

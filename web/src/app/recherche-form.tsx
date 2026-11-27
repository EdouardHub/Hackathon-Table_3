"use client";

import { useRef } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { t } from "@/lib/textes";

/**
 * Formulaire de l'accueil. Il envoie le texte de l'élève à la page résultats
 * de reco. URL proposée : /resultats?q=<texte> (en attente de Q-FRT-03).
 */
export function RechercheForm() {
  const champ = useRef<HTMLTextAreaElement>(null);

  return (
    <form action="/resultats" method="get" className="flex flex-col gap-4">
      <label htmlFor="q" className="sr-only">
        {t.accueil.champLabel}
      </label>
      <Textarea
        ref={champ}
        id="q"
        name="q"
        required
        rows={4}
        placeholder={t.accueil.champExemple}
        className="min-h-32 resize-y bg-card px-4 py-3 text-base leading-relaxed shadow-none md:text-lg"
      />
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex flex-col gap-2">
          <p className="text-sm text-muted-foreground">{t.accueil.exemplesTitre}</p>
          <ul className="flex flex-wrap gap-2">
            {t.accueil.exemples.map((exemple) => (
              <li key={exemple}>
                <button
                  type="button"
                  onClick={() => {
                    if (!champ.current) return;
                    champ.current.value = exemple;
                    champ.current.focus();
                  }}
                  className="rounded-full border border-border bg-background px-3 py-1.5 text-sm text-secondary-foreground transition-colors hover:border-primary/40 hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                >
                  {exemple}
                </button>
              </li>
            ))}
          </ul>
        </div>
        <Button type="submit" size="lg" className="h-11 shrink-0 px-5 text-base">
          {t.accueil.bouton}
        </Button>
      </div>
    </form>
  );
}

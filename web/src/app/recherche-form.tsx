"use client";

import { useRouter } from "next/navigation";
import { useRef, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { t } from "@/lib/textes";

/**
 * Formulaire de l'accueil. Il mène au questionnaire de reco (`/orientation`) ;
 * la phrase facultative pré-remplit la phrase de projet via `?projet=` (Q-REC-06).
 */
export function RechercheForm() {
  const router = useRouter();
  const champ = useRef<HTMLTextAreaElement>(null);

  function commencer(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const projet = champ.current?.value.trim() ?? "";
    router.push(
      projet ? `/orientation?projet=${encodeURIComponent(projet)}` : "/orientation",
    );
  }

  return (
    <form action="/orientation" method="get" onSubmit={commencer} className="flex flex-col gap-4">
      <label htmlFor="projet" className="text-sm font-medium text-foreground">
        {t.accueil.champLabel}
      </label>
      <Textarea
        ref={champ}
        id="projet"
        name="projet"
        rows={2}
        maxLength={300}
        placeholder={t.accueil.champExemple}
        className="min-h-20 resize-y bg-card px-4 py-3 text-base leading-relaxed shadow-none md:text-lg"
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
        <Button type="submit" size="lg" className="h-11 shrink-0 px-6 text-base font-semibold">
          {t.accueil.bouton}
        </Button>
      </div>
    </form>
  );
}

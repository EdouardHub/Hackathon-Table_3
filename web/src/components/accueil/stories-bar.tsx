"use client";

import { useState } from "react";
import { useNiveau } from "./niveau-context";
import { initiales, StoryViewer } from "./story-viewer";
import { pourNiveau, stories } from "@/lib/mock/accueil";
import { t } from "@/lib/textes";
import { cn } from "@/lib/utils";

const textes = t.accueil.stories;

/** Rangée de stories du niveau choisi ; l'anneau s'éteint une fois la story vue. */
export function StoriesBar() {
  const { niveau } = useNiveau();
  const liste = pourNiveau(stories, niveau);
  const [ouverte, setOuverte] = useState<number | null>(null);
  const [vues, setVues] = useState<Set<string>>(() => new Set());

  function ouvrir(index: number) {
    setOuverte(index);
    setVues((v) => new Set(v).add(liste[index].id));
  }

  return (
    <section aria-labelledby="titre-stories" className="mx-auto w-full max-w-6xl px-4 sm:px-6">
      <h2 id="titre-stories" className="sr-only">
        {textes.titre}
      </h2>
      <ul className="-mx-4 flex snap-x gap-4 overflow-x-auto px-4 pt-1 pb-3 sm:mx-0 sm:justify-center sm:gap-6 sm:px-0">
        {liste.map((story, index) => {
          const vue = vues.has(story.id);
          return (
            <li key={story.id} className="snap-start">
              <button
                type="button"
                onClick={() => ouvrir(index)}
                aria-label={`${textes.ouvrir} : ${story.titre}, par ${story.auteur.prenom}`}
                className="group flex w-28 flex-col items-center gap-2 rounded-xl p-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                <span
                  aria-hidden
                  className={cn("rounded-full p-[3px] transition-colors", vue ? "bg-border" : "bg-brand")}
                >
                  <span className="block rounded-full bg-background p-[3px]">
                    <span className="flex size-16 items-center justify-center rounded-full bg-accent font-heading text-2xl font-bold text-accent-foreground transition-transform group-hover:scale-105 motion-reduce:transition-none motion-reduce:group-hover:scale-100">
                      {initiales(story.auteur.prenom)}
                    </span>
                  </span>
                </span>
                <span className="line-clamp-2 text-center text-sm leading-tight text-foreground">{story.titre}</span>
              </button>
            </li>
          );
        })}
      </ul>
      <StoryViewer
        stories={liste}
        index={ouverte}
        onIndexChange={(i) => {
          setOuverte(i);
          setVues((v) => new Set(v).add(liste[i].id));
        }}
        onClose={() => setOuverte(null)}
      />
    </section>
  );
}

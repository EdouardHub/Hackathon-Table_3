"use client";

import { Dialog as DialogPrimitive } from "@base-ui/react/dialog";
import { PauseIcon, PlayIcon, XIcon } from "lucide-react";
import { useState, type KeyboardEvent } from "react";
import { Button } from "@/components/ui/button";
import { DemoBadge } from "./demo-badge";
import { usePrefersReducedMotion } from "@/hooks/use-prefers-reduced-motion";
import type { Story } from "@/lib/mock/accueil";
import { t } from "@/lib/textes";
import { cn } from "@/lib/utils";

const DUREE_DIAPO_MS = 5000;
const textes = t.accueil.stories;

export function initiales(prenom: string) {
  return prenom.slice(0, 1).toUpperCase();
}

/**
 * Lecteur plein écran : barre de progression, avance automatique (5 s par
 * diapositive, en pause possible), tap à gauche ou à droite, flèches du clavier,
 * Espace pour la pause, Échap pour fermer. Sans avance automatique si les
 * animations sont réduites.
 */
export function StoryViewer({
  stories,
  index,
  onIndexChange,
  onClose,
}: {
  stories: Story[];
  /** Story ouverte, ou null si le lecteur est fermé. */
  index: number | null;
  onIndexChange: (index: number) => void;
  onClose: () => void;
}) {
  const reduit = usePrefersReducedMotion();
  const [diapo, setDiapo] = useState(0);
  const [pause, setPause] = useState(false);
  const story = index !== null ? stories[index] : undefined;

  function changerStory(suivante: number) {
    setDiapo(0);
    if (suivante < 0) return;
    if (suivante >= stories.length) onClose();
    else onIndexChange(suivante);
  }

  function suivante() {
    if (!story) return;
    if (diapo < story.diapos.length - 1) setDiapo(diapo + 1);
    else changerStory((index ?? 0) + 1);
  }

  function precedente() {
    if (diapo > 0) setDiapo(diapo - 1);
    else if ((index ?? 0) > 0) changerStory((index ?? 0) - 1);
  }

  function surTouche(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "ArrowRight") suivante();
    else if (event.key === "ArrowLeft") precedente();
    else if (event.key === " " && event.target === event.currentTarget) {
      event.preventDefault();
      setPause((p) => !p);
    }
  }

  return (
    <DialogPrimitive.Root
      open={story !== undefined}
      onOpenChange={(ouvert) => {
        if (!ouvert) {
          setDiapo(0);
          setPause(false);
          onClose();
        }
      }}
    >
      <DialogPrimitive.Portal>
        <DialogPrimitive.Backdrop className="fixed inset-0 z-50 bg-foreground/90 data-open:animate-in data-open:fade-in-0" />
        <DialogPrimitive.Popup
          onKeyDown={surTouche}
          className="fixed inset-0 z-50 flex items-center justify-center outline-none sm:p-6"
        >
          {story && (
            <div
              role="group"
              aria-roledescription="story"
              aria-label={story.titre}
              className="relative flex h-dvh w-full flex-col overflow-hidden bg-foreground text-background sm:h-[min(52rem,92dvh)] sm:max-w-[26rem] sm:rounded-3xl"
            >
              {/* Barres de progression, une par diapositive. */}
              <div className="flex gap-1 px-3 pt-3" aria-hidden>
                {story.diapos.map((_, i) => (
                  <div key={i} className="h-1 flex-1 overflow-hidden rounded-full bg-background/30">
                    <div
                      key={`${story.id}-${diapo}`}
                      onAnimationEnd={i === diapo ? suivante : undefined}
                      className={cn(
                        "h-full origin-left rounded-full bg-background",
                        i < diapo && "scale-x-100",
                        i > diapo && "scale-x-0",
                        i === diapo && (reduit ? "scale-x-100" : "animate-[story-progress_linear_forwards]"),
                      )}
                      style={
                        i === diapo && !reduit
                          ? { animationDuration: `${DUREE_DIAPO_MS}ms`, animationPlayState: pause ? "paused" : "running" }
                          : undefined
                      }
                    />
                  </div>
                ))}
              </div>

              <div className="flex items-center gap-3 px-4 pt-3">
                <span
                  aria-hidden
                  className="flex size-9 shrink-0 items-center justify-center rounded-full bg-background/15 font-heading font-bold"
                >
                  {initiales(story.auteur.prenom)}
                </span>
                <div className="min-w-0 flex-1">
                  <DialogPrimitive.Title className="truncate font-heading text-base font-bold">
                    {story.titre}
                  </DialogPrimitive.Title>
                  <p className="truncate text-sm text-background/75">
                    {story.auteur.prenom} · {story.auteur.formation}
                  </p>
                </div>
                <DemoBadge className="border-background/30 bg-transparent text-background/80" />
                {!reduit && (
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label={pause ? textes.lecture : textes.pause}
                    aria-pressed={pause}
                    onClick={() => setPause((p) => !p)}
                    className="relative z-10 size-10 text-background hover:bg-background/15 hover:text-background"
                  >
                    {pause ? <PlayIcon aria-hidden /> : <PauseIcon aria-hidden />}
                  </Button>
                )}
                <DialogPrimitive.Close
                  render={
                    <Button
                      variant="ghost"
                      size="icon"
                      className="relative z-10 size-10 text-background hover:bg-background/15 hover:text-background"
                    />
                  }
                >
                  <XIcon aria-hidden />
                  <span className="sr-only">{textes.fermer}</span>
                </DialogPrimitive.Close>
              </div>

              <div className="relative flex flex-1 items-center px-7 pb-16">
                <p
                  aria-live="polite"
                  className="font-heading text-2xl leading-snug font-semibold text-pretty sm:text-[1.7rem]"
                >
                  <span className="sr-only">{textes.diapo(diapo + 1, story.diapos.length)}. </span>
                  {story.diapos[diapo]}
                </p>
                {/* Zones de tap : un tiers à gauche pour revenir, le reste pour avancer. */}
                <button
                  type="button"
                  aria-label={textes.precedente}
                  onClick={precedente}
                  className="absolute inset-y-0 left-0 w-1/3 focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-background"
                />
                <button
                  type="button"
                  aria-label={textes.suivante}
                  onClick={suivante}
                  className="absolute inset-y-0 right-0 w-2/3 focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-background"
                />
              </div>
            </div>
          )}
        </DialogPrimitive.Popup>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}

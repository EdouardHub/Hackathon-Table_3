"use client";

import { ThumbsUp } from "lucide-react";
import { useOptimistic, useTransition } from "react";
import { cn } from "@/lib/utils";
import { textesSocial } from "../textes";

const textes = textesSocial.jAime;

type Props = {
  nombre: number;
  aime: boolean;
  /** Server Action déjà liée à son contenu (basculerJAime.bind(...)). Absente : compteur seul, sans bouton. */
  action?: () => Promise<void>;
  /** Quoi : « cette question », « cette réponse », « cet avis » (lecteurs d'écran). */
  objet: string;
  className?: string;
};

/** Bouton « J'aime » avec compteur. Réponse immédiate à l'écran, confirmée par la base. */
export function LikeButton({ nombre, aime, action, objet, className }: Props) {
  const [etat, basculer] = useOptimistic({ nombre, aime }, (courant) => ({
    aime: !courant.aime,
    nombre: Math.max(0, courant.nombre + (courant.aime ? -1 : 1)),
  }));
  const [, demarrer] = useTransition();

  const contenu = (
    <>
      <ThumbsUp aria-hidden className={cn("size-4", etat.aime && "fill-current")} />
      <span className="tabular-nums">{etat.nombre}</span>
    </>
  );

  if (!action) {
    if (etat.nombre === 0) return null;
    return (
      <span
        className={cn("inline-flex h-10 items-center gap-1.5 px-1 text-sm font-semibold text-muted-foreground", className)}
        aria-label={textes.compte(etat.nombre)}
      >
        {contenu}
      </span>
    );
  }

  return (
    <button
      type="button"
      aria-pressed={etat.aime}
      aria-label={`${etat.aime ? textes.retirer : textes.aimer} ${objet} (${textes.compte(etat.nombre)})`}
      onClick={() =>
        demarrer(async () => {
          basculer(undefined);
          await action();
        })
      }
      className={cn(
        "inline-flex h-10 min-w-10 items-center justify-center gap-1.5 rounded-full px-3 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
        etat.aime ? "bg-accent text-accent-foreground" : "text-muted-foreground hover:bg-muted hover:text-foreground",
        className,
      )}
    >
      {contenu}
    </button>
  );
}

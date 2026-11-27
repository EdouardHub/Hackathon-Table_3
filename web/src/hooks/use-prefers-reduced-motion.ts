"use client";

import { useSyncExternalStore } from "react";

const requete = "(prefers-reduced-motion: reduce)";

function abonner(rappel: () => void) {
  const media = window.matchMedia(requete);
  media.addEventListener("change", rappel);
  return () => media.removeEventListener("change", rappel);
}

/** Vrai si l'utilisateur a demandé à réduire les animations. Faux côté serveur. */
export function usePrefersReducedMotion() {
  return useSyncExternalStore(
    abonner,
    () => window.matchMedia(requete).matches,
    () => false,
  );
}

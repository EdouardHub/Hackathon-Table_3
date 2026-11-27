"use client";

import { createContext, useCallback, useContext, useState, type ReactNode } from "react";
import type { Niveau } from "@/lib/niveaux";

type ValeurNiveau = { niveau: Niveau; choisirNiveau: (niveau: Niveau) => void };

const NiveauContext = createContext<ValeurNiveau | null>(null);

/**
 * Niveau choisi sur l'accueil, partagé par toutes les sections.
 * Il est reflété dans l'URL (?niveau=) pour qu'un lien garde le contexte.
 */
export function NiveauProvider({ niveauInitial, children }: { niveauInitial: Niveau; children: ReactNode }) {
  const [niveau, setNiveau] = useState(niveauInitial);

  const choisirNiveau = useCallback((suivant: Niveau) => {
    setNiveau(suivant);
    const url = new URL(window.location.href);
    url.searchParams.set("niveau", suivant);
    window.history.replaceState(null, "", url);
  }, []);

  return <NiveauContext.Provider value={{ niveau, choisirNiveau }}>{children}</NiveauContext.Provider>;
}

export function useNiveau() {
  const valeur = useContext(NiveauContext);
  if (!valeur) throw new Error("useNiveau doit être utilisé dans <NiveauProvider>.");
  return valeur;
}

"use client";

import { createContext, useCallback, useContext, useState, type ReactNode } from "react";
import type { ChoixNiveau } from "@/lib/niveaux";

type ValeurNiveau = { niveau: ChoixNiveau; choisirNiveau: (niveau: ChoixNiveau) => void };

const NiveauContext = createContext<ValeurNiveau | null>(null);

/**
 * Niveau où l'élève en est (« Je suis en … »), partagé par toutes les sections de l'accueil.
 * null = « Tous » (aucun filtre). Il est reflété dans l'URL (?niveau=) pour qu'un lien garde le contexte.
 */
export function NiveauProvider({ niveauInitial, children }: { niveauInitial: ChoixNiveau; children: ReactNode }) {
  const [niveau, setNiveau] = useState<ChoixNiveau>(niveauInitial);

  const choisirNiveau = useCallback((suivant: ChoixNiveau) => {
    setNiveau(suivant);
    const url = new URL(window.location.href);
    if (suivant) url.searchParams.set("niveau", suivant);
    else url.searchParams.delete("niveau");
    window.history.replaceState(null, "", url);
  }, []);

  return <NiveauContext.Provider value={{ niveau, choisirNiveau }}>{children}</NiveauContext.Provider>;
}

export function useNiveau() {
  const valeur = useContext(NiveauContext);
  if (!valeur) throw new Error("useNiveau doit être utilisé dans <NiveauProvider>.");
  return valeur;
}

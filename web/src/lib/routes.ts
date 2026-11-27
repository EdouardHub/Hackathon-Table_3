import type { Niveau } from "@/lib/niveaux";

/**
 * URL des pages, au même endroit pour que tout le site suive un changement.
 * Pages des autres rôles : /orientation et /resultats (reco),
 * /connexion et les canaux (social, URL à confirmer : Q-FRT-04).
 */
export const routes = {
  accueil: "/",
  orientation: (niveau?: Niveau) => (niveau ? `/orientation?niveau=${niveau}` : "/orientation"),
  connexion: "/connexion",
  recherche: (params: { q?: string; type?: string; domaine?: string; niveau?: Niveau }) => {
    const query = new URLSearchParams();
    for (const [cle, valeur] of Object.entries(params)) {
      if (valeur) query.set(cle, valeur);
    }
    const chaine = query.toString();
    return chaine ? `/recherche?${chaine}` : "/recherche";
  },
};

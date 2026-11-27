import type { Niveau } from "@/lib/niveaux";

export type OngletFiche = "ecole" | "formations" | "social";

/**
 * URL des pages, au même endroit pour que tout le site suive un changement.
 * Pages des autres rôles : /orientation et /resultats (reco) ;
 * /social/[institutionId] avec ses onglets FAQ, Q&R et Canal (social, Q-FRT-04).
 * /connexion est provisoire : l'en-tête utilisera <LoginButton /> de social (J1).
 */
export const routes = {
  accueil: "/",
  orientation: (niveau?: Niveau) => (niveau ? `/orientation?niveau=${niveau}` : "/orientation"),
  connexion: "/connexion",
  /** Fiche établissement (front) ; l'onglet École est la page par défaut. */
  etablissement: (id: string, onglet?: Exclude<OngletFiche, "social" | "ecole">) =>
    `/etablissements/${encodeURIComponent(id)}${onglet ? `?onglet=${onglet}` : ""}`,
  /** Onglet Social (page de social) ; `formation` filtre les questions sur une formation. */
  social: (institutionId: string, options?: { formation?: string }) =>
    `/social/${encodeURIComponent(institutionId)}${options?.formation ? `?formation=${encodeURIComponent(options.formation)}` : ""}`,
  recherche: (params: { q?: string; type?: string; domaine?: string; niveau?: Niveau }) => {
    const query = new URLSearchParams();
    for (const [cle, valeur] of Object.entries(params)) {
      if (valeur) query.set(cle, valeur);
    }
    const chaine = query.toString();
    return chaine ? `/recherche?${chaine}` : "/recherche";
  },
};

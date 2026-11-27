import type { Niveau } from "@/lib/niveaux";

export type OngletFiche = "ecole" | "formations" | "social";
export type OngletSocial = "faq" | "questions" | "canal";

/**
 * Contrat C9 (docs/commun/02-CONTRATS.md) : URL des pages et leurs paramètres.
 * Construis toujours un lien avec ces fonctions plutôt qu'en écrivant l'URL
 * à la main : un changement d'URL se fait ici, une seule fois.
 * Pages de reco : /orientation, /resultats. Pages de social : /connexion,
 * /profil, /social/[institutionId]. Pages de front : le reste.
 */
export const routes = {
  accueil: "/",

  /** Questionnaire de reco ; `niveau` pré-choisit le parcours (lycee, prepa, licence → post-bac ; master → master). */
  orientation: (niveau?: Niveau) => (niveau ? `/orientation?niveau=${niveau}` : "/orientation"),

  /** Résultats de reco (réservés aux comptes, D-EQ-05) ; le profil encodé est produit par reco (`resultsHref`). */
  resultats: "/resultats",

  /** Recherche (front). Tous les paramètres sont facultatifs ; une valeur inconnue est ignorée. */
  recherche: (params: {
    q?: string;
    type?: "formation" | "ecole" | "ville";
    domaine?: string;
    niveau?: Niveau;
    /** pertinence (défaut, absent de l'URL) | selectives | accessibles | nom */
    tri?: string;
  }) => {
    const query = new URLSearchParams();
    for (const [cle, valeur] of Object.entries(params)) {
      if (valeur) query.set(cle, valeur);
    }
    const chaine = query.toString();
    return chaine ? `/recherche?${chaine}` : "/recherche";
  },

  /**
   * Fiche établissement (front) ; l'onglet École est la page par défaut. `id` = C1 `institutions.id`.
   * Avec `formation` (C2 `programs.id`) : onglet Formations, formation mise en évidence et ancre pour y défiler.
   * `bac` filtre l'onglet Formations sur un niveau de sortie (Bac + N ; 0 = niveau non renseigné).
   */
  etablissement: (
    id: string,
    onglet?: Exclude<OngletFiche, "social" | "ecole">,
    options?: { formation?: string; bac?: number },
  ) => {
    const query = new URLSearchParams();
    if (onglet || options?.formation) query.set("onglet", "formations");
    if (options?.bac !== undefined) query.set("bac", String(options.bac));
    if (options?.formation) query.set("formation", options.formation);
    const chaine = query.toString();
    const ancre = options?.formation ? `#formation-${encodeURIComponent(options.formation)}` : "";
    return `/etablissements/${encodeURIComponent(id)}${chaine ? `?${chaine}` : ""}${ancre}`;
  },

  /** Onglet Social de l'établissement (social) ; `formation` = C2 `programs.id`. */
  social: (institutionId: string, options?: { onglet?: OngletSocial; formation?: string }) => {
    const query = new URLSearchParams();
    if (options?.onglet) query.set("onglet", options.onglet);
    if (options?.formation) query.set("formation", options.formation);
    const chaine = query.toString();
    return `/social/${encodeURIComponent(institutionId)}${chaine ? `?${chaine}` : ""}`;
  },

  /** Une question et ses réponses (social). */
  question: (institutionId: string, questionId: string) =>
    `/social/${encodeURIComponent(institutionId)}/questions/${encodeURIComponent(questionId)}`,

  /** Connexion par lien magique et profil (social). */
  connexion: "/connexion",
  profil: "/profil",

  /** Connexion, puis retour sur `suivant` (chemin interne commençant par « / », sinon social renvoie à l'accueil). */
  connexionPuis: (suivant: string) => `/connexion?suivant=${encodeURIComponent(suivant)}`,

  /**
   * Création de compte (social) : /connexion ouvert en mode « première connexion »
   * (lien par e-mail), puis retour sur `suivant`. Sans `mode` lu par social, on
   * arrive sur /connexion, qui propose aussi ce lien.
   */
  inscription: (suivant?: string) =>
    `/connexion?mode=inscription${suivant ? `&suivant=${encodeURIComponent(suivant)}` : ""}`,
};

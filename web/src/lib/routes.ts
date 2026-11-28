import type { Niveau } from "@/lib/niveaux";

export type OngletFiche = "ecole" | "formations" | "social";
/** Sous-onglets de l’onglet Social (Q-SOC-10) : les questions des élèves sont dans la FAQ depuis D-SOC-06. */
export type OngletSocial = "faq" | "canal";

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

  /** Classement complet des avis (front) ; `critere` : global (défaut, absent de l'URL), atmosphere, teaching, support, campus. */
  classement: (critere?: string) => (critere && critere !== "global" ? `/classement?critere=${critere}` : "/classement"),

  /** Recherche (front). Tous les paramètres sont facultatifs ; une valeur inconnue est ignorée. */
  recherche: (params: {
    q?: string;
    type?: "formation" | "ecole" | "ville";
    domaine?: string;
    niveau?: Niveau;
    /** pertinence (défaut, absent de l'URL) | selectives | accessibles | nom */
    tri?: string;
    /** Filtres (T-FRT-27) : `secteur=public|prive`, `cout=<euros par an>`, les autres valent « 1 » quand ils sont actifs. */
    secteur?: "public" | "prive";
    alternance?: "1";
    reconnu?: "1";
    cout?: string;
    internat?: "1";
    etoilee?: "1";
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

  /** Donner, modifier ou supprimer son avis sur un établissement (social, étudiants vérifiés ; C8). */
  avisEtablissement: (institutionId: string) => `/social/${encodeURIComponent(institutionId)}/avis`,

  /** Page d'une formation (social, D-SOC-09) : chiffres officiels, anciens, chiffres des étudiants, avis. */
  formation: (programId: string) => `/formations/${encodeURIComponent(programId)}`,

  /** Profil public d'un membre (social, Q-SOC-10) ; le message privé part de cette page. */
  membre: (userId: string) => `/membres/${encodeURIComponent(userId)}`,

  /** Une question et ses réponses (social). */
  question: (institutionId: string, questionId: string) =>
    `/social/${encodeURIComponent(institutionId)}/questions/${encodeURIComponent(questionId)}`,

  /** Connexion par lien magique et profil (social). */
  connexion: "/connexion",
  profil: "/profil",

  /** Messages privés entre membres (social, comptes majeurs ; la page gère elle-même le cas d'un mineur). */
  messages: "/messages",

  /** Modération des signalements (social, modérateurs seulement). */
  moderation: "/moderation",

  /** Connexion, puis retour sur `suivant` (chemin interne commençant par « / », sinon social renvoie à l'accueil). */
  connexionPuis: (suivant: string) => `/connexion?suivant=${encodeURIComponent(suivant)}`,
};

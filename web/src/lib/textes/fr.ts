/**
 * Textes de l'interface, regroupés ici pour préparer le sélecteur de langue
 * (T-FRT-07). Ajoute tes textes ici plutôt qu'en dur dans les composants.
 */
export const fr = {
  site: {
    // Nom provisoire : le nom définitif est une question d'équipe ouverte.
    nom: "VVSUP",
    description:
      "Trouve les formations qui te ressemblent, puis pose tes questions à des étudiants vérifiés qui y sont.",
  },
  accueil: {
    titre: "Qu'est-ce qui te plaît ?",
    intro:
      "Raconte-le avec tes mots : tes matières préférées, ce que tu fais le week-end, le métier dont tu rêves. On te propose des formations, et des étudiants qui y sont répondent à tes questions.",
    champLabel: "Décris tes goûts et ton projet",
    champExemple:
      "J'aime les maths et le sport, je voudrais travailler dehors, je ne veux pas faire 8 ans d'études…",
    bouton: "Voir les formations",
    exemplesTitre: "Pas d'idée ? Pars d'un exemple :",
    exemples: [
      "J'aime filmer mes potes et monter des vidéos",
      "Les maths me plaisent, mais je veux un métier concret",
      "Je veux aider les gens, peut-être dans la santé",
    ],
    promesse:
      "Les avis viennent d'étudiants dont l'adresse e-mail d'établissement a été vérifiée, pas des écoles elles-mêmes.",
  },
  pied: {
    projet: "Projet réalisé pendant le hackathon de l'ENSAI, novembre 2026.",
  },
} as const;

export type Textes = typeof fr;

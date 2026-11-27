/**
 * Textes de l'interface, regroupés ici pour préparer le sélecteur de langue
 * (T-FRT-07). Ajoute tes textes ici plutôt qu'en dur dans les composants.
 */
export const fr = {
  site: {
    // Nom provisoire : le nom définitif est une question d'équipe ouverte.
    nom: "VVSUP",
    description:
      "Cherche ta prochaine formation, puis pose tes questions à des étudiants vérifiés qui y sont.",
  },
  entete: {
    seConnecter: "Se connecter",
    chercher: "Chercher une formation",
    accueil: "VVSUP, accueil",
  },
  demo: {
    badge: "Exemple",
    titre: "Contenu de démonstration, fictif",
  },
  compte: {
    titre: "Crée ton compte pour continuer",
    description:
      "Les échanges avec les étudiants sont réservés aux membres. C’est gratuit, et ton compte sert aussi à enregistrer ton questionnaire.",
    creer: "Chercher une formation",
    dejaInscrit: "J’ai déjà un compte",
    verrou: "Réservé aux membres",
  },
  accueil: {
    titre: "Trouve ta prochaine formation",
    intro: "Cherche une formation, une école ou une ville, puis demande à ceux qui y sont.",
    niveauLabel: "Ton niveau actuel",
    recherche: {
      label: "Chercher une formation, une école ou une ville",
      bouton: "Rechercher",
      perdu: "Je ne sais pas quoi chercher",
      groupes: { formation: "Formations", ecole: "Écoles", ville: "Villes" },
      aucune: "Aucune suggestion. Appuie sur Entrée pour lancer la recherche.",
      effacer: "Effacer la recherche",
    },
    stories: {
      titre: "Ils racontent leur formation",
      ouvrir: "Voir la story",
      fermer: "Fermer la story",
      pause: "Mettre en pause",
      lecture: "Reprendre la lecture",
      precedente: "Diapositive précédente",
      suivante: "Diapositive suivante",
      diapo: (n: number, total: number) => `Diapositive ${n} sur ${total}`,
    },
    domaines: {
      titre: "Explorer par domaine",
      formations: (n: string) => `${n} formations`,
      note: "Nombres indicatifs, issus des données de démonstration.",
    },
    questions: {
      titre: "Les questions qu’on n’ose pas poser",
      intro: "Posées par des élèves, avec les réponses d’étudiants vérifiés.",
      reponses: (n: number) => `${n} réponses`,
      lire: "Lire la discussion",
    },
    parcours: {
      titre: "Le chemin des autres",
      intro: "Chaque parcours est unique. Celui qui te ressemble existe peut-être déjà.",
      echanger: "Échanger",
      echangerAvec: (prenom: string) => `Échanger avec ${prenom} (compte requis)`,
    },
    cta: {
      titre: "Pas d’idée ? 3 minutes pour des recommandations sur mesure",
      texte:
        "Réponds à quelques questions sur tes goûts et ton projet. On te propose des formations qui te correspondent.",
      bouton: "Chercher une formation",
    },
  },
  pied: {
    projet: "Projet réalisé pendant le hackathon de l’ENSAI, novembre 2026.",
  },
} as const;

export type Textes = typeof fr;

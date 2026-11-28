/**
 * Textes de l'interface, regroupés ici pour préparer le sélecteur de langue
 * (T-FRT-07). Ajoute tes textes ici plutôt qu'en dur dans les composants.
 */
export const fr = {
  site: {
    // Nom de l'application (décision d'équipe D-EQ-06).
    nom: "What'Sup",
    description:
      "Cherche ta prochaine formation, puis pose tes questions à des étudiants vérifiés qui y sont.",
  },
  entete: {
    seConnecter: "Se connecter",
    // Mène au questionnaire de reco : « Être guidé » partout (critique impeccable, P1 libellés d’action).
    guide: "Être guidé",
    accueil: "What'Sup, accueil",
  },
  navigation: {
    retour: "Retour",
  },
  demo: {
    badge: "Exemple",
    titre: "Contenu de démonstration, fictif",
  },
  compte: {
    titre: "Crée ton compte pour continuer",
    description:
      "Les échanges avec les étudiants sont réservés aux membres. C’est gratuit, et ton compte sert aussi à enregistrer ton questionnaire.",
    seConnecter: "Se connecter",
    premiereFois: "Première connexion ? Le lien reçu par e-mail crée ton compte.",
    verrou: "Réservé aux membres",
  },
  accueil: {
    // Piste A de la critique impeccable (frise « Tu es ici »), choix de Milyan le 28/11.
    titre: "Où en es-tu, et où veux-tu aller ?",
    intro: "Cherche parmi les formations réelles, puis pose tes questions à des étudiants vérifiés qui y sont.",
    niveauLabel: "Ton étape aujourd’hui",
    tousNiveaux: "Tous les niveaux",
    rappelCursus: {
      texte: "Tu es étudiant vérifié : indique ta formation, ton niveau et ta promo, pour que les candidats sachent à qui ils parlent.",
      lien: "Compléter mon cursus",
    },
    frise: {
      ici: "Tu es ici",
      viser: (etat: string) => `On te montre ce que tu peux viser quand tu es ${etat}.`,
      tous: "Tous les niveaux : aucune formation n’est écartée. Choisis ton étape pour ne voir que ce que tu peux viser.",
    },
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
      source: "Formations classées par domaine par l’Onisep. Source : Onisep (licence ODbL 1.0).",
    },
    questions: {
      titre: "Les questions qu’on n’ose pas poser",
      intro: "Posées par des élèves, avec les réponses d’étudiants vérifiés.",
      reponses: (n: number) => `${n} réponses`,
      lire: "Lire la discussion",
      autres: (n: number) => `${n} autres réponses d’étudiants vérifiés`,
    },
    parcours: {
      titre: "Le chemin des autres",
      intro: "Chaque parcours est unique. Celui qui te ressemble existe peut-être déjà.",
      echanger: "Échanger",
      echangerAvec: (prenom: string) => `Échanger avec ${prenom} (compte requis)`,
    },
    cta: {
      titre: "Pas d’idée ? Laisse-toi guider",
      texte:
        "Quelques questions sur ce que tu aimes et ce que tu vises, puis des formations réelles, avec la raison de chaque choix.",
      bouton: "Être guidé",
    },
  },
  fiche: {
    parler: "Parler aux étudiants",
    siteOfficiel: "Site officiel",
    nouvelOnglet: "(s’ouvre dans un nouvel onglet)",
    rattache: "Rattaché à",
    source: "Source :",
    sourcesPluriel: "Sources :",
    introuvable: {
      titre: "Établissement introuvable",
      texte: "Cet établissement n’existe pas ou n’est plus référencé. Cherche-le par son nom depuis l’accueil.",
      bouton: "Retour à l’accueil",
    },
    medias: {
      logoDe: (nom: string) => `Logo de ${nom}`,
      photoDe: (nom: string) => `Photo de ${nom}`,
      creditLogo: "Logo :",
      creditPhoto: "Photo :",
      marque: "marque déposée",
    },
    onglets: { label: "Sections de la fiche", ecole: "École", formations: "Formations", social: "Social" },
    ecole: {
      specificites: "Spécificités",
      nom: "Nom de l’établissement",
      localisation: "Localisation",
      voirCarte: "Voir sur la carte",
      siteOfficiel: "Site officiel",
      chiffresTitre: "L’établissement en chiffres",
      chiffres: {
        formations: (n: number) => (n > 1 ? "formations proposées" : "formation proposée"),
        niveaux: (plusieurs: boolean) => (plusieurs ? "niveaux de sortie" : "niveau de sortie"),
        places: "places en 1re année",
        tauxAcces: "taux d’accès médian",
        tauxAccesDetail: (n: number) => `sur ${n} formation${n > 1 ? "s" : ""} (Parcoursup, Mon Master)`,
        alternance: (n: number) => (n > 1 ? "formations en alternance" : "formation en alternance"),
        composantes: (n: number) => (n > 1 ? "composantes (IUT, UFR…)" : "composante (IUT, UFR…)"),
      },
      enBref: "En bref",
      type: "Type",
      statut: "Statut",
      ville: "Ville",
      formations: "Formations",
      admission: "Admission",
      inconnu: "Non renseigné",
      composantes: "Composantes",
      avisTitre: "L’avis des étudiants vérifiés",
      avisIntro: "Leur ressenti, noté de 1 à 5 sur quatre critères. Seuls les étudiants dont l’adresse e-mail de l’établissement a été vérifiée peuvent donner un avis.",
    },
    avis: {
      selon: (n: number) => `Selon ${n} étudiants vérifiés`,
      insuffisant: (n: number) =>
        n === 0
          ? "Pas encore d’avis. Les moyennes s’affichent à partir de 3 avis d’étudiants vérifiés."
          : `Pas encore assez d’avis (${n} sur 3 nécessaires) pour afficher des moyennes.`,
    },
    formations: {
      titre: (n: number) => (n > 1 ? `${n.toLocaleString("fr-FR")} formations proposées` : `${n} formation proposée`),
      filtreNiveau: "Filtrer par niveau de sortie",
      tous: "Tous les niveaux",
      autresNiveaux: "Niveau non renseigné",
      selectionnee: "La formation que tu as choisie",
      insertion: (mois: number) => `en emploi salarié en France ${mois} mois après le diplôme`,
      insertionStable: (taux: string) => `, dont ${taux} en emploi stable`,
      insertionMention: "(tous parcours de la mention)",
      insertionBase: (diplomes: number, promotion: number | null) =>
        `Sur ${diplomes.toLocaleString("fr-FR")} diplômés${promotion ? ` (promotion ${promotion})` : ""}.`,
      duree: "Durée",
      niveau: "Niveau à la sortie",
      admission: "Admission",
      tauxAcces: "Taux d’accès",
      places: "Places",
      alternance: "Alternance",
      oui: "Possible",
      non: "Non",
      horsPlateforme: "Formation hors Parcoursup et Mon Master : pas de statistiques d’admission publiques.",
      questions: "Questions sur cette formation",
      ficheOfficielle: "Fiche officielle",
      aucune: "Aucune formation référencée pour cet établissement pour l’instant.",
    },
  },
  recherche: {
    titreMeta: "Recherche",
    titre: (q: string) => `Résultats pour « ${q} »`,
    titreDomaine: (domaine: string) => `Formations : ${domaine}`,
    titreVide: "Toutes les formations",
    champ: "Chercher une formation, une école ou une ville",
    bouton: "Rechercher",
    niveau: "Où en es-tu ?",
    tousNiveaux: "Tous les niveaux",
    domaine: "Domaine",
    tousDomaines: "Tous",
    tris: {
      label: "Trier par",
      noms: { pertinence: "Pertinence", selectives: "Plus sélectives", accessibles: "Plus accessibles", nom: "Nom (A à Z)" },
      explicationPertinence: (q: string) =>
        `D’abord les résultats où « ${q} » est un sigle ou un mot entier (établissement, puis intitulé), ensuite ceux où c’est un début de mot.`,
      explicationSansMot: "Sans mot-clé, les résultats sont classés par ordre alphabétique.",
      explications: {
        selectives: "Du taux d’accès le plus bas au plus haut (Parcoursup, Mon Master). Les formations sans taux connu sont à la fin.",
        accessibles: "Du taux d’accès le plus haut au plus bas (Parcoursup, Mon Master). Les formations sans taux connu sont à la fin.",
        nom: "Par ordre alphabétique de l’intitulé.",
      },
      // Vue « Établissements » : classés d’après les formations retenues de chacun.
      explicationsEtablissements: {
        selectives: "Établissements classés selon la formation la plus sélective de chacun (taux d’accès le plus bas). Ceux sans taux connu sont à la fin.",
        accessibles: "Établissements classés selon la formation la plus accessible de chacun (taux d’accès le plus haut). Ceux sans taux connu sont à la fin.",
        nom: "Par ordre alphabétique du nom de l’établissement.",
      },
    },
    domaineParMotsCles:
      "Classification Onisep momentanément indisponible : le domaine est filtré d’après les mots de l’intitulé (résultats approximatifs).",
    vues: { label: "Type de résultats", formations: "Formations", etablissements: "Établissements" },
    compteFormations: (n: number) => (n <= 1 ? `${n} formation` : `${n.toLocaleString("fr-FR")} formations`),
    compteEtablissements: (n: number) => (n <= 1 ? `${n} établissement` : `${n.toLocaleString("fr-FR")} établissements`),
    formationsCorrespondantes: (n: number) =>
      n === 0 ? "Aucune formation ne correspond aux filtres" : n === 1 ? "1 formation correspond" : `${n.toLocaleString("fr-FR")} formations correspondent`,
    voirFiche: "Voir la fiche",
    elargie: (mots: string[]) => `Recherche élargie à : ${mots.join(", ")}.`,
    masquees: (n: number) =>
      n === 1 ? "1 autre formation correspond à un autre niveau" : `${n.toLocaleString("fr-FR")} autres formations correspondent à d’autres niveaux`,
    toutVoir: "Tout voir",
    tauxLePlusBas: (taux: string) => `Formation la plus sélective : ${taux} d’accès`,
    tauxLePlusHaut: (taux: string) => `Formation la plus accessible : ${taux} d’accès`,
    premiers: (n: number) => `${n} premiers affichés, précise ta recherche pour affiner`,
    vide: {
      titre: "Aucun résultat",
      texte: "Essaie un mot plus court, retire un filtre, ou laisse-toi guider par le questionnaire.",
      effacer: "Effacer les filtres",
      questionnaire: "Être guidé",
    },
    demo: "Résultats tirés des données de démonstration : l’échantillon réel de data arrive bientôt.",
  },
  erreurs: {
    introuvable: {
      titre: "Page introuvable",
      texte: "Cette adresse ne mène à aucune page. Elle a peut-être changé, ou le lien contient une faute.",
      accueil: "Retour à l’accueil",
      recherche: "Chercher une formation",
    },
    inattendue: {
      titre: "Cette page n’a pas pu s’afficher",
      texte: "Un problème est survenu pendant le chargement. Réessaie ; si ça recommence, reviens à l’accueil.",
      reessayer: "Réessayer",
      accueil: "Retour à l’accueil",
    },
  },
  profil: {
    avatar: {
      titre: "Ton avatar",
      aide: "Il s’affiche à côté de ton pseudo. Les étudiants vérifiés peuvent aussi mettre une photo.",
      couleur: "Couleur",
      icone: "Icône",
      initiales: "Initiale de ton pseudo",
    },
  },
  pied: {
    projet: "Projet réalisé pendant le hackathon de l’ENSAI, novembre 2026.",
  },
} as const;

export type Textes = typeof fr;

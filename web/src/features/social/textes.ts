/**
 * Textes de social. Ils restent dans le dossier de social pour ne pas toucher
 * à src/lib/textes/fr.ts (front) ; front pourra les y déplacer pour la traduction.
 */
export const textesSocial = {
  entete: {
    seConnecter: "Se connecter",
    finirProfil: "Finir mon profil",
    monProfil: (pseudo: string) => `Mon profil (${pseudo})`,
  },
  connexion: {
    titre: "Se connecter",
    intro:
      "Pas de mot de passe : on t’envoie un lien de connexion par e-mail. Ton compte est créé au premier lien.",
    emailLabel: "Ton adresse e-mail",
    emailAide:
      "Étudiant ? Utilise ton adresse de l’établissement : c’est elle qui te donnera le badge « Étudiant vérifié ».",
    envoyer: "Recevoir mon lien de connexion",
    envoiEnCours: "Envoi en cours…",
    envoyeTitre: "Regarde ta boîte mail",
    envoye: (email: string) =>
      `On a envoyé un lien de connexion à ${email}. Ouvre-le dans ce même navigateur. Pense à vérifier tes indésirables.`,
    autreAdresse: "Utiliser une autre adresse",
    erreurEmail: "Cette adresse e-mail n’a pas l’air valide. Vérifie-la et réessaie.",
    erreurTropDeDemandes:
      "Trop de demandes de lien en peu de temps. Attends quelques minutes avant de réessayer.",
    erreurEnvoi: "Le lien n’a pas pu être envoyé. Réessaie dans un instant.",
    erreurLien:
      "Ce lien de connexion n’est plus valable (déjà utilisé, expiré ou ouvert dans un autre navigateur). Demande-en un nouveau.",
    erreurConfig: "La connexion n’est pas encore configurée sur ce poste (variables Supabase manquantes).",
  },
  profil: {
    titreCreation: "Crée ton profil",
    introCreation:
      "Dernière étape. Ton pseudo est le seul nom affiché aux autres. Ta date de naissance reste privée.",
    titre: "Mon profil",
    connecteAvec: (email: string) => `Connecté avec ${email}. Cette adresse n’est jamais affichée aux autres.`,
    pseudoLabel: "Pseudo",
    pseudoAide: "3 à 30 caractères : lettres sans accent, chiffres, tiret, point ou tiret bas.",
    naissanceLabel: "Date de naissance",
    naissanceAide: "Il faut avoir au moins 17 ans. Elle n’est jamais affichée.",
    naissanceFigee: "Ta date de naissance est enregistrée et ne peut plus être modifiée.",
    enregistrer: "Enregistrer mon profil",
    enregistrementEnCours: "Enregistrement…",
    enregistre: "Profil enregistré.",
    seDeconnecter: "Se déconnecter",
    verificationTitre: "Vérification étudiante",
    verificationBientot:
      "Bientôt : rattache ton établissement pour obtenir le badge « Étudiant vérifié » et pouvoir répondre aux candidats.",
    erreurPseudo: "Ce pseudo n’est pas valide : 3 à 30 caractères, lettres sans accent, chiffres, tiret, point ou tiret bas.",
    erreurPseudoPris: "Ce pseudo est déjà pris. Choisis-en un autre.",
    erreurNaissance: "Indique une date de naissance valide.",
    erreurAge: "Il faut avoir au moins 17 ans pour utiliser l’application.",
    erreurBase: "Le profil n’a pas pu être enregistré. Réessaie dans un instant.",
    erreurBasePasPrete: "La base n’est pas encore prête (migration social non appliquée). Préviens Nassim.",
  },
} as const;

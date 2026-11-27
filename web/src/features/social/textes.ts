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
    naissanceAide: "Il faut avoir au moins 17 ans. Personne d’autre que toi ne voit ta date de naissance.",
    naissanceFigee: "Ta date de naissance est enregistrée et ne peut plus être modifiée.",
    enregistrer: "Enregistrer mon profil",
    enregistrementEnCours: "Enregistrement…",
    enregistre: "Profil enregistré.",
    modifierPseudo: "Modifier mon pseudo",
    modificationEnCours: "Modification…",
    pseudoModifie: "Pseudo modifié.",
    seDeconnecter: "Se déconnecter",
    verificationTitre: "Vérification étudiante",
    erreurPseudo: "Ce pseudo n’est pas valide : 3 à 30 caractères, lettres sans accent, chiffres, tiret, point ou tiret bas.",
    erreurPseudoPris: "Ce pseudo est déjà pris. Choisis-en un autre.",
    erreurNaissance: "Indique une date de naissance valide.",
    erreurAge: "Il faut avoir au moins 17 ans pour utiliser l’application.",
    erreurBase: "Le profil n’a pas pu être enregistré. Réessaie dans un instant.",
    erreurBasePasPrete: "La base n’est pas encore prête (migration social non appliquée). Préviens Nassim.",
    verifieChez: (etablissement: string) => `Tu es vérifié comme étudiant de ${etablissement}.`,
    nonVerifie:
      "Ton adresse de connexion ne correspond à aucun établissement connu. Tu peux poser des questions, mais pas répondre officiellement.",
    verifierAdresse: "Vérifier mon adresse",
    verificationEnCours: "Vérification…",
    verificationAucune:
      "Toujours aucun établissement pour ce domaine. Connecte-toi avec ton adresse étudiante, ou attends que ton établissement soit ajouté.",
  },
  badge: {
    verifie: "Étudiant vérifié",
    declare: "Déclaré, non vérifié",
    candidat: "Candidat",
    promo: (annee: number) => `Promo ${annee}`,
  },
  espace: {
    titre: (etablissement: string) => `Social · ${etablissement}`,
    intro:
      "Pose tes questions aux étudiants de l’établissement. Seuls les étudiants vérifiés par l’adresse e-mail de leur école peuvent répondre.",
    sousOnglets: { label: "Sections de l’espace social", faq: "FAQ", questions: "Questions-Réponses", canal: "Canal" },
    bientot: "Bientôt disponible.",
    faqBientot:
      "La FAQ rassemblera les meilleures réponses des étudiants, classées par thème : logement, admission, coût, débouchés, vie de campus.",
    canalBientot: "Le canal de discussion en direct avec les étudiants arrive bientôt.",
    aucuneQuestion: "Pas encore de question. Lance la discussion.",
    nombreReponses: (n: number) => (n === 0 ? "Pas encore de réponse" : n === 1 ? "1 réponse" : `${n} réponses`),
    voirQuestion: "Voir la question et les réponses",
    verrouListe: (n: number) =>
      `Encore ${n} question${n > 1 ? "s" : ""}. Connecte-toi pour tout lire et poser la tienne.`,
    seConnecterPourLire: "Se connecter pour lire la suite",
    lienFiche: "Retour à la fiche",
    parlerAuxEtudiants: "Parler aux étudiants",
    questionsSr: (n: number) => ` ${n > 1 ? "questions" : "question"}`,
  },
  question: {
    poserTitre: "Pose ta question",
    poserLabel: "Ta question",
    poserAide: "Sois précis : la formation, l’année, ce que tu veux savoir. 10 à 1000 caractères.",
    poser: "Publier ma question",
    poserEnCours: "Publication…",
    formationLabel: "Formation concernée",
    toutEtablissement: "Tout l’établissement (logement, campus…)",
    poserConnexion: "Connecte-toi pour poser ta question",
    finirProfil: "Finis ton profil pour poser une question",
    erreurLongueur: "Ta question doit faire entre 10 et 1000 caractères.",
    erreurBase: "La question n’a pas pu être publiée. Réessaie dans un instant.",
    retourListe: "Toutes les questions",
    reponsesTitre: "Réponses des étudiants",
    aucuneReponse: "Pas encore de réponse. Les étudiants vérifiés sont prévenus quand une question arrive.",
    repondreTitre: "Ta réponse",
    repondreAide: "Raconte ton expérience, sans langue de bois. 2 à 2000 caractères.",
    repondre: "Publier ma réponse",
    repondreEnCours: "Publication…",
    reserveVerifies:
      "Seuls les étudiants vérifiés de cet établissement peuvent répondre. Tu peux poser tes propres questions.",
    erreurReponseLongueur: "Ta réponse doit faire entre 2 et 2000 caractères.",
    erreurReponseRefusee: "Seuls les étudiants vérifiés de cet établissement peuvent répondre.",
    erreurReponseBase: "La réponse n’a pas pu être publiée. Réessaie dans un instant.",
    verrouReponses: "Connecte-toi pour lire toutes les réponses.",
    introuvable: "Cette question n’existe pas ou a été masquée.",
    enDirect: "Les nouvelles réponses s’affichent en direct.",
  },
} as const;

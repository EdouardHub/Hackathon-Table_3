/**
 * Textes de l'interface de reco, en français. Ils restent dans le dossier de reco
 * pour ne pas modifier `src/lib/textes/fr.ts` (fichier de front) ; à fusionner
 * avec les textes de front au moment de la traduction (T-FRT-07).
 * Ponctuation de DESIGN.md : espace insécable ( ) avant ? ! : % et dans « ».
 */
export const recoTextes = {
  orientation: {
    metaTitre: "Ton orientation",
    surtitre: "Questionnaire d'orientation",
    progression: (numero: number, total: number) => `Question ${numero} sur ${total}`,
    retour: "Retour",
    suivant: "Suivant",
    passer: "Passer",
    voirResultats: "Voir mes formations",
    compteRequis:
      "Pour voir tes formations, tu vas te connecter avec un lien envoyé par e-mail. Tes réponses sont gardées.",
    plusieursChoix: "Plusieurs choix possibles.",
    jusquA: (max: number) => `Jusqu'à ${max} choix.`,
    lectureFormation: "Lecture de ta formation…",
    suggere: "Suggéré",
    rechercheMetiers: "Recherche des métiers…",
    metiersOnisep: "Métiers de la liste officielle de l'ONISEP, choisis d'après tes centres d'intérêt.",
    /** Recherche dans tous les métiers ONISEP, sous la liste proposée */
    rechercheMetier: {
      titre: "Tu ne trouves pas ton métier ? Cherche-le parmi les métiers de l'ONISEP.",
      exemple: "Ex. : sage-femme, ébéniste, data scientist…",
      aucun: "Aucun métier de l'ONISEP ne correspond.",
      indisponible: "La recherche de métiers est indisponible pour l'instant.",
      liste: "Métiers de l'ONISEP",
      ajoutes: "Ajoutés par ta recherche",
      plafond: (max: number) => `${max} métiers au plus : retire-en un pour en ajouter un autre.`,
    },
    aucunMetier: "Pas de métier ONISEP trouvé pour tes choix : indique plutôt une famille de métiers.",
    suggestionsDapres: (formation: string) =>
      `En tête de liste : nos suggestions d'après « ${formation} ». Coche celles qui te correspondent.`,
    suggestionsFormation: "Formations du catalogue",
    provisoire: "Liste provisoire : elle sera remplacée par la liste complète des domaines et métiers (ONISEP).",
  },
  /** Carte « Ton profil, en direct » à côté des questions (présentation 3 de front, schemas/questionnaire-3.png). */
  profil: {
    titre: "Ton profil, en direct",
    resumeMobile: "Ton profil",
    enCours: "En cours",
    aVenir: "À venir",
    sansPreference: "Sans préférence",
    modifier: (section: string) => `Modifier : ${section}`,
    sections: {
      level: "Niveau",
      currentStudies: "En ce moment",
      goal: "Ton but",
      bacType: "Bac",
      specialties: "Spécialités",
      interestDomains: "Domaines",
      favoriteSubjects: "Ce qui te plaît",
      currentProgram: "Formation actuelle",
      disciplines: "Domaines étudiés",
      specialization: "À approfondir",
      targetJobs: "Métiers",
      pathways: "Voies envisagées",
      orientation: "Après tes études",
      format: "Préférences",
      project: "Projet",
    },
    alternance: { yes: "En alternance", no: "Sans alternance" },
  },
  questions: {
    level: {
      titre: "Où en es-tu ?",
      aide: "On adapte les questions à ton niveau.",
      autreSituation: "Je suis dans une autre situation",
    },
    currentStudies: { titre: "Quelle formation suis-tu en ce moment ?" },
    goal: {
      titre: "Tu veux plutôt…",
      aide: "Continuer : on te montre les formations accessibles après un bac+2 (licences pro, écoles d'ingénieurs…).",
      /** Études de santé (PASS, LAS) : ce que « continuer » montre, et ce qui manque dans nos données */
      aideSante:
        "Continuer : on te montre les formations de santé qui recrutent après un PASS ou une LAS (soins infirmiers, kiné, ergothérapie, psychomotricité…) et les LAS. Les 2es années de médecine, pharmacie, odontologie et maïeutique se demandent depuis ton PASS ou ta LAS : elles ne sont pas dans nos données.",
    },
    bacType: { titre: "Quel bac prépares-tu, ou as-tu obtenu ?" },
    specialties: { titre: "Quelles sont tes spécialités ?" },
    favoriteSubjects: { titre: "Qu'est-ce qui te plaît le plus dans ces domaines ?" },
    interestDomains: { titre: "Quels domaines t'attirent ?" },
    currentProgram: {
      titre: "Quelle formation suis-tu en ce moment ?",
      exemple: "Ex. : licence de mathématiques, 3e année",
      aide: "Tape le nom de ta formation ou de ton école : on te propose celles du catalogue. Tu peux aussi l'écrire à ta façon.",
    },
    disciplines: { titre: "Dans quels domaines as-tu étudié ?" },
    specialization: { titre: "Que veux-tu approfondir ?" },
    targetJobs: { titre: "Quels métiers t'intéressent ?" },
    orientation: { titre: "Après tes études, tu vises plutôt…" },
    pathways: {
      titre: "Quel type de formation envisages-tu après le bac ?",
      /** Bac + 1 ou bac + 2 qui se réoriente : « après le bac » n'a plus de sens (C5 v1.5) */
      titreReorientation: "Vers quel type de formation veux-tu te réorienter ?",
      aide: "Plusieurs choix possibles. Passe la question si tu ne sais pas encore : on te montrera toutes les voies.",
    },
    format: {
      titre: "Tes préférences pour la formation",
      duree: "Durée des études",
      alternance: "Alternance",
      statut: "Établissement public ou privé",
    },
    project: {
      titre: "Ton projet en une ou deux phrases",
      aide: "Facultatif, mais ça aide à mieux cibler.",
      exemple: "Ex. : je voudrais travailler dans la data, idéalement dans le sport.",
    },
  },
  options: {
    level: {
      seconde: "En seconde",
      premiere: "En première",
      terminale: "En terminale",
      bac_plus_1: "Bac+1 (L1, prépa, PASS ou LAS…)",
      bac_plus_2: "Bac+2 (L2, prépa, BTS, BUT…)",
      bac_plus_3: "Bac+3 (licence, BUT…), je vise un master",
      bac_plus_4: "Bac+4 (M1, 2e année d'école…)",
      bac_plus_5: "Bac+5 ou plus",
    },
    currentStudies: {
      licence: "Une licence à l'université",
      cpge: "Une classe prépa (CPGE)",
      health: "Des études de santé (PASS, LAS)",
      bts_but: "Un BTS ou un BUT",
      other: "Autre chose",
    },
    goal: {
      continue: "Continuer dans ma voie, et voir ce qui s'ouvre après un bac+2",
      reorient: "Me réorienter vers une autre formation post-bac",
    },
    /** Mêmes choix pour un étudiant en santé (PASS, LAS) */
    goalSante: {
      continue: "Continuer dans la santé (paramédical, kiné, LAS…)",
      reorient: "Me réorienter vers une autre formation post-bac",
    },
    bacType: { general: "Général", technological: "Technologique", vocational: "Professionnel" },
    duration: { short: "Courtes (2 à 3 ans)", long: "Longues (5 ans ou plus)", any: "Peu importe" },
    apprenticeship: { yes: "Oui", no: "Non", any: "Peu importe" },
    sector: { public: "Public", private: "Privé", any: "Peu importe" },
    pathway: {
      cpge: "Une classe prépa (CPGE), puis une grande école",
      engineering_school: "Une école d'ingénieurs dès le bac (prépa intégrée)",
      but: "Un BUT (bachelor universitaire de technologie, 3 ans)",
      bts: "Un BTS (2 ans, très concret)",
      licence: "Une licence à l'université",
      art_school: "Une école d'art ou un DN MADE",
    },
    orientation: {
      professional: "Un métier rapidement",
      research: "La recherche (doctorat)",
      any: "Je ne sais pas encore",
    },
  },
  resultats: {
    metaTitre: "Tes formations",
    titre: "Des formations pour toi",
    intro: "Classées selon ton projet et tes préférences. Chaque chiffre affiché vient d'une source citée.",
    maquette: "Formations et chiffres fictifs, en attendant les vraies données.",
    elargi: "Pour te proposer assez de formations, on a élargi :",
    score: (pourcentage: number) => `${pourcentage} % de correspondance`,
    annees: (nombre: number) => (nombre > 1 ? `${nombre} ans` : `${nombre} an`),
    rang: (numero: number) => `N° ${numero}`,
    nonRenseigne: "Non renseigné (ni bonus ni pénalité) :",
    voirEtablissement: "Voir l'établissement",
    modifier: "Modifier mes réponses",
    profilInvalideTitre: "On n'a pas retrouvé tes réponses",
    profilInvalide: "Le lien est incomplet ou abîmé. Refais le questionnaire, ça prend une minute.",
    recommencer: "Refaire le questionnaire",
    indisponibleTitre: "Les formations ne se chargent pas",
    indisponible: "La base de données ne répond pas pour l'instant. Réessaie dans quelques minutes.",
    aucunResultat: "Aucune formation ne correspond pour l'instant. Modifie tes réponses pour élargir la recherche.",
    /** Filtres qui retirent des formations (C5 v1.6, D-DAT-07) ; un filtre n'apparaît que s'il change la liste */
    filtres: {
      titre: "Filtrer les formations",
      publicOnly: "Public",
      apprenticeship: "En alternance",
      recognized: "Diplôme reconnu par l'État",
      boarding: "Avec internat",
      starClass: "Classe étoilée",
      maxCost: (montant: string) => `Moins de ${montant} € par an`,
      aucun: "Aucune formation ne passe ces filtres.",
      retirer: "Retirer les filtres",
      annonce: (n: number) => `${n} formation${n > 1 ? "s" : ""} après les filtres`,
    },
    /** Carte de filière (D-REC-04) : formation proposée par plusieurs établissements, aucun en tête */
    proposeeDans: (nombre: number) => `Proposée dans ${nombre} établissements`,
    voirEtablissements: (nombre: number) => `Voir les ${nombre} établissements, rangés par ville`,
    etAutres: (nombre: number) => `Et ${nombre} autres établissements, non affichés.`,
    tauxAcces: (valeur: string) => `Taux d'accès ${valeur} %`,
  },
  criteres: {
    fit: "adéquation au projet",
    selectivity: "sélectivité",
    success: "insertion et réussite",
    sector: "public ou privé",
    apprenticeship: "alternance",
    duration: "durée",
  },
  /** Libellés des curseurs (une majuscule, contrairement à `criteres`, utilisé dans une phrase) */
  criteresTitre: {
    fit: "Adéquation à ton projet",
    selectivity: "Sélectivité",
    success: "Insertion et réussite",
    sector: "Public ou privé",
    apprenticeship: "Alternance",
    duration: "Durée des études",
  },
  curseurs: {
    titre: "Ce qui compte pour toi",
    aide: "Bouge les curseurs : le classement se met à jour tout de suite.",
    /** Libellé de chaque valeur de curseur, de 0 à 5 */
    importance: ["Ignoré", "Un peu", "Important", "Très important", "Essentiel", "Prioritaire"],
    reinitialiser: "Revenir aux réglages de départ",
    annonce: (premiere: string) => `Classement mis à jour. En tête : ${premiere}.`,
  },
  /** Explications par gabarit (moteur de reco), construites uniquement à partir des données */
  explication: {
    enLien: (sujets: string) => `En lien avec ce que tu as indiqué : ${sujets}.`,
    horsSujet: "Proposée pour élargir ton choix : elle ne reprend aucun de tes centres d'intérêt.",
    tresSelective: "Très sélective.",
    selective: "Sélective.",
    accessible: "Plutôt accessible.",
    tauxFragile: "Moins de 5 propositions en phase principale : taux d'accès peu parlant.",
    aucuneProposition: "aucune proposition en phase principale",
    cursusBacGeneral: "Ce cursus sélectif recrute surtout des bacs généraux : moins accessible pour toi.",
    ingenieurBacPro: "Les cycles d'ingénieurs recrutent rarement après un bac professionnel : moins accessible pour toi.",
    intituleViseBacs: (bacs: string) => `Son intitulé vise les ${bacs} : moins accessible pour toi.`,
    bacs: { general: "bacs généraux", technological: "bacs technologiques", vocational: "bacs professionnels" },
    /** Une prépa se juge sur ce qu'elle prépare (T-REC-27) */
    prepa: {
      engineering: "Prépa scientifique : elle prépare aux concours des écoles d'ingénieurs.",
      life_sciences: "Prépa BCPST ou TB : elle prépare aux concours des écoles d'agronomie, vétérinaires et de géologie.",
      business: "Prépa économique et commerciale : elle prépare aux concours des écoles de commerce.",
      humanities: "Prépa littéraire : elle prépare aux concours des ENS, des écoles de commerce et des IEP.",
    },
    voieDemandee: "C'est la voie que tu as indiquée.",
    prepaBacTechno: "Cette prépa est réservée aux bacs technologiques : moins accessible pour toi.",
    voieIndiquee: (voie: string) => `C'est la voie que tu as indiquée (${voie.charAt(0).toLowerCase()}${voie.slice(1)}).`,
    specialitesConseillees: "Filière conseillée avec tes spécialités.",
    specialitesAutres: "Cette filière conseille d'autres spécialités que les tiennes : vérifie ses attendus sur Parcoursup.",
    ou: " ou ",
    emploiSalarie: (valeur: string) => `${valeur} % en emploi salarié en France 18 mois après le diplôme`,
    dontStable: (valeur: string) => `, dont ${valeur} % en emploi stable`,
    toutesParcours: " (chiffre de la mention, tous parcours)",
    promotion: (annee: number) => `, promotion ${annee}`,
    public: "Établissement public.",
    prive: "Établissement privé.",
    secteurPublic: "public",
    secteurPrive: "privé",
    pourcentage: (valeur: string) => `${valeur} %`,
    /** Carte de filière (D-REC-04) : fourchette des taux d'accès de ses établissements */
    fourchetteTaux: (bas: string, haut: string) => `de ${bas} % à ${haut} % selon l'établissement`,
    secteurMixte: "public ou privé selon l'établissement",
  },
  /** Messages d'élargissement renvoyés dans `relaxations` */
  elargissements: {
    sansInterets: "Tu n'as indiqué ni matière, ni domaine, ni métier : le classement ne tient compte que de tes préférences.",
    peuDeResultats: "Peu de formations correspondent exactement à tes centres d'intérêt : d'autres, moins proches, sont aussi affichées.",
    masterIndisponible: "Les formations de master ne sont pas encore chargées (Mon Master arrive bientôt).",
    specialisationsIndisponibles:
      "Tu as déjà un bac + 5 : on te propose des formations de fin de cursus (M2 à entrée directe, MSc, mastères spécialisés, diplômes d'ingénieur spécialisé), pas des entrées en M1. Aucune n'est disponible pour l'instant.",
    peuDeSpecialisations:
      "Tu as déjà un bac + 5 : on te propose des formations de fin de cursus (M2 à entrée directe, MSc, mastères spécialisés, diplômes d'ingénieur spécialisé), pas des entrées en M1. Peu correspondent exactement à tes centres d'intérêt : d'autres, moins proches, sont aussi affichées.",
  },
  /** Composant `<SimilarFormations>` de la fiche établissement (T-REC-18) */
  formationsProches: {
    titre: "Formations proches dans d'autres établissements",
    intro: (formation: string, niveau: string | null) =>
      `Elles partagent des domaines ONISEP avec « ${formation} »${niveau ? `, au même niveau (${niveau})` : ""}.`,
    memeFormation: "Même formation",
    enCommun: (sujets: string) => `En commun : ${sujets}`,
    autresEtablissements: (nombre: number) =>
      nombre === 1 ? "Aussi dans 1 autre établissement" : `Aussi dans ${nombre} autres établissements`,
    chargement: "Recherche des formations proches…",
  },
  /** Synthèse des avis vérifiés (C8) sur chaque résultat (T-REC-16) : affichage seulement */
  avis: {
    surFormation: (nombre: number) => `Ressenti de ${nombre} étudiants vérifiés sur cette formation`,
    surEtablissement: (nombre: number) => `Ressenti de ${nombre} étudiants vérifiés sur l'établissement`,
    /** Mêmes libellés que l'onglet École de la fiche (C8) */
    criteres: {
      atmosphere: "Ambiance et entraide",
      teaching: "Pédagogie et disponibilité des profs",
      support: "Accompagnement et administration",
      campus: "Organisation et cadre de vie",
    },
    surCinq: "/ 5",
    horsClassement: "Notes de 1 à 5, sans effet sur le classement.",
    lire: "Lire les avis",
  },
  champs: {
    access_rate: "Taux d'accès",
    sector: "Statut",
    duration_years: "Durée",
    apprenticeship: "Alternance",
    admission_platform: "Admission",
    onisep_tags: "Domaines (ONISEP)",
    employment_rate: "Insertion",
  } as Record<string, string>,
} as const;

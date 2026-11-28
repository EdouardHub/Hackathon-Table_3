/**
 * DONNÉES DE DÉMONSTRATION de la page d'accueil (aucun back-end).
 *
 * Tout ce fichier est fictif : prénoms, témoignages, questions, nombres.
 * L'interface le signale par un badge « Exemple » (règle de CLAUDE.md).
 * Pour brancher l'API plus tard, remplace ces exports par des appels qui
 * renvoient les mêmes types :
 *   - suggestions, domaines  → data (C1, C2, C3)
 *   - stories, questions, parcours → social (canaux, ambassadeurs)
 */
import type { Niveau } from "@/lib/niveaux";

// ─── Recherche ──────────────────────────────────────────────────────────────

/** Exemples affichés tour à tour dans la barre de recherche. */
export const exemplesRecherche: Record<Niveau, string[]> = {
  lycee: ["Licence de psycho à Lyon…", "BTS audiovisuel à Rennes…", "PASS à Bordeaux…"],
  prepa: ["École d’ingénieurs à Lyon…", "École de commerce à Paris…", "Licence de maths (L3)…"],
  licence: ["Licence de droit à Lille…", "Licence pro en alternance…", "L3 d’informatique à Toulouse…"],
  master: ["Master data science…", "Master de psychologie clinique…", "Master en alternance à Rennes…"],
};

export type TypeSuggestion = "formation" | "ecole" | "ville";

export type Suggestion = {
  id: string;
  type: TypeSuggestion;
  libelle: string;
  detail: string;
  niveaux: Niveau[];
};

export const suggestions: Suggestion[] = [
  { id: "f-pass", type: "formation", libelle: "PASS (parcours accès santé)", detail: "Université · 1 an", niveaux: ["lycee"] },
  { id: "f-las", type: "formation", libelle: "LAS (licence accès santé)", detail: "Université · 3 ans", niveaux: ["lycee"] },
  { id: "f-bts-av", type: "formation", libelle: "BTS audiovisuel", detail: "Lycée ou école · 2 ans", niveaux: ["lycee"] },
  { id: "f-but-info", type: "formation", libelle: "BUT informatique", detail: "IUT · 3 ans", niveaux: ["lycee"] },
  { id: "f-but-gea", type: "formation", libelle: "BUT gestion des entreprises", detail: "IUT · 3 ans", niveaux: ["lycee"] },
  { id: "f-l-psy", type: "formation", libelle: "Licence de psychologie", detail: "Université · 3 ans", niveaux: ["lycee", "licence"] },
  { id: "f-l-droit", type: "formation", libelle: "Licence de droit", detail: "Université · 3 ans", niveaux: ["lycee", "licence"] },
  { id: "f-l-cinema", type: "formation", libelle: "Licence cinéma et audiovisuel", detail: "Université · 3 ans", niveaux: ["lycee", "licence"] },
  { id: "f-mpsi", type: "formation", libelle: "Prépa MPSI", detail: "Classe prépa scientifique · 2 ans", niveaux: ["lycee", "prepa"] },
  { id: "f-ecg", type: "formation", libelle: "Prépa ECG", detail: "Classe prépa commerce · 2 ans", niveaux: ["lycee", "prepa"] },
  { id: "f-al", type: "formation", libelle: "Prépa A/L (hypokhâgne)", detail: "Classe prépa littéraire · 2 ans", niveaux: ["lycee", "prepa"] },
  { id: "f-ecole-inge", type: "formation", libelle: "Cycle ingénieur", detail: "École d’ingénieurs · 3 ans", niveaux: ["prepa"] },
  { id: "f-ecole-co", type: "formation", libelle: "Programme grande école", detail: "École de commerce · 3 ans", niveaux: ["prepa"] },
  { id: "f-lp", type: "formation", libelle: "Licence pro en alternance", detail: "IUT ou université · 1 an", niveaux: ["licence"] },
  { id: "f-l3-info", type: "formation", libelle: "L3 informatique", detail: "Université · 1 an", niveaux: ["licence"] },
  { id: "f-m-data", type: "formation", libelle: "Master data science", detail: "Université ou école · 2 ans", niveaux: ["master"] },
  { id: "f-m-psy", type: "formation", libelle: "Master de psychologie clinique", detail: "Université · 2 ans", niveaux: ["master"] },
  { id: "f-m-alt", type: "formation", libelle: "Master en alternance (MBA, gestion)", detail: "Université ou école · 2 ans", niveaux: ["master"] },
  { id: "f-m-sante", type: "formation", libelle: "Master santé publique", detail: "Université · 2 ans", niveaux: ["master"] },
  { id: "e-ensai", type: "ecole", libelle: "ENSAI", detail: "École de statistique · Bruz", niveaux: ["prepa", "licence", "master"] },
  { id: "e-rennes", type: "ecole", libelle: "Université de Rennes", detail: "Université · Rennes", niveaux: ["lycee", "licence", "master"] },
  { id: "e-lyon2", type: "ecole", libelle: "Université Lumière Lyon 2", detail: "Université · Lyon", niveaux: ["lycee", "licence", "master"] },
  { id: "e-bordeaux", type: "ecole", libelle: "Université de Bordeaux", detail: "Université · Bordeaux", niveaux: ["lycee", "licence", "master"] },
  { id: "e-iut-vannes", type: "ecole", libelle: "IUT de Vannes", detail: "IUT · Vannes", niveaux: ["lycee"] },
  { id: "v-paris", type: "ville", libelle: "Paris", detail: "Île-de-France", niveaux: ["lycee", "prepa", "licence", "master"] },
  { id: "v-lyon", type: "ville", libelle: "Lyon", detail: "Auvergne-Rhône-Alpes", niveaux: ["lycee", "prepa", "licence", "master"] },
  { id: "v-rennes", type: "ville", libelle: "Rennes", detail: "Bretagne", niveaux: ["lycee", "prepa", "licence", "master"] },
  { id: "v-bordeaux", type: "ville", libelle: "Bordeaux", detail: "Nouvelle-Aquitaine", niveaux: ["lycee", "prepa", "licence", "master"] },
  { id: "v-lille", type: "ville", libelle: "Lille", detail: "Hauts-de-France", niveaux: ["lycee", "prepa", "licence", "master"] },
  { id: "v-toulouse", type: "ville", libelle: "Toulouse", detail: "Occitanie", niveaux: ["lycee", "prepa", "licence", "master"] },
];

// ─── Stories ────────────────────────────────────────────────────────────────

export type Story = {
  id: string;
  titre: string;
  auteur: { prenom: string; formation: string };
  niveaux: Niveau[];
  diapos: string[];
};

export const stories: Story[] = [
  {
    id: "s-pass",
    titre: "Une journée en PASS",
    auteur: { prenom: "Inès", formation: "PASS, 1re année" },
    niveaux: ["lycee"],
    diapos: [
      "7 h 45 : amphi de biologie cellulaire, 600 étudiants. On arrive tôt pour avoir une place.",
      "L’après-midi, tutorat avec des 2e année. C’est gratuit et ça m’a sauvée en chimie.",
      "Le soir, 3 heures de fiches. Le rythme est dur, mais on n’est jamais seul.",
      "Mon conseil : choisis ta mineure selon ce qui te plaît, pas selon ce qui « fait bien ».",
    ],
  },
  {
    id: "s-bts-av",
    titre: "Une semaine en BTS audiovisuel",
    auteur: { prenom: "Hugo", formation: "BTS audiovisuel, 2e année" },
    niveaux: ["lycee"],
    diapos: [
      "Lundi : tournage d’un court métrage avec toute la promo. Je suis à l’image.",
      "Mercredi : cours de technique son et de droit de l’audiovisuel.",
      "Vendredi : montage jusqu’au soir. On apprend surtout en faisant.",
    ],
  },
  {
    id: "s-but-info",
    titre: "Mes premiers mois en BUT info",
    auteur: { prenom: "Yanis", formation: "BUT informatique, 1re année" },
    niveaux: ["lycee"],
    diapos: [
      "Beaucoup de TP en petits groupes : on code dès la première semaine.",
      "Des maths, oui, mais appliquées. On voit vite à quoi elles servent.",
      "En 2e année, on peut passer en alternance. C’est ce que je vise.",
    ],
  },
  {
    id: "s-prepa",
    titre: "Une semaine en prépa",
    auteur: { prenom: "Camille", formation: "MPSI" },
    niveaux: ["prepa", "lycee"],
    diapos: [
      "35 heures de cours, puis le travail perso. Le dimanche, je garde une demi-journée off.",
      "Deux khôlles par semaine : une heure au tableau avec un prof, à trois élèves.",
      "Le samedi matin, devoir surveillé de 4 heures.",
      "Ce qui aide le plus : la solidarité de la classe.",
    ],
  },
  {
    id: "s-ecg",
    titre: "Prépa ECG : le vrai rythme",
    auteur: { prenom: "Sarah", formation: "Prépa ECG, 2e année" },
    niveaux: ["prepa"],
    diapos: [
      "Maths, géopolitique, langues, culture générale : tout compte pour les concours.",
      "On lit la presse chaque jour, c’est devenu une habitude.",
      "Les oraux blancs préparent bien aux entretiens d’école.",
    ],
  },
  {
    id: "s-l1-psy",
    titre: "Ma L1 de psycho",
    auteur: { prenom: "Léa", formation: "Licence de psychologie, 1re année" },
    niveaux: ["licence", "lycee"],
    diapos: [
      "Surprise : il y a des statistiques dès le premier semestre.",
      "Beaucoup d’autonomie. Sans planning, on se laisse vite dépasser.",
      "Les TD en petits groupes sont les meilleurs moments de la semaine.",
    ],
  },
  {
    id: "s-erasmus",
    titre: "Ma L3 en Erasmus",
    auteur: { prenom: "Nathan", formation: "Licence de droit, 3e année" },
    niveaux: ["licence"],
    diapos: [
      "Un semestre à Lisbonne, avec des cours en anglais et en portugais.",
      "Les démarches se font un an à l’avance : il faut s’y prendre tôt.",
      "Les crédits sont reconnus par ma fac, je ne perds pas d’année.",
    ],
  },
  {
    id: "s-alternance",
    titre: "Mon alternance en master",
    auteur: { prenom: "Tom", formation: "Master data science, alternance" },
    niveaux: ["master", "licence"],
    diapos: [
      "Trois semaines en entreprise, une semaine en cours. Le rythme se prend vite.",
      "Je suis payé, et mes frais de scolarité sont pris en charge.",
      "Le plus dur : trouver l’entreprise. J’ai envoyé 40 candidatures.",
      "Ce qui a marché : un projet perso sur GitHub, montré en entretien.",
    ],
  },
  {
    id: "s-m2",
    titre: "Le mémoire de M2",
    auteur: { prenom: "Aïcha", formation: "Master de psychologie clinique" },
    niveaux: ["master"],
    diapos: [
      "Le mémoire, c’est un an de recherche avec un directeur de mémoire.",
      "En parallèle, 500 heures de stage en hôpital.",
      "La soutenance fait peur, mais c’est surtout une discussion.",
    ],
  },
];

// ─── Domaines ───────────────────────────────────────────────────────────────

import type { IdDomaine } from "@/lib/data/domaines";
export type { IdDomaine };

export type Domaine = {
  id: IdDomaine;
  nom: string;
  /** Nombre de formations par niveau (fictif : viendra de C2). */
  nombreFormations: Record<Niveau, number>;
};

export const domaines: Domaine[] = [
  { id: "sante", nom: "Santé", nombreFormations: { lycee: 412, prepa: 18, licence: 236, master: 318 } },
  { id: "ingenierie", nom: "Ingénierie", nombreFormations: { lycee: 538, prepa: 1240, licence: 310, master: 655 } },
  { id: "droit", nom: "Droit & sciences politiques", nombreFormations: { lycee: 286, prepa: 64, licence: 344, master: 590 } },
  { id: "commerce", nom: "Commerce & gestion", nombreFormations: { lycee: 1460, prepa: 412, licence: 820, master: 1105 } },
  { id: "sciences", nom: "Sciences", nombreFormations: { lycee: 720, prepa: 880, licence: 690, master: 870 } },
  { id: "lettres", nom: "Lettres & langues", nombreFormations: { lycee: 395, prepa: 205, licence: 512, master: 640 } },
  { id: "arts", nom: "Arts & design", nombreFormations: { lycee: 610, prepa: 96, licence: 248, master: 302 } },
  { id: "numerique", nom: "Informatique & numérique", nombreFormations: { lycee: 845, prepa: 120, licence: 455, master: 712 } },
];

// ─── Questions des canaux ───────────────────────────────────────────────────

export type MessageApercu = { auteur: string; statut: string; texte: string };

export type Question = {
  id: string;
  texte: string;
  canal: string;
  nombreReponses: number;
  niveaux: Niveau[];
  apercu: MessageApercu[];
};

export const questions: Question[] = [
  {
    id: "q-prepa-12",
    texte: "On peut faire une prépa avec 12 de moyenne ?",
    canal: "Prépas scientifiques",
    nombreReponses: 34,
    niveaux: ["lycee"],
    apercu: [
      { auteur: "Camille", statut: "Étudiante vérifiée · MPSI", texte: "J’avais 12,5 en terminale. Ce qui compte surtout, c’est la progression et les appréciations." },
      { auteur: "Hugo", statut: "Étudiant vérifié · PCSI", texte: "Vise aussi des prépas moins demandées : l’encadrement y est souvent meilleur." },
    ],
  },
  {
    id: "q-pass-las",
    texte: "PASS ou LAS, qu’est-ce qui change vraiment ?",
    canal: "Études de santé",
    nombreReponses: 21,
    niveaux: ["lycee"],
    apercu: [
      { auteur: "Inès", statut: "Étudiante vérifiée · PASS", texte: "En PASS, la santé est la majeure. En LAS, c’est l’inverse : ta licence d’abord, la santé en option." },
      { auteur: "Malo", statut: "Étudiant vérifié · LAS 2", texte: "La LAS laisse un plan B solide si médecine ne marche pas." },
    ],
  },
  {
    id: "q-bts-filmer",
    texte: "BTS audiovisuel : faut-il déjà savoir filmer ?",
    canal: "Audiovisuel et cinéma",
    nombreReponses: 12,
    niveaux: ["lycee"],
    apercu: [
      { auteur: "Hugo", statut: "Étudiant vérifié · BTS audiovisuel", texte: "Non, mais montre des projets perso au dossier, même filmés au téléphone." },
    ],
  },
  {
    id: "q-voeux",
    texte: "Parcoursup : combien de vœux faut-il faire ?",
    canal: "Parcoursup",
    nombreReponses: 48,
    niveaux: ["lycee"],
    apercu: [
      { auteur: "Yanis", statut: "Étudiant vérifié · BUT informatique", texte: "J’en ai fait 10, avec au moins 3 formations peu sélectives pour être tranquille." },
    ],
  },
  {
    id: "q-cuber",
    texte: "Redoubler sa 2e année de prépa, c’est un échec ?",
    canal: "Prépas scientifiques",
    nombreReponses: 27,
    niveaux: ["prepa"],
    apercu: [
      { auteur: "Lucas", statut: "Étudiant vérifié · école d’ingénieurs", texte: "J’ai « cubé » et j’ai intégré l’école que je voulais. C’est très courant." },
    ],
  },
  {
    id: "q-heures",
    texte: "Combien d’heures de travail par semaine en prépa ?",
    canal: "Prépas commerce",
    nombreReponses: 19,
    niveaux: ["prepa"],
    apercu: [
      { auteur: "Sarah", statut: "Étudiante vérifiée · Prépa ECG", texte: "Environ 60 heures avec les cours. On s’organise, et on garde un moment pour soi." },
    ],
  },
  {
    id: "q-kholles",
    texte: "Comment se passent les khôlles quand on est timide ?",
    canal: "Prépas littéraires",
    nombreReponses: 15,
    niveaux: ["prepa"],
    apercu: [
      { auteur: "Jeanne", statut: "Étudiante vérifiée · Khâgne", texte: "Les premières sont stressantes, puis ça devient un entraînement comme un autre." },
    ],
  },
  {
    id: "q-changer-l2",
    texte: "Changer de licence en L2, c’est possible ?",
    canal: "Réorientation",
    nombreReponses: 23,
    niveaux: ["licence"],
    apercu: [
      { auteur: "Léa", statut: "Étudiante vérifiée · Licence de psychologie", texte: "Oui, par une passerelle ou en recandidatant sur Parcoursup. Parles-en tôt au service d’orientation de ta fac." },
    ],
  },
  {
    id: "q-stats-psy",
    texte: "Il y a beaucoup de stats en licence de psycho ?",
    canal: "Psychologie",
    nombreReponses: 31,
    niveaux: ["licence", "lycee"],
    apercu: [
      { auteur: "Léa", statut: "Étudiante vérifiée · Licence de psychologie", texte: "Un cours par semestre. Ça se passe bien si on fait les exercices au fur et à mesure." },
    ],
  },
  {
    id: "q-fac-autonomie",
    texte: "La fac, c’est vraiment si autonome que ça ?",
    canal: "Vie étudiante",
    nombreReponses: 17,
    niveaux: ["licence"],
    apercu: [
      { auteur: "Nathan", statut: "Étudiant vérifié · Licence de droit", texte: "Personne ne vérifie que tu viens en amphi. Les TD, eux, sont obligatoires." },
    ],
  },
  {
    id: "q-alternance",
    texte: "Alternance en master : comment trouver une entreprise ?",
    canal: "Alternance",
    nombreReponses: 42,
    niveaux: ["master"],
    apercu: [
      { auteur: "Tom", statut: "Étudiant vérifié · Master data science", texte: "Commence dès janvier, et cible les PME : elles répondent plus vite." },
    ],
  },
  {
    id: "q-data-sans-info",
    texte: "Un master data science sans licence d’info, c’est jouable ?",
    canal: "Data et statistique",
    nombreReponses: 26,
    niveaux: ["master"],
    apercu: [
      { auteur: "Aïcha", statut: "Étudiante vérifiée · Master statistique", texte: "Je viens d’une licence d’éco. Il faut bosser Python avant la rentrée, mais c’est faisable." },
    ],
  },
  {
    id: "q-monmaster",
    texte: "Mon Master : à combien de formations candidater ?",
    canal: "Mon Master",
    nombreReponses: 38,
    niveaux: ["master"],
    apercu: [
      { auteur: "Tom", statut: "Étudiant vérifié · Master data science", texte: "J’ai candidaté à 12 masters, dont la moitié en dehors de ma ville." },
    ],
  },
];

// ─── Parcours d'ambassadeurs ────────────────────────────────────────────────

export type Parcours = {
  id: string;
  prenom: string;
  formationActuelle: string;
  etapes: string[];
  temoignage: string;
  niveaux: Niveau[];
};

export const parcours: Parcours[] = [
  {
    id: "p-camille",
    prenom: "Camille",
    formationActuelle: "École d’ingénieurs, 1re année",
    etapes: ["Bac général", "MPSI", "École d’ingé"],
    temoignage: "La prépa m’a appris à travailler. L’école, à travailler en équipe.",
    niveaux: ["lycee", "prepa"],
  },
  {
    id: "p-ines",
    prenom: "Inès",
    formationActuelle: "LAS, 2e année",
    etapes: ["Bac général", "PASS", "LAS 2"],
    temoignage: "Je n’ai pas eu médecine du premier coup. La LAS m’a donné une deuxième chance.",
    niveaux: ["lycee"],
  },
  {
    id: "p-hugo",
    prenom: "Hugo",
    formationActuelle: "BTS audiovisuel, 2e année",
    etapes: ["Bac pro", "BTS audiovisuel", "Licence pro (visée)"],
    temoignage: "Je filmais déjà mes potes. Ici, j’ai appris à le faire bien.",
    niveaux: ["lycee"],
  },
  {
    id: "p-sarah",
    prenom: "Sarah",
    formationActuelle: "Prépa ECG, 2e année",
    etapes: ["Bac général", "Prépa ECG", "École de commerce (visée)"],
    temoignage: "Deux ans intenses, mais je sais enfin ce que je veux faire.",
    niveaux: ["prepa"],
  },
  {
    id: "p-lea",
    prenom: "Léa",
    formationActuelle: "Licence de psychologie, 3e année",
    etapes: ["Bac général", "Licence de psycho", "Master clinique (visé)"],
    temoignage: "Je pensais que la psycho, c’était parler. C’est aussi beaucoup de méthode.",
    niveaux: ["lycee", "licence"],
  },
  {
    id: "p-nathan",
    prenom: "Nathan",
    formationActuelle: "Licence de droit, 3e année",
    etapes: ["Bac STMG", "Licence de droit", "Erasmus à Lisbonne"],
    temoignage: "Venir d’un bac techno n’a rien empêché. Il faut juste s’accrocher en L1.",
    niveaux: ["licence"],
  },
  {
    id: "p-tom",
    prenom: "Tom",
    formationActuelle: "Master data science, alternance",
    etapes: ["Licence d’éco", "L3 maths appliquées", "Master data (alternance)"],
    temoignage: "L’alternance m’a permis de financer mes études et d’avoir un vrai poste.",
    niveaux: ["licence", "master"],
  },
  {
    id: "p-aicha",
    prenom: "Aïcha",
    formationActuelle: "Master de psychologie clinique",
    etapes: ["Licence de psycho", "M1 psychopathologie", "M2 clinique"],
    temoignage: "Le stage en hôpital a confirmé mon choix de métier.",
    niveaux: ["master"],
  },
];

/** Filtre une liste de contenus sur le niveau choisi. */
export function pourNiveau<T extends { niveaux: Niveau[] }>(liste: T[], niveau: Niveau | null): T[] {
  // null = « Tous » : tout le contenu, sans filtre.
  return niveau ? liste.filter((element) => element.niveaux.includes(niveau)) : liste;
}

/** Exemples de la barre de recherche pour « Tous » : un ou deux de chaque niveau, mélangés. */
export function exemplesPourNiveau(niveau: Niveau | null): string[] {
  if (niveau) return exemplesRecherche[niveau];
  const parNiveau = Object.values(exemplesRecherche);
  return [0, 1].flatMap((i) => parNiveau.map((liste) => liste[i]).filter(Boolean));
}

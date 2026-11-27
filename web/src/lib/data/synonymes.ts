/**
 * Recherche en langage courant (« j'aime filmer », « je veux soigner ») :
 * - les mots d'intention ne cherchent rien (sinon « aime » trouve le lycée « Aimé Césaire ») ;
 * - un mot de passion est élargi aux mots des intitulés officiels (« filmer » → audiovisuel, cinéma).
 * La liste est courte et lisible : la page affiche les mots ajoutés, rien n'est caché à l'élève.
 * Clés sans accents ni majuscules (texte normalisé) ; valeurs écrites pour l'affichage.
 */

/** Mots qui disent une envie, pas un contenu : ignorés par la recherche. */
export const MOTS_INTENTION = new Set([
  "je", "me", "moi", "mon", "ma", "mes", "tu", "on", "nous",
  "aime", "aimes", "aimer", "aimerais", "adore", "adorer", "kiffe", "prefere",
  "veux", "voudrais", "vouloir", "souhaite", "reve", "envie", "interesse", "interessee", "passionne", "passionnee", "passion",
  "faire", "fais", "travailler", "bosser", "devenir", "etudier", "apprendre",
  "plus", "tard", "bien", "beaucoup", "vraiment", "tres", "trop",
  "ca", "cela", "est", "suis", "avec", "qui", "que", "quoi", "comme", "chose", "choses", "truc", "trucs",
  "metier", "metiers", "domaine", "secteur",
]);

/** Mot de l'élève → mots qu'on trouve dans les intitulés des formations. */
export const SYNONYMES: Record<string, string[]> = {
  filmer: ["audiovisuel", "cinéma", "film", "vidéo"],
  film: ["audiovisuel", "cinéma"],
  films: ["audiovisuel", "cinéma", "film"],
  tournage: ["audiovisuel", "cinéma"],
  video: ["audiovisuel", "vidéo"],
  videos: ["audiovisuel", "vidéo"],
  cinema: ["audiovisuel", "film"],
  montage: ["audiovisuel", "montage"],
  photo: ["photographie", "image"],
  photos: ["photographie", "image"],
  photographier: ["photographie", "image"],
  dessiner: ["dessin", "design", "arts", "graphisme", "illustration", "animation"],
  dessin: ["design", "arts", "graphisme", "illustration", "animation"],
  musique: ["musique", "musical", "son"],
  chanter: ["musique", "chant"],
  danser: ["danse"],
  ecrire: ["lettres", "écriture", "journalisme", "édition"],
  lire: ["lettres", "littérature"],
  coder: ["informatique", "développement", "programmation", "numérique"],
  code: ["informatique", "développement", "programmation"],
  programmer: ["informatique", "développement", "programmation"],
  jeux: ["jeu", "numérique", "informatique"],
  info: ["informatique"],
  maths: ["mathématiques"],
  math: ["mathématiques"],
  stats: ["statistique", "statistiques"],
  data: ["données", "statistique", "data"],
  donnees: ["données", "statistique", "data"],
  ia: ["intelligence", "données"],
  soigner: ["santé", "soins", "infirmier", "médecine", "paramédical"],
  soins: ["santé", "soins", "infirmier"],
  medecin: ["médecine", "santé"],
  psycho: ["psychologie"],
  socio: ["sociologie"],
  eco: ["économie"],
  cuisiner: ["cuisine", "restauration", "hôtellerie"],
  enseigner: ["enseignement", "éducation", "MEEF"],
  prof: ["enseignement", "éducation", "MEEF"],
  animaux: ["animal", "animale", "animalier", "animaux", "vétérinaire"],
  nature: ["environnement", "nature", "agriculture"],
  vendre: ["commerce", "vente", "commercial"],
  construire: ["bâtiment", "construction", "génie civil"],
  sport: ["sport", "STAPS"],
  avocat: ["droit"],
  voyager: ["tourisme", "langues"],
  langues: ["langues", "LEA", "LLCER"],
};

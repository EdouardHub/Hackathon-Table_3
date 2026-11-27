/**
 * Recherche de mots-clés dans les intitulés, sans tenir compte des accents ni de la casse.
 * Deux niveaux : la base trouve large (ILIKE, `likePattern`), puis le code vérifie
 * précisément (`containsKeyword` : chaque mot du mot-clé commence un mot du texte).
 */

/** Minuscules, sans accents, ponctuation remplacée par des espaces. */
export function normalizeText(text: string): string {
  return text
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

/**
 * Vrai si les mots du mot-clé débutent, dans l'ordre, des mots consécutifs du texte normalisé.
 * « statistique » trouve « Statistiques » ; « arts » ne trouve pas « départs ».
 */
export function containsKeyword(normalizedText: string, normalizedKeyword: string): boolean {
  const words = normalizedKeyword.split(" ");
  const tokens = normalizedText.split(" ");
  for (let start = 0; start + words.length <= tokens.length; start += 1) {
    if (words.every((word, offset) => tokens[start + offset].startsWith(word))) return true;
  }
  return false;
}

/**
 * Motif ILIKE pour PostgREST : chaque lettre accentuée devient `_` (un caractère quelconque),
 * pour que « données » trouve « Données » comme « donnees ». Pas de virgule ni de parenthèse
 * (caractères réservés du filtre `or`).
 */
export function likePattern(keyword: string): string {
  return keyword
    .toLowerCase()
    .replace(/[àâäéèêëîïôöùûüÿçœæ]/g, "_")
    .replace(/[,()"\\]/g, " ");
}

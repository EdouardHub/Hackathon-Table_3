/**
 * Règles du profil partagées par le navigateur et le serveur.
 * Elles doivent rester identiques à la migration supabase/migrations/*_social_profiles.sql.
 */

/** Âge minimum pour créer un compte (cadrage social, 27/11). */
export const AGE_MINIMUM = 17;
/** Sous cet âge, certaines fonctions sont restreintes (aucun échange privé). */
export const AGE_MAJORITE = 18;

/** Longueur du mot de passe : 8 au minimum ; 72 au maximum (limite de l'algorithme de hachage de Supabase). */
export const MOT_DE_PASSE_MIN = 8;
export const MOT_DE_PASSE_MAX = 72;

/** Même règle que la contrainte CHECK de la table profiles. */
export const PSEUDO_REGEX = /^[A-Za-z0-9_.-]{3,30}$/;

/** Infos facultatives du profil (C6 v3) : mêmes limites que la migration *_social_profil_infos.sql. */
export const VILLE_MAX = 60;
export const BIO_MAX = 200;
export const INTERETS_MAX = 3;

/** Âge en années révolues à une date donnée. `naissance` au format AAAA-MM-JJ. Renvoie null si la date est invalide. */
export function calculerAge(naissance: string, aujourdHui: Date = new Date()): number | null {
  const correspondance = /^(\d{4})-(\d{2})-(\d{2})$/.exec(naissance);
  if (!correspondance) return null;
  const [annee, mois, jour] = correspondance.slice(1).map(Number);
  const date = new Date(Date.UTC(annee, mois - 1, jour));
  // Refuse les dates impossibles comme le 31 février.
  if (date.getUTCFullYear() !== annee || date.getUTCMonth() !== mois - 1 || date.getUTCDate() !== jour) return null;

  let age = aujourdHui.getFullYear() - annee;
  const anniversairePasse =
    aujourdHui.getMonth() + 1 > mois || (aujourdHui.getMonth() + 1 === mois && aujourdHui.getDate() >= jour);
  if (!anniversairePasse) age -= 1;
  return age;
}

/**
 * Chemin de retour après connexion. On n'accepte qu'un chemin interne
 * (« /… » mais pas « //… », qui mènerait vers un autre site).
 */
export function cheminDeRetour(valeur: unknown, parDefaut = "/"): string {
  if (typeof valeur !== "string") return parDefaut;
  if (!valeur.startsWith("/") || valeur.startsWith("//") || valeur.startsWith("/\\")) return parDefaut;
  return valeur;
}

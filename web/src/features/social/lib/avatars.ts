/**
 * Avatars des comptes (C6 v2) : couleur + icône pour tous, photo pour les étudiants vérifiés majeurs.
 * Partagé par le navigateur et le serveur. Les listes de couleurs et d'icônes sont celles de front
 * (web/src/components/profil/avatar.tsx) ; la migration *_social_avatars.sql reprend les mêmes clés.
 */
import { estCouleurAvatar, estIconeAvatar, type ChoixAvatar } from "@/components/profil/avatar";
import { supabaseUrl } from "@/lib/supabase/env";

export const AVATARS_BUCKET = "avatars";

/** Même limite que le bucket (2 Mo). */
export const PHOTO_TAILLE_MAX = 2 * 1024 * 1024;

/** Formats acceptés par le bucket, et extension du fichier enregistré. */
export const PHOTO_TYPES: Record<string, "jpg" | "png" | "webp"> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

/** Même règle que la contrainte CHECK de profiles.avatar_path : « <id du profil>/<nom>.<ext> ». */
export const CHEMIN_PHOTO_REGEX = /^[0-9a-f-]{36}\/[A-Za-z0-9_-]{1,40}\.(jpg|png|webp)$/;

/** Colonnes de l'avatar dans profiles et dans la vue public_profiles. */
export const COLONNES_AVATAR = "avatar_color, avatar_icon, avatar_path";

export type LigneAvatar = {
  avatar_color: string | null;
  avatar_icon: string | null;
  avatar_path: string | null;
};

export const AVATAR_VIDE: ChoixAvatar = { couleur: null, icone: null, photoUrl: null };

export type ProfilPublic = { pseudo: string; avatar: ChoixAvatar };

type ClientSupabase = Awaited<ReturnType<typeof import("@/lib/supabase/server").createClient>>;

/**
 * Pseudos et avatars publics (vue public_profiles, jamais la date de naissance), en un seul appel.
 * Repli sur le pseudo seul tant que la migration des avatars n'est pas appliquée sur la base.
 */
export async function lireProfilsPublics(supabase: ClientSupabase, ids: string[]): Promise<Map<string, ProfilPublic>> {
  const profils = new Map<string, ProfilPublic>();
  const uniques = [...new Set(ids)];
  if (uniques.length === 0) return profils;

  const lire = async (colonnes: string) => {
    const { data, error } = await supabase.from("public_profiles").select(colonnes).in("id", uniques);
    return { lignes: (data ?? []) as unknown as ({ id: string; pseudo: string } & Partial<LigneAvatar>)[], error };
  };
  let resultat = await lire(`id, pseudo, ${COLONNES_AVATAR}`);
  if (resultat.error) resultat = await lire("id, pseudo");

  for (const ligne of resultat.lignes) {
    profils.set(ligne.id, { pseudo: ligne.pseudo, avatar: versChoixAvatar(ligne) });
  }
  return profils;
}

/** URL publique d'une photo du bucket (lecture publique), ou null. */
export function urlPhotoAvatar(chemin: string | null | undefined): string | null {
  if (!chemin || !supabaseUrl) return null;
  return `${supabaseUrl}/storage/v1/object/public/${AVATARS_BUCKET}/${chemin}`;
}

/** Ligne de la base → choix lu par <Avatar>. Une valeur inconnue revient au défaut (couleur du pseudo, initiale). */
export function versChoixAvatar(ligne: Partial<LigneAvatar> | null | undefined): ChoixAvatar {
  const couleur = ligne?.avatar_color;
  const icone = ligne?.avatar_icon;
  return {
    couleur: estCouleurAvatar(couleur) ? couleur : null,
    icone: estIconeAvatar(icone) ? icone : null,
    photoUrl: urlPhotoAvatar(ligne?.avatar_path),
  };
}

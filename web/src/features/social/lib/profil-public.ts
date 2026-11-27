import "server-only";
import { cache } from "react";
import { estCouleurAvatar, estIconeAvatar, type ChoixAvatar } from "@/components/profil/avatar";
import { estIdDomaine, type IdDomaine } from "@/lib/data/domaines";
import { estNiveau, type Niveau } from "@/lib/niveaux";
import { createClient } from "@/lib/supabase/server";
import { getCurrentUser, type VerificationStatus } from "./current-user";
import { BUCKET_AVATARS } from "./profil";

const STATUTS_VERIFIES: VerificationStatus[] = ["email_verified", "sponsored", "manual_verified"];

/** Profil enrichi de l'utilisateur connecté (C6 v2) : avatar et infos facultatives. */
export type MonProfil = {
  avatar: ChoixAvatar;
  /** Chemin de la photo dans le bucket, même si elle n'est pas publiée (utilisateur plus vérifié). */
  photoPath: string | null;
  niveau: Niveau | null;
  ville: string | null;
  interets: IdDomaine[];
  bio: string | null;
  /** Seuls les étudiants vérifiés peuvent mettre une photo (choix de l'équipe). */
  photoAutorisee: boolean;
  /** Faux tant que la migration du profil enrichi n'est pas appliquée : on affiche le profil d'avant. */
  basePrete: boolean;
};

type Ligne = {
  avatar_color: string | null;
  avatar_icon: string | null;
  avatar_path: string | null;
  current_level: string | null;
  city: string | null;
  interests: string[] | null;
  bio: string | null;
};

/** URL publique d'une photo du bucket des avatars. */
export async function urlPhoto(chemin: string | null): Promise<string | null> {
  if (!chemin) return null;
  const supabase = await createClient();
  return supabase.storage.from(BUCKET_AVATARS).getPublicUrl(chemin).data.publicUrl;
}

/**
 * Lit le profil enrichi de l'utilisateur connecté, ou null s'il n'a pas encore de profil.
 * Une seule lecture par requête (en-tête et page de profil).
 */
export const getMonProfil = cache(async (): Promise<MonProfil | null> => {
  const utilisateur = await getCurrentUser();
  if (!utilisateur?.profileComplete) return null;

  const photoAutorisee = utilisateur.affiliations.some((a) => STATUTS_VERIFIES.includes(a.status));
  const vide: MonProfil = {
    avatar: { couleur: null, icone: null, photoUrl: null },
    photoPath: null,
    niveau: null,
    ville: null,
    interets: [],
    bio: null,
    photoAutorisee,
    basePrete: false,
  };

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("profiles")
    .select("avatar_color, avatar_icon, avatar_path, current_level, city, interests, bio")
    .eq("id", utilisateur.id)
    .maybeSingle<Ligne>();
  // Colonnes absentes (migration pas encore appliquée) : le profil s'affiche comme avant.
  if (error || !data) return vide;

  return {
    avatar: {
      couleur: estCouleurAvatar(data.avatar_color) ? data.avatar_color : null,
      icone: estIconeAvatar(data.avatar_icon) ? data.avatar_icon : null,
      photoUrl: photoAutorisee ? await urlPhoto(data.avatar_path) : null,
    },
    photoPath: data.avatar_path,
    niveau: estNiveau(data.current_level) ? data.current_level : null,
    ville: data.city,
    interets: (data.interests ?? []).filter(estIdDomaine),
    bio: data.bio,
    photoAutorisee,
    basePrete: true,
  };
});

import "server-only";
import { cache } from "react";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import type { ChoixAvatar } from "@/components/profil/avatar";
import { createClient } from "@/lib/supabase/server";
import { AVATAR_VIDE, COLONNES_AVATAR, versChoixAvatar, type LigneAvatar } from "./avatars";
import type { NiveauCursus } from "./niveaux";
import { AGE_MAJORITE, calculerAge } from "./profil";

/** Statuts de vérification d'une affiliation (C6, proposition de social). */
export type VerificationStatus =
  | "declared"
  | "email_verified"
  | "sponsored"
  | "manual_pending"
  | "manual_verified";

export type Affiliation = {
  institutionId: string;
  /** Cursus déclaré sur /profil (C6 v2.1) : formation de l'établissement ou d'une composante. */
  programId: string | null;
  /** Niveau déclaré : « L3 », « M1 », « PASS », « 2A »… (liste fixe, NIVEAUX_CURSUS ; la base refuse le reste). */
  level: NiveauCursus | null;
  /** Promo déclarée : année du diplôme. */
  promoYear: number | null;
  status: VerificationStatus;
};

/** Utilisateur connecté (C6). `null` si personne n'est connecté. */
export type CurrentUser = {
  id: string;
  /** null tant que le profil n'est pas créé (juste après le premier lien de connexion). */
  pseudo: string | null;
  profileComplete: boolean;
  /** Calculé côté serveur ; l'âge exact n'est jamais renvoyé. null si le profil n'existe pas. */
  isAdult: boolean | null;
  /** Vide tant que les affiliations ne sont pas en place (après la table institutions de data). */
  affiliations: Affiliation[];
  /** Avatar (C6 v2), à passer tel quel à <Avatar choix={…} /> de front. */
  avatar: ChoixAvatar;
} | null;

/**
 * Lit l'utilisateur connecté et son profil. À appeler dans un composant serveur,
 * une Server Action ou une route API. Une seule lecture par requête (cache).
 */
export const getCurrentUser = cache(async (): Promise<CurrentUser> => {
  if (!isSupabaseConfigured) return null;

  const supabase = await createClient();
  const { data, error } = await supabase.auth.getClaims();
  const userId = data?.claims?.sub;
  if (error || !userId) return null;

  const lireProfil = (colonnes: string) =>
    supabase
      .from("profiles")
      .select(colonnes)
      .eq("id", userId)
      .maybeSingle<{ pseudo: string; birth_date: string } & Partial<LigneAvatar>>();

  const [lecture, { data: lignesAffiliations }] = await Promise.all([
    lireProfil(`pseudo, birth_date, ${COLONNES_AVATAR}`),
    supabase
      .from("affiliations")
      .select("institution_id, program_id, level_label, promo_year, verification_status")
      .eq("user_id", userId),
  ]);
  // Repli tant que la migration des avatars n'est pas appliquée sur la base : sans lui, tout le monde
  // paraîtrait « sans profil ».
  const profil = lecture.error ? (await lireProfil("pseudo, birth_date")).data : lecture.data;

  if (!profil) {
    return { id: userId, pseudo: null, profileComplete: false, isAdult: null, affiliations: [], avatar: AVATAR_VIDE };
  }

  const age = calculerAge(profil.birth_date);
  const affiliations = ((lignesAffiliations ?? []) as {
    institution_id: string;
    program_id: string | null;
    level_label: NiveauCursus | null;
    promo_year: number | null;
    verification_status: VerificationStatus;
  }[]).map((a) => ({
    institutionId: a.institution_id,
    programId: a.program_id,
    level: a.level_label,
    promoYear: a.promo_year,
    status: a.verification_status,
  }));

  return {
    id: userId,
    pseudo: profil.pseudo,
    profileComplete: true,
    isAdult: age === null ? null : age >= AGE_MAJORITE,
    affiliations,
    avatar: versChoixAvatar(profil),
  };
});

const STATUTS_VERIFIES: VerificationStatus[] = ["email_verified", "sponsored", "manual_verified"];

/**
 * Photo de profil autorisée : étudiant vérifié (n'importe quel établissement) et majeur.
 * Même règle que la base (avatar_photo_allowed), qui refuse de toute façon les autres.
 */
export function peutMettrePhoto(utilisateur: CurrentUser): boolean {
  return Boolean(
    utilisateur?.isAdult && utilisateur.affiliations.some((a) => STATUTS_VERIFIES.includes(a.status)),
  );
}

/** Nom de l'établissement où l'utilisateur connecté est vérifié (le premier), ou null. Pour sa page de profil. */
export async function getOwnVerifiedInstitutionName(): Promise<string | null> {
  const utilisateur = await getCurrentUser();
  const affiliation = utilisateur?.affiliations.find((a) => STATUTS_VERIFIES.includes(a.status));
  if (!affiliation) return null;
  const supabase = await createClient();
  const { data } = await supabase
    .from("institutions")
    .select("name, short_name")
    .eq("id", affiliation.institutionId)
    .maybeSingle<{ name: string; short_name: string | null }>();
  return data ? (data.short_name ? `${data.short_name} (${data.name})` : data.name) : null;
}

/**
 * Adresse e-mail de l'utilisateur connecté, pour sa seule page de profil.
 * Ne pas exporter dans la vitrine : l'e-mail n'est jamais affiché aux autres.
 */
export async function getOwnEmail(): Promise<string | null> {
  if (!isSupabaseConfigured) return null;
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const email = data?.claims?.email;
  return typeof email === "string" ? email : null;
}

/** Date de naissance enregistrée de l'utilisateur connecté (privée), ou null. */
export async function getOwnBirthDate(): Promise<string | null> {
  const user = await getCurrentUser();
  if (!user?.profileComplete) return null;
  const supabase = await createClient();
  const { data } = await supabase
    .from("profiles")
    .select("birth_date")
    .eq("id", user.id)
    .maybeSingle<{ birth_date: string }>();
  return data?.birth_date ?? null;
}

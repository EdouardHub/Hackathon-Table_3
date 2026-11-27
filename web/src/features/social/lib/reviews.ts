import "server-only";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import type { ChoixAvatar } from "@/components/profil/avatar";
import { createClient } from "@/lib/supabase/server";
import { lireProfilsPublics, type ProfilPublic } from "./avatars";
import { getBadges, type Badge } from "./badges";
import { getCurrentUser } from "./current-user";

/** Les 4 critères (C8). Même identifiants que les colonnes de reviews et review_aggregates. */
export type Critere = "atmosphere" | "teaching" | "support" | "campus";
export const CRITERES: Critere[] = ["atmosphere", "teaching", "support", "campus"];

/** Moyennes publiées à partir de 3 avis (vue review_aggregates). */
export type SyntheseAvis = {
  /** Nombre d'avis visibles, même sous 3. */
  count: number;
  /** null sous 3 avis. */
  moyennes: Record<Critere, number> | null;
  hasDemo: boolean;
};

export type Avis = {
  id: string;
  userId: string;
  pseudo: string;
  avatar: ChoixAvatar | null;
  badge: Badge;
  notes: Record<Critere, number>;
  comment: string | null;
  programId: string | null;
  /** Nombre de « j'aime » d'étudiants vérifiés (tenu par la base). */
  likeCount: number;
  isDemo: boolean;
  createdAt: string;
};

type LigneAgregat = {
  review_count: number;
  avg_atmosphere: number;
  avg_teaching: number;
  avg_support: number;
  avg_campus: number;
  has_demo: boolean;
};

/** Synthèse des avis d'un établissement, ou d'une formation si `programId` est donné. */
export async function getSyntheseAvis(institutionId: string, programId?: string): Promise<SyntheseAvis> {
  const vide: SyntheseAvis = { count: 0, moyennes: null, hasDemo: false };
  if (!isSupabaseConfigured) return vide;
  const supabase = await createClient();

  let requete = supabase
    .from("review_aggregates")
    .select("review_count, avg_atmosphere, avg_teaching, avg_support, avg_campus, has_demo")
    .eq("institution_id", institutionId);
  requete = programId ? requete.eq("program_id", programId) : requete.is("program_id", null);

  const [{ data: agregat }, { data: nombre }] = await Promise.all([
    requete.maybeSingle<LigneAgregat>(),
    supabase.rpc("review_count", { p_institution: institutionId }),
  ]);

  if (!agregat) return { ...vide, count: typeof nombre === "number" ? nombre : 0 };
  return {
    count: agregat.review_count,
    moyennes: {
      atmosphere: agregat.avg_atmosphere,
      teaching: agregat.avg_teaching,
      support: agregat.avg_support,
      campus: agregat.avg_campus,
    },
    hasDemo: agregat.has_demo,
  };
}

type LigneAvis = {
  id: string;
  user_id: string;
  program_id: string | null;
  atmosphere: number;
  teaching: number;
  support: number;
  campus: number;
  comment: string | null;
  like_count: number;
  is_demo: boolean;
  created_at: string;
};

const COLONNES_AVIS = "id, user_id, program_id, atmosphere, teaching, support, campus, comment, like_count, is_demo, created_at";

function versAvis(ligne: LigneAvis, auteur: ProfilPublic | undefined, badge: Badge): Avis {
  return {
    id: ligne.id,
    userId: ligne.user_id,
    pseudo: auteur?.pseudo ?? "?",
    avatar: auteur?.avatar ?? null,
    badge,
    notes: { atmosphere: ligne.atmosphere, teaching: ligne.teaching, support: ligne.support, campus: ligne.campus },
    comment: ligne.comment,
    programId: ligne.program_id,
    likeCount: ligne.like_count ?? 0,
    isDemo: ligne.is_demo,
    createdAt: ligne.created_at,
  };
}

/** Derniers avis d'un établissement, avec pseudo et badge de l'auteur. */
export async function listAvis(institutionId: string, limit = 5): Promise<Avis[]> {
  if (!isSupabaseConfigured) return [];
  const supabase = await createClient();
  const { data } = await supabase
    .from("reviews")
    .select(COLONNES_AVIS)
    .eq("institution_id", institutionId)
    .eq("is_hidden", false)
    .order("created_at", { ascending: false })
    .limit(limit);
  const lignes = (data ?? []) as LigneAvis[];
  if (lignes.length === 0) return [];

  const ids = lignes.map((l) => l.user_id);
  const [auteurs, badges] = await Promise.all([lireProfilsPublics(supabase, ids), getBadges(ids, institutionId)]);
  return lignes.map((l) =>
    versAvis(l, auteurs.get(l.user_id), badges.get(l.user_id) ?? { kind: "candidate", isDemo: false }),
  );
}

/** Avis de l'utilisateur connecté pour cet établissement, ou null. */
export async function getMonAvis(institutionId: string): Promise<Omit<Avis, "pseudo" | "avatar" | "badge"> | null> {
  const utilisateur = await getCurrentUser();
  if (!utilisateur) return null;
  const supabase = await createClient();
  const { data } = await supabase
    .from("reviews")
    .select(COLONNES_AVIS)
    .eq("institution_id", institutionId)
    .eq("user_id", utilisateur.id)
    .maybeSingle<LigneAvis>();
  if (!data) return null;
  return {
    id: data.id,
    userId: data.user_id,
    notes: { atmosphere: data.atmosphere, teaching: data.teaching, support: data.support, campus: data.campus },
    comment: data.comment,
    programId: data.program_id,
    likeCount: data.like_count ?? 0,
    isDemo: data.is_demo,
    createdAt: data.created_at,
  };
}

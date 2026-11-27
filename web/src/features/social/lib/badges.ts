import "server-only";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";

/** Badge d'un utilisateur dans l'espace d'un établissement (C6). */
export type Badge = {
  kind: "verified" | "declared" | "candidate";
  institutionName?: string;
  programName?: string;
  level?: string;
  promoYear?: number;
  isDemo: boolean;
};

const CANDIDAT: Badge = { kind: "candidate", isDemo: false };

type LigneBadge = {
  user_id: string;
  kind: "verified" | "declared";
  institution_name: string | null;
  program_name: string | null;
  level_label: string | null;
  promo_year: number | null;
  is_demo: boolean;
};

/**
 * Badges de plusieurs utilisateurs dans l'espace d'un établissement, en un seul appel
 * (fonction SQL badges_for). Un utilisateur sans affiliation liée est « candidat ».
 */
export async function getBadges(userIds: string[], institutionId: string): Promise<Map<string, Badge>> {
  const badges = new Map<string, Badge>();
  const uniques = [...new Set(userIds)];
  uniques.forEach((id) => badges.set(id, CANDIDAT));
  if (!isSupabaseConfigured || uniques.length === 0) return badges;

  const supabase = await createClient();
  const { data } = await supabase.rpc("badges_for", { p_users: uniques, p_institution: institutionId });
  for (const ligne of (data ?? []) as LigneBadge[]) {
    badges.set(ligne.user_id, {
      kind: ligne.kind,
      institutionName: ligne.institution_name ?? undefined,
      programName: ligne.program_name ?? undefined,
      level: ligne.level_label ?? undefined,
      promoYear: ligne.promo_year ?? undefined,
      isDemo: ligne.is_demo,
    });
  }
  return badges;
}

/** Badge d'un seul utilisateur (C6). Pour une liste, préférer getBadges. */
export async function getBadge(userId: string, institutionId: string): Promise<Badge> {
  return (await getBadges([userId], institutionId)).get(userId) ?? CANDIDAT;
}

/** L'utilisateur est-il un étudiant vérifié de cet établissement (maison mère et composantes comprises) ? */
export async function isVerifiedFor(userId: string, institutionId: string): Promise<boolean> {
  if (!isSupabaseConfigured) return false;
  const supabase = await createClient();
  const { data } = await supabase.rpc("is_verified_for", { p_user: userId, p_institution: institutionId });
  return data === true;
}

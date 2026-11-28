import "server-only";
import { cache } from "react";
import type { ChoixAvatar } from "@/components/profil/avatar";
import { estIdDomaineOnisep, type IdDomaineOnisep } from "@/lib/data/domaines";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";
import { lireProfilsPublics } from "./avatars";
import type { Badge } from "./badges";
import { estNiveauActuel } from "./niveaux";

/** Un badge du membre, avec l'établissement auquel il se rapporte (fonction SQL member_badges). */
export type BadgeMembre = Badge & { institutionId: string };

/** Infos du profil lues par un autre membre connecté (C6 v3.2, D-SOC-10) ; vides pour un mineur. */
export type InfosMembre = { niveau: string | null; interets: IdDomaineOnisep[]; bio: string | null };

export type Membre = {
  id: string;
  pseudo: string;
  avatar: ChoixAvatar;
  badges: BadgeMembre[];
  /** null pour un visiteur sans compte (il ne voit que le pseudo, l'avatar et le badge). */
  infos: InfosMembre | null;
};

type LigneBadgeMembre = {
  institution_id: string;
  kind: "verified" | "declared";
  institution_name: string | null;
  program_name: string | null;
  level_label: string | null;
  promo_year: number | null;
  is_demo: boolean;
};

type LigneInfos = { current_level: string | null; interests: string[] | null; bio: string | null };

/** Profil public d'un membre (D-SOC-07, D-SOC-10), ou null s'il n'existe pas. `connecte` : l'appelant a un compte. */
export const getMembre = cache(async (id: string, connecte: boolean): Promise<Membre | null> => {
  if (!isSupabaseConfigured) return null;
  const supabase = await createClient();
  const [profils, badges, infos] = await Promise.all([
    lireProfilsPublics(supabase, [id]),
    supabase.rpc("member_badges", { p_user: id }),
    connecte ? supabase.rpc("member_infos", { p_user: id }) : Promise.resolve({ data: null }),
  ]);
  const profil = profils.get(id);
  if (!profil) return null;

  const ligneInfos = ((infos.data ?? []) as LigneInfos[])[0];
  return {
    id,
    pseudo: profil.pseudo,
    avatar: profil.avatar,
    badges: ((badges.data ?? []) as LigneBadgeMembre[]).map((b) => ({
      institutionId: b.institution_id,
      kind: b.kind,
      institutionName: b.institution_name ?? undefined,
      programName: b.program_name ?? undefined,
      level: b.level_label ?? undefined,
      promoYear: b.promo_year ?? undefined,
      isDemo: b.is_demo,
    })),
    infos: connecte
      ? {
          niveau: estNiveauActuel(ligneInfos?.current_level) ? ligneInfos.current_level : null,
          interets: (ligneInfos?.interests ?? []).filter(estIdDomaineOnisep),
          bio: ligneInfos?.bio?.trim() || null,
        }
      : null,
  };
});

/** Demande de contact déjà échangée entre l'utilisateur et ce membre, dans un sens ou dans l'autre (RLS : participants). */
export async function demandeAvec(userId: string, autreId: string): Promise<string | null> {
  if (!isSupabaseConfigured) return null;
  const supabase = await createClient();
  const { data } = await supabase
    .from("contact_requests")
    .select("id")
    .or(`and(requester_id.eq.${userId},recipient_id.eq.${autreId}),and(requester_id.eq.${autreId},recipient_id.eq.${userId})`)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle<{ id: string }>();
  return data?.id ?? null;
}

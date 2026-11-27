import "server-only";
import type { ChoixAvatar } from "@/components/profil/avatar";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";
import { lireProfilsPublics } from "./avatars";

/** Nombre de messages affichés dans le Canal (les plus récents). */
export const MESSAGES_CANAL = 60;
export const MESSAGE_CANAL_MAX = 500;

export type MessageCanal = {
  id: string;
  authorId: string;
  authorPseudo: string;
  authorAvatar: ChoixAvatar | null;
  body: string;
  isDemo: boolean;
  createdAt: string;
};

type LigneMessage = { id: string; author_id: string; body: string; is_demo: boolean; created_at: string };

/**
 * Derniers messages du Canal d'un établissement, du plus ancien au plus récent (ordre de lecture).
 * La RLS ne renvoie rien à un visiteur sans compte ni profil.
 */
export async function listMessagesCanal(institutionId: string): Promise<MessageCanal[]> {
  if (!isSupabaseConfigured) return [];
  const supabase = await createClient();
  const { data } = await supabase
    .from("channel_messages")
    .select("id, author_id, body, is_demo, created_at")
    .eq("institution_id", institutionId)
    .order("created_at", { ascending: false })
    .limit(MESSAGES_CANAL);
  const lignes = ((data ?? []) as LigneMessage[]).reverse();
  const auteurs = await lireProfilsPublics(supabase, lignes.map((l) => l.author_id));
  return lignes.map((l) => ({
    id: l.id,
    authorId: l.author_id,
    authorPseudo: auteurs.get(l.author_id)?.pseudo ?? "?",
    authorAvatar: auteurs.get(l.author_id)?.avatar ?? null,
    body: l.body,
    isDemo: l.is_demo,
    createdAt: l.created_at,
  }));
}

import "server-only";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";

/** Contenu qu'on peut aimer. Questions : tout membre ; réponses et avis : vérifiés de l'établissement. */
export type CibleJAime = "question" | "answer" | "review";

/** Table des « j'aime » et colonne qui pointe vers le contenu, par cible. */
export const TABLES_JAIME: Record<CibleJAime, { table: string; colonne: string }> = {
  question: { table: "question_votes", colonne: "question_id" },
  answer: { table: "answer_likes", colonne: "answer_id" },
  review: { table: "review_likes", colonne: "review_id" },
};

/**
 * Identifiants des contenus que l'utilisateur connecté a déjà aimés, parmi `ids`.
 * La base ne renvoie que ses propres « j'aime » (personne ne voit qui aime quoi).
 */
export async function mesJAime(cible: CibleJAime, ids: string[]): Promise<Set<string>> {
  const uniques = [...new Set(ids)];
  if (!isSupabaseConfigured || uniques.length === 0) return new Set();
  const { table, colonne } = TABLES_JAIME[cible];
  const supabase = await createClient();
  const { data } = await supabase.from(table).select(colonne).in(colonne, uniques);
  return new Set(((data ?? []) as unknown as Record<string, string>[]).map((ligne) => ligne[colonne]));
}

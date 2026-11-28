import "server-only";
import type { ChoixAvatar } from "@/components/profil/avatar";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";
import { lireProfilsPublics } from "./avatars";

/** Thèmes de la FAQ (même clés que le CHECK de answers.faq_theme). */
export const THEMES_FAQ = ["logement", "admission", "cout", "debouches", "campus"] as const;
export type ThemeFaq = (typeof THEMES_FAQ)[number];

export type Signalement = {
  targetType: "question" | "answer" | "review" | "channel_message" | "private_message" | "contact_request";
  targetId: string;
  institutionId: string;
  institutionName: string;
  questionId: string | null;
  body: string;
  authorPseudo: string | null;
  isHidden: boolean;
  reportCount: number;
  reasons: string[];
  details: string[];
  lastReportAt: string;
};

export type ReponseFaq = {
  id: string;
  theme: ThemeFaq;
  body: string;
  questionId: string;
  questionBody: string;
  authorId: string;
  authorPseudo: string;
  authorAvatar: ChoixAvatar | null;
  isDemo: boolean;
};

/** L'utilisateur connecté est-il modérateur (l'équipe) ? */
export async function estModerateur(): Promise<boolean> {
  if (!isSupabaseConfigured) return false;
  const supabase = await createClient();
  const { data } = await supabase.rpc("is_moderator");
  return data === true;
}

/** File de modération : contenus signalés, les plus signalés d'abord. Vide si on n'est pas modérateur. */
export async function fileDeModeration(): Promise<Signalement[]> {
  if (!isSupabaseConfigured) return [];
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("moderation_queue");
  if (error || !data) return [];
  return (data as Record<string, unknown>[]).map((l) => ({
    targetType: l.target_type as Signalement["targetType"],
    targetId: l.target_id as string,
    institutionId: l.institution_id as string,
    institutionName: l.institution_name as string,
    questionId: (l.question_id as string | null) ?? null,
    body: (l.body as string | null) ?? "",
    authorPseudo: (l.author_pseudo as string | null) ?? null,
    isHidden: Boolean(l.is_hidden),
    reportCount: Number(l.report_count),
    reasons: (l.reasons as string[] | null) ?? [],
    details: (l.details as string[] | null) ?? [],
    lastReportAt: l.last_report_at as string,
  }));
}

type LigneFaq = {
  id: string;
  body: string;
  faq_theme: ThemeFaq;
  author_id: string;
  is_demo: boolean;
  questions: { id: string; body: string; institution_id: string } | null;
};

/** Réponses épinglées en FAQ pour un établissement, dans l'ordre des thèmes. */
export async function listFaq(institutionId: string): Promise<ReponseFaq[]> {
  if (!isSupabaseConfigured) return [];
  const supabase = await createClient();
  const { data } = await supabase
    .from("answers")
    .select("id, body, faq_theme, author_id, is_demo, questions!inner(id, body, institution_id)")
    .not("faq_theme", "is", null)
    .eq("questions.institution_id", institutionId)
    .order("created_at", { ascending: true });
  const lignes = ((data ?? []) as unknown as LigneFaq[]).filter((l) => l.questions);
  const auteurs = await lireProfilsPublics(supabase, lignes.map((l) => l.author_id));
  return lignes
    .map((l) => ({
      id: l.id,
      theme: l.faq_theme,
      body: l.body,
      questionId: l.questions!.id,
      questionBody: l.questions!.body,
      authorId: l.author_id,
      authorPseudo: auteurs.get(l.author_id)?.pseudo ?? "?",
      authorAvatar: auteurs.get(l.author_id)?.avatar ?? null,
      isDemo: l.is_demo,
    }))
    .sort((a, b) => THEMES_FAQ.indexOf(a.theme) - THEMES_FAQ.indexOf(b.theme));
}

import "server-only";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";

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

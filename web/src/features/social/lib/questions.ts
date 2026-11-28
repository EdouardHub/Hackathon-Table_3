import "server-only";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import type { ChoixAvatar } from "@/components/profil/avatar";
import { createClient } from "@/lib/supabase/server";
import { lireProfilsPublics, type ProfilPublic } from "./avatars";

/** Nombre de questions et de réponses lisibles sans compte (D-EQ-05 : « quelques questions-réponses »). */
export const QUESTIONS_SANS_COMPTE = 3;
export const REPONSES_SANS_COMPTE = 1;

/** Ordre de la liste des questions : les plus récentes (défaut) ou les plus aimées. */
export type TriQuestions = "recentes" | "utiles";

export type EspaceEtablissement = {
  id: string;
  name: string;
  shortName: string | null;
  programCount: number;
  /** Formations de l'établissement, pour rattacher une question et filtrer la liste. */
  formations: { id: string; name: string }[];
};

export type Question = {
  id: string;
  institutionId: string;
  programId: string | null;
  programName: string | null;
  /** Vide pour une question de modèle de la FAQ (sans auteur). */
  authorId: string;
  authorPseudo: string;
  authorAvatar: ChoixAvatar | null;
  body: string;
  answerCount: number;
  /** Nombre de « j'aime » (questions.vote_count, tenu par la base). */
  voteCount: number;
  /** Modèle de FAQ (D-SOC-06) ; null = question libre d'un élève. */
  templateId: string | null;
  isDemo: boolean;
  createdAt: string;
};

export type Reponse = {
  id: string;
  authorId: string;
  authorPseudo: string;
  authorAvatar: ChoixAvatar | null;
  body: string;
  likeCount: number;
  isDemo: boolean;
  createdAt: string;
};

/** Établissement de l'espace social (nom et nombre de formations pour les onglets de la fiche). */
export async function getEspace(institutionId: string): Promise<EspaceEtablissement | null> {
  if (!isSupabaseConfigured) return null;
  const supabase = await createClient();
  const [{ data: etablissement }, { data: formations, count }] = await Promise.all([
    supabase
      .from("institutions")
      .select("id, name, short_name")
      .eq("id", institutionId)
      .maybeSingle<{ id: string; name: string; short_name: string | null }>(),
    supabase
      .from("programs")
      .select("id, name", { count: "exact" })
      .eq("institution_id", institutionId)
      .order("name")
      .limit(200),
  ]);
  if (!etablissement) return null;
  return {
    id: etablissement.id,
    name: etablissement.name,
    shortName: etablissement.short_name,
    programCount: count ?? 0,
    formations: (formations ?? []) as { id: string; name: string }[],
  };
}

type LigneQuestion = {
  id: string;
  institution_id: string;
  program_id: string | null;
  author_id: string | null;
  template_id: string | null;
  body: string;
  vote_count: number;
  is_demo: boolean;
  created_at: string;
  programs: { name: string } | null;
  answers: { count: number }[];
};

const COLONNES_QUESTION =
  "id, institution_id, program_id, author_id, template_id, body, vote_count, is_demo, created_at, programs(name), answers(count)";

/** Pseudos et avatars publics des auteurs (vue public_profiles, jamais la date de naissance). */
async function lireAuteurs(ids: string[]): Promise<Map<string, ProfilPublic>> {
  return lireProfilsPublics(await createClient(), ids);
}

function versQuestion(ligne: LigneQuestion, auteurs: Map<string, ProfilPublic>): Question {
  return {
    id: ligne.id,
    institutionId: ligne.institution_id,
    programId: ligne.program_id,
    programName: ligne.programs?.name ?? null,
    authorId: ligne.author_id ?? "",
    authorPseudo: ligne.author_id ? (auteurs.get(ligne.author_id)?.pseudo ?? "?") : "FAQ",
    authorAvatar: ligne.author_id ? (auteurs.get(ligne.author_id)?.avatar ?? null) : null,
    body: ligne.body,
    answerCount: ligne.answers?.[0]?.count ?? 0,
    voteCount: ligne.vote_count ?? 0,
    templateId: ligne.template_id,
    isDemo: ligne.is_demo,
    createdAt: ligne.created_at,
  };
}

/** Questions libres des élèves (hors modèles de FAQ), les plus récentes ou les plus aimées d'abord, avec le total. */
export async function listQuestions(
  institutionId: string,
  options: { programId?: string; limit?: number; tri?: TriQuestions } = {},
): Promise<{ questions: Question[]; total: number }> {
  if (!isSupabaseConfigured) return { questions: [], total: 0 };
  const supabase = await createClient();
  let requete = supabase
    .from("questions")
    .select(COLONNES_QUESTION, { count: "exact" })
    .eq("institution_id", institutionId)
    .is("template_id", null);
  if (options.tri === "utiles") requete = requete.order("vote_count", { ascending: false });
  requete = requete.order("created_at", { ascending: false });
  if (options.programId) requete = requete.eq("program_id", options.programId);
  if (options.limit) requete = requete.limit(options.limit);

  const { data, count } = await requete;
  const lignes = (data ?? []) as unknown as LigneQuestion[];
  const auteurs = await lireAuteurs(lignes.flatMap((l) => (l.author_id ? [l.author_id] : [])));
  return { questions: lignes.map((l) => versQuestion(l, auteurs)), total: count ?? lignes.length };
}

/** Nombre de questions libres d'un établissement (pour <SocialLink>). */
export async function countQuestions(institutionId: string): Promise<number> {
  if (!isSupabaseConfigured) return 0;
  const supabase = await createClient();
  const { count } = await supabase
    .from("questions")
    .select("id", { count: "exact", head: true })
    .eq("institution_id", institutionId)
    .is("template_id", null);
  return count ?? 0;
}

/** Une question et ses réponses (les plus anciennes d'abord), ou null. */
export async function getQuestion(questionId: string): Promise<{ question: Question; reponses: Reponse[] } | null> {
  if (!isSupabaseConfigured || !/^[0-9a-f-]{36}$/i.test(questionId)) return null;
  const supabase = await createClient();
  const [{ data: ligne }, { data: lignesReponses }] = await Promise.all([
    supabase.from("questions").select(COLONNES_QUESTION).eq("id", questionId).maybeSingle(),
    supabase
      .from("answers")
      .select("id, author_id, body, like_count, is_demo, created_at")
      .eq("question_id", questionId)
      .order("created_at", { ascending: true }),
  ]);
  if (!ligne) return null;

  const question = ligne as unknown as LigneQuestion;
  const reponsesBrutes = (lignesReponses ?? []) as {
    id: string; author_id: string; body: string; like_count: number; is_demo: boolean; created_at: string;
  }[];
  const auteurs = await lireAuteurs([...(question.author_id ? [question.author_id] : []), ...reponsesBrutes.map((r) => r.author_id)]);

  return {
    question: versQuestion(question, auteurs),
    reponses: reponsesBrutes.map((r) => ({
      id: r.id,
      authorId: r.author_id,
      authorPseudo: auteurs.get(r.author_id)?.pseudo ?? "?",
      authorAvatar: auteurs.get(r.author_id)?.avatar ?? null,
      body: r.body,
      likeCount: r.like_count ?? 0,
      isDemo: r.is_demo,
      createdAt: r.created_at,
    })),
  };
}

/** Réponses de plusieurs questions, en une requête : les plus aimées d'abord (affichage dans la FAQ). */
export async function listReponses(questionIds: string[]): Promise<Map<string, Reponse[]>> {
  const parQuestion = new Map<string, Reponse[]>();
  if (!isSupabaseConfigured || questionIds.length === 0) return parQuestion;
  const supabase = await createClient();
  const { data } = await supabase
    .from("answers")
    .select("id, question_id, author_id, body, like_count, is_demo, created_at")
    .in("question_id", questionIds)
    .order("like_count", { ascending: false })
    .order("created_at", { ascending: true });
  const lignes = (data ?? []) as {
    id: string; question_id: string; author_id: string; body: string; like_count: number; is_demo: boolean; created_at: string;
  }[];
  const auteurs = await lireAuteurs(lignes.map((l) => l.author_id));
  for (const l of lignes) {
    const liste = parQuestion.get(l.question_id) ?? [];
    liste.push({
      id: l.id,
      authorId: l.author_id,
      authorPseudo: auteurs.get(l.author_id)?.pseudo ?? "?",
      authorAvatar: auteurs.get(l.author_id)?.avatar ?? null,
      body: l.body,
      likeCount: l.like_count ?? 0,
      isDemo: l.is_demo,
      createdAt: l.created_at,
    });
    parQuestion.set(l.question_id, liste);
  }
  return parQuestion;
}

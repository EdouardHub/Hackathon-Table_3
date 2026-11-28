import "server-only";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";
import { lireProfilsPublics } from "./avatars";
import type { Reponse } from "./questions";

/*
 * FAQ par modèles (D-SOC-06, docs/equipe/social/faq-modeles.md) : un tronc commun selon le genre
 * d'établissement, puis un modèle par type de formation présent. Les questions préécrites sont dans
 * faq_templates ; la question d'un établissement n'existe dans questions qu'après la première réponse.
 */

export const TYPES_FAQ = [
  "cpge", "bts", "but", "licence", "sante", "master", "ingenieur", "commerce", "iep", "art", "paramedical", "autres",
] as const;
export type TypeFaq = (typeof TYPES_FAQ)[number];
export type TroncFaq = "tronc_universite" | "tronc_ecole" | "tronc_lycee";
export type FaitOfficiel = "capacity" | "access_rate" | "apprenticeship" | "employment";

/** Clé de l'onglet « Questions des élèves » (questions libres, ancien onglet Questions-Réponses). */
export const ONGLET_QUESTIONS_ELEVES = "questions";

type FormationFaq = {
  id: string;
  name: string;
  degree_type: string;
  capacity: number | null;
  access_rate: number | null;
  apprenticeship: boolean | null;
  source: string;
  parcoursup_track?: string | null;
};

/** Tronc commun selon le genre d'établissement (C1 `institutions.kind`). */
export function troncPour(kind: string): TroncFaq {
  if (kind === "university" || kind === "ufr" || kind === "iut") return "tronc_universite";
  if (kind === "lycee") return "tronc_lycee";
  return "tronc_ecole";
}

const PARAMEDICAL = /kin[ée]sith[ée]rap|orthophon|ergoth[ée]rap|psychomotric|manipulateur|orthopti|audioproth[ée]s|p[ée]dicur/i;

/** Type de FAQ d'une formation : premier critère qui s'applique (tableau de faq-modeles.md, relu par data). */
export function typeDeFormation(f: FormationFaq, etablissement: { name: string; kind: string }): TypeFaq {
  const piste = f.parcoursup_track ?? null;
  if (piste === "PASS" || piste === "Licence_Las") return "sante";
  // Les PASS sont en degree_type « other » (remarque de data sur la #174).
  if ((f.degree_type === "licence" || f.degree_type === "other") && /acc[èe]s sp[ée]cifique sant[ée]|\bPASS\b|\bL\.?AS\b/i.test(f.name)) {
    return "sante";
  }
  if (piste === "IFSI" || piste === "EFTS") return "paramedical";
  if (["school_degree", "other", "rncp_title"].includes(f.degree_type) && PARAMEDICAL.test(f.name)) return "paramedical";
  if (/sciences po|[ée]tudes politiques/i.test(etablissement.name)) return "iep";
  if (
    f.degree_type === "dn_made" ||
    etablissement.kind === "art_school" ||
    /[ée]cole (nationale sup[ée]rieure )?d.architecture/i.test(etablissement.name)
  ) {
    return "art";
  }
  if (f.degree_type === "engineering_degree" || f.degree_type === "specialized_engineering_degree") return "ingenieur";
  if (etablissement.kind === "business_school" && f.degree_type !== "cpge" && f.degree_type !== "bts") return "commerce";
  if (f.degree_type === "cpge") return "cpge";
  if (f.degree_type === "bts") return "bts";
  if (f.degree_type === "but") return "but";
  // Licences pro avec les licences ; MSc et mastères spécialisés avec les masters (remarque de data).
  if (f.degree_type === "licence" || f.degree_type === "licence_pro") return "licence";
  if (f.degree_type === "master" || f.degree_type === "master_of_science" || f.degree_type === "specialized_master") return "master";
  return "autres";
}

export type QuestionFaq = {
  templateId: string;
  body: string;
  isKey: boolean;
  /** Chiffres de la base affichés sous la question (phrases prêtes à afficher). */
  faits: string[];
  /** Question de l'établissement, si quelqu'un a déjà répondu. */
  questionId: string | null;
  reponses: Reponse[];
};

export type FamilleFaq = { titre: string; questions: QuestionFaq[] };

export type OngletModele = {
  cle: string;
  titre: string;
  familles: FamilleFaq[];
  nombreQuestions: number;
  nombreRepondues: number;
};

export type FaqEtablissement = {
  onglets: OngletModele[];
  /** Type de FAQ de chaque formation (pour ouvrir le bon onglet depuis `?formation=`). */
  typeParFormation: Map<string, TypeFaq>;
};

type LigneModele = {
  id: string;
  scope: string;
  family: string;
  family_position: number;
  position: number;
  is_key: boolean;
  body: string;
  official_facts: FaitOfficiel[];
};

type LigneQuestionModele = {
  id: string;
  template_id: string;
  answers: { id: string; author_id: string; body: string; like_count: number; is_demo: boolean; created_at: string }[];
};

const pourcent = new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 0 });
const entier = new Intl.NumberFormat("fr-FR");
const SOURCES: Record<string, string> = { "parcoursup-2025": "Parcoursup 2025", "monmaster-2026": "Mon Master 2026", onisep: "ONISEP" };

function plage(valeurs: number[], format: (n: number) => string): string | null {
  if (valeurs.length === 0) return null;
  const min = Math.min(...valeurs);
  const max = Math.max(...valeurs);
  return min === max ? format(min) : `de ${format(min)} à ${format(max)}`;
}

function sourcesDe(formations: FormationFaq[]): string {
  const noms = [...new Set(formations.map((f) => SOURCES[f.source]).filter(Boolean))];
  return noms.length > 0 ? ` (${noms.join(", ")})` : "";
}

/** Phrases des chiffres officiels d'un type de formation, calculées sur ses formations dans l'établissement. */
function phrasesFaits(faits: FaitOfficiel[], formations: FormationFaq[], emploi: Map<string, number>): string[] {
  const plusieurs = formations.length > 1 ? " selon la formation" : "";
  const phrases: string[] = [];
  for (const fait of faits) {
    if (fait === "capacity") {
      const avec = formations.filter((f) => f.capacity != null);
      const texte = plage(avec.map((f) => f.capacity!), (n) => entier.format(n));
      if (texte) phrases.push(`Places : ${texte}${avec.length > 1 ? plusieurs : ""}${sourcesDe(avec)}`);
    } else if (fait === "access_rate") {
      const avec = formations.filter((f) => f.access_rate != null);
      const texte = plage(avec.map((f) => Number(f.access_rate)), (n) => `${pourcent.format(n)} %`);
      if (texte) phrases.push(`Taux d’accès : ${texte}${avec.length > 1 ? plusieurs : ""}${sourcesDe(avec)}`);
    } else if (fait === "apprenticeship") {
      const oui = formations.filter((f) => f.apprenticeship === true).length;
      if (oui > 0) {
        phrases.push(
          formations.length === 1
            ? "Existe en apprentissage"
            : `En apprentissage : ${oui} formation${oui > 1 ? "s" : ""} sur ${formations.length}`,
        );
      }
    } else if (fait === "employment") {
      const taux = formations.map((f) => emploi.get(f.id)).filter((n): n is number => n != null);
      const texte = plage(taux, (n) => `${pourcent.format(n)} %`);
      if (texte) phrases.push(`En emploi salarié en France 18 mois après le diplôme : ${texte} (InserSup)`);
    }
  }
  return phrases;
}

/** Formations de l'établissement, avec la filière Parcoursup quand la colonne existe (C2 v1.3). */
async function lireFormations(supabase: Awaited<ReturnType<typeof createClient>>, institutionId: string) {
  const colonnes = "id, name, degree_type, capacity, access_rate, apprenticeship, source";
  const avecPiste = await supabase
    .from("programs")
    .select(`${colonnes}, parcoursup_track`)
    .eq("institution_id", institutionId)
    .limit(1000);
  if (!avecPiste.error) return (avecPiste.data ?? []) as unknown as FormationFaq[];
  const sansPiste = await supabase.from("programs").select(colonnes).eq("institution_id", institutionId).limit(1000);
  return (sansPiste.data ?? []) as unknown as FormationFaq[];
}

/** FAQ d'un établissement : onglets du tronc commun, puis un onglet par type de formation présent. */
export async function getFaq(institutionId: string): Promise<FaqEtablissement | null> {
  if (!isSupabaseConfigured) return null;
  const supabase = await createClient();
  const { data: etablissement } = await supabase
    .from("institutions")
    .select("name, kind")
    .eq("id", institutionId)
    .maybeSingle<{ name: string; kind: string }>();
  if (!etablissement) return null;

  const formations = await lireFormations(supabase, institutionId);
  const typeParFormation = new Map(formations.map((f) => [f.id, typeDeFormation(f, etablissement)] as const));
  const typesPresents = TYPES_FAQ.filter((t) => [...typeParFormation.values()].includes(t));
  const tronc = troncPour(etablissement.kind);

  const [{ data: modeles }, { data: questions }, { data: insertion }] = await Promise.all([
    supabase
      .from("faq_templates")
      .select("id, scope, family, family_position, position, is_key, body, official_facts")
      .in("scope", [tronc, ...typesPresents])
      .order("family_position")
      .order("position"),
    supabase
      .from("questions")
      .select("id, template_id, answers(id, author_id, body, like_count, is_demo, created_at)")
      .eq("institution_id", institutionId)
      .not("template_id", "is", null),
    typesPresents.includes("master")
      ? supabase
          .from("program_outcomes")
          .select("program_id, employment_rate")
          .eq("months_after", 18)
          .in("program_id", formations.filter((f) => typeParFormation.get(f.id) === "master").map((f) => f.id))
      : Promise.resolve({ data: [] as { program_id: string; employment_rate: number }[] }),
  ]);

  const lignesQuestions = (questions ?? []) as unknown as LigneQuestionModele[];
  const auteurs = await lireProfilsPublics(supabase, lignesQuestions.flatMap((q) => q.answers.map((a) => a.author_id)));
  const parModele = new Map(lignesQuestions.map((q) => [q.template_id, q]));
  const emploi = new Map(
    ((insertion ?? []) as { program_id: string; employment_rate: number }[]).map((l) => [l.program_id, Number(l.employment_rate)]),
  );

  const versQuestion = (m: LigneModele): QuestionFaq => {
    const question = parModele.get(m.id);
    const formationsDuType = m.scope.startsWith("tronc_")
      ? []
      : formations.filter((f) => typeParFormation.get(f.id) === m.scope);
    const reponses = (question?.answers ?? [])
      .map((a) => ({
        id: a.id,
        authorId: a.author_id,
        authorPseudo: auteurs.get(a.author_id)?.pseudo ?? "?",
        authorAvatar: auteurs.get(a.author_id)?.avatar ?? null,
        body: a.body,
        likeCount: a.like_count ?? 0,
        isDemo: a.is_demo,
        createdAt: a.created_at,
      }))
      .sort((a, b) => b.likeCount - a.likeCount || a.createdAt.localeCompare(b.createdAt));
    return {
      templateId: m.id,
      body: m.body,
      isKey: m.is_key,
      faits: phrasesFaits(m.official_facts ?? [], formationsDuType, emploi),
      questionId: question?.id ?? null,
      reponses,
    };
  };

  const familles = (scope: string): FamilleFaq[] => {
    const lignes = ((modeles ?? []) as LigneModele[]).filter((m) => m.scope === scope);
    const positions = [...new Set(lignes.map((m) => m.family_position))];
    return positions.map((p) => {
      const duGroupe = lignes.filter((m) => m.family_position === p);
      return { titre: duGroupe[0].family, questions: duGroupe.map(versQuestion) };
    });
  };

  const onglet = (cle: string, titre: string, groupes: FamilleFaq[]): OngletModele => {
    const toutes = groupes.flatMap((g) => g.questions);
    return {
      cle,
      titre,
      familles: groupes,
      nombreQuestions: toutes.length,
      nombreRepondues: toutes.filter((q) => q.reponses.length > 0).length,
    };
  };

  // Tronc commun : un onglet par famille (demande de Nassim), puis un onglet par type présent.
  const onglets = [
    ...familles(tronc).map((g, i) => onglet(`vie-${i + 1}`, g.titre, [g])),
    ...typesPresents.map((t) => onglet(t, t, familles(t))),
  ].filter((o) => o.nombreQuestions > 0);

  return { onglets, typeParFormation };
}

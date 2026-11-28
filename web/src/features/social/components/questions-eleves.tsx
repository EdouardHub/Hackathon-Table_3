import Link from "next/link";
import { Pastilles } from "@/components/navigation/onglets";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { basculerJAime } from "../actions";
import { getBadges, type Badge } from "../lib/badges";
import { mesJAime } from "../lib/likes";
import {
  QUESTIONS_SANS_COMPTE,
  REPONSES_SANS_COMPTE,
  listQuestions,
  listReponses,
  type Question,
  type Reponse,
  type TriQuestions,
} from "../lib/questions";
import { textesSocial } from "../textes";
import { LikeButton } from "./like-button";
import { ListeReponses, type ContexteLecteur } from "./liste-reponses";
import { Signature } from "./question-card";
import { QuestionForm } from "./question-form";

const textes = textesSocial.faq;
const CANDIDAT: Badge = { kind: "candidate", isDemo: false };
/** Nombre de questions sans réponse proposées à un étudiant vérifié en tête de l'onglet. */
const A_TOI_DE_REPONDRE = 3;

/**
 * Onglet « Questions des élèves » de la FAQ (D-SOC-06) : les questions libres, les plus aimées d'abord,
 * avec leurs réponses sur place. Tout membre pose et aime une question ; seuls les vérifiés répondent.
 */
export async function QuestionsEleves({
  institutionId,
  chemin,
  formations,
  formationDemandee,
  tri,
  lecteur,
}: {
  institutionId: string;
  /** Chemin de l'onglet (`…?faq=questions`). */
  chemin: string;
  formations: { id: string; name: string }[];
  formationDemandee?: string;
  tri: TriQuestions;
  lecteur: ContexteLecteur;
}) {
  const connecte = Boolean(lecteur.utilisateurId);
  const { questions, total } = await listQuestions(institutionId, {
    limit: connecte ? 50 : QUESTIONS_SANS_COMPTE,
    tri,
  });
  const reponsesParQuestion = await listReponses(questions.map((q) => q.id));
  const reponses = [...reponsesParQuestion.values()].flat();
  const [badges, votes, jAime] = await Promise.all([
    getBadges([...new Set([...questions.map((q) => q.authorId), ...reponses.map((r) => r.authorId)])], institutionId),
    connecte ? mesJAime("question", questions.map((q) => q.id)) : Promise.resolve(new Set<string>()),
    connecte ? mesJAime("answer", reponses.map((r) => r.id)) : Promise.resolve(new Set<string>()),
  ]);
  const aRepondre = lecteur.verifie
    ? questions
        .filter((q) => (reponsesParQuestion.get(q.id)?.length ?? 0) === 0 && q.authorId !== lecteur.utilisateurId)
        .sort((a, b) => b.voteCount - a.voteCount)
        .slice(0, A_TOI_DE_REPONDRE)
    : [];
  const lienTri = (valeur: TriQuestions) => (valeur === "recentes" ? `${chemin}&tri=recentes` : chemin);
  const retour = encodeURIComponent(chemin);
  const carte = (question: Question) => (
    <QuestionEleve
      key={question.id}
      question={question}
      reponses={reponsesParQuestion.get(question.id) ?? []}
      institutionId={institutionId}
      chemin={chemin}
      lecteur={lecteur}
      badges={badges}
      aime={votes.has(question.id)}
      jAime={jAime}
    />
  );

  return (
    <div className="flex flex-col gap-6">
      <p className="text-base text-muted-foreground">{textes.questionsElevesIntro}</p>

      {lecteur.profilComplet ? (
        <QuestionForm institutionId={institutionId} formations={formations} formationParDefaut={formationDemandee} />
      ) : (
        <Link
          href={connecte ? `/profil?suivant=${retour}` : `/connexion?suivant=${retour}`}
          className={cn(buttonVariants(), "h-11 self-start px-5 text-base font-semibold")}
        >
          {connecte ? textesSocial.question.finirProfil : textesSocial.question.poserConnexion}
        </Link>
      )}

      {aRepondre.length > 0 && (
        <section aria-labelledby="a-toi-de-repondre" className="flex flex-col gap-3 rounded-3xl border border-primary p-5">
          <div className="flex flex-col gap-1">
            <h3 id="a-toi-de-repondre" className="text-lg">
              {textes.aToiDeRepondre}
            </h3>
            <p className="text-sm text-muted-foreground">{textes.aToiDeRepondreIntro}</p>
          </div>
          <ul className="flex flex-col gap-3">{aRepondre.map(carte)}</ul>
        </section>
      )}

      {questions.length > 1 && (
        <Pastilles
          label={textesSocial.jAime.tri}
          elements={[
            { cle: "utiles", libelle: textesSocial.jAime.triUtiles, href: lienTri("utiles"), actif: tri === "utiles" },
            { cle: "recentes", libelle: textesSocial.jAime.triRecentes, href: lienTri("recentes"), actif: tri === "recentes" },
          ]}
        />
      )}

      {questions.length === 0 ? (
        <p className="text-base text-muted-foreground">{textes.aucuneQuestionEleve}</p>
      ) : (
        <ul className="flex flex-col gap-3">{questions.filter((q) => !aRepondre.includes(q)).map(carte)}</ul>
      )}

      {!connecte && total > questions.length && (
        <div className="flex flex-col items-start gap-3 rounded-3xl bg-muted p-6">
          <p className="text-base">{textesSocial.espace.verrouListe(total - questions.length)}</p>
          <Link href={`/connexion?suivant=${retour}`} className={cn(buttonVariants(), "h-11 px-5 text-base font-semibold")}>
            {textesSocial.espace.seConnecterPourLire}
          </Link>
        </div>
      )}
    </div>
  );
}

function QuestionEleve({
  question,
  reponses,
  institutionId,
  chemin,
  lecteur,
  badges,
  aime,
  jAime,
}: {
  question: Question;
  reponses: Reponse[];
  institutionId: string;
  chemin: string;
  lecteur: ContexteLecteur;
  badges: Map<string, Badge>;
  aime: boolean;
  jAime: Set<string>;
}) {
  const connecte = Boolean(lecteur.utilisateurId);
  const visibles = connecte ? reponses : reponses.slice(0, REPONSES_SANS_COMPTE);
  const page = `/social/${encodeURIComponent(institutionId)}/questions/${question.id}`;
  return (
    <li className="flex flex-col gap-3 rounded-2xl bg-muted p-5">
      <Signature
        pseudo={question.authorPseudo}
        userId={question.authorId}
        avatar={question.authorAvatar}
        badge={badges.get(question.authorId) ?? CANDIDAT}
        date={question.createdAt}
      />
      <p className="text-base font-semibold whitespace-pre-line">{question.body}</p>
      {question.programName && <p className="text-sm text-muted-foreground">{question.programName}</p>}
      <div className="flex flex-wrap items-center gap-2">
        <LikeButton
          nombre={question.voteCount}
          aime={aime}
          objet={textesSocial.jAime.question}
          action={
            lecteur.profilComplet && question.authorId !== lecteur.utilisateurId
              ? basculerJAime.bind(null, "question", question.id, chemin)
              : undefined
          }
        />
        <Link href={page} className="text-sm font-semibold text-primary underline-offset-4 hover:underline">
          {textes.ouvrirQuestion}
        </Link>
      </div>
      <details open={reponses.length > 0 && reponses.length <= 2}>
        <summary className="cursor-pointer text-sm font-semibold text-muted-foreground">
          {textes.reponsesSr(reponses.length)}
        </summary>
        <div className="mt-3 flex flex-col gap-3">
          {visibles.length > 0 && (
            <ListeReponses
              reponses={visibles}
              questionId={question.id}
              institutionId={institutionId}
              chemin={chemin}
              lecteur={lecteur}
              badges={badges}
              jAime={jAime}
            />
          )}
          {lecteur.verifie && (
            <Link
              href={page}
              className={cn(buttonVariants({ variant: "outline" }), "h-10 self-start px-4 text-sm font-semibold")}
            >
              {textes.repondre}
            </Link>
          )}
        </div>
      </details>
    </li>
  );
}

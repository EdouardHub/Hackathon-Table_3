import Link from "next/link";
import { OngletsSoulignes } from "@/components/navigation/onglets";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { getBadges } from "../lib/badges";
import { ONGLET_QUESTIONS_ELEVES, getFaq, type OngletModele, type QuestionFaq } from "../lib/faq";
import { mesJAime } from "../lib/likes";
import { REPONSES_SANS_COMPTE, type TriQuestions } from "../lib/questions";
import { textesSocial } from "../textes";
import { FaqAnswerForm } from "./faq-answer-form";
import { ListeReponses, type ContexteLecteur } from "./liste-reponses";
import { QuestionsEleves } from "./questions-eleves";
import { RealtimeRefresh } from "./realtime-refresh";

const textes = textesSocial.faq;

/**
 * Sous-onglet FAQ (D-SOC-06) : un onglet par famille du tronc commun, un par type de formation présent,
 * puis « Questions des élèves ». Les questions préécrites gardent un ordre fixe : la question clé, puis
 * celles qui ont une réponse, puis les autres, repliées.
 */
export async function OngletFaq({
  institutionId,
  chemin,
  ongletDemande,
  formationDemandee,
  formations,
  tri,
  lecteur,
}: {
  institutionId: string;
  chemin: string;
  ongletDemande?: string;
  formationDemandee?: string;
  formations: { id: string; name: string }[];
  tri: TriQuestions;
  lecteur: ContexteLecteur;
}) {
  const faq = await getFaq(institutionId);
  const onglets = faq?.onglets ?? [];
  const typeDemande = formationDemandee ? faq?.typeParFormation.get(formationDemandee) : undefined;
  const cles = [...onglets.map((o) => o.cle), ONGLET_QUESTIONS_ELEVES];
  const actif =
    ongletDemande && cles.includes(ongletDemande)
      ? ongletDemande
      : typeDemande && cles.includes(typeDemande)
        ? typeDemande
        : (cles[0] ?? ONGLET_QUESTIONS_ELEVES);
  const lien = (cle: string) => `${chemin}?faq=${encodeURIComponent(cle)}`;
  const libelle = (o: OngletModele) => textes.types[o.cle] ?? o.titre;
  const ongletModele = onglets.find((o) => o.cle === actif);

  return (
    <section className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h2 className="text-xl">{textes.titre}</h2>
        <p className="text-base text-muted-foreground">{textes.intro}</p>
      </div>

      <OngletsSoulignes
        label={textes.ongletsLabel}
        elements={[
          ...onglets.map((o) => ({ cle: o.cle, libelle: libelle(o), href: lien(o.cle), actif: o.cle === actif })),
          {
            cle: ONGLET_QUESTIONS_ELEVES,
            libelle: textes.questionsEleves,
            href: lien(ONGLET_QUESTIONS_ELEVES),
            actif: actif === ONGLET_QUESTIONS_ELEVES,
          },
        ]}
      />

      {ongletModele ? (
        <OngletDeModele onglet={ongletModele} institutionId={institutionId} chemin={lien(ongletModele.cle)} lecteur={lecteur} />
      ) : (
        <QuestionsEleves
          institutionId={institutionId}
          chemin={lien(ONGLET_QUESTIONS_ELEVES)}
          formations={formations}
          formationDemandee={formationDemandee}
          tri={tri}
          lecteur={lecteur}
        />
      )}

      {faq && !onglets.some((o) => textes.types[o.cle]) && (
        <p className="text-sm text-muted-foreground">{textes.sansFormation}</p>
      )}

      {/* Nouvelle question ou nouvelle réponse (last_answer_at) : la FAQ se recharge en direct. */}
      <RealtimeRefresh table="questions" filtre={`institution_id=eq.${institutionId}`} />
    </section>
  );
}

async function OngletDeModele({
  onglet,
  institutionId,
  chemin,
  lecteur,
}: {
  onglet: OngletModele;
  institutionId: string;
  chemin: string;
  lecteur: ContexteLecteur;
}) {
  const reponses = onglet.familles.flatMap((f) => f.questions.flatMap((q) => q.reponses));
  const [badges, jAime] = await Promise.all([
    getBadges([...new Set(reponses.map((r) => r.authorId))], institutionId),
    lecteur.utilisateurId ? mesJAime("answer", reponses.map((r) => r.id)) : Promise.resolve(new Set<string>()),
  ]);
  const connecte = Boolean(lecteur.utilisateurId);

  return (
    <div className="flex flex-col gap-8">
      <p className="text-sm font-semibold text-muted-foreground">
        {textes.compteur(onglet.nombreRepondues, onglet.nombreQuestions)}
      </p>
      {!lecteur.verifie && (
        <div className="flex flex-col items-start gap-3 rounded-2xl bg-muted p-5">
          <p className="text-base">{textes.appelVerifies}</p>
          {!connecte && (
            <Link
              href={`/connexion?suivant=${encodeURIComponent(chemin)}`}
              className={cn(buttonVariants({ variant: "outline" }), "h-10 px-4 text-sm font-semibold")}
            >
              {textes.seConnecter}
            </Link>
          )}
        </div>
      )}
      {onglet.familles.map((famille, i) => {
        // Ordre fixe : la question clé, puis celles qui ont une réponse ; les autres sont repliées.
        const visibles = famille.questions.filter((q) => q.isKey || q.reponses.length > 0);
        const enAttente = famille.questions.filter((q) => !q.isKey && q.reponses.length === 0);
        const titreId = `faq-${onglet.cle}-${i}`;
        const question = (q: QuestionFaq) => (
          <QuestionDeModele
            key={q.templateId}
            question={q}
            institutionId={institutionId}
            chemin={chemin}
            lecteur={lecteur}
            badges={badges}
            jAime={jAime}
          />
        );
        return (
          <section key={titreId} aria-labelledby={titreId} className="flex flex-col gap-3">
            {/* Un onglet du tronc commun porte déjà le nom de sa famille. */}
            {onglet.familles.length > 1 && (
              <h3 id={titreId} className="text-lg">
                {famille.titre}
              </h3>
            )}
            {onglet.familles.length === 1 && <h3 id={titreId} className="sr-only">{famille.titre}</h3>}
            <ul className="flex flex-col gap-3">{visibles.map(question)}</ul>
            {enAttente.length > 0 && (
              <details className="rounded-2xl border border-border p-4">
                <summary className="cursor-pointer text-base font-semibold text-muted-foreground">
                  {textes.enAttente(enAttente.length)}
                </summary>
                <ul className="mt-3 flex flex-col gap-3">{enAttente.map(question)}</ul>
              </details>
            )}
          </section>
        );
      })}
    </div>
  );
}

function QuestionDeModele({
  question,
  institutionId,
  chemin,
  lecteur,
  badges,
  jAime,
}: {
  question: QuestionFaq;
  institutionId: string;
  chemin: string;
  lecteur: ContexteLecteur;
  badges: Awaited<ReturnType<typeof getBadges>>;
  jAime: Set<string>;
}) {
  const connecte = Boolean(lecteur.utilisateurId);
  const visibles = connecte ? question.reponses : question.reponses.slice(0, REPONSES_SANS_COMPTE);
  const dejaRepondu = question.reponses.some((r) => r.authorId === lecteur.utilisateurId);
  return (
    <li className="flex flex-col gap-3 rounded-2xl bg-muted p-5">
      <div className="flex flex-col gap-1">
        {question.isKey && <span className="text-xs font-semibold uppercase text-primary">{textes.questionCle}</span>}
        <p className="text-base font-semibold">{question.body}</p>
        {question.faits.map((fait) => (
          <p key={fait} className="text-sm text-muted-foreground">
            {fait}
          </p>
        ))}
        <p className="text-sm text-muted-foreground">{textes.reponsesSr(question.reponses.length)}</p>
      </div>
      {visibles.length > 0 && question.questionId && (
        <ListeReponses
          reponses={visibles}
          questionId={question.questionId}
          institutionId={institutionId}
          chemin={chemin}
          lecteur={lecteur}
          badges={badges}
          jAime={jAime}
        />
      )}
      {!connecte && question.reponses.length > visibles.length && (
        <Link
          href={`/connexion?suivant=${encodeURIComponent(chemin)}`}
          className="self-start text-sm font-semibold text-primary underline-offset-4 hover:underline"
        >
          {textesSocial.espace.seConnecterPourLire}
        </Link>
      )}
      {lecteur.verifie && !dejaRepondu && (
        <FaqAnswerForm institutionId={institutionId} templateId={question.templateId} chemin={chemin} />
      )}
    </li>
  );
}

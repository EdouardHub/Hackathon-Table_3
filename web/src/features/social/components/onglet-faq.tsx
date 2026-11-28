import { ChevronDownIcon } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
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
 * Sous-onglet FAQ (D-SOC-06), en accordéon par thème (maquette B, choix de Milyan du 28/11) : les thèmes
 * (familles du tronc commun, types de formation présents, puis « Questions des élèves ») s'empilent l'un
 * sous l'autre, chacun avec son compteur ; chaque question s'ouvre au clic. Toutes les questions préécrites,
 * dans l'ordre fixe de la liste (la question clé en premier). `?faq=` reste accepté (ancre du thème).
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
  const connecte = Boolean(lecteur.utilisateurId);

  return (
    <section className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h2 className="text-xl">{textes.titre}</h2>
        <p className="text-base text-muted-foreground">{textes.intro}</p>
      </div>

      {/* Une seule fois en haut (et non dans chaque thème) : l'appel aux étudiants vérifiés. */}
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

      <div className="flex flex-col gap-10">
        {onglets.map((o) => (
          <Theme key={o.cle} id={o.cle} titre={libelle(o)} compteur={textes.compteur(o.nombreRepondues, o.nombreQuestions)}>
            <OngletDeModele
              onglet={o}
              institutionId={institutionId}
              chemin={lien(o.cle)}
              lecteur={lecteur}
              premiereOuverte={o.cle === actif}
            />
          </Theme>
        ))}
        <Theme id={ONGLET_QUESTIONS_ELEVES} titre={textes.questionsEleves}>
          <QuestionsEleves
            institutionId={institutionId}
            chemin={lien(ONGLET_QUESTIONS_ELEVES)}
            formations={formations}
            formationDemandee={formationDemandee}
            tri={tri}
            lecteur={lecteur}
          />
        </Theme>
      </div>

      {faq && !onglets.some((o) => textes.types[o.cle]) && (
        <p className="text-sm text-muted-foreground">{textes.sansFormation}</p>
      )}

      {/* Nouvelle question ou nouvelle réponse (last_answer_at) : la FAQ se recharge en direct. */}
      <RealtimeRefresh table="questions" filtre={`institution_id=eq.${institutionId}`} />
    </section>
  );
}

/** Un thème de la FAQ : titre, compteur, filet épais, puis son contenu (maquette B). */
function Theme({ id, titre, compteur, children }: { id: string; titre: string; compteur?: string; children: ReactNode }) {
  const titreId = `faq-titre-${id}`;
  return (
    <section id={`faq-${id}`} aria-labelledby={titreId} className="flex scroll-mt-24 flex-col">
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1 border-b-2 border-foreground pb-2">
        <h3 id={titreId} className="text-2xl">
          {titre}
        </h3>
        {compteur && <span className="text-sm text-muted-foreground">{compteur}</span>}
      </div>
      <div className="pt-2">{children}</div>
    </section>
  );
}

async function OngletDeModele({
  onglet,
  institutionId,
  chemin,
  lecteur,
  premiereOuverte,
}: {
  onglet: OngletModele;
  institutionId: string;
  chemin: string;
  lecteur: ContexteLecteur;
  /** Ouvre la première question du thème (thème demandé par ?faq=, sinon le premier thème). */
  premiereOuverte: boolean;
}) {
  const reponses = onglet.familles.flatMap((f) => f.questions.flatMap((q) => q.reponses));
  const [badges, jAime] = await Promise.all([
    getBadges([...new Set(reponses.map((r) => r.authorId))], institutionId),
    lecteur.utilisateurId ? mesJAime("answer", reponses.map((r) => r.id)) : Promise.resolve(new Set<string>()),
  ]);
  const premiere = onglet.familles[0]?.questions[0]?.templateId;

  return (
    <div className="flex flex-col gap-6">
      {onglet.familles.map((famille, i) => {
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
            ouverte={premiereOuverte && q.templateId === premiere}
          />
        );
        return (
          <section key={titreId} aria-labelledby={titreId} className="flex flex-col">
            {/* Un thème du tronc commun porte déjà le nom de sa famille. */}
            {onglet.familles.length > 1 ? (
              <h4 id={titreId} className="pt-4 text-lg">
                {famille.titre}
              </h4>
            ) : (
              <h4 id={titreId} className="sr-only">
                {famille.titre}
              </h4>
            )}
            {/* Toutes les questions, dans l'ordre fixe de la liste (la question clé en premier), demande de Nassim. */}
            <ul className="flex flex-col">{famille.questions.map(question)}</ul>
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
  ouverte,
}: {
  question: QuestionFaq;
  institutionId: string;
  chemin: string;
  lecteur: ContexteLecteur;
  badges: Awaited<ReturnType<typeof getBadges>>;
  jAime: Set<string>;
  ouverte: boolean;
}) {
  const connecte = Boolean(lecteur.utilisateurId);
  const visibles = connecte ? question.reponses : question.reponses.slice(0, REPONSES_SANS_COMPTE);
  const dejaRepondu = question.reponses.some((r) => r.authorId === lecteur.utilisateurId);
  return (
    <li className="border-b border-border">
      <details className="group/question" open={ouverte}>
        <summary className="flex cursor-pointer list-none items-start justify-between gap-4 py-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring [&::-webkit-details-marker]:hidden">
          <span className="flex min-w-0 flex-col gap-2">
            {question.isKey && <span className="text-xs font-semibold text-primary">{textes.questionCle}</span>}
            <span className="text-lg leading-snug font-semibold text-pretty">{question.body}</span>
            <span
              className={cn(
                "self-start rounded-full px-2.5 py-0.5 text-xs font-semibold",
                question.reponses.length > 0 ? "bg-accent text-accent-foreground" : "bg-muted text-muted-foreground",
              )}
            >
              {question.reponses.length > 0 ? textes.reponsesSr(question.reponses.length) : textes.enAttente}
            </span>
          </span>
          <ChevronDownIcon
            aria-hidden
            className="mt-1 size-5 shrink-0 text-muted-foreground transition-transform group-open/question:rotate-180 motion-reduce:transition-none"
          />
        </summary>
        <div className="flex flex-col gap-3 pb-5">
          {question.faits.map((fait) => (
            <p key={fait} className="text-sm text-muted-foreground">
              {fait}
            </p>
          ))}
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
        </div>
      </details>
    </li>
  );
}

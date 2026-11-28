import type { Metadata } from "next";
import { Mail } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { DemoBadge } from "@/components/accueil/demo-badge";
import { FicheOnglets } from "@/components/etablissement/fiche-onglets";
import { buttonVariants } from "@/components/ui/button";
import { getCurrentUser } from "@/features/social";
import { basculerJAime, signaler, supprimerReponse } from "@/features/social/actions";
import { AnswerForm } from "@/features/social/components/answer-form";
import { LikeButton } from "@/features/social/components/like-button";
import { ReponseCard, Signature } from "@/features/social/components/question-card";
import { ReportButton } from "@/features/social/components/report-button";
import { RealtimeRefresh } from "@/features/social/components/realtime-refresh";
import { getBadges, isVerifiedFor } from "@/features/social/lib/badges";
import { mesJAime } from "@/features/social/lib/likes";
import { estMajeur } from "@/features/social/lib/messages";
import { formationCourte } from "@/features/social/lib/badge-court";
import { REPONSES_SANS_COMPTE, getEspace, getQuestion } from "@/features/social/lib/questions";
import { textesSocial } from "@/features/social/textes";
import { cn } from "@/lib/utils";

const textes = textesSocial.question;
const CANDIDAT = { kind: "candidate", isDemo: false } as const;

export async function generateMetadata({
  params,
}: PageProps<"/social/[institutionId]/questions/[questionId]">): Promise<Metadata> {
  const { questionId } = await params;
  const resultat = await getQuestion(questionId);
  return resultat ? { title: resultat.question.body.slice(0, 60) } : {};
}

/** Une question, ses réponses (en direct) et le formulaire de réponse des étudiants vérifiés. */
export default async function QuestionPage({ params }: PageProps<"/social/[institutionId]/questions/[questionId]">) {
  const { institutionId: brut, questionId } = await params;
  const institutionId = decodeURIComponent(brut);
  const [espace, resultat, utilisateur] = await Promise.all([
    getEspace(institutionId),
    getQuestion(questionId),
    getCurrentUser(),
  ]);
  if (!espace || !resultat || resultat.question.institutionId !== institutionId) notFound();

  const { question, reponses } = resultat;
  const vide = Promise.resolve(new Set<string>());
  const deModele = question.templateId !== null; // question préécrite de la FAQ : pas d'auteur (D-SOC-06)
  const [badges, verifie, votes, jAimeReponses, majeur] = await Promise.all([
    getBadges([...(deModele ? [] : [question.authorId]), ...reponses.map((r) => r.authorId)], institutionId),
    utilisateur ? isVerifiedFor(utilisateur.id, institutionId) : Promise.resolve(false),
    utilisateur ? mesJAime("question", [question.id]) : vide,
    utilisateur ? mesJAime("answer", reponses.map((r) => r.id)) : vide,
    utilisateur?.profileComplete ? estMajeur() : Promise.resolve(false),
  ]);
  // Messages privés : un candidat majeur écrit à un étudiant vérifié, jamais l'inverse.
  const lienPrive = (auteur: string) =>
    majeur && !verifie && utilisateur?.id !== auteur && badges.get(auteur)?.kind === "verified"
      ? `/messages/nouveau?a=${auteur}&etablissement=${encodeURIComponent(institutionId)}`
      : null;
  const textesJAime = textesSocial.jAime;
  // Signaler : tout membre ayant un profil, sauf sur son propre contenu.
  const peutSignaler = (auteur: string) => Boolean(utilisateur?.profileComplete && utilisateur.id !== auteur);

  const chemin = `/social/${encodeURIComponent(institutionId)}`;
  const cheminQuestion = `${chemin}/questions/${question.id}`;
  // Sans compte, une seule réponse lisible (D-EQ-05).
  const visibles = utilisateur ? reponses : reponses.slice(0, REPONSES_SANS_COMPTE);

  return (
    <>
      <FicheOnglets id={espace.id} actif="social" nombreFormations={espace.programCount} />
      <div className="mx-auto flex w-full max-w-3xl flex-col gap-8 px-4 py-10 sm:px-6 md:py-12">
        <Link href={chemin} className="self-start text-base font-semibold text-primary underline-offset-4 hover:underline">
          ← {textes.retourListe}
        </Link>

        <article className="flex flex-col gap-4 rounded-2xl bg-muted p-6">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm font-medium text-muted-foreground">{espace.shortName ?? espace.name}</span>
            {question.programName && (
              <span className="rounded-full bg-background px-2.5 py-0.5 text-xs font-medium text-muted-foreground">
                {formationCourte(question.programName)}
              </span>
            )}
            {question.isDemo && <DemoBadge />}
          </div>
          <h1 className="text-2xl md:text-3xl">{question.body}</h1>
          {deModele ? (
            <p className="text-sm text-muted-foreground">{textesSocial.faq.titre}</p>
          ) : (
            <Signature
              pseudo={question.authorPseudo}
              userId={question.authorId}
              avatar={question.authorAvatar}
              badge={badges.get(question.authorId) ?? CANDIDAT}
              date={question.createdAt}
            />
          )}
          {!deModele && <div className="flex flex-wrap items-center gap-2">
            <LikeButton
              nombre={question.voteCount}
              aime={votes.has(question.id)}
              objet={textesJAime.question}
              action={
                utilisateur?.profileComplete && utilisateur.id !== question.authorId
                  ? basculerJAime.bind(null, "question", question.id, cheminQuestion)
                  : undefined
              }
            />
            {peutSignaler(question.authorId) && (
              <ReportButton action={signaler.bind(null, "question", question.id, cheminQuestion)} verifie={verifie} />
            )}
          </div>}
        </article>

        <section aria-labelledby="titre-reponses" className="flex flex-col gap-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 id="titre-reponses" className="text-xl">
              {textes.reponsesTitre} ({reponses.length})
            </h2>
            <p className="text-sm text-muted-foreground">{textes.enDirect}</p>
          </div>

          {reponses.length === 0 ? (
            <p className="text-base text-muted-foreground">{textes.aucuneReponse}</p>
          ) : (
            <ul className="flex flex-col gap-4">
              {visibles.map((reponse) => (
                <ReponseCard
                  key={reponse.id}
                  reponse={reponse}
                  badge={badges.get(reponse.authorId) ?? CANDIDAT}
                  supprimer={
                    utilisateur?.id === reponse.authorId
                      ? supprimerReponse.bind(null, institutionId, question.id, reponse.id)
                      : undefined
                  }
                  actions={
                    <>
                      <LikeButton
                        nombre={reponse.likeCount}
                        aime={jAimeReponses.has(reponse.id)}
                        objet={textesJAime.reponse}
                        action={
                          verifie && utilisateur?.id !== reponse.authorId
                            ? basculerJAime.bind(null, "answer", reponse.id, cheminQuestion)
                            : undefined
                        }
                      />
                      {peutSignaler(reponse.authorId) && (
                        <ReportButton
                          action={signaler.bind(null, "answer", reponse.id, cheminQuestion)}
                          verifie={verifie}
                        />
                      )}
                      {lienPrive(reponse.authorId) && (
                        <Link
                          href={lienPrive(reponse.authorId)!}
                          className="inline-flex h-10 items-center gap-1.5 rounded-full px-3 text-sm font-semibold text-primary hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring"
                        >
                          <Mail aria-hidden className="size-4" />
                          {textesSocial.messages.ecrire}
                        </Link>
                      )}
                    </>
                  }
                />
              ))}
            </ul>
          )}

          {!utilisateur && reponses.length > visibles.length && (
            <div className="flex flex-col items-start gap-3 rounded-3xl bg-muted p-6">
              <p className="text-base">{textes.verrouReponses}</p>
              <Link
                href={`/connexion?suivant=${encodeURIComponent(cheminQuestion)}`}
                className={cn(buttonVariants(), "h-11 px-5 text-base font-semibold")}
              >
                {textesSocial.espace.seConnecterPourLire}
              </Link>
            </div>
          )}
        </section>

        {verifie ? (
          <AnswerForm institutionId={institutionId} questionId={question.id} />
        ) : utilisateur ? (
          <p className="rounded-2xl border border-border p-5 text-base text-muted-foreground">{textes.reserveVerifies}</p>
        ) : null}

        <RealtimeRefresh table="answers" filtre={`question_id=eq.${question.id}`} />
      </div>
    </>
  );
}

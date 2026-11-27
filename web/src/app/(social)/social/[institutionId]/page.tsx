import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { FicheOnglets } from "@/components/etablissement/fiche-onglets";
import { buttonVariants } from "@/components/ui/button";
import { getCurrentUser } from "@/features/social";
import { OngletCanal } from "@/features/social/components/onglet-canal";
import { QuestionCard } from "@/features/social/components/question-card";
import { QuestionForm } from "@/features/social/components/question-form";
import { RealtimeRefresh } from "@/features/social/components/realtime-refresh";
import { SocialSubTabs, type SousOnglet } from "@/features/social/components/social-sub-tabs";
import { getBadges, isVerifiedFor } from "@/features/social/lib/badges";
import { QUESTIONS_SANS_COMPTE, getEspace, listQuestions } from "@/features/social/lib/questions";
import { textesSocial } from "@/features/social/textes";
import { cn } from "@/lib/utils";

const textes = textesSocial.espace;

function premier(valeur: string | string[] | undefined): string | undefined {
  return Array.isArray(valeur) ? valeur[0] : valeur;
}

export async function generateMetadata({ params }: PageProps<"/social/[institutionId]">): Promise<Metadata> {
  const { institutionId } = await params;
  const espace = await getEspace(decodeURIComponent(institutionId));
  return espace ? { title: textes.titre(espace.shortName ?? espace.name) } : {};
}

/** Onglet Social d'un établissement : FAQ, Questions-Réponses (par défaut) et Canal. */
export default async function SocialPage({ params, searchParams }: PageProps<"/social/[institutionId]">) {
  const [{ institutionId: brut }, recherche] = await Promise.all([params, searchParams]);
  const institutionId = decodeURIComponent(brut);
  const espace = await getEspace(institutionId);
  if (!espace) notFound();

  const ongletDemande = premier(recherche.onglet);
  const onglet: SousOnglet = ongletDemande === "faq" || ongletDemande === "canal" ? ongletDemande : "questions";
  const formationDemandee = premier(recherche.formation);
  const formation = espace.formations.find((f) => f.id === formationDemandee);

  const utilisateur = await getCurrentUser();
  const chemin = `/social/${encodeURIComponent(espace.id)}`;
  const verifie = utilisateur?.profileComplete ? await isVerifiedFor(utilisateur.id, espace.id) : false;

  return (
    <>
      <FicheOnglets id={espace.id} actif="social" nombreFormations={espace.programCount} />
      <div className="mx-auto flex w-full max-w-3xl flex-col gap-8 px-4 py-10 sm:px-6 md:py-12">
        <header className="flex flex-col gap-3">
          <h1 className="text-3xl md:text-4xl">{espace.name}</h1>
          <p className="text-lg text-muted-foreground">{textes.intro}</p>
          {verifie && (
            <Link
              href={`${chemin}/avis`}
              className={cn(buttonVariants({ variant: "outline" }), "h-11 self-start px-5 text-base font-semibold")}
            >
              {textesSocial.avis.donnerAvis}
            </Link>
          )}
        </header>

        <SocialSubTabs institutionId={espace.id} actif={onglet} />

        {onglet === "faq" && <p className="text-base text-muted-foreground">{textes.faqBientot}</p>}
        {onglet === "canal" && (
          <OngletCanal
            institutionId={espace.id}
            chemin={chemin}
            utilisateurId={utilisateur?.id ?? null}
            profilComplet={Boolean(utilisateur?.profileComplete)}
          />
        )}
        {onglet === "questions" && (
          <OngletQuestions
            institutionId={espace.id}
            formations={espace.formations}
            formation={formation}
            chemin={chemin}
            connecte={Boolean(utilisateur)}
            profilComplet={Boolean(utilisateur?.profileComplete)}
          />
        )}
      </div>
    </>
  );
}

async function OngletQuestions({
  institutionId,
  formations,
  formation,
  chemin,
  connecte,
  profilComplet,
}: {
  institutionId: string;
  formations: { id: string; name: string }[];
  formation?: { id: string; name: string };
  chemin: string;
  connecte: boolean;
  profilComplet: boolean;
}) {
  const textesQuestion = textesSocial.question;
  // Sans compte, on montre quelques questions seulement (D-EQ-05).
  const { questions, total } = await listQuestions(institutionId, {
    programId: formation?.id,
    limit: connecte ? 100 : QUESTIONS_SANS_COMPTE,
  });
  const badges = await getBadges(questions.map((q) => q.authorId), institutionId);
  const retour = encodeURIComponent(formation ? `${chemin}?formation=${formation.id}` : chemin);

  return (
    <section className="flex flex-col gap-6">
      {profilComplet ? (
        <QuestionForm institutionId={institutionId} formations={formations} formationParDefaut={formation?.id} />
      ) : (
        <Link
          href={connecte ? `/profil?suivant=${retour}` : `/connexion?suivant=${retour}`}
          className={cn(buttonVariants(), "h-11 self-start px-5 text-base font-semibold")}
        >
          {connecte ? textesQuestion.finirProfil : textesQuestion.poserConnexion}
        </Link>
      )}

      {formation && (
        <p className="text-base">
          {formation.name} ·{" "}
          <Link href={chemin} className="font-semibold text-primary underline-offset-4 hover:underline">
            {textesQuestion.retourListe}
          </Link>
        </p>
      )}

      {questions.length === 0 ? (
        <p className="text-base text-muted-foreground">{textes.aucuneQuestion}</p>
      ) : (
        <ul className="flex flex-col gap-4">
          {questions.map((question) => (
            <QuestionCard
              key={question.id}
              question={question}
              badge={badges.get(question.authorId) ?? { kind: "candidate", isDemo: false }}
              href={`${chemin}/questions/${question.id}`}
            />
          ))}
        </ul>
      )}

      {!connecte && total > questions.length && (
        <div className="flex flex-col items-start gap-3 rounded-3xl bg-muted p-6">
          <p className="text-base">{textes.verrouListe(total - questions.length)}</p>
          <Link
            href={`/connexion?suivant=${retour}`}
            className={cn(buttonVariants(), "h-11 px-5 text-base font-semibold")}
          >
            {textes.seConnecterPourLire}
          </Link>
        </div>
      )}

      <RealtimeRefresh table="questions" filtre={`institution_id=eq.${institutionId}`} />
    </section>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { FicheOnglets } from "@/components/etablissement/fiche-onglets";
import { buttonVariants } from "@/components/ui/button";
import { getCurrentUser } from "@/features/social";
import { OngletCanal } from "@/features/social/components/onglet-canal";
import { OngletFaq } from "@/features/social/components/onglet-faq";
import { SocialSubTabs, type SousOnglet } from "@/features/social/components/social-sub-tabs";
import { isVerifiedFor } from "@/features/social/lib/badges";
import { ONGLET_QUESTIONS_ELEVES } from "@/features/social/lib/faq";
import { estMajeur } from "@/features/social/lib/messages";
import { getEspace, type TriQuestions } from "@/features/social/lib/questions";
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

/** Onglet Social d'un établissement : FAQ (par défaut, avec les questions des élèves) et Canal (D-SOC-06). */
export default async function SocialPage({ params, searchParams }: PageProps<"/social/[institutionId]">) {
  const [{ institutionId: brut }, recherche] = await Promise.all([params, searchParams]);
  const institutionId = decodeURIComponent(brut);
  const espace = await getEspace(institutionId);
  if (!espace) notFound();

  const ongletDemande = premier(recherche.onglet);
  const onglet: SousOnglet = ongletDemande === "canal" ? "canal" : "faq";
  // Ancien onglet Questions-Réponses (liens déjà partagés) : il ouvre « Questions des élèves ».
  const faqDemandee = ongletDemande === "questions" ? ONGLET_QUESTIONS_ELEVES : premier(recherche.faq);
  const formationDemandee = premier(recherche.formation);
  const tri: TriQuestions = premier(recherche.tri) === "recentes" ? "recentes" : "utiles";

  const utilisateur = await getCurrentUser();
  const chemin = `/social/${encodeURIComponent(espace.id)}`;
  const profilComplet = Boolean(utilisateur?.profileComplete);
  const [verifie, majeur] = await Promise.all([
    utilisateur && profilComplet ? isVerifiedFor(utilisateur.id, espace.id) : Promise.resolve(false),
    profilComplet ? estMajeur() : Promise.resolve(false),
  ]);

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

        {onglet === "faq" ? (
          <OngletFaq
            institutionId={espace.id}
            chemin={chemin}
            ongletDemande={faqDemandee}
            formationDemandee={espace.formations.some((f) => f.id === formationDemandee) ? formationDemandee : undefined}
            formations={espace.formations}
            tri={tri}
            lecteur={{ utilisateurId: utilisateur?.id ?? null, profilComplet, verifie, majeur }}
          />
        ) : (
          <OngletCanal
            institutionId={espace.id}
            chemin={chemin}
            utilisateurId={utilisateur?.id ?? null}
            profilComplet={profilComplet}
          />
        )}
      </div>
    </>
  );
}

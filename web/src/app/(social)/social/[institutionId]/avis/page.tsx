import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { FicheOnglets } from "@/components/etablissement/fiche-onglets";
import { buttonVariants } from "@/components/ui/button";
import { getCurrentUser } from "@/features/social";
import { supprimerAvis } from "@/features/social/actions";
import { ConfirmDeleteButton } from "@/features/social/components/confirm-delete-button";
import { ReviewForm } from "@/features/social/components/review-form";
import { ReviewsList } from "@/features/social/components/reviews-list";
import { ReviewsSummary } from "@/features/social/components/reviews-summary";
import { isVerifiedFor } from "@/features/social/lib/badges";
import { getEspace } from "@/features/social/lib/questions";
import { getMonAvis } from "@/features/social/lib/reviews";
import { textesSocial } from "@/features/social/textes";
import { cn } from "@/lib/utils";

const textes = textesSocial.avis;

export async function generateMetadata({ params }: PageProps<"/social/[institutionId]/avis">): Promise<Metadata> {
  const { institutionId } = await params;
  const espace = await getEspace(decodeURIComponent(institutionId));
  return espace ? { title: textes.titrePage(espace.shortName ?? espace.name) } : {};
}

/** Donner, modifier ou supprimer son avis sur un établissement (étudiants vérifiés). */
export default async function AvisPage({ params }: PageProps<"/social/[institutionId]/avis">) {
  const { institutionId: brut } = await params;
  const institutionId = decodeURIComponent(brut);
  const [espace, utilisateur] = await Promise.all([getEspace(institutionId), getCurrentUser()]);
  if (!espace) notFound();

  const chemin = `/social/${encodeURIComponent(espace.id)}`;
  const verifie = utilisateur?.profileComplete ? await isVerifiedFor(utilisateur.id, espace.id) : false;
  const monAvis = verifie ? await getMonAvis(espace.id) : null;

  return (
    <>
      <FicheOnglets id={espace.id} actif="social" nombreFormations={espace.programCount} />
      <div className="mx-auto flex w-full max-w-3xl flex-col gap-8 px-4 py-10 sm:px-6 md:py-12">
        <Link href={chemin} className="self-start text-base font-semibold text-primary underline-offset-4 hover:underline">
          ← {textes.retourSocial}
        </Link>
        <header className="flex flex-col gap-3">
          <h1 className="text-3xl md:text-4xl">{textes.titrePage(espace.shortName ?? espace.name)}</h1>
          <p className="text-lg text-muted-foreground">{textes.introPage}</p>
        </header>

        <ReviewsSummary institutionId={espace.id} />
        <ReviewsList institutionId={espace.id} limit={20} chemin={`${chemin}/avis`} avecLienAvis={false} />

        {verifie ? (
          <section className="flex flex-col gap-4">
            <h2 className="text-xl">{monAvis ? textes.modifierAvis : textes.tonAvis}</h2>
            <ReviewForm institutionId={espace.id} avis={monAvis ?? undefined} />
            {monAvis && (
              <ConfirmDeleteButton
                action={supprimerAvis.bind(null, espace.id)}
                libelle={textes.supprimer}
                confirmation={textes.confirmerSuppression}
              />
            )}
          </section>
        ) : utilisateur ? (
          <p className="rounded-2xl border border-border p-5 text-base text-muted-foreground">{textes.reserveVerifies}</p>
        ) : (
          <Link
            href={`/connexion?suivant=${encodeURIComponent(`${chemin}/avis`)}`}
            className={cn(buttonVariants(), "h-11 self-start px-5 text-base font-semibold")}
          >
            {textes.seConnecter}
          </Link>
        )}
      </div>
    </>
  );
}

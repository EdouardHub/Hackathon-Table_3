import type { Metadata } from "next";
import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import { OngletsSoulignes } from "@/components/navigation/onglets";
import { Button } from "@/components/ui/button";
import { getCurrentUser } from "@/features/social";
import { seDeconnecter } from "@/features/social/actions";
import { PasswordPanel } from "@/features/social/components/password-panel";
import { PhotoUpload } from "@/features/social/components/photo-upload";
import { ProfileCard } from "@/features/social/components/profile-card";
import { AvatarForm, InfosForm } from "@/features/social/components/profile-details-form";
import { ProfileForm } from "@/features/social/components/profile-form";
import { VerificationPanel } from "@/features/social/components/verification-panel";
import { getOwnEmail, getOwnVerifiedInstitutionName } from "@/features/social/lib/current-user";
import { cheminDeRetour } from "@/features/social/lib/profil";
import { getMonProfil } from "@/features/social/lib/profil-public";
import { textesSocial } from "@/features/social/textes";

const textes = textesSocial.profil;
const textesDetails = textesSocial.profilDetails;

export const metadata: Metadata = { title: textes.titre };

const ONGLETS = ["public", "apparence", "compte"] as const;
type Onglet = (typeof ONGLETS)[number];

function premier(valeur: string | string[] | undefined) {
  return Array.isArray(valeur) ? valeur[0] : valeur;
}

/** Une case du tableau de bord : bordure fine, titre court (absent si le contenu a déjà sa légende). */
function Case({ titre, children }: { titre?: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-4 rounded-2xl border border-border p-6">
      {titre && <h2 className="text-xl">{titre}</h2>}
      {children}
    </section>
  );
}

/**
 * « Mon profil » : à gauche, la carte qui montre tout le profil d'un coup d'œil ;
 * à droite, les réglages répartis en trois onglets (l'URL garde l'onglet).
 * Avant le profil : le formulaire de création, seul.
 */
export default async function ProfilPage({ searchParams }: PageProps<"/profil">) {
  const params = await searchParams;
  const suivant = cheminDeRetour(premier(params.suivant), "");
  const ongletBrut = premier(params.onglet);
  const onglet: Onglet = (ONGLETS as readonly string[]).includes(ongletBrut ?? "") ? (ongletBrut as Onglet) : "public";

  const utilisateur = await getCurrentUser();
  if (!utilisateur) redirect("/connexion?suivant=/profil");

  const email = await getOwnEmail();

  // Création du profil (juste après le premier lien de connexion) : une seule chose à faire.
  if (!utilisateur.profileComplete || !utilisateur.pseudo) {
    return (
      <div className="mx-auto flex w-full max-w-lg flex-col gap-6 px-4 py-10 sm:px-6 md:py-12">
        <div className="flex flex-col gap-3">
          <h1 className="text-4xl">{textes.titreCreation}</h1>
          <p className="text-lg text-muted-foreground">{textes.introCreation}</p>
        </div>
        <ProfileForm existe={false} suivant={suivant || "/"} />
      </div>
    );
  }

  const [profil, etablissementVerifie] = await Promise.all([getMonProfil(), getOwnVerifiedInstitutionName()]);
  if (!profil) redirect("/connexion?suivant=/profil");
  const pseudo = utilisateur.pseudo;

  const onglets = ONGLETS.map((cle) => ({
    cle,
    libelle: textesDetails.onglets[cle],
    href: cle === "public" ? "/profil" : `/profil?onglet=${cle}`,
    actif: onglet === cle,
  }));

  return (
    <div className="mx-auto grid w-full max-w-6xl items-start gap-8 px-4 py-6 sm:px-6 md:py-8 lg:grid-cols-[22rem_minmax(0,1fr)]">
      <aside className="flex flex-col gap-4 lg:sticky lg:top-24">
        <ProfileCard pseudo={pseudo} profil={profil} etablissementVerifie={etablissementVerifie} email={email} />
        <form action={seDeconnecter}>
          <Button type="submit" variant="outline" className="h-11 px-5 text-base">
            {textes.seDeconnecter}
          </Button>
        </form>
      </aside>

      <div className="flex min-w-0 flex-col gap-6">
        <div className="flex flex-col gap-4">
          <h1 className="text-3xl md:text-4xl">{textes.titre}</h1>
          <OngletsSoulignes label={textesDetails.onglets.label} elements={onglets} />
        </div>

        {!profil.basePrete && onglet !== "compte" && (
          <p role="status" className="rounded-2xl border border-dashed border-border p-4 text-base text-muted-foreground">
            {textesDetails.basePasPrete}
          </p>
        )}

        {onglet === "public" && (
          <Case titre={textesDetails.titre}>
            <p className="-mt-2 text-base text-muted-foreground">{textesDetails.intro}</p>
            <InfosForm niveau={profil.niveau} ville={profil.ville} interets={profil.interets} bio={profil.bio} />
          </Case>
        )}

        {onglet === "apparence" && (
          <div className="grid gap-6 xl:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
            <Case titre={textesDetails.photoTitre}>
              {profil.photoAutorisee ? (
                <PhotoUpload userId={utilisateur.id} pseudo={pseudo} avatar={profil.avatar} />
              ) : (
                <p className="text-base text-muted-foreground">{textesDetails.photoReservee}</p>
              )}
            </Case>
            <Case>
              <AvatarForm pseudo={pseudo} couleur={profil.avatar.couleur} icone={profil.avatar.icone} />
            </Case>
          </div>
        )}

        {onglet === "compte" && (
          <div className="grid gap-6 xl:grid-cols-2">
            <div className="flex flex-col gap-6">
              <Case titre={textesDetails.pseudoTitre}>
                <ProfileForm pseudo={pseudo} existe suivant="" />
              </Case>
              <VerificationPanel etablissementVerifie={etablissementVerifie} />
            </div>
            <PasswordPanel email={email} />
          </div>
        )}
      </div>
    </div>
  );
}

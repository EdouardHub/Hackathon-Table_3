import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Button } from "@/components/ui/button";
import { getCurrentUser } from "@/features/social";
import { seDeconnecter } from "@/features/social/actions";
import { PasswordPanel } from "@/features/social/components/password-panel";
import { PhotoUpload } from "@/features/social/components/photo-upload";
import { ProfileDetailsForm } from "@/features/social/components/profile-details-form";
import { getMonProfil } from "@/features/social/lib/profil-public";
import { ProfileForm } from "@/features/social/components/profile-form";
import { VerificationPanel } from "@/features/social/components/verification-panel";
import { getOwnEmail, getOwnVerifiedInstitutionName } from "@/features/social/lib/current-user";
import { cheminDeRetour } from "@/features/social/lib/profil";
import { textesSocial } from "@/features/social/textes";

const textes = textesSocial.profil;

export const metadata: Metadata = { title: textes.titre };

const textesDetails = textesSocial.profilDetails;

/** Photo (étudiants vérifiés), avatar dessiné et infos facultatives (C6 v2). */
async function ProfilPublic({ userId, pseudo }: { userId: string; pseudo: string }) {
  const profil = await getMonProfil();
  if (!profil) return null;

  if (!profil.basePrete) {
    return (
      <section className="flex flex-col gap-3">
        <h2 className="text-2xl">{textesDetails.titre}</h2>
        <p className="rounded-2xl border border-dashed border-border p-5 text-base text-muted-foreground">
          {textesDetails.basePasPrete}
        </p>
      </section>
    );
  }

  return (
    <>
      <section className="flex flex-col gap-4">
        <h2 className="text-2xl">{textesDetails.photoTitre}</h2>
        {profil.photoAutorisee ? (
          <PhotoUpload userId={userId} pseudo={pseudo} avatar={profil.avatar} />
        ) : (
          <p className="text-base text-muted-foreground">{textesDetails.photoReservee}</p>
        )}
      </section>

      <section className="flex flex-col gap-4">
        <div className="flex flex-col gap-2">
          <h2 className="text-2xl">{textesDetails.titre}</h2>
          <p className="text-base text-muted-foreground">{textesDetails.intro}</p>
        </div>
        <ProfileDetailsForm
          pseudo={pseudo}
          couleur={profil.avatar.couleur}
          icone={profil.avatar.icone}
          niveau={profil.niveau}
          ville={profil.ville}
          interets={profil.interets}
          bio={profil.bio}
        />
      </section>
    </>
  );
}

/** Création du profil après le premier lien de connexion, puis page « Mon profil ». */
export default async function ProfilPage({ searchParams }: PageProps<"/profil">) {
  const { suivant: suivantBrut } = await searchParams;
  const suivant = cheminDeRetour(Array.isArray(suivantBrut) ? suivantBrut[0] : suivantBrut, "");

  const utilisateur = await getCurrentUser();
  if (!utilisateur) redirect("/connexion?suivant=/profil");

  const email = await getOwnEmail();
  const existe = utilisateur.profileComplete;

  return (
    <div className="mx-auto flex w-full max-w-lg flex-col gap-10 px-4 py-12 sm:px-6 md:py-16">
      <section className="flex flex-col gap-6">
        <div className="flex flex-col gap-3">
          <h1 className="text-4xl">{existe ? textes.titre : textes.titreCreation}</h1>
          <p className="text-lg text-muted-foreground">{existe ? email && textes.connecteAvec(email) : textes.introCreation}</p>
        </div>
        {/* Création : retour vers la page d'origine (accueil par défaut). Modification : on reste ici. */}
        <ProfileForm pseudo={utilisateur.pseudo ?? undefined} existe={existe} suivant={existe ? "" : suivant || "/"} />
      </section>

      {existe && utilisateur.pseudo && <ProfilPublic userId={utilisateur.id} pseudo={utilisateur.pseudo} />}

      {existe && <VerificationPanel etablissementVerifie={await getOwnVerifiedInstitutionName()} />}

      {existe && <PasswordPanel email={email} />}

      <form action={seDeconnecter}>
        <Button type="submit" variant="outline" className="h-11 px-5 text-base">
          {textes.seDeconnecter}
        </Button>
      </form>
    </div>
  );
}

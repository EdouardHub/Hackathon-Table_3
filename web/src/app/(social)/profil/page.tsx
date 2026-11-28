import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Button, buttonVariants } from "@/components/ui/button";
import { getCurrentUser } from "@/features/social";
import { seDeconnecter } from "@/features/social/actions";
import { AvatarPanel } from "@/features/social/components/avatar-panel";
import { MonCursus } from "@/features/social/components/mon-cursus";
import { PasswordPanel } from "@/features/social/components/password-panel";
import { ProfileForm } from "@/features/social/components/profile-form";
import { VerificationPanel } from "@/features/social/components/verification-panel";
import { getOwnEmail, getOwnVerifiedInstitutionName, peutMettrePhoto } from "@/features/social/lib/current-user";
import { estModerateur } from "@/features/social/lib/moderation";
import { cheminDeRetour } from "@/features/social/lib/profil";
import { textesSocial } from "@/features/social/textes";
import { cn } from "@/lib/utils";

const textes = textesSocial.profil;

export const metadata: Metadata = { title: textes.titre };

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

      {existe && utilisateur.pseudo && (
        <AvatarPanel
          userId={utilisateur.id}
          pseudo={utilisateur.pseudo}
          couleur={utilisateur.avatar.couleur}
          icone={utilisateur.avatar.icone}
          photoUrl={utilisateur.avatar.photoUrl ?? null}
          peutMettrePhoto={peutMettrePhoto(utilisateur)}
        />
      )}

      {existe && <VerificationPanel etablissementVerifie={await getOwnVerifiedInstitutionName()} />}

      {existe && <MonCursus />}

      {existe && <PasswordPanel email={email} />}

      {existe && (await estModerateur()) && (
        <Link href="/moderation" className={cn(buttonVariants({ variant: "outline" }), "h-11 self-start px-5 text-base")}>
          {textesSocial.moderation.lien}
        </Link>
      )}

      <form action={seDeconnecter}>
        <Button type="submit" variant="outline" className="h-11 px-5 text-base">
          {textes.seDeconnecter}
        </Button>
      </form>
    </div>
  );
}

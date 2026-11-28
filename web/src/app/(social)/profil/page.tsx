import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import { OngletsSoulignes } from "@/components/navigation/onglets";
import { Button, buttonVariants } from "@/components/ui/button";
import { getCurrentUser } from "@/features/social";
import { seDeconnecter } from "@/features/social/actions";
import { AvatarPanel } from "@/features/social/components/avatar-panel";
import { MonCursus } from "@/features/social/components/mon-cursus";
import { PasswordPanel } from "@/features/social/components/password-panel";
import { ProfileCard, texteBadgeProfil } from "@/features/social/components/profile-card";
import { ProfileForm } from "@/features/social/components/profile-form";
import { ProfileInfosForm } from "@/features/social/components/profile-infos-form";
import { VerificationPanel } from "@/features/social/components/verification-panel";
import { getOwnEmail, getOwnVerifiedInstitutionName, peutMettrePhoto } from "@/features/social/lib/current-user";
import { cheminDeRetour } from "@/features/social/lib/profil";
import { estModerateur } from "@/features/social/lib/moderation";
import { getMesInfos, getMonNombreReponses, getResumeCursus } from "@/features/social/lib/profil-infos";
import { textesSocial } from "@/features/social/textes";
import { cn } from "@/lib/utils";

const textes = textesSocial.profil;
const textesInfos = textesSocial.profilInfos;

export const metadata: Metadata = { title: textes.titre };

const ONGLETS = ["public", "cursus", "apparence", "compte"] as const;
type Onglet = (typeof ONGLETS)[number];

function premier(valeur: string | string[] | undefined) {
  return Array.isArray(valeur) ? valeur[0] : valeur;
}

/** Une section de réglages (maquette B) : pas de cadre, un filet au-dessus et un titre court. */
function Case({ titre, children }: { titre: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-4 border-t border-border pt-6">
      <h2 className="text-xl">{titre}</h2>
      {children}
    </section>
  );
}

/**
 * « Mon profil » en tableau de bord (demande de Milyan : tout voir sans défiler).
 * À gauche, la carte du profil tel que le voient les autres ; à droite, les réglages
 * en trois onglets (l'URL garde l'onglet). Avant le profil : le formulaire de création, seul.
 */
export default async function ProfilPage({ searchParams }: PageProps<"/profil">) {
  const params = await searchParams;
  const suivant = cheminDeRetour(premier(params.suivant), "");
  const ongletBrut = premier(params.onglet) ?? "";
  const onglet: Onglet = (ONGLETS as readonly string[]).includes(ongletBrut) ? (ongletBrut as Onglet) : "public";

  const utilisateur = await getCurrentUser();
  if (!utilisateur) redirect("/connexion?suivant=/profil");

  // Création du profil (juste après le premier lien de connexion) : une seule chose à faire.
  if (!utilisateur.profileComplete || !utilisateur.pseudo) {
    return (
      <div className="mx-auto flex w-full max-w-lg flex-col gap-6 px-4 py-10 sm:px-6 md:py-12">
        <div className="flex flex-col gap-3">
          <h1 className="text-4xl">{textes.titreCreation}</h1>
          <p className="text-lg text-muted-foreground">{textes.introCreation}</p>
        </div>
        {/* Retour vers la page d'origine (accueil par défaut). */}
        <ProfileForm existe={false} suivant={suivant || "/"} />
      </div>
    );
  }

  const [email, infos, etablissementVerifie, cursus, moderateur, nombreReponses] = await Promise.all([
    getOwnEmail(),
    getMesInfos(),
    getOwnVerifiedInstitutionName(),
    getResumeCursus(),
    estModerateur(),
    getMonNombreReponses(),
  ]);
  const pseudo = utilisateur.pseudo;
  const mesInfos = infos ?? { niveau: null, interets: [], bio: null, basePrete: false };

  const onglets = ONGLETS.map((cle) => ({
    cle,
    libelle: textesInfos.onglets[cle],
    href: cle === "public" ? "/profil" : `/profil?onglet=${cle}`,
    actif: onglet === cle,
  }));

  return (
    <div className="mx-auto grid w-full max-w-6xl items-start gap-8 px-4 py-6 sm:px-6 md:py-8 lg:grid-cols-[22rem_minmax(0,1fr)]">
      <aside className="flex flex-col gap-4 lg:sticky lg:top-24">
        <ProfileCard
          pseudo={pseudo}
          avatar={utilisateur.avatar}
          infos={mesInfos}
          etablissementVerifie={etablissementVerifie}
          cursus={cursus}
          nombreReponses={nombreReponses}
          email={email}
          userId={utilisateur.id}
          mineur={utilisateur.isAdult === false}
        />
        <form action={seDeconnecter}>
          <Button type="submit" variant="outline" className="h-11 px-5 text-base">
            {textes.seDeconnecter}
          </Button>
        </form>
        {moderateur && (
          <Link href="/moderation" className={cn(buttonVariants({ variant: "outline" }), "h-11 self-start px-5 text-base")}>
            {textesSocial.moderation.lien}
          </Link>
        )}
      </aside>

      <div className="flex min-w-0 flex-col gap-6">
        <div className="flex flex-col gap-4">
          <h1 className="text-3xl md:text-4xl">{textes.titre}</h1>
          <OngletsSoulignes label={textesInfos.onglets.label} elements={onglets} />
        </div>

        {onglet === "public" && (
          <>
            {!mesInfos.basePrete && (
              <p role="status" className="rounded-2xl border border-dashed border-border p-4 text-base text-muted-foreground">
                {textesInfos.basePasPrete}
              </p>
            )}
            <p className="-mt-2 text-base text-muted-foreground">{textesInfos.intro}</p>
            <ProfileInfosForm
              niveau={mesInfos.niveau}
              interets={mesInfos.interets}
              bio={mesInfos.bio}
              badge={texteBadgeProfil(cursus, etablissementVerifie)}
            />
          </>
        )}

        {onglet === "cursus" && (
          <div className="flex flex-col gap-6">
            {/* Cursus déclaré (formation, niveau, promo), codé par social (PR #135, C6 v2.1). */}
            <MonCursus />
          </div>
        )}

        {onglet === "apparence" && (
          <AvatarPanel
            userId={utilisateur.id}
            pseudo={pseudo}
            couleur={utilisateur.avatar.couleur}
            icone={utilisateur.avatar.icone}
            photoUrl={utilisateur.avatar.photoUrl ?? null}
            peutMettrePhoto={peutMettrePhoto(utilisateur)}
          />
        )}

        {onglet === "compte" && (
          <div className="grid gap-6 xl:grid-cols-2">
            <div className="flex flex-col gap-6">
              <Case titre={textesInfos.pseudoTitre}>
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

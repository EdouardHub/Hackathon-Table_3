import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/features/social";
import { LoginForm } from "@/features/social/components/login-form";
import { cheminDeRetour } from "@/features/social/lib/profil";
import { textesSocial } from "@/features/social/textes";

const textes = textesSocial.connexion;

export const metadata: Metadata = { title: textes.titre };

/**
 * Connexion par e-mail et mot de passe, ou par lien (première connexion, mot de passe oublié).
 * `?suivant=` : page où revenir ; `?erreur=lien` : lien invalide ;
 * `?mode=inscription` : ouvre directement la création de compte (lien par e-mail, C9).
 */
export default async function ConnexionPage({ searchParams }: PageProps<"/connexion">) {
  const { suivant: suivantBrut, erreur, mode } = await searchParams;
  const inscription = mode === "inscription";
  const suivant = cheminDeRetour(Array.isArray(suivantBrut) ? suivantBrut[0] : suivantBrut);

  const utilisateur = await getCurrentUser();
  if (utilisateur?.profileComplete) redirect(suivant);
  if (utilisateur) redirect(`/profil?suivant=${encodeURIComponent(suivant)}`);

  return (
    <div className="mx-auto flex w-full max-w-lg flex-col gap-6 px-4 py-12 sm:px-6 md:py-16">
      <h1 className="text-4xl">{inscription ? textes.titreInscription : textes.titre}</h1>
      {/* Le texte d'introduction dépend du mode (mot de passe ou lien) : il est dans LoginForm. */}
      <LoginForm
        suivant={suivant}
        erreurInitiale={erreur === "lien" ? textes.erreurLien : undefined}
        modeInitial={inscription ? "lien" : "motdepasse"}
      />
    </div>
  );
}

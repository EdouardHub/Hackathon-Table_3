import { BadgeCheckIcon, MessagesSquareIcon, ShieldCheckIcon } from "lucide-react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/features/social";
import { LoginForm } from "@/features/social/components/login-form";
import { cheminDeRetour } from "@/features/social/lib/profil";
import { textesSocial } from "@/features/social/textes";

const textes = textesSocial.connexion;
const ICONES = [BadgeCheckIcon, MessagesSquareIcon, ShieldCheckIcon];

export const metadata: Metadata = { title: textes.titre };

/**
 * Connexion par e-mail et mot de passe, ou par lien (première connexion, mot de passe oublié).
 * `?suivant=` : page où revenir ; `?erreur=lien` : lien invalide.
 * Mise en page : formulaire dans une carte, et à côté ce que le compte apporte (web/DESIGN.md).
 */
export default async function ConnexionPage({ searchParams }: PageProps<"/connexion">) {
  const { suivant: suivantBrut, erreur } = await searchParams;
  const suivant = cheminDeRetour(Array.isArray(suivantBrut) ? suivantBrut[0] : suivantBrut);

  const utilisateur = await getCurrentUser();
  if (utilisateur?.profileComplete) redirect(suivant);
  if (utilisateur) redirect(`/profil?suivant=${encodeURIComponent(suivant)}`);

  return (
    <div className="mx-auto grid w-full max-w-5xl items-start gap-8 px-4 py-10 sm:px-6 md:py-16 lg:grid-cols-[minmax(0,28rem)_minmax(0,1fr)] lg:gap-12">
      <section className="rounded-3xl border border-border bg-background p-6 sm:p-8">
        {/* Le titre et l'introduction dépendent du mode (mot de passe ou lien) : ils sont dans LoginForm. */}
        <LoginForm suivant={suivant} erreurInitiale={erreur === "lien" ? textes.erreurLien : undefined} />
      </section>

      <aside className="rounded-3xl bg-muted p-6 sm:p-8 lg:mt-0">
        <h2 className="text-2xl leading-tight text-pretty">{textes.panneau.titre}</h2>
        <ul className="mt-6 flex flex-col gap-5">
          {textes.panneau.points.map((point, i) => {
            const Icone = ICONES[i % ICONES.length];
            return (
              <li key={point.titre} className="flex gap-4">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-background text-primary">
                  <Icone aria-hidden className="size-5" />
                </span>
                <span>
                  <span className="block font-semibold text-foreground">{point.titre}</span>
                  <span className="mt-0.5 block text-sm text-pretty text-muted-foreground">{point.texte}</span>
                </span>
              </li>
            );
          })}
        </ul>
      </aside>
    </div>
  );
}

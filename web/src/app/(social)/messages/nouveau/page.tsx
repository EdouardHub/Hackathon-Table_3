import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/features/social";
import { demanderContact } from "@/features/social/actions";
import { ContactRequestForm } from "@/features/social/components/contact-request-form";
import { Signature } from "@/features/social/components/question-card";
import { lireProfilsPublics, type ProfilPublic } from "@/features/social/lib/avatars";
import { getBadges, type Badge } from "@/features/social/lib/badges";
import { estMajeur, quotaDemandes } from "@/features/social/lib/messages";
import { getEspace } from "@/features/social/lib/questions";
import { textesSocial } from "@/features/social/textes";
import { createClient } from "@/lib/supabase/server";

const textes = textesSocial.messages;
const dateLibre = new Intl.DateTimeFormat("fr-FR", {
  weekday: "long",
  day: "numeric",
  month: "long",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "Europe/Paris",
});

export const metadata: Metadata = { title: textes.titre };

function premier(valeur: string | string[] | undefined): string {
  return (Array.isArray(valeur) ? valeur[0] : valeur) ?? "";
}

/** Demande de contact : un candidat écrit à un étudiant vérifié (`?a=<utilisateur>&etablissement=<id>`). */
export default async function NouvelleDemandePage({ searchParams }: PageProps<"/messages/nouveau">) {
  const recherche = await searchParams;
  const destinataireId = premier(recherche.a);
  const institutionId = premier(recherche.etablissement);
  const chemin = `/messages/nouveau?a=${encodeURIComponent(destinataireId)}&etablissement=${encodeURIComponent(institutionId)}`;

  const utilisateur = await getCurrentUser();
  if (!utilisateur) redirect(`/connexion?suivant=${encodeURIComponent(chemin)}`);
  if (!utilisateur.profileComplete) redirect(`/profil?suivant=${encodeURIComponent(chemin)}`);

  const valide = /^[0-9a-f-]{36}$/i.test(destinataireId) && destinataireId !== utilisateur.id;
  const [majeur, quota, espace, profils, badges] = await Promise.all([
    estMajeur(),
    quotaDemandes(utilisateur.id),
    valide ? getEspace(institutionId) : Promise.resolve(null),
    valide ? lireProfilsPublics(await createClient(), [destinataireId]) : Promise.resolve(new Map<string, ProfilPublic>()),
    valide ? getBadges([destinataireId, utilisateur.id], institutionId) : Promise.resolve(new Map<string, Badge>()),
  ]);
  const destinataire = profils.get(destinataireId);
  const badge = badges.get(destinataireId);
  // L'appli ne propose ce lien que vers un étudiant vérifié, depuis un compte candidat ; la base revérifie.
  const possible = Boolean(espace && destinataire && badge?.kind === "verified" && badges.get(utilisateur.id)?.kind !== "verified");

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-6 px-4 py-10 sm:px-6 md:py-12">
      <Link href="/messages" className="self-start text-base font-semibold text-primary underline-offset-4 hover:underline">
        ← {textes.retour}
      </Link>
      {!majeur ? (
        <p className="text-lg">{textes.reserveMajeurs}</p>
      ) : !possible || !destinataire || !badge || !espace ? (
        <p className="text-lg">{textes.erreurIndisponible}</p>
      ) : (
        <>
          <header className="flex flex-col gap-3">
            <h1 className="text-3xl md:text-4xl">{textes.nouvelleTitre(destinataire.pseudo)}</h1>
            <Signature pseudo={destinataire.pseudo} userId={destinataireId} avatar={destinataire.avatar} badge={badge} />
            <p className="text-base text-muted-foreground">{textes.etablissement(espace.shortName ?? espace.name)}</p>
            <p className="text-lg text-muted-foreground">{textes.nouvelleIntro}</p>
          </header>
          {quota.restantes > 0 ? (
            <>
              <p className="text-sm text-muted-foreground">{textes.quotaRestant(quota.restantes)}</p>
              <ContactRequestForm action={demanderContact.bind(null, espace.id, destinataireId)} />
            </>
          ) : (
            <p role="status" className="text-lg text-pretty">
              {quota.bloque === "semaine" && quota.libreLe
                ? textes.quotaSemaineAtteint(dateLibre.format(new Date(quota.libreLe)))
                : textes.erreurQuota}
            </p>
          )}
        </>
      )}
    </div>
  );
}

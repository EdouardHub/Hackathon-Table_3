import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Avatar } from "@/components/profil/avatar";
import { buttonVariants } from "@/components/ui/button";
import { getCurrentUser } from "@/features/social";
import { BadgeLabel } from "@/features/social/components/badge-label";
import { getBadges } from "@/features/social/lib/badges";
import { etablissementCourt } from "@/features/social/lib/badge-court";
import { demandeAvec, getMembre, type BadgeMembre } from "@/features/social/lib/membres";
import { quotaDemandes, type QuotaDemandes } from "@/features/social/lib/messages";
import { libelleNiveauActuel } from "@/features/social/lib/niveaux";
import { textesSocial } from "@/features/social/textes";
import { DOMAINES_ONISEP } from "@/lib/data/domaines";
import { routes } from "@/lib/routes";
import { cn } from "@/lib/utils";

const textes = textesSocial.membre;
const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const dateLibre = new Intl.DateTimeFormat("fr-FR", {
  weekday: "long",
  day: "numeric",
  month: "long",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "Europe/Paris",
});

export async function generateMetadata({ params }: PageProps<"/membres/[id]">): Promise<Metadata> {
  const { id } = await params;
  if (!UUID_REGEX.test(id)) return { title: textes.introuvable };
  const utilisateur = await getCurrentUser();
  const membre = await getMembre(id, Boolean(utilisateur));
  return { title: membre ? textes.titre(membre.pseudo) : textes.introuvable };
}

/** Ce que le visiteur peut faire pour écrire à ce membre en privé (D-SOC-02, D-SOC-07, D-SOC-08). */
type Contact =
  | { cas: "visiteur" }
  | { cas: "soi" }
  | { cas: "mineur" }
  | { cas: "nonVerifie" }
  | { cas: "memeEtablissement"; institutionId: string }
  | { cas: "conversation"; requestId: string }
  | { cas: "quota"; quota: QuotaDemandes }
  | { cas: "possible"; cibles: BadgeMembre[]; quota: QuotaDemandes };

async function contactPossible(membreId: string, badges: BadgeMembre[]): Promise<Contact> {
  const utilisateur = await getCurrentUser();
  if (!utilisateur) return { cas: "visiteur" };
  if (utilisateur.id === membreId) return { cas: "soi" };
  if (utilisateur.isAdult !== true) return { cas: "mineur" };

  const verifies = badges.filter((b) => b.kind === "verified");
  if (verifies.length === 0) return { cas: "nonVerifie" };

  const existante = await demandeAvec(utilisateur.id, membreId);
  if (existante) return { cas: "conversation", requestId: existante };

  // Le visiteur ne peut pas écrire en privé dans un établissement où il est lui-même vérifié.
  const miens = await Promise.all(verifies.map((b) => getBadges([utilisateur.id], b.institutionId)));
  const cibles = verifies.filter((b, i) => miens[i].get(utilisateur.id)?.kind !== "verified");
  if (cibles.length === 0) return { cas: "memeEtablissement", institutionId: verifies[0].institutionId };

  const quota = await quotaDemandes(utilisateur.id);
  return quota.restantes > 0 ? { cas: "possible", cibles, quota } : { cas: "quota", quota };
}

function lienNouvelleDemande(membreId: string, institutionId: string) {
  return `/messages/nouveau?a=${encodeURIComponent(membreId)}&etablissement=${encodeURIComponent(institutionId)}`;
}

function BlocContact({ contact, membreId }: { contact: Contact; membreId: string }) {
  const texte = "text-base text-muted-foreground text-pretty";
  const bouton = cn(buttonVariants(), "h-11 px-5 text-base font-semibold");
  const secondaire = cn(buttonVariants({ variant: "outline" }), "h-11 px-5 text-base font-semibold");
  switch (contact.cas) {
    case "visiteur":
      return (
        <div className="flex flex-col items-start gap-3">
          <p className={texte}>{textes.connecteToiPourVoir}</p>
          <Link href={routes.connexionPuis(routes.membre(membreId))} className={bouton}>
            {textes.seConnecter}
          </Link>
        </div>
      );
    case "soi":
      return (
        <div className="flex flex-col items-start gap-3">
          <p className={texte}>{textes.monProfil}</p>
          <Link href={routes.profil} className={secondaire}>
            {textes.modifier}
          </Link>
        </div>
      );
    case "mineur":
      return <p className={texte}>{textesSocial.messages.reserveMajeurs}</p>;
    case "nonVerifie":
      return <p className={texte}>{textes.nonVerifie}</p>;
    case "memeEtablissement":
      return (
        <div className="flex flex-col items-start gap-3">
          <p className={texte}>{textes.memeEtablissement}</p>
          <Link href={routes.social(contact.institutionId, { onglet: "canal" })} className={secondaire}>
            {textes.voirCanal}
          </Link>
        </div>
      );
    case "conversation":
      return (
        <Link href={`${routes.messages}/${encodeURIComponent(contact.requestId)}`} className={secondaire}>
          {textes.conversation}
        </Link>
      );
    case "quota":
      return (
        <p className={texte}>
          {contact.quota.bloque === "semaine" && contact.quota.libreLe
            ? textesSocial.messages.quotaSemaineAtteint(dateLibre.format(new Date(contact.quota.libreLe)))
            : textes.attenteMax}
        </p>
      );
    case "possible":
      return (
        <div className="flex flex-col items-start gap-3">
          <div className="flex flex-wrap gap-3">
            {contact.cibles.map((cible) => (
              <Link key={cible.institutionId} href={lienNouvelleDemande(membreId, cible.institutionId)} className={bouton}>
                {contact.cibles.length > 1
                  ? textes.ecrireA(etablissementCourt(cible.institutionName ?? cible.institutionId))
                  : textes.ecrire}
              </Link>
            ))}
          </div>
          <p className="text-sm text-muted-foreground">{textesSocial.messages.quotaRestant(contact.quota.restantes)}</p>
        </div>
      );
  }
}

/** Profil public d'un membre : avatar, pseudo, badges ; niveau, domaines et présentation pour les connectés (D-SOC-10). */
export default async function MembrePage({ params }: PageProps<"/membres/[id]">) {
  const { id } = await params;
  if (!UUID_REGEX.test(id)) notFound();
  const utilisateur = await getCurrentUser();
  const membre = await getMembre(id, Boolean(utilisateur));
  if (!membre) notFound();

  const contact = await contactPossible(membre.id, membre.badges);
  const infos = membre.infos;
  const domaines = infos ? DOMAINES_ONISEP.filter((d) => infos.interets.includes(d.id)) : [];
  const rien = infos && !infos.niveau && domaines.length === 0 && !infos.bio;

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-8 px-4 py-10 sm:px-6 md:py-12">
      <section
        aria-labelledby="membre-pseudo"
        className="flex flex-col items-center gap-4 rounded-3xl border border-border bg-card p-7 text-center"
      >
        <Avatar pseudo={membre.pseudo} choix={membre.avatar} taille="xl" />
        <h1 id="membre-pseudo" className="max-w-full truncate text-3xl md:text-4xl">
          {membre.pseudo}
        </h1>
        {membre.badges.length > 0 ? (
          <ul className="flex flex-col items-center gap-2">
            {membre.badges.map((badge) => (
              <li key={badge.institutionId}>
                <BadgeLabel badge={badge} className="justify-center" />
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-muted-foreground">{textes.candidat}</p>
        )}
      </section>

      {infos && (
        <section className="flex flex-col">
          {rien ? (
            <p className="text-base text-muted-foreground">{textes.rienAjoute}</p>
          ) : (
            <dl className="flex flex-col">
              {infos.niveau && (
                <div className="border-t border-border py-4">
                  <dt className="text-base font-semibold">{textes.niveau}</dt>
                  <dd className="mt-1 text-base text-muted-foreground">{libelleNiveauActuel(infos.niveau)}</dd>
                </div>
              )}
              {domaines.length > 0 && (
                <div className="border-t border-border py-4">
                  <dt className="text-base font-semibold">{textes.domaines}</dt>
                  <dd className="mt-2">
                    <ul className="flex flex-wrap gap-2">
                      {domaines.map((d) => (
                        <li key={d.id} className="rounded-full border border-border px-3 py-1 text-sm font-medium">
                          {d.nom}
                        </li>
                      ))}
                    </ul>
                  </dd>
                </div>
              )}
              {infos.bio && (
                <div className="border-y border-border py-4">
                  <dt className="text-base font-semibold">{textes.presentation}</dt>
                  <dd className="mt-1 text-base text-pretty whitespace-pre-line">{infos.bio}</dd>
                </div>
              )}
            </dl>
          )}
        </section>
      )}

      <BlocContact contact={contact} membreId={membre.id} />
    </div>
  );
}

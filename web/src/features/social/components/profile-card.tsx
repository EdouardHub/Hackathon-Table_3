import { BadgeCheck } from "lucide-react";
import Link from "next/link";
import { Avatar, type ChoixAvatar } from "@/components/profil/avatar";
import { DOMAINES_ONISEP } from "@/lib/data/domaines";
import { routes } from "@/lib/routes";
import { cn } from "@/lib/utils";
import { etablissementCourt, morceauxBadge } from "../lib/badge-court";
import { libelleNiveauActuel } from "../lib/niveaux";
import type { MesInfos, ResumeCursus } from "../lib/profil-infos";
import { textesSocial } from "../textes";

const textes = textesSocial.profilInfos.carte;

type Props = {
  pseudo: string;
  avatar: ChoixAvatar;
  infos: MesInfos;
  /** Nom de l'établissement où l'utilisateur est vérifié, ou null. */
  etablissementVerifie: string | null;
  /** Cursus déclaré (formation, niveau, promo), affiché dans le badge. */
  cursus?: ResumeCursus | null;
  /** Nombre de réponses données aux questions des élèves ; null si inconnu. */
  nombreReponses?: number | null;
  email: string | null;
  /** Pour le lien « Voir mon profil public » (/membres/[id]). */
  userId?: string;
  /** Moins de 18 ans : niveau, domaines et présentation ne sont pas montrés aux autres (D-SOC-10). */
  mineur?: boolean;
  className?: string;
};

/** Texte du badge tel que le voient les autres membres (même calcul que l'aperçu de « Mon cursus »). */
export function texteBadgeProfil(cursus: ResumeCursus | null | undefined, etablissementVerifie: string | null): string | null {
  if (cursus) return textes.verifie(morceauxBadge({ ...cursus, promo: cursus.promo ? textes.promo(cursus.promo) : null }).join(" · "));
  return etablissementVerifie ? textes.verifie(etablissementCourt(etablissementVerifie.split(" (")[0])) : null;
}

/**
 * Carte d'identité du profil (maquette B, choix de Milyan du 28/11, inspirée d'Airbnb) :
 * avatar, pseudo et badge au centre, trois chiffres réels, domaines et présentation,
 * tel que le voient les autres membres ; l'e-mail, visible par l'utilisateur seul, en bas.
 */
export function ProfileCard({ pseudo, avatar, infos, etablissementVerifie, cursus, nombreReponses, email, userId, mineur, className }: Props) {
  const badge = texteBadgeProfil(cursus, etablissementVerifie);
  const domaines = DOMAINES_ONISEP.filter((d) => infos.interets.includes(d.id));
  const chiffres = [
    { valeur: infos.niveau ? libelleNiveauActuel(infos.niveau) : "—", libelle: textes.niveau },
    { valeur: nombreReponses === null || nombreReponses === undefined ? "—" : String(nombreReponses), libelle: textes.reponses },
    { valeur: cursus?.promo ? String(cursus.promo) : "—", libelle: textes.promoLibelle },
  ];

  return (
    <section
      aria-labelledby="carte-pseudo"
      className={cn("flex flex-col items-center gap-5 rounded-3xl border border-border bg-card p-7 text-center", className)}
    >
      <div className="flex flex-col gap-1 self-stretch text-left">
        <p className="text-sm font-medium text-muted-foreground">{textes.apercu}</p>
        {mineur && <p className="text-sm text-muted-foreground">{textes.apercuMineur}</p>}
      </div>

      <div className="flex flex-col items-center gap-3">
        <Avatar pseudo={pseudo} choix={avatar} taille="xl" />
        <h2 id="carte-pseudo" className="max-w-full truncate text-3xl">
          {pseudo}
        </h2>
        {badge ? (
          <p className="flex items-start justify-center gap-1.5 text-sm font-semibold text-pretty text-primary">
            <BadgeCheck aria-hidden className="mt-0.5 size-4 shrink-0" />
            <span>{badge}</span>
          </p>
        ) : (
          <p className="text-sm text-muted-foreground">{textes.nonVerifie}</p>
        )}
      </div>

      <dl className="grid w-full grid-cols-3 border-t border-border pt-4">
        {chiffres.map((c, i) => (
          <div key={c.libelle} className={cn("flex flex-col-reverse gap-0.5 px-2", i > 0 && "border-l border-border")}>
            <dt className="text-sm text-muted-foreground">{c.libelle}</dt>
            <dd className="font-heading text-xl font-bold tabular-nums">{c.valeur}</dd>
          </div>
        ))}
      </dl>

      {domaines.length > 0 ? (
        <ul className="flex flex-wrap justify-center gap-2" aria-label={textesSocial.profilInfos.interetsLabel}>
          {domaines.map((d) => (
            <li key={d.id} className="rounded-full border border-border px-3 py-1 text-sm font-medium">
              {d.nom}
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-sm text-muted-foreground">{textes.interetsVides}</p>
      )}

      <p className={cn("self-stretch text-left text-base text-pretty", !infos.bio && "text-muted-foreground")}>
        {infos.bio ?? textes.bioVide}
      </p>

      {userId && (
        <Link
          href={routes.membre(userId)}
          className="self-stretch text-left text-sm font-semibold text-primary underline-offset-4 hover:underline"
        >
          {textes.voirProfilPublic}
        </Link>
      )}

      {email && (
        <p className="self-stretch border-t border-border pt-4 text-left text-sm text-muted-foreground">
          {textes.emailPrive}&nbsp;: <span className="font-medium break-all text-foreground">{email}</span>
        </p>
      )}
    </section>
  );
}

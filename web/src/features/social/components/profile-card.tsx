import { BadgeCheck, GraduationCap, MapPin } from "lucide-react";
import { Avatar, type ChoixAvatar } from "@/components/profil/avatar";
import { DOMAINES } from "@/lib/data/domaines";
import { LIBELLES_NIVEAU } from "@/lib/niveaux";
import { cn } from "@/lib/utils";
import type { MesInfos, ResumeCursus } from "../lib/profil-infos";
import { textesSocial } from "../textes";

const textes = textesSocial.profilInfos.carte;

type Props = {
  pseudo: string;
  avatar: ChoixAvatar;
  infos: MesInfos;
  /** Nom de l'établissement où l'utilisateur est vérifié, ou null. */
  etablissementVerifie: string | null;
  /** Cursus déclaré (formation, niveau, promo), affiché sous la vérification. */
  cursus?: ResumeCursus | null;
  email: string | null;
  className?: string;
};

/**
 * Carte de profil : tout le profil d'un coup d'œil, tel que les autres membres le voient
 * (avatar ou photo, pseudo, vérification, niveau, ville, domaines, présentation),
 * plus l'e-mail, visible par l'utilisateur seul.
 */
export function ProfileCard({ pseudo, avatar, infos, etablissementVerifie, cursus, email, className }: Props) {
  const ligneCursus = cursus
    ? [cursus.formation, cursus.niveau, cursus.promo ? textes.promo(cursus.promo) : null].filter(Boolean).join(" · ")
    : "";
  const domaines = DOMAINES.filter((d) => infos.interets.includes(d.id));

  return (
    <section aria-labelledby="carte-pseudo" className={cn("flex flex-col gap-5 rounded-2xl border border-border p-6", className)}>
      <p className="text-sm font-medium text-muted-foreground">{textes.apercu}</p>

      <div className="flex items-center gap-4">
        <Avatar pseudo={pseudo} choix={avatar} taille="xl" />
        <div className="flex min-w-0 flex-col gap-1.5">
          <h2 id="carte-pseudo" className="truncate text-2xl">
            {pseudo}
          </h2>
          {etablissementVerifie ? (
            <p className="flex items-start gap-1.5 text-sm font-semibold text-primary">
              <BadgeCheck aria-hidden className="mt-0.5 size-4 shrink-0" />
              <span>{textes.verifie(etablissementVerifie)}</span>
            </p>
          ) : (
            <p className="text-sm text-muted-foreground">{textes.nonVerifie}</p>
          )}
          {ligneCursus && <p className="line-clamp-2 text-sm text-muted-foreground">{ligneCursus}</p>}
        </div>
      </div>

      <dl className="grid grid-cols-2 gap-3">
        <div className="rounded-xl bg-muted p-3">
          <dt className="flex items-center gap-1.5 text-sm text-muted-foreground">
            <GraduationCap aria-hidden className="size-4" />
            {textes.niveau}
          </dt>
          <dd className="mt-1 font-semibold">{infos.niveau ? LIBELLES_NIVEAU[infos.niveau] : textes.aucuneInfo}</dd>
        </div>
        <div className="min-w-0 rounded-xl bg-muted p-3">
          <dt className="flex items-center gap-1.5 text-sm text-muted-foreground">
            <MapPin aria-hidden className="size-4" />
            {textes.ville}
          </dt>
          <dd className="mt-1 truncate font-semibold">{infos.ville ?? textes.aucuneInfo}</dd>
        </div>
      </dl>

      {domaines.length > 0 ? (
        <ul className="flex flex-wrap gap-2" aria-label={textesSocial.profilInfos.interetsLabel}>
          {domaines.map((d) => (
            <li key={d.id} className="rounded-full border border-border px-3 py-1 text-sm font-medium">
              {d.nom}
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-sm text-muted-foreground">{textes.interetsVides}</p>
      )}

      <p className={cn("text-base text-pretty", !infos.bio && "text-muted-foreground")}>{infos.bio ?? textes.bioVide}</p>

      {email && (
        <p className="border-t border-border pt-4 text-sm text-muted-foreground">
          {textes.emailPrive} : <span className="font-medium break-all text-foreground">{email}</span>
        </p>
      )}
    </section>
  );
}

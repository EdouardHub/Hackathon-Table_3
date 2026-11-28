import Link from "next/link";
import type { ReactNode } from "react";
import { DemoBadge } from "@/components/accueil/demo-badge";
import { Avatar, type ChoixAvatar } from "@/components/profil/avatar";
import { formationCourte } from "../lib/badge-court";
import type { Badge } from "../lib/badges";
import type { Question, Reponse } from "../lib/questions";
import { textesSocial } from "../textes";
import { BadgeLabel } from "./badge-label";
import { ConfirmDeleteButton } from "./confirm-delete-button";
import { PseudoLink } from "./pseudo-link";

const textes = textesSocial.espace;

const formatDate = new Intl.DateTimeFormat("fr-FR", {
  day: "numeric",
  month: "short",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "Europe/Paris",
});

export function dateCourte(iso: string): string {
  return formatDate.format(new Date(iso));
}

/** Auteur (avatar et pseudo), badge et date d'un message. */
export function Signature({
  pseudo,
  userId,
  avatar,
  badge,
  date,
}: {
  pseudo: string;
  /** Auteur : le pseudo mène à son profil public (D-SOC-07). */
  userId?: string | null;
  avatar?: ChoixAvatar | null;
  badge: Badge;
  /** Absente : pas de date (ex. FAQ). */
  date?: string;
}) {
  return (
    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm">
      <Avatar pseudo={pseudo} choix={avatar} taille="sm" />
      <PseudoLink pseudo={pseudo} userId={userId} />
      <BadgeLabel badge={badge} />
      {date && (
        <time dateTime={date} className="text-muted-foreground">
          {dateCourte(date)}
        </time>
      )}
    </div>
  );
}

/** Carte d'une question dans la liste de l'onglet Social. `jAime` : bouton « J'aime » déjà prêt. */
export function QuestionCard({
  question,
  badge,
  href,
  jAime,
}: {
  question: Question;
  badge: Badge;
  href: string;
  jAime?: ReactNode;
}) {
  return (
    <li className="flex flex-col gap-3 rounded-2xl bg-muted p-5">
      <div className="flex flex-wrap items-center gap-2">
        {question.programName && (
          <span className="rounded-full bg-background px-2.5 py-0.5 text-xs font-medium text-muted-foreground">
            {formationCourte(question.programName)}
          </span>
        )}
        {question.isDemo && <DemoBadge />}
      </div>
      <Link
        href={href}
        className="rounded-sm text-lg font-semibold text-foreground hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
      >
        {question.body}
      </Link>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Signature pseudo={question.authorPseudo} userId={question.authorId} avatar={question.authorAvatar} badge={badge} date={question.createdAt} />
        <span className="flex items-center gap-2">
          {jAime}
          <span className="text-sm font-medium text-muted-foreground">{textes.nombreReponses(question.answerCount)}</span>
        </span>
      </div>
    </li>
  );
}

/**
 * Une réponse d'étudiant vérifié. `supprimer` : présent seulement pour l'auteur de la réponse.
 * `actions` : « J'aime », « Signaler », épinglage en FAQ (déjà prêts).
 */
export function ReponseCard({
  reponse,
  badge,
  supprimer,
  actions,
}: {
  reponse: Reponse;
  badge: Badge;
  supprimer?: () => Promise<void>;
  actions?: ReactNode;
}) {
  return (
    <li className="flex flex-col gap-3 rounded-2xl border border-border p-5">
      <Signature pseudo={reponse.authorPseudo} userId={reponse.authorId} avatar={reponse.authorAvatar} badge={badge} date={reponse.createdAt} />
      <p className="text-base whitespace-pre-line">{reponse.body}</p>
      {reponse.isDemo && <DemoBadge className="self-start" />}
      {(actions || supprimer) && (
        <div className="flex flex-wrap items-center gap-2">
          {actions}
          {supprimer && (
            <ConfirmDeleteButton
              action={supprimer}
              libelle={textesSocial.suppression.reponse}
              confirmation={textesSocial.suppression.confirmerReponse}
            />
          )}
        </div>
      )}
    </li>
  );
}

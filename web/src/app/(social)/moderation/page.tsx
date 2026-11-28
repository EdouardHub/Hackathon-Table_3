import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Button } from "@/components/ui/button";
import { getCurrentUser } from "@/features/social";
import { moderer } from "@/features/social/actions";
import { ConfirmDeleteButton } from "@/features/social/components/confirm-delete-button";
import { dateCourte } from "@/features/social/components/question-card";
import { estModerateur, fileDeModeration, type Signalement } from "@/features/social/lib/moderation";
import { textesSocial } from "@/features/social/textes";
import { cn } from "@/lib/utils";

const textes = textesSocial.moderation;
const motifs = textesSocial.signalement.motifsCourts;

export const metadata: Metadata = { title: textes.titre };

/** Lien vers le contenu signalé, dans sa page. */
function lienContexte(s: Signalement): string {
  const base = `/social/${encodeURIComponent(s.institutionId)}`;
  if ((s.targetType === "question" || s.targetType === "answer") && s.questionId) return `${base}/questions/${s.questionId}`;
  if (s.targetType === "review") return `${base}/avis`;
  if (s.targetType === "channel_message") return `${base}?onglet=canal`;
  if (s.targetType === "private_message" || s.targetType === "contact_request") return "/moderation";
  return base;
}

/** File de modération de l'équipe (T-SOC-11) : contenus signalés, masquer, rétablir, supprimer. */
export default async function ModerationPage() {
  const utilisateur = await getCurrentUser();
  if (!utilisateur) redirect("/connexion?suivant=%2Fmoderation");
  const moderateur = await estModerateur();

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-8 px-4 py-10 sm:px-6 md:py-12">
      <header className="flex flex-col gap-3">
        <h1 className="text-3xl md:text-4xl">{textes.titre}</h1>
        <p className="text-lg text-muted-foreground">{moderateur ? textes.intro : textes.reserve}</p>
      </header>
      {moderateur && <FileModeration />}
    </div>
  );
}

async function FileModeration() {
  const file = await fileDeModeration();
  if (file.length === 0) return <p className="text-base text-muted-foreground">{textes.vide}</p>;

  return (
    <ul className="flex flex-col gap-4">
      {file.map((s) => (
        <li key={`${s.targetType}-${s.targetId}`} className="flex flex-col gap-3 rounded-2xl border border-border p-5">
          <div className="flex flex-wrap items-center gap-2 text-sm">
            <span className="rounded-full bg-muted px-2.5 py-0.5 font-semibold">{textes.types[s.targetType]}</span>
            <span className="text-muted-foreground">{s.institutionName}</span>
            <span
              className={cn(
                "rounded-full px-2.5 py-0.5 font-semibold",
                s.isHidden ? "bg-destructive/10 text-destructive" : "bg-accent text-accent-foreground",
              )}
            >
              {s.isHidden ? textes.masque : textes.visible}
            </span>
            <span className="font-semibold">{textes.signalements(s.reportCount)}</span>
            <time dateTime={s.lastReportAt} className="text-muted-foreground">
              {dateCourte(s.lastReportAt)}
            </time>
          </div>
          <p className="text-base whitespace-pre-line">{s.body}</p>
          {s.authorPseudo && <p className="text-sm text-muted-foreground">{textes.auteur(s.authorPseudo)}</p>}
          <div className="flex flex-wrap gap-2">
            {s.reasons.map((motif) => (
              <span key={motif} className="rounded-full bg-muted px-2.5 py-0.5 text-sm font-medium">
                {motifs[motif] ?? motif}
              </span>
            ))}
          </div>
          {s.details.length > 0 && (
            <ul className="flex list-disc flex-col gap-1 pl-5 text-sm text-muted-foreground">
              {s.details.map((precision, i) => (
                <li key={i}>{precision}</li>
              ))}
            </ul>
          )}
          <div className="flex flex-wrap items-center gap-2">
            <Link
              href={lienContexte(s)}
              className="inline-flex h-10 items-center rounded-full px-3 text-sm font-semibold text-primary underline-offset-4 hover:underline"
            >
              {textes.voir}
            </Link>
            <form action={moderer.bind(null, s.targetType, s.targetId, s.isHidden ? "restore" : "hide")}>
              <Button type="submit" variant="outline" className="h-10 px-4 text-sm font-semibold">
                {s.isHidden ? textes.retablir : textes.masquer}
              </Button>
            </form>
            {s.isHidden || (
              <form action={moderer.bind(null, s.targetType, s.targetId, "restore")}>
                <Button type="submit" variant="ghost" className="h-10 px-4 text-sm font-semibold">
                  {textes.classer}
                </Button>
              </form>
            )}
            <ConfirmDeleteButton
              action={moderer.bind(null, s.targetType, s.targetId, "delete")}
              libelle={textes.supprimer}
              confirmation={textes.confirmerSuppression}
            />
          </div>
        </li>
      ))}
    </ul>
  );
}

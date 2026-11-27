"use client";

import { BadgeCheckIcon, MessageCircleIcon } from "lucide-react";
import { DemoBadge } from "./demo-badge";
import { LockedOverlay } from "./locked-overlay";
import { useNiveau } from "./niveau-context";
import { pourNiveau, questions, type Question } from "@/lib/mock/accueil";
import { t } from "@/lib/textes";

const textes = t.accueil.questions;

/** Aperçu d'un fil de discussion, affiché flouté dans la modale de compte. */
function ApercuFil({ question }: { question: Question }) {
  return (
    <div className="space-y-3">
      <p className="font-heading font-bold text-foreground">{question.texte}</p>
      {question.apercu.map((message, i) => (
        <div key={i} className="rounded-xl bg-background p-3">
          <p className="flex items-center gap-1.5 text-sm font-semibold text-foreground">
            {message.auteur}
            <BadgeCheckIcon aria-hidden className="size-4 text-primary" />
            <span className="font-normal text-muted-foreground">{message.statut}</span>
          </p>
          <p className="mt-1 text-sm text-foreground">{message.texte}</p>
        </div>
      ))}
    </div>
  );
}

export function QuestionCard({ question }: { question: Question }) {
  const [premiere, suite] = question.apercu;

  return (
    <article className="flex h-full flex-col gap-4 rounded-2xl bg-muted p-5">
      <header className="flex items-start justify-between gap-3">
        <h3 className="font-heading text-lg leading-snug font-bold text-pretty text-foreground">
          « {question.texte} »
        </h3>
        <DemoBadge />
      </header>
      {/* Q-SOC-03 : la première réponse se lit sans compte, la suite est verrouillée. */}
      <div className="rounded-xl bg-background p-3">
        <p className="flex items-center gap-1.5 text-sm font-semibold text-foreground">
          {premiere.auteur}
          <BadgeCheckIcon aria-hidden className="size-4 text-primary" />
          <span className="truncate font-normal text-muted-foreground">{premiere.statut}</span>
        </p>
        <p className="mt-1 text-sm text-pretty text-foreground">{premiere.texte}</p>
      </div>
      <LockedOverlay
        label={`${textes.lire} : ${question.texte} (${t.compte.verrou.toLowerCase()})`}
        raison={`Pour lire les ${question.nombreReponses} réponses à cette question.`}
        apercu={<ApercuFil question={question} />}
        className="flex-1"
      >
        <div className="h-full min-h-16 rounded-xl bg-background p-3">
          <p className="text-sm font-semibold text-foreground">{suite?.auteur ?? "…"}</p>
          <p className="mt-1 line-clamp-2 text-sm text-foreground">
            {suite?.texte ?? textes.autres(question.nombreReponses - 1)}
          </p>
        </div>
      </LockedOverlay>
      <footer className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-sm">
        <span className="text-muted-foreground">{question.canal}</span>
        <span className="inline-flex items-center gap-1.5 font-semibold text-foreground">
          <MessageCircleIcon aria-hidden className="size-4" />
          {textes.reponses(question.nombreReponses)}
        </span>
      </footer>
    </article>
  );
}

export function QuestionsSection() {
  const { niveau } = useNiveau();
  const liste = pourNiveau(questions, niveau).slice(0, 4);

  return (
    <section aria-labelledby="titre-questions" className="mx-auto w-full max-w-6xl px-4 sm:px-6">
      <h2 id="titre-questions" className="text-2xl font-bold tracking-tight sm:text-3xl">
        {textes.titre}
      </h2>
      <p className="mt-2 text-muted-foreground">{textes.intro}</p>
      <ul className="mt-6 grid gap-3 md:grid-cols-2">
        {liste.map((question) => (
          <li key={question.id}>
            <QuestionCard question={question} />
          </li>
        ))}
      </ul>
    </section>
  );
}

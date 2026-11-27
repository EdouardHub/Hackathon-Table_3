"use client";

import { LockIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { resultsHref } from "../profile-url";
import {
  buildRecoRequest,
  canContinue,
  initialAnswers,
  parseProgramSuggestions,
  stepsFor,
  type OrientationAnswers,
  type Track,
} from "../questionnaire";
import { recoTextes } from "../textes";
import { StepContent } from "./orientation-steps";

const t = recoTextes.orientation;
/** Lecture de la formation actuelle : le serveur attend le LLM 10 s au plus. */
const PROGRAM_READ_TIMEOUT_MS = 12_000;

interface OrientationWizardProps {
  /** Phrase de projet venue de l'accueil (`?projet=`) */
  initialProject: string;
  /** Parcours suggéré par l'accueil (`?niveau=`), `null` sinon */
  suggestedTrack: Track | null;
  /** `/resultats` est réservé aux comptes (D-EQ-05) : sans connexion, on prévient à la dernière question */
  isLoggedIn: boolean;
}

/** Questionnaire `/orientation` : une question par écran, puis envoi vers `/resultats`. */
export function OrientationWizard({ initialProject, suggestedTrack, isLoggedIn }: OrientationWizardProps) {
  const router = useRouter();
  const headingId = useId();
  const headingRef = useRef<HTMLHeadingElement>(null);
  const hasNavigated = useRef(false);
  const [answers, setAnswers] = useState<OrientationAnswers>(() => initialAnswers(initialProject));
  const [stepIndex, setStepIndex] = useState(0);
  const [levelTrack, setLevelTrack] = useState<Track | null>(suggestedTrack);
  const [isReading, setIsReading] = useState(false);

  const steps = stepsFor(answers);
  const index = Math.min(stepIndex, steps.length - 1);
  const step = steps[index];
  const isLast = index === steps.length - 1;
  const canGoOn = canContinue(step, answers);
  const currentAnswer = answers[step];
  const isSkippable = Array.isArray(currentAnswer) && currentAnswer.length === 0;

  // Après un changement d'écran, le focus va sur la nouvelle question (clavier, lecteur d'écran).
  useEffect(() => {
    if (hasNavigated.current) headingRef.current?.focus();
  }, [index]);

  function update(patch: Partial<OrientationAnswers>): void {
    setAnswers((previous) => ({ ...previous, ...patch }));
  }

  function goTo(nextIndex: number): void {
    hasNavigated.current = true;
    setStepIndex(nextIndex);
  }

  /** Suggestions d'après la formation actuelle (T-REC-24) ; en cas d'échec, on continue sans. */
  async function readProgram(program: string): Promise<void> {
    try {
      const response = await fetch("/api/reco/formation-actuelle", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: program }),
        signal: AbortSignal.timeout(PROGRAM_READ_TIMEOUT_MS),
      });
      const data: unknown = response.ok ? await response.json() : null;
      update({ suggestions: parseProgramSuggestions(program, data) });
    } catch {
      // Réseau ou LLM indisponible, délai dépassé : le questionnaire reste utilisable sans suggestion.
      update({ suggestions: null });
    }
  }

  async function next(): Promise<void> {
    if (!canGoOn || isReading) return;
    if (step === "currentProgram") {
      const program = answers.currentProgram.trim();
      if (answers.suggestions?.program !== program) {
        setIsReading(true);
        await readProgram(program);
        setIsReading(false);
      }
    }
    if (!isLast) {
      goTo(index + 1);
      return;
    }
    const request = buildRecoRequest(answers);
    if (request) router.push(resultsHref(request));
  }

  const progress = Math.round(((index + 1) / steps.length) * 100);
  const nextLabel = isLast ? t.voirResultats : isSkippable ? t.passer : t.suivant;

  return (
    <section aria-labelledby={headingId}>
      <p className="text-sm font-medium text-primary">{t.surtitre}</p>
      <div className="mt-3 flex items-center gap-4">
        <div
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={progress}
          aria-label={t.progression(index + 1, steps.length)}
          className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted"
        >
          <div className="h-full rounded-full bg-primary transition-[width] duration-300" style={{ width: `${progress}%` }} />
        </div>
        <p className="shrink-0 text-sm text-muted-foreground">{t.progression(index + 1, steps.length)}</p>
      </div>

      <h1 id={headingId} ref={headingRef} tabIndex={-1} className="mt-10 text-3xl font-extrabold tracking-tight outline-none sm:text-4xl">
        {recoTextes.questions[step].titre}
      </h1>

      <div className="mt-6">
        <StepContent
          step={step}
          answers={answers}
          onChange={update}
          headingId={headingId}
          levelTrack={levelTrack}
          onShowAllLevels={() => setLevelTrack(null)}
        />
      </div>

      {isLast && !isLoggedIn && (
        <p className="mt-8 flex items-start gap-2 rounded-lg bg-muted px-4 py-3 text-base text-muted-foreground">
          <LockIcon aria-hidden="true" className="mt-1 size-4 shrink-0" />
          {t.compteRequis}
        </p>
      )}

      <div className="mt-10 flex items-center justify-between gap-4">
        <Button type="button" variant="ghost" onClick={() => goTo(index - 1)} disabled={index === 0}>
          {t.retour}
        </Button>
        <Button type="button" size="lg" onClick={() => void next()} disabled={!canGoOn || isReading} className="h-11 px-6 text-base font-semibold">
          {isReading ? t.lectureFormation : nextLabel}
        </Button>
      </div>
    </section>
  );
}

"use client";

import { LockIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { resultsHref } from "../profile-url";
import type { JobOptions } from "../jobs";
import {
  buildRecoRequest,
  canContinue,
  currentJobOptionsKey,
  initialAnswers,
  isAfterBac,
  jobInterests,
  keepTargetJobs,
  parseJobOptions,
  parseProgramSuggestions,
  stepsFor,
  type OrientationAnswers,
  type LevelScope,
} from "../questionnaire";
import { recoTextes } from "../textes";
import { StepContent } from "./orientation-steps";
import { ProfileCard, ProfileDisclosure } from "./profile-card";

const t = recoTextes.orientation;
/** Lecture de la formation actuelle : le serveur attend le LLM 10 s au plus. */
const PROGRAM_READ_TIMEOUT_MS = 12_000;
/** Métiers ONISEP : lecture de la base puis tri par le LLM (10 s au plus). */
const JOBS_TIMEOUT_MS = 15_000;

interface OrientationWizardProps {
  /** Phrase de projet venue de l'accueil (`?projet=`) */
  initialProject: string;
  /** Parcours suggéré par l'accueil (`?niveau=`), `null` sinon */
  suggestedTrack: LevelScope | null;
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
  const [levelTrack, setLevelTrack] = useState<LevelScope | null>(suggestedTrack);
  const [isReading, setIsReading] = useState(false);
  const [isLoadingJobs, setIsLoadingJobs] = useState(false);
  const busyLabel = isReading ? t.lectureFormation : isLoadingJobs ? t.rechercheMetiers : null;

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

  /**
   * Métiers ONISEP pour les centres d'intérêt choisis (D-REC-02), relus seulement s'ils ont changé.
   * En cas d'échec, liste vide : l'écran retombe sur les familles de métiers.
   */
  async function loadJobs(): Promise<void> {
    const interests = jobInterests(answers);
    const key = currentJobOptionsKey(answers);
    if (interests === null || key === null || answers.jobOptions?.key === key) return;
    let jobOptions: JobOptions = { key, jobs: [], isMock: false, viaLlm: false };
    try {
      const program = interests.track === "master" ? answers.currentProgram.trim() : "";
      const project = answers.project.trim();
      const response = await fetch("/api/reco/metiers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...interests, ...(program ? { program } : {}), ...(project ? { project } : {}) }),
        signal: AbortSignal.timeout(JOBS_TIMEOUT_MS),
      });
      if (response.ok) jobOptions = parseJobOptions(key, await response.json()) ?? jobOptions;
    } catch {
      // Réseau, base ou LLM indisponible : familles de métiers en repli.
    }
    setAnswers((previous) => ({ ...previous, jobOptions, targetJobs: keepTargetJobs(previous.targetJobs, jobOptions, previous.searchedJobs) }));
  }

  async function next(): Promise<void> {
    if (!canGoOn || busyLabel !== null) return;
    if (step === "currentProgram") {
      const program = answers.currentProgram.trim();
      if (answers.suggestions?.program !== program) {
        setIsReading(true);
        await readProgram(program);
        setIsReading(false);
      }
    }
    if (steps[index + 1] === "targetJobs") {
      setIsLoadingJobs(true);
      await loadJobs();
      setIsLoadingJobs(false);
    }
    if (!isLast) {
      goTo(index + 1);
      return;
    }
    const request = buildRecoRequest(answers);
    if (request) router.push(resultsHref(request));
  }

  const nextLabel = isLast ? t.voirResultats : isSkippable ? t.passer : t.suivant;
  // Présentation 3 (front) : le profil se construit à gauche, la question à droite ; bandeau repliable sur téléphone.
  const profile = { steps, index, answers, onEdit: goTo };

  return (
    <div className="grid gap-8 lg:grid-cols-[18rem_minmax(0,1fr)] lg:gap-12">
      <aside aria-label={recoTextes.profil.titre} className="hidden lg:block">
        <div className="sticky top-8">
          <ProfileCard {...profile} />
        </div>
      </aside>
      <section aria-labelledby={headingId}>
        <p className="text-sm font-medium text-primary">{t.surtitre}</p>
        <div className="mt-3 lg:hidden">
          <ProfileDisclosure {...profile} />
        </div>

        <h1 id={headingId} ref={headingRef} tabIndex={-1} className="mt-6 text-3xl font-extrabold tracking-tight outline-none sm:text-4xl lg:mt-3">
          {step === "pathways" && isAfterBac(answers.level) ? recoTextes.questions.pathways.titreReorientation : recoTextes.questions[step].titre}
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
          <p className="mt-8 flex items-start gap-2 rounded-xl bg-muted px-4 py-3 text-base text-muted-foreground">
            <LockIcon aria-hidden="true" className="mt-1 size-4 shrink-0" />
            {t.compteRequis}
          </p>
        )}

        <div className="mt-10 flex items-center justify-between gap-4">
          <Button type="button" variant="ghost" onClick={() => goTo(index - 1)} disabled={index === 0}>
            {t.retour}
          </Button>
          <Button type="button" size="lg" onClick={() => void next()} disabled={!canGoOn || busyLabel !== null} className="h-11 px-6 text-base font-semibold">
            {busyLabel ?? nextLabel}
          </Button>
        </div>
      </section>
    </div>
  );
}

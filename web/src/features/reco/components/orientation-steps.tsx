"use client";

import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { DemoBadge } from "@/components/accueil/demo-badge";
import { MAX_SPECIALTIES, keepSpecialization, levelsFor, type LevelScope, type OrientationAnswers, type StepId } from "../questionnaire";
import { CURRENT_STUDIES, MAX_PROGRAM_LENGTH, MAX_PROJECT_LENGTH, STUDY_GOALS } from "../request-validation";
import {
  JOBS,
  ONISEP_ATTRIBUTION,
  ONISEP_DOMAINS,
  ONISEP_SUBJECTS,
  SPECIALTIES,
  keepSubjectsOf,
  subjectsOfDomains,
  type TagOption,
} from "../taxonomy";
import { recoTextes } from "../textes";
import { PATHWAYS, type FormatPreferences, type Pathway } from "../types";
import { ChoiceGroup, type ChoiceOption } from "./choice-group";
import { JobSearch } from "./job-search";
import { ProgramCombobox } from "./program-combobox";

const q = recoTextes.questions;
const o = recoTextes.options;

function labelled<T extends string>(labels: Record<T, string>, values: readonly T[]): ChoiceOption<T>[] {
  return values.map((value) => ({ value, label: labels[value] }));
}

function tagOptions(tags: readonly TagOption[]): ChoiceOption<string>[] {
  return tags.map((tag) => ({ value: tag.id, label: tag.label }));
}

function Hint({ children }: { children: React.ReactNode }) {
  return <p className="mb-4 text-base text-muted-foreground">{children}</p>;
}

interface StepContentProps {
  step: StepId;
  answers: OrientationAnswers;
  onChange: (patch: Partial<OrientationAnswers>) => void;
  /** id du titre de la question, qui sert de libellé aux champs */
  headingId: string;
  /** Niveaux suggérés par l'accueil (`?niveau=`, un parcours ou la licence) : seuls ceux-là sont proposés */
  levelTrack: LevelScope | null;
  onShowAllLevels: () => void;
}

type TagStep = "favoriteSubjects" | "interestDomains" | "disciplines" | "specialization" | "targetJobs";

const TAG_STEPS: readonly TagStep[] = ["favoriteSubjects", "interestDomains", "disciplines", "specialization", "targetJobs"];

function isTagStep(step: StepId): step is TagStep {
  return (TAG_STEPS as readonly string[]).includes(step);
}

/**
 * Options d'un écran d'étiquettes : domaines ONISEP, sous-domaines des domaines choisis (plus, en
 * master, les sous-domaines suggérés d'après la formation actuelle), ou métiers.
 */
function tagStepOptions(step: TagStep, answers: OrientationAnswers): readonly TagOption[] {
  switch (step) {
    case "interestDomains":
    case "disciplines":
      return ONISEP_DOMAINS;
    case "favoriteSubjects":
      return subjectsOfDomains(answers.interestDomains);
    case "specialization": {
      const suggested = new Set(answers.suggestions?.subjects ?? []);
      const ofDomains = new Set(subjectsOfDomains(answers.disciplines).map((subject) => subject.id));
      return ONISEP_SUBJECTS.filter((subject) => ofDomains.has(subject.id) || suggested.has(subject.id));
    }
    case "targetJobs":
      return JOBS;
  }
}

/** Étiquettes suggérées d'après la formation actuelle pour cet écran (T-REC-24). */
function suggestedIdsFor(step: TagStep, answers: OrientationAnswers): readonly string[] {
  const { suggestions } = answers;
  if (suggestions === null) return [];
  if (step === "disciplines") return suggestions.domains;
  if (step === "specialization") return suggestions.subjects;
  if (step === "targetJobs") return suggestions.jobs;
  return [];
}

/** Suggestions en tête de liste (dans leur ordre), avec un repère ; jamais cochées d'office. */
function orderedTagOptions(tags: readonly TagOption[], suggestedIds: readonly string[]): ChoiceOption<string>[] {
  const byId = new Map(tags.map((tag) => [tag.id, tag]));
  const suggested = suggestedIds.flatMap((id) => {
    const tag = byId.get(id);
    return tag ? [{ value: tag.id, label: tag.label, badge: recoTextes.orientation.suggere }] : [];
  });
  const others = tagOptions(tags.filter((tag) => !suggestedIds.includes(tag.id)));
  return [...suggested, ...others];
}

/** Changer de domaines retire les sous-domaines qui n'en font plus partie (sauf ceux suggérés). */
function tagStepPatch(step: TagStep, value: string[], answers: OrientationAnswers): Partial<OrientationAnswers> {
  if (step === "interestDomains") return { interestDomains: value, favoriteSubjects: keepSubjectsOf(answers.favoriteSubjects, value) };
  if (step === "disciplines") {
    return { disciplines: value, specialization: keepSpecialization(answers.specialization, value, answers.suggestions) };
  }
  return { [step]: value };
}

/**
 * Écran des métiers (D-REC-02) : métiers officiels de l'ONISEP reliés aux centres d'intérêt choisis,
 * triés par le LLM ; badge « Exemple » tant que la base n'a que la maquette. Sans métier ONISEP,
 * l'écran retombe sur les familles de métiers de reco (rendu générique des étiquettes).
 */
function OnisepJobsStep({ answers, onChange, headingId }: Pick<StepContentProps, "answers" | "onChange" | "headingId">) {
  const jobOptions = answers.jobOptions;
  if (jobOptions === null) return null;
  return (
    <>
      <Hint>{recoTextes.orientation.plusieursChoix}</Hint>
      <p className="mb-4 flex flex-wrap items-center gap-2 text-base text-muted-foreground">
        {recoTextes.orientation.metiersOnisep}
        {jobOptions.isMock && <DemoBadge />}
      </p>
      <ChoiceGroup
        multiple
        labelledBy={headingId}
        options={jobOptions.jobs.map((job) => ({ value: job.id, label: job.label }))}
        value={answers.targetJobs}
        onChange={(targetJobs) => onChange({ targetJobs })}
      />
      {/* Si la liste proposée ne suffit pas : recherche dans tous les métiers de l'ONISEP. */}
      <JobSearch answers={answers} onChange={onChange} />
      <p className="mt-4 text-sm text-muted-foreground">{ONISEP_ATTRIBUTION}</p>
    </>
  );
}

/** Contenu d'un écran du questionnaire (le titre est affiché par l'assistant). */
export function StepContent({ step, answers, onChange, headingId, levelTrack, onShowAllLevels }: StepContentProps) {
  if (step === "targetJobs" && answers.jobOptions !== null && answers.jobOptions.jobs.length > 0) {
    return <OnisepJobsStep answers={answers} onChange={onChange} headingId={headingId} />;
  }
  if (isTagStep(step)) {
    const suggestedIds = suggestedIdsFor(step, answers);
    return (
      <>
        <Hint>{recoTextes.orientation.plusieursChoix}</Hint>
        {step === "targetJobs" && answers.jobOptions !== null && (
          <p className="mb-4 text-base text-muted-foreground">{recoTextes.orientation.aucunMetier}</p>
        )}
        {suggestedIds.length > 0 && answers.suggestions !== null && (
          <p className="mb-4 text-base text-muted-foreground">{recoTextes.orientation.suggestionsDapres(answers.suggestions.program)}</p>
        )}
        <ChoiceGroup
          multiple
          labelledBy={headingId}
          options={orderedTagOptions(tagStepOptions(step, answers), suggestedIds)}
          value={answers[step]}
          onChange={(value) => onChange(tagStepPatch(step, value, answers))}
        />
        {step !== "targetJobs" && <p className="mt-4 text-sm text-muted-foreground">{ONISEP_ATTRIBUTION}</p>}
      </>
    );
  }

  switch (step) {
    case "level":
      return (
        <>
          <Hint>{q.level.aide}</Hint>
          <ChoiceGroup layout="list" labelledBy={headingId} options={labelled(o.level, levelsFor(levelTrack))} value={answers.level} onChange={(level) => onChange({ level })} />
          {levelTrack !== null && (
            <Button type="button" variant="link" onClick={onShowAllLevels} className="mt-3 h-auto px-0">
              {q.level.autreSituation}
            </Button>
          )}
        </>
      );
    case "currentStudies":
      return (
        <ChoiceGroup
          layout="list"
          labelledBy={headingId}
          options={labelled(o.currentStudies, CURRENT_STUDIES)}
          value={answers.currentStudies}
          onChange={(currentStudies) => onChange({ currentStudies })}
        />
      );
    case "goal":
      return (
        <>
          {/* Santé (PASS, LAS) : « continuer » veut dire rester dans la santé, et l'aide dit ce qui manque. */}
          <Hint>{answers.currentStudies === "health" ? q.goal.aideSante : q.goal.aide}</Hint>
          <ChoiceGroup
            layout="list"
            labelledBy={headingId}
            options={labelled(answers.currentStudies === "health" ? o.goalSante : o.goal, STUDY_GOALS)}
            value={answers.goal}
            onChange={(goal) => onChange({ goal })}
          />
        </>
      );
    case "bacType":
      return (
        <ChoiceGroup
          labelledBy={headingId}
          options={labelled(o.bacType, ["general", "technological", "vocational"] as const)}
          value={answers.bacType}
          onChange={(bacType) => onChange({ bacType })}
        />
      );
    case "specialties":
      return (
        <>
          <Hint>{recoTextes.orientation.jusquA(MAX_SPECIALTIES)}</Hint>
          <ChoiceGroup multiple max={MAX_SPECIALTIES} labelledBy={headingId} options={tagOptions(SPECIALTIES)} value={answers.specialties} onChange={(specialties) => onChange({ specialties })} />
        </>
      );
    case "currentProgram":
      return (
        <>
          <Hint>{q.currentProgram.aide}</Hint>
          <ProgramCombobox
            labelledBy={headingId}
            value={answers.currentProgram}
            maxLength={MAX_PROGRAM_LENGTH}
            placeholder={q.currentProgram.exemple}
            onChange={(currentProgram) => onChange({ currentProgram })}
          />
        </>
      );
    case "orientation":
      return (
        <ChoiceGroup
          layout="list"
          labelledBy={headingId}
          options={labelled(o.orientation, ["professional", "research", "any"] as const)}
          value={answers.orientation}
          onChange={(orientation) => onChange({ orientation })}
        />
      );
    case "pathways":
      return (
        <>
          <Hint>{q.pathways.aide}</Hint>
          <ChoiceGroup<Pathway>
            multiple
            layout="list"
            labelledBy={headingId}
            options={labelled<Pathway>(o.pathway, PATHWAYS)}
            value={answers.pathways}
            onChange={(pathways) => onChange({ pathways })}
          />
        </>
      );
    case "format":
      return <FormatStep format={answers.format} onChange={(format) => onChange({ format })} />;
    case "project":
      return (
        <>
          <Hint>{q.project.aide}</Hint>
          <Textarea
            aria-labelledby={headingId}
            value={answers.project}
            rows={3}
            maxLength={MAX_PROJECT_LENGTH}
            placeholder={q.project.exemple}
            onChange={(event) => onChange({ project: event.target.value })}
            className="min-h-24 resize-y rounded-xl bg-card px-4 py-3 text-base leading-relaxed"
          />
        </>
      );
  }
}

function FormatStep({ format, onChange }: { format: FormatPreferences; onChange: (format: FormatPreferences) => void }) {
  return (
    <div className="flex flex-col gap-6">
      <section>
        <h2 id="format-duree" className="mb-2 text-base font-semibold">{q.format.duree}</h2>
        <ChoiceGroup labelledBy="format-duree" options={labelled(o.duration, ["short", "long", "any"] as const)} value={format.duration} onChange={(duration) => onChange({ ...format, duration })} />
      </section>
      <section>
        <h2 id="format-alternance" className="mb-2 text-base font-semibold">{q.format.alternance}</h2>
        <ChoiceGroup labelledBy="format-alternance" options={labelled(o.apprenticeship, ["yes", "no", "any"] as const)} value={format.apprenticeship} onChange={(apprenticeship) => onChange({ ...format, apprenticeship })} />
      </section>
      <section>
        <h2 id="format-statut" className="mb-2 text-base font-semibold">{q.format.statut}</h2>
        <ChoiceGroup labelledBy="format-statut" options={labelled(o.sector, ["public", "private", "any"] as const)} value={format.sector} onChange={(sector) => onChange({ ...format, sector })} />
      </section>
    </div>
  );
}

"use client";

import { ChevronDownIcon, PencilIcon } from "lucide-react";
import type { OrientationAnswers, StepId } from "../questionnaire";
import { JOBS, ONISEP_DOMAINS, ONISEP_SUBJECTS, SPECIALTIES } from "../taxonomy";
import { recoTextes } from "../textes";
import { cn } from "@/lib/utils";

const p = recoTextes.profil;
const o = recoTextes.options;

/** Libellés des étiquettes C3 (domaines, sous-domaines, spécialités, familles de métiers), par identifiant. */
const TAG_LABELS = new Map([...ONISEP_DOMAINS, ...ONISEP_SUBJECTS, ...SPECIALTIES, ...JOBS].map((tag) => [tag.id, tag.label]));

/** Écrans dont les réponses s'affichent en pastilles (libellés courts) ; les autres en texte. */
const CHIP_STEPS: readonly StepId[] = [
  "specialties",
  "interestDomains",
  "favoriteSubjects",
  "disciplines",
  "specialization",
  "targetJobs",
  "format",
];

function tagLabels(ids: readonly string[], answers: OrientationAnswers): string[] {
  const jobs = new Map([...(answers.jobOptions?.jobs ?? []), ...answers.searchedJobs].map((job) => [job.id, job.label]));
  return ids.flatMap((id) => {
    const label = jobs.get(id) ?? TAG_LABELS.get(id);
    return label ? [label] : [];
  });
}

/** Réponses d'un écran, en libellés lisibles ; vide si l'élève n'a rien choisi (ou « peu importe »). */
function stepValues(step: StepId, answers: OrientationAnswers): string[] {
  switch (step) {
    case "level":
      return answers.level ? [o.level[answers.level]] : [];
    case "currentStudies":
      return answers.currentStudies ? [o.currentStudies[answers.currentStudies]] : [];
    case "goal":
      if (answers.goal === null) return [];
      return [(answers.currentStudies === "health" ? o.goalSante : o.goal)[answers.goal]];
    case "bacType":
      return answers.bacType ? [o.bacType[answers.bacType]] : [];
    case "currentProgram":
    case "project": {
      const text = answers[step].trim();
      return text ? [text] : [];
    }
    case "pathways":
      return answers.pathways.map((pathway) => o.pathway[pathway]);
    case "orientation":
      return answers.orientation === "any" ? [] : [o.orientation[answers.orientation]];
    case "format": {
      const { duration, apprenticeship, sector } = answers.format;
      const values: (string | null)[] = [
        duration === "any" ? null : o.duration[duration],
        apprenticeship === "any" ? null : p.alternance[apprenticeship],
        sector === "any" ? null : o.sector[sector],
      ];
      return values.filter((value): value is string => value !== null);
    }
    default:
      return tagLabels(answers[step], answers);
  }
}

function Values({ step, values }: { step: StepId; values: string[] }) {
  if (CHIP_STEPS.includes(step)) {
    return (
      <ul className="mt-1.5 flex flex-wrap gap-1.5">
        {values.map((value) => (
          <li key={value} className="rounded-full bg-primary px-2.5 py-1 text-sm leading-tight font-semibold text-primary-foreground">
            {value}
          </li>
        ))}
      </ul>
    );
  }
  return (
    <ul className="mt-0.5 flex flex-col gap-0.5">
      {values.map((value) => (
        <li key={value} className="line-clamp-3 text-base leading-snug font-semibold text-pretty text-foreground">
          {value}
        </li>
      ))}
    </ul>
  );
}

function Progress({ index, total }: { index: number; total: number }) {
  const progress = Math.round(((index + 1) / total) * 100);
  const label = recoTextes.orientation.progression(index + 1, total);
  return (
    <div className="flex flex-col gap-2">
      <div
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={progress}
        aria-label={label}
        className="h-1.5 overflow-hidden rounded-full bg-muted"
      >
        <div
          className="h-full rounded-full bg-primary transition-[width] duration-300 motion-reduce:transition-none"
          style={{ width: `${progress}%` }}
        />
      </div>
      <p className="text-sm text-muted-foreground">{label}</p>
    </div>
  );
}

interface ProfileCardProps {
  steps: readonly StepId[];
  index: number;
  answers: OrientationAnswers;
  /** Revenir à un écran déjà passé (seulement en arrière : les écrans suivants dépendent des réponses) */
  onEdit: (index: number) => void;
}

/** Le profil qui se construit au fil des réponses : écrans passés (modifiables), écran en cours, écrans à venir. */
function ProfileSections({ steps, index, answers, onEdit }: ProfileCardProps) {
  const upcoming: string[] = [];
  const sections = steps.flatMap((step, i) => {
    const label = p.sections[step];
    const values = stepValues(step, answers);
    // Écran pas encore atteint et sans réponse : regroupé dans la ligne « à venir ».
    if (i > index && values.length === 0) {
      upcoming.push(label);
      return [];
    }
    const current = i === index;
    const body = (
      <>
        <span className="flex items-center justify-between gap-2 text-sm text-muted-foreground">
          <span>
            {label}
            {current && <span className="font-semibold text-primary"> · {p.enCours}</span>}
          </span>
          {i < index && <PencilIcon aria-hidden className="size-3.5 opacity-0 transition-opacity group-hover:opacity-100" />}
        </span>
        {values.length > 0 ? (
          <Values step={step} values={values} />
        ) : (
          !current && <span className="mt-0.5 block text-base text-muted-foreground">{p.sansPreference}</span>
        )}
      </>
    );
    return [
      <li key={step} className={cn(current && "-ml-3 border-l-2 border-primary pl-2.5")}>
        {i < index ? (
          <button
            type="button"
            onClick={() => onEdit(i)}
            aria-label={`${p.modifier(label)} (${values.join(", ") || p.sansPreference})`}
            className="group -mx-2 block w-[calc(100%+1rem)] rounded-lg px-2 py-1 text-left transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none"
          >
            {body}
          </button>
        ) : (
          <div className="py-1">{body}</div>
        )}
      </li>,
    ];
  });

  return (
    <div className="flex flex-col gap-4">
      <ol className="flex flex-col gap-3">{sections}</ol>
      {upcoming.length > 0 && (
        <p className="text-sm text-muted-foreground">
          {upcoming.join(" · ")}
          <span className="block text-base">{p.aVenir}</span>
        </p>
      )}
    </div>
  );
}

/** Carte à gauche des questions, sur ordinateur (présentation 3). */
export function ProfileCard(props: ProfileCardProps) {
  return (
    <div className="flex flex-col gap-5 rounded-2xl border border-border bg-card p-5">
      <p className="text-sm font-semibold text-foreground">{p.titre}</p>
      <ProfileSections {...props} />
      <Progress index={props.index} total={props.steps.length} />
    </div>
  );
}

/** Même contenu sur téléphone : un bandeau repliable au-dessus de la question. */
export function ProfileDisclosure(props: ProfileCardProps) {
  return (
    <details className="group/profil rounded-2xl border border-border bg-card">
      <summary className="flex min-h-11 cursor-pointer list-none flex-col gap-2 rounded-2xl px-4 py-3 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring [&::-webkit-details-marker]:hidden">
        <span className="flex items-center justify-between gap-2 text-sm font-semibold text-foreground">
          {p.resumeMobile}
          <ChevronDownIcon aria-hidden className="size-4 transition-transform group-open/profil:rotate-180 motion-reduce:transition-none" />
        </span>
        <Progress index={props.index} total={props.steps.length} />
      </summary>
      <div className="px-4 pb-4">
        <ProfileSections {...props} />
      </div>
    </details>
  );
}

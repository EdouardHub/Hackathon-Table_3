"use client";

import { BriefcaseIcon } from "lucide-react";
import { useId, useState, type KeyboardEvent } from "react";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import type { OnisepJob } from "../jobs";
import type { OrientationAnswers } from "../questionnaire";
import { MAX_TAGS } from "../request-validation";
import { recoTextes } from "../textes";
import { ChoiceGroup } from "./choice-group";

const t = recoTextes.orientation.rechercheMetier;
/** Délai maximal de lecture de la liste (lue une seule fois, au premier focus). */
const TIMEOUT_MS = 8_000;
const MAX_SUGGESTIONS = 8;
const MIN_QUERY_LENGTH = 2;

type JobEntry = { id: string; label: string };

/** Texte sans accents ni majuscules : « ingenieur » trouve « Ingénieur ». */
function folded(text: string): string {
  return text.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();
}

/** Métiers dont le libellé contient tous les mots tapés ; ceux qui commencent par la saisie d'abord. */
function matching(jobs: readonly JobEntry[], query: string): JobEntry[] {
  const words = folded(query).split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];
  const start = folded(query.trim());
  const hits = jobs.filter((job) => {
    const label = folded(job.label);
    return words.every((word) => label.includes(word));
  });
  const first = hits.filter((job) => folded(job.label).startsWith(start));
  const rest = hits.filter((job) => !folded(job.label).startsWith(start));
  return [...first, ...rest].slice(0, MAX_SUGGESTIONS);
}

function parseJobs(data: unknown): JobEntry[] | null {
  if (typeof data !== "object" || data === null || !("jobs" in data) || !Array.isArray(data.jobs)) return null;
  return data.jobs.filter(
    (job): job is JobEntry => typeof job === "object" && job !== null && typeof job.id === "string" && typeof job.label === "string",
  );
}

interface JobSearchProps {
  answers: OrientationAnswers;
  onChange: (patch: Partial<OrientationAnswers>) => void;
}

/**
 * Recherche dans tous les métiers ONISEP (`/api/reco/metiers/liste`), sous la liste proposée d'après les
 * centres d'intérêt : un métier choisi est coché et gardé à part (`searchedJobs`). Motif combobox de l'ARIA.
 */
export function JobSearch({ answers, onChange }: JobSearchProps) {
  const inputId = useId();
  const listId = useId();
  const addedId = useId();
  const [jobs, setJobs] = useState<JobEntry[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);

  const offered = new Set(answers.jobOptions?.jobs.map((job) => job.id) ?? []);
  const isFull = answers.targetJobs.length >= MAX_TAGS;
  const suggestions = jobs === null ? [] : matching(jobs, query);
  const isSearching = open && jobs !== null && query.trim().length >= MIN_QUERY_LENGTH;
  const visible = isSearching && suggestions.length > 0;
  const added = answers.searchedJobs.filter((job) => !offered.has(job.id));

  async function loadJobs(): Promise<void> {
    if (jobs !== null || failed) return;
    try {
      const response = await fetch("/api/reco/metiers/liste", { signal: AbortSignal.timeout(TIMEOUT_MS) });
      const list = parseJobs(response.ok ? await response.json() : null);
      if (list === null) setFailed(true);
      else setJobs(list);
    } catch {
      // Réseau ou base indisponible : l'écran garde la liste proposée, sans recherche.
      setFailed(true);
    }
  }

  function choose(job: JobEntry): void {
    const isChosen = answers.targetJobs.includes(job.id);
    if (!isChosen && isFull) return;
    const isKnown = offered.has(job.id) || answers.searchedJobs.some((searched) => searched.id === job.id);
    const searchedJobs: OnisepJob[] = isKnown ? answers.searchedJobs : [...answers.searchedJobs, { id: job.id, label: job.label, tagIds: [] }];
    onChange({ searchedJobs, targetJobs: isChosen ? answers.targetJobs : [...answers.targetJobs, job.id] });
    setQuery("");
    setOpen(false);
    setActive(-1);
  }

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>): void {
    if (!visible) return;
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      const last = suggestions.length - 1;
      if (event.key === "ArrowDown") setActive((i) => (i >= last ? 0 : i + 1));
      else setActive((i) => (i <= 0 ? last : i - 1));
    } else if (event.key === "Enter" && active >= 0) {
      event.preventDefault();
      choose(suggestions[active]);
    } else if (event.key === "Escape") {
      setOpen(false);
    }
  }

  return (
    <div className="mt-8">
      <label htmlFor={inputId} className="text-base font-medium text-foreground">
        {t.titre}
      </label>
      <div className="relative mt-3">
        <Input
          id={inputId}
          role="combobox"
          aria-autocomplete="list"
          aria-expanded={visible}
          aria-controls={listId}
          aria-activedescendant={visible && active >= 0 ? `${listId}-${active}` : undefined}
          autoComplete="off"
          value={query}
          maxLength={80}
          placeholder={t.exemple}
          onFocus={() => void loadJobs()}
          onChange={(event) => {
            // Liste lue au premier focus, ou à la première frappe si le focus n'a rien déclenché.
            void loadJobs();
            setQuery(event.target.value);
            setActive(-1);
            setOpen(true);
          }}
          onKeyDown={onKeyDown}
          onBlur={() => setOpen(false)}
          className="h-11 rounded-xl bg-card px-4 text-base md:text-base"
        />
        {visible && (
          <ul
            id={listId}
            role="listbox"
            aria-label={t.liste}
            className="absolute inset-x-0 top-full z-20 mt-2 max-h-80 overflow-y-auto rounded-xl border border-border bg-popover p-1 shadow-pop"
          >
            {suggestions.map((job, i) => (
              <li
                key={job.id}
                id={`${listId}-${i}`}
                role="option"
                aria-selected={i === active}
                // mousedown plutôt que click : le choix passe avant la perte de focus qui ferme la liste.
                onMouseDown={(event) => {
                  event.preventDefault();
                  choose(job);
                }}
                onMouseEnter={() => setActive(i)}
                className={cn("flex cursor-pointer items-start gap-2.5 rounded-lg px-3 py-2.5 text-base text-foreground", i === active && "bg-muted")}
              >
                <BriefcaseIcon aria-hidden className="mt-1 size-4 shrink-0 text-muted-foreground" />
                <span className="text-pretty">{job.label}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
      {isSearching && suggestions.length === 0 && <p className="mt-2 text-sm text-muted-foreground">{t.aucun}</p>}
      {failed && <p className="mt-2 text-sm text-muted-foreground">{t.indisponible}</p>}
      {isFull && <p className="mt-2 text-sm text-muted-foreground">{t.plafond(MAX_TAGS)}</p>}
      {added.length > 0 && (
        <div className="mt-4">
          <p id={addedId} className="mb-2 text-sm font-medium text-muted-foreground">
            {t.ajoutes}
          </p>
          <ChoiceGroup
            multiple
            labelledBy={addedId}
            options={added.map((job) => ({ value: job.id, label: job.label }))}
            value={answers.targetJobs}
            onChange={(targetJobs) => onChange({ targetJobs })}
          />
        </div>
      )}
    </div>
  );
}

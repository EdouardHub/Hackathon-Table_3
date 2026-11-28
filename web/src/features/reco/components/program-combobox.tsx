"use client";

import { GraduationCapIcon } from "lucide-react";
import { useEffect, useId, useState, type KeyboardEvent } from "react";
import { Input } from "@/components/ui/input";
import { recoTextes } from "../textes";
import { cn } from "@/lib/utils";

/** Attente après la dernière touche avant de chercher, et délai maximal de la requête. */
const DEBOUNCE_MS = 200;
const TIMEOUT_MS = 5_000;

type Suggestion = { id: string; libelle: string };

interface ProgramComboboxProps {
  value: string;
  onChange: (value: string) => void;
  /** id du titre de la question, qui sert de libellé au champ */
  labelledBy: string;
  maxLength: number;
  placeholder: string;
}

/**
 * Champ « formation actuelle » qui propose, pendant la frappe, les formations du catalogue
 * (`/api/catalogue/suggestions`, même pertinence que la recherche). Le texte reste libre :
 * une suggestion ne fait que le remplir. Motif combobox de l'ARIA (flèches, Entrée, Échap).
 */
export function ProgramCombobox({ value, onChange, labelledBy, maxLength, placeholder }: ProgramComboboxProps) {
  const listId = useId();
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  // Texte pour lequel on cherche : vide juste après un choix, pour ne pas rouvrir la liste.
  const [query, setQuery] = useState("");

  useEffect(() => {
    const q = query.trim();
    if (q.length < 2) return;
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const response = await fetch(`/api/catalogue/suggestions?q=${encodeURIComponent(q)}`, {
          signal: AbortSignal.any([controller.signal, AbortSignal.timeout(TIMEOUT_MS)]),
        });
        const data: unknown = response.ok ? await response.json() : null;
        const liste =
          data && typeof data === "object" && "suggestions" in data && Array.isArray(data.suggestions)
            ? (data.suggestions as Suggestion[])
            : [];
        setSuggestions(liste);
        setActive(-1);
        setOpen(liste.length > 0);
      } catch {
        // Requête annulée, réseau ou base indisponible : on garde le champ libre, sans liste.
      }
    }, DEBOUNCE_MS);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query]);

  const visible = open && query.trim().length >= 2 && suggestions.length > 0;

  function choose(suggestion: Suggestion) {
    onChange(suggestion.libelle.slice(0, maxLength));
    setQuery("");
    setOpen(false);
    setActive(-1);
  }

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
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
    <div className="relative">
      <Input
        role="combobox"
        aria-labelledby={labelledBy}
        aria-autocomplete="list"
        aria-expanded={visible}
        aria-controls={listId}
        aria-activedescendant={visible && active >= 0 ? `${listId}-${active}` : undefined}
        autoComplete="off"
        value={value}
        maxLength={maxLength}
        placeholder={placeholder}
        onChange={(event) => {
          onChange(event.target.value);
          setQuery(event.target.value);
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
          aria-label={recoTextes.orientation.suggestionsFormation}
          className="absolute inset-x-0 top-full z-20 mt-2 max-h-80 overflow-y-auto rounded-xl border border-border bg-popover p-1 shadow-pop"
        >
          {suggestions.map((suggestion, i) => (
            <li
              key={suggestion.id}
              id={`${listId}-${i}`}
              role="option"
              aria-selected={i === active}
              // mousedown plutôt que click : le choix passe avant la perte de focus qui ferme la liste.
              onMouseDown={(event) => {
                event.preventDefault();
                choose(suggestion);
              }}
              onMouseEnter={() => setActive(i)}
              className={cn(
                "flex cursor-pointer items-start gap-2.5 rounded-lg px-3 py-2.5 text-base text-foreground",
                i === active && "bg-muted",
              )}
            >
              <GraduationCapIcon aria-hidden className="mt-1 size-4 shrink-0 text-muted-foreground" />
              <span className="text-pretty">{suggestion.libelle}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

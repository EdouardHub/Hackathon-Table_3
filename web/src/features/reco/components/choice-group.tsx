"use client";

import { CheckIcon } from "lucide-react";
import { useRef, type KeyboardEvent } from "react";
import { cn } from "@/lib/utils";

export interface ChoiceOption<T extends string> {
  value: T;
  label: string;
  /** Repère court affiché dans le bouton et lu avec le libellé (« suggéré ») */
  badge?: string;
}

interface BaseProps<T extends string> {
  /** id de l'élément qui sert de libellé au groupe (titre de la question) */
  labelledBy: string;
  options: readonly ChoiceOption<T>[];
  /** "list" : une option par ligne, pour les libellés longs */
  layout?: "wrap" | "list";
}

interface SingleChoiceProps<T extends string> extends BaseProps<T> {
  multiple?: false;
  value: T | null;
  onChange: (value: T) => void;
}

interface MultipleChoiceProps<T extends string> extends BaseProps<T> {
  multiple: true;
  value: readonly T[];
  onChange: (value: T[]) => void;
  max?: number;
}

export type ChoiceGroupProps<T extends string> = SingleChoiceProps<T> | MultipleChoiceProps<T>;

const BASE =
  "inline-flex min-h-10 items-center gap-2 border transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transition-none";
/** DESIGN.md : pilules pour les choix courts, options de liste arrondies à 12 px (`rounded-xl`). */
const SHAPE = {
  wrap: "rounded-full px-4 py-2 text-sm font-medium sm:text-base",
  list: "w-full justify-between rounded-xl px-4 py-3 text-left text-base",
};
const ARROW_STEP: Record<string, number> = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };
const OFF = "border-border bg-background text-foreground hover:border-primary/40 hover:bg-accent";
/** Pilule choisie en bleu plein (comme les pastilles actives) ; ligne choisie en `accent` (« option active »). */
const ON = {
  wrap: "border-primary bg-primary text-primary-foreground",
  list: "border-primary bg-accent text-accent-foreground",
};
const BADGE = {
  onWrap: "bg-primary-foreground/20 text-primary-foreground",
  onList: "bg-background text-accent-foreground",
  off: "bg-accent text-accent-foreground",
};

/**
 * Choix sous forme de boutons : radio (un seul choix) ou boutons à bascule (plusieurs choix).
 * Un seul choix : groupe radio de DESIGN.md (flèches pour changer, Tab pour sortir).
 * Plusieurs choix : chaque bouton est atteignable avec Tab (aria-pressed).
 */
export function ChoiceGroup<T extends string>(props: ChoiceGroupProps<T>) {
  const layout = props.layout ?? "wrap";
  const isFull = props.multiple === true && props.max !== undefined && props.value.length >= props.max;
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);
  const selectedIndex = props.multiple === true ? -1 : props.options.findIndex((option) => option.value === props.value);

  /** Groupe radio : seul le bouton choisi (ou le premier) reçoit le focus avec Tab. */
  function tabIndexFor(index: number): number | undefined {
    if (props.multiple === true) return undefined;
    return index === Math.max(selectedIndex, 0) ? 0 : -1;
  }

  function onKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number): void {
    const step = ARROW_STEP[event.key];
    if (props.multiple === true || step === undefined) return;
    event.preventDefault();
    const nextIndex = (index + step + props.options.length) % props.options.length;
    props.onChange(props.options[nextIndex].value);
    buttons.current[nextIndex]?.focus();
  }

  function isSelected(value: T): boolean {
    return props.multiple === true ? props.value.includes(value) : props.value === value;
  }

  function select(value: T): void {
    if (props.multiple !== true) {
      props.onChange(value);
      return;
    }
    if (props.value.includes(value)) {
      props.onChange(props.value.filter((item) => item !== value));
      return;
    }
    if (!isFull) props.onChange([...props.value, value]);
  }

  return (
    <div
      role={props.multiple === true ? "group" : "radiogroup"}
      aria-labelledby={props.labelledBy}
      className={cn("flex gap-2", layout === "list" ? "flex-col" : "flex-wrap")}
    >
      {props.options.map((option, index) => {
        const selected = isSelected(option.value);
        const ariaProps = props.multiple === true ? { "aria-pressed": selected } : { role: "radio", "aria-checked": selected };
        return (
          <button
            key={option.value}
            ref={(element) => {
              buttons.current[index] = element;
            }}
            type="button"
            tabIndex={tabIndexFor(index)}
            onClick={() => select(option.value)}
            onKeyDown={(event) => onKeyDown(event, index)}
            disabled={isFull && !selected}
            className={cn(BASE, SHAPE[layout], selected ? ON[layout] : OFF)}
            {...ariaProps}
          >
            <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
              {option.label}
              {option.badge && (
                <span
                  className={cn(
                    "inline-block rounded-full px-2 py-0.5 text-xs font-medium",
                    !selected ? BADGE.off : layout === "wrap" ? BADGE.onWrap : BADGE.onList,
                  )}
                >
                  {option.badge}
                </span>
              )}
            </span>
            {/* Coche : l'état choisi ne repose pas sur la couleur seule (le rôle ARIA le dit aux lecteurs d'écran) */}
            {selected && <CheckIcon aria-hidden="true" className="size-4 shrink-0" />}
          </button>
        );
      })}
    </div>
  );
}

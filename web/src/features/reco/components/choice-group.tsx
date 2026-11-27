"use client";

import { cn } from "@/lib/utils";

export interface ChoiceOption<T extends string> {
  value: T;
  label: string;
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
  "border text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50";
const SHAPE = { wrap: "rounded-full px-4 py-2", list: "w-full rounded-lg px-4 py-3 text-left text-base" };
const OFF = "border-border bg-background text-secondary-foreground hover:border-primary/40 hover:bg-accent";
const ON = "border-primary bg-primary text-primary-foreground";

/**
 * Choix sous forme de boutons : radio (un seul choix) ou boutons à bascule (plusieurs choix).
 * Accessible au clavier et aux lecteurs d'écran (rôles radio / aria-pressed).
 */
export function ChoiceGroup<T extends string>(props: ChoiceGroupProps<T>) {
  const layout = props.layout ?? "wrap";
  const isFull = props.multiple === true && props.max !== undefined && props.value.length >= props.max;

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
      {props.options.map((option) => {
        const selected = isSelected(option.value);
        const ariaProps = props.multiple === true ? { "aria-pressed": selected } : { role: "radio", "aria-checked": selected };
        return (
          <button
            key={option.value}
            type="button"
            onClick={() => select(option.value)}
            disabled={isFull && !selected}
            className={cn(BASE, SHAPE[layout], selected ? ON : OFF)}
            {...ariaProps}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}

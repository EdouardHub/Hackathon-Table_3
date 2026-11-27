import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * Règle commune des menus (web/DESIGN.md) :
 * - onglets soulignés pour passer d'une section à l'autre d'une page ;
 * - pastilles à bordure pour filtrer une liste.
 * Ce sont des liens : l'URL garde l'onglet ou le filtre choisi.
 */

export type ElementMenu = {
  cle: string;
  libelle: ReactNode;
  href: string;
  actif: boolean;
  /** Nombre affiché après le libellé, ex. « Formations (431) ». */
  compte?: number;
};

const nombre = new Intl.NumberFormat("fr-FR");

export function OngletsSoulignes({
  label,
  elements,
  className,
  pleineLargeur = false,
}: {
  label: string;
  elements: ElementMenu[];
  className?: string;
  /** Sous l'en-tête d'une page : la barre occupe toute la largeur et reste visible au défilement. */
  pleineLargeur?: boolean;
}) {
  const liste = (
    <ul className={cn("flex gap-1 overflow-x-auto", pleineLargeur && "mx-auto w-full max-w-6xl px-4 sm:px-6")}>
      {elements.map((e) => (
        <li key={e.cle}>
          <Link
            href={e.href}
            scroll={false}
            aria-current={e.actif ? "page" : undefined}
            className={cn(
              "relative flex h-12 items-center px-3 text-base font-semibold whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring sm:px-4",
              e.actif
                ? "text-primary after:absolute after:inset-x-2 after:bottom-0 after:h-0.5 after:rounded-full after:bg-primary"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            {e.libelle}
            {e.compte !== undefined && <span className="ml-1.5 font-medium tabular-nums">({nombre.format(e.compte)})</span>}
          </Link>
        </li>
      ))}
    </ul>
  );

  return (
    <nav
      aria-label={label}
      className={cn(
        "border-b border-border",
        pleineLargeur && "sticky top-16 z-30 bg-background/95 backdrop-blur",
        className,
      )}
    >
      {liste}
    </nav>
  );
}

/** Classe d'une pastille de filtre (aussi utilisable hors de `<Pastilles>`). */
export function classePastille(actif: boolean) {
  return cn(
    "inline-flex min-h-9 items-center rounded-full border px-3.5 text-sm font-medium whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
    actif
      ? "border-primary bg-primary text-primary-foreground"
      : "border-border bg-background text-foreground hover:border-primary/50 hover:bg-accent",
  );
}

export function Pastilles({
  label,
  labelledBy,
  elements,
  className,
}: {
  /** Nom du groupe (ou `labelledBy` si un libellé visible existe déjà). */
  label?: string;
  labelledBy?: string;
  elements: ElementMenu[];
  className?: string;
}) {
  return (
    <ul
      aria-label={labelledBy ? undefined : label}
      aria-labelledby={labelledBy}
      className={cn("-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0", className)}
    >
      {elements.map((e) => (
        <li key={e.cle}>
          <Link href={e.href} scroll={false} aria-current={e.actif ? "true" : undefined} className={classePastille(e.actif)}>
            {e.libelle}
            {e.compte !== undefined && <span className="ml-1 tabular-nums opacity-80">({nombre.format(e.compte)})</span>}
          </Link>
        </li>
      ))}
    </ul>
  );
}

"use client";

import {
  BookOpenIcon,
  BriefcaseIcon,
  CogIcon,
  FlaskConicalIcon,
  LaptopIcon,
  PaletteIcon,
  ScaleIcon,
  StethoscopeIcon,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import { useNiveau } from "./niveau-context";
import { Suspense, use } from "react";
import { DOMAINES, type IdDomaine } from "@/lib/data/domaines";
import type { NombresParDomaine } from "@/lib/data/recherche";
import { domaines as maquette } from "@/lib/mock/accueil";
import type { Niveau } from "@/lib/niveaux";
import { routes } from "@/lib/routes";
import { t } from "@/lib/textes";

const ICONES: Record<IdDomaine, LucideIcon> = {
  sante: StethoscopeIcon,
  ingenierie: CogIcon,
  droit: ScaleIcon,
  commerce: BriefcaseIcon,
  sciences: FlaskConicalIcon,
  lettres: BookOpenIcon,
  arts: PaletteIcon,
  numerique: LaptopIcon,
};

const nombre = new Intl.NumberFormat("fr-FR");

/** Nombre fictif de la maquette pour un niveau ; pour « Tous », la somme des niveaux. */
function nombreMaquette(parNiveau: Record<Niveau, number> | undefined, niveau: Niveau | null) {
  if (!parNiveau) return 0;
  return niveau ? parNiveau[niveau] : Object.values(parNiveau).reduce((a, b) => a + b, 0);
}
const textes = t.accueil.domaines;

/** Grille des 8 grands domaines ; `nombres` null pendant le chargement. */
function Grille({ nombres }: { nombres: NombresParDomaine | null | undefined }) {
  const { niveau } = useNiveau();
  // Vraies données (C3) si disponibles ; sinon les nombres fictifs de la maquette.
  const reels = nombres && !nombres.isDemo ? nombres.nombres : null;

  return (
    <>
      <ul className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-4">
        {DOMAINES.map((domaine) => {
          const Icone = ICONES[domaine.id];
          const n =
            nombres === undefined
              ? null
              : reels
                ? reels[domaine.id][niveau ?? "tous"]
                : nombreMaquette(maquette.find((d) => d.id === domaine.id)?.nombreFormations, niveau);
          return (
            <li key={domaine.id}>
              <Link
                href={routes.recherche({ domaine: domaine.id, niveau: niveau ?? undefined })}
                className="group flex h-full min-h-32 flex-col justify-between gap-4 rounded-2xl border border-border bg-background p-4 transition-colors hover:border-primary/50 hover:bg-accent/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:p-5"
              >
                <Icone aria-hidden strokeWidth={1.6} className="size-7 text-foreground" />
                <span>
                  <span className="block font-heading text-base leading-snug font-bold text-pretty text-foreground sm:text-lg">
                    {domaine.nom}
                  </span>
                  <span className="mt-0.5 block min-h-5 text-sm text-muted-foreground tabular-nums">
                    {n === null ? <span className="inline-block h-3.5 w-24 animate-pulse rounded bg-muted" /> : textes.formations(nombre.format(n))}
                  </span>
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
      <p className="mt-3 text-sm text-muted-foreground">{reels ? textes.source : nombres === undefined ? " " : textes.note}</p>
    </>
  );
}

function GrilleChargee({ nombres }: { nombres: Promise<NombresParDomaine | null> }) {
  return <Grille nombres={use(nombres)} />;
}

export function DomainGrid({ nombres }: { nombres: Promise<NombresParDomaine | null> }) {
  return (
    <section aria-labelledby="titre-domaines" className="mx-auto w-full max-w-6xl px-4 sm:px-6">
      <h2 id="titre-domaines" className="text-2xl font-bold tracking-tight sm:text-3xl">
        {textes.titre}
      </h2>
      <Suspense fallback={<Grille nombres={undefined} />}>
        <GrilleChargee nombres={nombres} />
      </Suspense>
    </section>
  );
}

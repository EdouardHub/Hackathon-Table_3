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
import { domaines, type IdDomaine } from "@/lib/mock/accueil";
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
const textes = t.accueil.domaines;

export function DomainGrid() {
  const { niveau } = useNiveau();

  return (
    <section aria-labelledby="titre-domaines" className="mx-auto w-full max-w-6xl px-4 sm:px-6">
      <h2 id="titre-domaines" className="text-2xl font-bold tracking-tight sm:text-3xl">
        {textes.titre}
      </h2>
      <ul className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-4">
        {domaines.map((domaine) => {
          const Icone = ICONES[domaine.id];
          return (
            <li key={domaine.id}>
              <Link
                href={routes.recherche({ domaine: domaine.id, niveau })}
                className="group flex h-full min-h-32 flex-col justify-between gap-4 rounded-2xl border border-border bg-background p-4 transition-colors hover:border-primary/50 hover:bg-accent/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:p-5"
              >
                <Icone aria-hidden strokeWidth={1.6} className="size-7 text-foreground" />
                <span>
                  <span className="block font-heading text-base leading-snug font-bold text-foreground sm:text-lg">
                    {domaine.nom}
                  </span>
                  <span className="mt-0.5 block text-sm text-muted-foreground tabular-nums">
                    {textes.formations(nombre.format(domaine.nombreFormations[niveau]))}
                  </span>
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
      <p className="mt-3 text-sm text-muted-foreground">{textes.note}</p>
    </section>
  );
}

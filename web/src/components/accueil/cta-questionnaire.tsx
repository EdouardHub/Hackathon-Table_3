"use client";

import { SparklesIcon } from "lucide-react";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { useNiveau } from "./niveau-context";
import { routes } from "@/lib/routes";
import { t } from "@/lib/textes";
import { cn } from "@/lib/utils";

const textes = t.accueil.cta;

export function CtaQuestionnaire() {
  const { niveau } = useNiveau();

  return (
    <section aria-labelledby="titre-cta" className="mx-auto w-full max-w-6xl px-4 sm:px-6">
      <div className="flex flex-col items-start gap-6 rounded-3xl bg-muted px-6 py-10 sm:px-10 md:flex-row md:items-center md:justify-between md:py-12">
        <div className="max-w-xl">
          <h2 id="titre-cta" className="text-2xl font-bold tracking-tight sm:text-3xl">
            {textes.titre}
          </h2>
          <p className="mt-3 text-lg text-pretty text-muted-foreground">{textes.texte}</p>
        </div>
        <Link
          href={routes.orientation(niveau ?? undefined)}
          className={cn(buttonVariants({ size: "lg" }), "h-12 shrink-0 gap-2 px-6 text-base font-semibold")}
        >
          <SparklesIcon aria-hidden className="size-5" />
          {textes.bouton}
        </Link>
      </div>
    </section>
  );
}

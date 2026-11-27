"use client";

import Link from "next/link";
import { useEffect } from "react";
import { Button, buttonVariants } from "@/components/ui/button";
import { routes } from "@/lib/routes";
import { t } from "@/lib/textes";
import { cn } from "@/lib/utils";

const textes = t.erreurs.inattendue;

/** Erreur inattendue dans une page : on garde l'en-tête et on propose de réessayer. */
export default function ErreurPage({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div role="alert" className="mx-auto flex w-full max-w-xl flex-col items-start gap-4 px-4 py-20 sm:px-6">
      <h1 className="text-3xl font-extrabold tracking-tight">{textes.titre}</h1>
      <p className="text-lg text-muted-foreground">{textes.texte}</p>
      <div className="mt-2 flex flex-wrap gap-2">
        <Button size="lg" onClick={() => retry()} className="h-11 px-5 text-base font-semibold">
          {textes.reessayer}
        </Button>
        <Link
          href={routes.accueil}
          className={cn(buttonVariants({ variant: "outline", size: "lg" }), "h-11 px-5 text-base")}
        >
          {textes.accueil}
        </Link>
      </div>
    </div>
  );
}

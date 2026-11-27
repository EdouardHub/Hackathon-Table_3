import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { routes } from "@/lib/routes";
import { t } from "@/lib/textes";
import { cn } from "@/lib/utils";

const textes = t.erreurs.introuvable;

/** 404 de tout le site (les fiches ont leur propre page « établissement introuvable »). */
export default function PageIntrouvable() {
  return (
    <div className="mx-auto flex w-full max-w-xl flex-col items-start gap-4 px-4 py-20 sm:px-6">
      <p className="font-heading text-6xl font-extrabold text-primary tabular-nums" aria-hidden>
        404
      </p>
      <h1 className="text-3xl font-extrabold tracking-tight">{textes.titre}</h1>
      <p className="text-lg text-muted-foreground">{textes.texte}</p>
      <div className="mt-2 flex flex-wrap gap-2">
        <Link href={routes.accueil} className={cn(buttonVariants({ size: "lg" }), "h-11 px-5 text-base font-semibold")}>
          {textes.accueil}
        </Link>
        <Link
          href={routes.recherche({})}
          className={cn(buttonVariants({ variant: "outline", size: "lg" }), "h-11 px-5 text-base")}
        >
          {textes.recherche}
        </Link>
      </div>
    </div>
  );
}

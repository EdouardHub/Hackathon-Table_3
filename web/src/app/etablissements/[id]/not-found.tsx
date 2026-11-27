import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { routes } from "@/lib/routes";
import { t } from "@/lib/textes";
import { cn } from "@/lib/utils";

const textes = t.fiche.introuvable;

export default function EtablissementIntrouvable() {
  return (
    <div className="mx-auto flex w-full max-w-xl flex-col items-start gap-4 px-4 py-20 sm:px-6">
      <h1 className="text-3xl font-extrabold tracking-tight">{textes.titre}</h1>
      <p className="text-lg text-muted-foreground">{textes.texte}</p>
      <Link href={routes.accueil} className={cn(buttonVariants({ size: "lg" }), "mt-2 h-11 px-5 text-base")}>
        {textes.bouton}
      </Link>
    </div>
  );
}

import { t } from "@/lib/textes";
import { RechercheForm } from "./recherche-form";

export default function AccueilPage() {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 md:py-24">
      <div className="max-w-3xl">
        <h1 className="text-5xl font-extrabold leading-[1.05] tracking-tight text-primary sm:text-6xl md:text-7xl">
          {t.accueil.titre}
        </h1>
        <p className="mt-6 max-w-[62ch] text-lg leading-relaxed text-muted-foreground">
          {t.accueil.intro}
        </p>
        <div className="mt-10">
          <RechercheForm />
        </div>
        <p className="mt-12 max-w-[62ch] border-l-2 border-primary pl-4 text-sm leading-relaxed text-foreground/80">
          {t.accueil.promesse}
        </p>
      </div>
    </div>
  );
}

import type { Metadata } from "next";
import { ShieldCheckIcon } from "lucide-react";
import { ListeClassement } from "@/components/accueil/classement-avis";
import { classementAvis, estCritereClassement } from "@/lib/data/classement";
import { t } from "@/lib/textes";
import { ChoixCritere } from "./choix-critere";

const textes = t.classement;

export const metadata: Metadata = { title: textes.titreMeta };

/** Classement complet des formations par leurs étudiants vérifiés (C8), ouvert depuis l'accueil. */
export default async function ClassementPage({ searchParams }: PageProps<"/classement">) {
  const brut = (await searchParams).critere;
  const valeur = Array.isArray(brut) ? brut[0] : brut;
  const critere = valeur && estCritereClassement(valeur) ? valeur : "global";
  const classement = classementAvis(null, critere);

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-10 sm:px-6 md:py-12">
      <p className="flex items-center gap-2 text-sm font-semibold text-accent-foreground">
        <ShieldCheckIcon aria-hidden className="size-4" />
        {t.accueil.classement.surtitre}
      </p>
      <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-pretty sm:text-4xl">{textes.titre}</h1>
      <p className="mt-3 max-w-[70ch] text-base text-muted-foreground">{textes.intro}</p>

      <div className="mt-6">
        <ChoixCritere actif={critere} />
      </div>

      <div className="mt-6 rounded-2xl border border-border px-5 py-2">
        {/* `key` : un autre critère remontre le squelette pendant le chargement. */}
        <ListeClassement key={critere} classement={classement} />
      </div>
      <p className="mt-3 text-sm text-muted-foreground">
        {critere === "global" ? t.accueil.classement.methode : textes.methodeCritere(textes.criteres[critere])}
      </p>
    </div>
  );
}

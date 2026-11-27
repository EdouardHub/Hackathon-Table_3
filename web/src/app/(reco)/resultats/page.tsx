import type { Metadata } from "next";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { RecoResultsView } from "@/features/reco/components/reco-results-view";
import { pickMockResponse } from "@/features/reco/mocks/pick-mock";
import { PROFILE_PARAM, decodeProfile } from "@/features/reco/profile-url";
import { recoTextes } from "@/features/reco/textes";

export const metadata: Metadata = { title: recoTextes.resultats.metaTitre };

const t = recoTextes.resultats;

interface ResultatsPageProps {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

/**
 * `/resultats?profil=…` : formations classées pour le profil reçu.
 * Pour l'instant, la réponse vient de la maquette C5 ; l'API `POST /api/reco` la remplacera (T-REC-07).
 */
export default async function ResultatsPage({ searchParams }: ResultatsPageProps) {
  const params = await searchParams;
  const param = params[PROFILE_PARAM];
  const request = decodeProfile(typeof param === "string" ? param : null);

  if (!request) {
    return (
      <div className="mx-auto w-full max-w-3xl px-4 py-16 sm:px-6">
        <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">{t.profilInvalideTitre}</h1>
        <p className="mt-4 text-muted-foreground">{t.profilInvalide}</p>
        <Link href="/orientation" className={buttonVariants({ size: "lg", className: "mt-8 h-11 px-6 text-base font-semibold" })}>
          {t.recommencer}
        </Link>
      </div>
    );
  }

  const response = pickMockResponse(request);

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-12 sm:px-6 md:py-16">
      <h1 className="text-4xl font-extrabold tracking-tight text-primary sm:text-5xl">{t.titre}</h1>
      <p className="mt-4 max-w-[62ch] text-lg leading-relaxed text-muted-foreground">{t.intro}</p>
      <div className="mt-10">
        <RecoResultsView response={response} />
      </div>
      <Link href="/orientation" className={buttonVariants({ variant: "outline", className: "mt-10" })}>
        {t.modifier}
      </Link>
    </div>
  );
}

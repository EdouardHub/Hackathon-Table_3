import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { buttonVariants } from "@/components/ui/button";
import { RecoResultsView } from "@/features/reco/components/reco-results-view";
import { recommend } from "@/features/reco/engine/recommend";
import { createSupabaseProgramRepository } from "@/features/reco/engine/supabase-repository";
import { interpretProject } from "@/features/reco/llm/interpret-project";
import { PROFILE_PARAM, decodeProfile, resultsHref } from "@/features/reco/profile-url";
import type { ResultReviews } from "@/features/reco/reviews/review-summaries";
import { readResultReviews } from "@/features/reco/reviews/supabase-reviews";
import { recoTextes } from "@/features/reco/textes";
import type { RecoRequest, RecoResponse } from "@/features/reco/types";
import { getCurrentUser } from "@/features/social";
import { routes } from "@/lib/routes";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: recoTextes.resultats.metaTitre };

const t = recoTextes.resultats;

interface ResultatsPageProps {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

/** Même moteur que `POST /api/reco`, appelé directement côté serveur (pas d'appel HTTP à soi-même). */
async function loadRecommendation(request: RecoRequest): Promise<RecoResponse | null> {
  try {
    return await recommend(request, createSupabaseProgramRepository(await createClient()), interpretProject);
  } catch (error: unknown) {
    console.error("[resultats] recommandation impossible :", error);
    return null;
  }
}

/** Avis vérifiés des résultats (C8, T-REC-16) : affichage seulement ; sans eux, la page s'affiche quand même. */
async function loadReviews(response: RecoResponse): Promise<Record<string, ResultReviews>> {
  if (response.meta.isMock || response.results.length === 0) return {};
  try {
    return await readResultReviews(await createClient(), response.results);
  } catch (error: unknown) {
    console.warn("[resultats] avis vérifiés indisponibles :", error instanceof Error ? error.message : error);
    return {};
  }
}

function Message({ title, text, linkLabel }: { title: string; text: string; linkLabel: string }) {
  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-16 sm:px-6">
      <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">{title}</h1>
      <p className="mt-4 text-base text-muted-foreground">{text}</p>
      <Link href="/orientation" className={buttonVariants({ size: "lg", className: "mt-8 h-11 px-6 text-base font-semibold" })}>
        {linkLabel}
      </Link>
    </div>
  );
}

/**
 * `/resultats?profil=…` : formations réelles classées pour le profil reçu, avec curseurs.
 * Réservé aux comptes (D-EQ-05, C9) : sans connexion, renvoi vers `/connexion?suivant=…`,
 * qui ramène ici avec le même profil une fois connecté.
 */
export default async function ResultatsPage({ searchParams }: ResultatsPageProps) {
  const params = await searchParams;
  const param = params[PROFILE_PARAM];
  const request = decodeProfile(typeof param === "string" ? param : null);
  if (!request) {
    return <Message title={t.profilInvalideTitre} text={t.profilInvalide} linkLabel={t.recommencer} />;
  }

  // redirect() interrompt le rendu : appelé hors de tout try/catch (doc de Next 16).
  const user = await getCurrentUser();
  if (user === null) redirect(routes.connexionPuis(resultsHref(request)));

  const response = await loadRecommendation(request);
  if (!response) {
    return <Message title={t.indisponibleTitre} text={t.indisponible} linkLabel={t.modifier} />;
  }
  const reviews = await loadReviews(response);

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-12 sm:px-6 md:py-16">
      <h1 className="text-4xl font-extrabold tracking-tight text-primary sm:text-5xl">{t.titre}</h1>
      <p className="mt-4 max-w-[62ch] text-lg leading-relaxed text-muted-foreground">{t.intro}</p>
      <div className="mt-10">
        <RecoResultsView response={response} reviews={reviews} />
      </div>
      <Link href="/orientation" className={buttonVariants({ variant: "outline", className: "mt-10" })}>
        {t.modifier}
      </Link>
    </div>
  );
}

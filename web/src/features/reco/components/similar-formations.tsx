import Link from "next/link";
import { Suspense } from "react";
import { DemoBadge } from "@/components/accueil/demo-badge";
import { Skeleton } from "@/components/ui/skeleton";
import { decouperIntitule, nomEtablissement } from "@/lib/data/intitules";
import { LIBELLE_DIPLOME, libelleNiveauSortie } from "@/lib/data/libelles";
import { routes } from "@/lib/routes";
import { createClient } from "@/lib/supabase/server";
import { cn } from "@/lib/utils";
import { findSimilarPrograms, type SimilarProgramsResult } from "../similar/find-similar";
import type { SimilarProgram } from "../similar/rank-similar";
import { createSupabaseSimilarRepository } from "../similar/similar-repository";
import { ONISEP_ATTRIBUTION, TAG_LABELS } from "../taxonomy";
import { recoTextes } from "../textes";

const textes = recoTextes.formationsProches;
/** Étiquettes en commun citées au plus sur une carte. */
const MAX_SHARED_LABELS = 3;

export interface SimilarFormationsProps {
  /** C2 `programs.id` de la formation mise en avant sur la fiche */
  programId: string;
  className?: string;
}

/**
 * Formations proches d'une formation, dans d'autres établissements (C5 v1.3, T-REC-18).
 * Composant serveur : il lit la base lui-même, s'affiche en différé (squelette) et ne rend
 * rien si aucune formation n'est assez proche ou si la base ne répond pas.
 */
export function SimilarFormations({ programId, className }: SimilarFormationsProps) {
  return (
    <Suspense fallback={<SimilarFormationsSkeleton className={className} />}>
      <SimilarFormationsSection programId={programId} className={className} />
    </Suspense>
  );
}

async function loadSimilar(programId: string): Promise<SimilarProgramsResult | null> {
  try {
    const client = await createClient();
    return await findSimilarPrograms(createSupabaseSimilarRepository(client), programId);
  } catch (error: unknown) {
    // La fiche reste utilisable sans cette section ; la cause est journalisée côté serveur.
    console.warn(`[reco] formations proches de ${programId} indisponibles :`, error instanceof Error ? error.message : error);
    return null;
  }
}

async function SimilarFormationsSection({ programId, className }: SimilarFormationsProps) {
  const result = await loadSimilar(programId);
  if (result === null || result.items.length === 0) return null;
  const level = result.anchorLevelAfterBac;
  const niveau = level !== null && level > 0 ? libelleNiveauSortie(level) : null;
  const titleId = `formations-proches-${programId}`;

  return (
    <section aria-labelledby={titleId} className={cn("flex flex-col gap-4", className)}>
      <div>
        <h3 id={titleId} className="text-xl font-bold tracking-tight">
          {textes.titre}
        </h3>
        <p className="mt-1 text-pretty text-muted-foreground">{textes.intro(decouperIntitule(result.anchorName).titre, niveau)}</p>
      </div>
      <ul className="grid gap-3 md:grid-cols-2">
        {result.items.map((item) => (
          <li key={item.programId}>
            <SimilarCard item={item} />
          </li>
        ))}
      </ul>
      <p className="text-xs text-muted-foreground">{ONISEP_ATTRIBUTION}</p>
    </section>
  );
}

function degreeLabel(degreeType: string): string {
  return (LIBELLE_DIPLOME as Readonly<Record<string, string>>)[degreeType] ?? LIBELLE_DIPLOME.other;
}

/** Carte entière cliquable : le lien du titre s'étend sur la carte, le focus clavier entoure la carte. */
function SimilarCard({ item }: { item: SimilarProgram }) {
  const { titre, precision } = decouperIntitule(item.programName);
  const shared = item.sharedTagIds
    .map((id) => TAG_LABELS.get(id))
    .filter((label): label is string => label !== undefined)
    .slice(0, MAX_SHARED_LABELS);

  return (
    <article className="relative flex h-full flex-col gap-2 rounded-2xl border border-border bg-background p-5 transition-colors hover:border-primary/60 has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-offset-2 has-[a:focus-visible]:outline-ring motion-reduce:transition-none">
      <div className="flex flex-wrap items-center gap-2 text-sm">
        <span className="font-semibold text-muted-foreground">{degreeLabel(item.degreeType)}</span>
        {item.sameName && (
          <span className="rounded-full border border-border px-2 py-0.5 text-xs font-medium text-foreground">{textes.memeFormation}</span>
        )}
        {item.isDemo && <DemoBadge />}
      </div>
      <h4 className="font-heading text-lg leading-snug font-bold text-pretty">
        <Link
          href={routes.etablissement(item.institutionId, "formations", { formation: item.programId })}
          className="underline-offset-4 after:absolute after:inset-0 after:rounded-2xl hover:underline focus-visible:outline-none"
        >
          {titre}
          {/* Lien distinct dans la liste des liens d'un lecteur d'écran : même titre, autre établissement */}
          <span className="sr-only">
            {", "}
            {nomEtablissement(item.institutionName)}
          </span>
        </Link>
      </h4>
      {precision && <p className="-mt-1 text-sm text-pretty text-muted-foreground">{precision}</p>}
      <p className="text-sm text-foreground">
        {nomEtablissement(item.institutionName)}
        {item.city && <span className="text-muted-foreground"> · {item.city}</span>}
      </p>
      {shared.length > 0 && <p className="text-sm text-pretty text-muted-foreground">{textes.enCommun(shared.join(" · "))}</p>}
      {item.otherLocationCount > 0 && (
        <p className="mt-auto pt-1 text-sm text-muted-foreground">{textes.autresEtablissements(item.otherLocationCount)}</p>
      )}
    </article>
  );
}

function SimilarFormationsSkeleton({ className }: { className?: string }) {
  return (
    <div role="status" aria-label={textes.chargement} className={cn("flex flex-col gap-4", className)}>
      <Skeleton className="h-7 w-96 max-w-full" />
      <Skeleton className="h-5 w-[28rem] max-w-full" />
      <div className="grid gap-3 md:grid-cols-2">
        <Skeleton className="h-36 rounded-2xl" />
        <Skeleton className="h-36 rounded-2xl" />
      </div>
    </div>
  );
}

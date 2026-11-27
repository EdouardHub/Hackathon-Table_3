import type { ProjectInterpretation } from "../engine/recommend";
import { normalizeText } from "../engine/text-match";
import seed from "./project-cache.json";

/**
 * Cache commité des interprétations du LLM (T-REC-12) : phrases de projet et formations actuelles
 * du parcours master (T-REC-24). Consulté avant tout appel au LLM : la démo donne les mêmes
 * résultats sur toutes les machines, même si le SSP Cloud ne répond pas. Les étiquettes restent
 * revalidées par l'appelant (liste fermée).
 */

export interface CachedInterpretation {
  /** Texte d'origine, pour relire le fichier */
  phrase: string;
  tags: string[];
  model: string;
  /** Date de l'interprétation (AAAA-MM-JJ) */
  date: string;
}

/** Ce qui a été interprété : une phrase de projet ou l'intitulé d'une formation actuelle. */
export type CacheKind = "project" | "program";

/** Section du fichier pour chaque sorte d'interprétation. */
export const CACHE_SECTIONS = { project: "entries", program: "programs" } as const satisfies Record<CacheKind, string>;

/** Chemin du fichier, depuis `web/` (dossier de lancement de `next dev`). */
export const PROJECT_CACHE_FILE = "src/features/reco/llm/project-cache.json";

/** Clé d'un texte : sans casse, accents ni ponctuation (« Data ! » = « data »). */
export function projectKey(text: string): string {
  return normalizeText(text);
}

const sections: Readonly<Record<CacheKind, Readonly<Record<string, CachedInterpretation>>>> = {
  project: seed.entries,
  program: seed.programs,
};

/** Interprétation enregistrée pour ce texte, ou `null`. */
export function cachedInterpretation(kind: CacheKind, text: string): ProjectInterpretation | null {
  const entry = sections[kind][projectKey(text)];
  return entry === undefined ? null : { tags: [...entry.tags], model: entry.model };
}

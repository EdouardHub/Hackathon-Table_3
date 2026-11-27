import type { ProjectInterpretation } from "../engine/recommend";
import { normalizeText } from "../engine/text-match";
import seed from "./project-cache.json";

/**
 * Cache commité des interprétations de phrases de projet (T-REC-12). Consulté avant tout appel
 * au LLM : la démo donne les mêmes résultats sur toutes les machines, même si le SSP Cloud
 * ne répond pas. Les étiquettes restent revalidées par l'appelant (liste fermée).
 */

export interface CachedInterpretation {
  /** Phrase d'origine, pour relire le fichier */
  phrase: string;
  tags: string[];
  model: string;
  /** Date de l'interprétation (AAAA-MM-JJ) */
  date: string;
}

/** Chemin du fichier, depuis `web/` (dossier de lancement de `next dev`). */
export const PROJECT_CACHE_FILE = "src/features/reco/llm/project-cache.json";

/** Clé d'une phrase : sans casse, accents ni ponctuation (« Data ! » = « data »). */
export function projectKey(text: string): string {
  return normalizeText(text);
}

const entries: Readonly<Record<string, CachedInterpretation>> = seed.entries;

/** Interprétation enregistrée pour cette phrase, ou `null`. */
export function cachedInterpretation(text: string): ProjectInterpretation | null {
  const entry = entries[projectKey(text)];
  return entry === undefined ? null : { tags: [...entry.tags], model: entry.model };
}

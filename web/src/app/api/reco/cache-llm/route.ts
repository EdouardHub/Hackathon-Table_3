import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import type { ProjectInterpretation } from "@/features/reco/engine/recommend";
import { interpretProgram } from "@/features/reco/llm/interpret-program";
import { interpretProject } from "@/features/reco/llm/interpret-project";
import {
  CACHE_SECTIONS,
  PROJECT_CACHE_FILE,
  projectKey,
  type CacheKind,
  type CachedInterpretation,
} from "@/features/reco/llm/project-cache";
import { MAX_PROGRAM_LENGTH, MAX_PROJECT_LENGTH } from "@/features/reco/request-validation";

/** Textes au plus par appel et par sorte (chacun peut coûter un appel au LLM). */
const MAX_TEXTS = 50;

type Entries = Record<string, CachedInterpretation>;
type CacheFile = { description: string } & Record<(typeof CACHE_SECTIONS)[CacheKind], Entries>;

const INTERPRETERS: Record<CacheKind, (text: string) => Promise<ProjectInterpretation | null>> = {
  project: interpretProject,
  program: interpretProgram,
};
const MAX_LENGTHS: Record<CacheKind, number> = { project: MAX_PROJECT_LENGTH, program: MAX_PROGRAM_LENGTH };

/** Liste facultative : `[]` si absente, `null` si invalide. */
function textList(value: unknown, maxLength: number): string[] | null {
  if (value === undefined) return [];
  const isValid =
    Array.isArray(value) &&
    value.length <= MAX_TEXTS &&
    value.every((text) => typeof text === "string" && text.trim() !== "" && text.length <= maxLength);
  return isValid ? (value as string[]) : null;
}

/** Entrées triées par clé : un fichier stable, des différences lisibles dans Git. */
function sortedEntries(entries: Entries): Entries {
  return Object.fromEntries(Object.entries(entries).sort(([a], [b]) => a.localeCompare(b)));
}

/** Interprète les textes absents d'une section ; renvoie la section complétée. */
async function fillSection(
  kind: CacheKind,
  texts: readonly string[],
  initial: Entries,
  report: { added: string[]; failed: string[] },
): Promise<Entries> {
  const date = new Date().toISOString().slice(0, 10);
  let entries = initial;
  for (const text of texts) {
    const key = projectKey(text);
    if (entries[key] !== undefined) continue;
    const interpretation = await INTERPRETERS[kind](text);
    if (interpretation === null) {
      report.failed.push(text);
      continue;
    }
    // Voies (C5 v1.4) gardées si le LLM en a lu : le cache commité donne alors la même voie que le LLM.
    const pathways = "pathways" in interpretation && interpretation.pathways?.length ? { pathways: interpretation.pathways } : {};
    entries = { ...entries, [key]: { phrase: text.trim(), tags: interpretation.tags, ...pathways, model: interpretation.model, date } };
    report.added.push(text);
  }
  return entries;
}

/**
 * `POST /api/reco/cache-llm` : remplit le cache commité (T-REC-12) avec le vrai prompt, pour les
 * phrases de projet et les formations actuelles du parcours master (T-REC-24).
 * **Développement seulement** (404 sinon) : la route écrit dans le dépôt.
 * Corps : `{ "phrases"?: string[], "programs"?: string[] }`. Un texte déjà enregistré n'est pas réinterprété.
 */
export async function POST(request: Request): Promise<Response> {
  if (process.env.NODE_ENV !== "development") return new Response(null, { status: 404 });

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Le corps de la requête doit être du JSON." }, { status: 400 });
  }
  const fields = (body ?? {}) as { phrases?: unknown; programs?: unknown };
  const phrases = textList(fields.phrases, MAX_LENGTHS.project);
  const programs = textList(fields.programs, MAX_LENGTHS.program);
  if (phrases === null || programs === null) {
    return Response.json({ error: `Attendu : { "phrases": [...], "programs": [...] }, ${MAX_TEXTS} textes au plus.` }, { status: 400 });
  }

  const file = path.join(process.cwd(), PROJECT_CACHE_FILE);
  const content = JSON.parse(await readFile(file, "utf8")) as CacheFile;
  const report = { added: [] as string[], failed: [] as string[] };
  const entries = await fillSection("project", phrases, content.entries ?? {}, report);
  const programEntries = await fillSection("program", programs, content.programs ?? {}, report);
  if (report.added.length > 0) {
    const updated = { ...content, entries: sortedEntries(entries), programs: sortedEntries(programEntries) };
    await writeFile(file, `${JSON.stringify(updated, null, 2)}\n`, "utf8");
  }
  return Response.json({ ...report, total: Object.keys(entries).length + Object.keys(programEntries).length });
}

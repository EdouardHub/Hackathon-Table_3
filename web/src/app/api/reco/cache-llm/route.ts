import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { interpretProject } from "@/features/reco/llm/interpret-project";
import { PROJECT_CACHE_FILE, projectKey, type CachedInterpretation } from "@/features/reco/llm/project-cache";
import { MAX_PROJECT_LENGTH } from "@/features/reco/request-validation";

/** Phrases au plus par appel (chacune peut coûter un appel au LLM). */
const MAX_PHRASES = 50;

interface CacheFile {
  description: string;
  entries: Record<string, CachedInterpretation>;
}

function isPhraseList(value: unknown): value is string[] {
  return (
    Array.isArray(value) &&
    value.length <= MAX_PHRASES &&
    value.every((phrase) => typeof phrase === "string" && phrase.trim() !== "" && phrase.length <= MAX_PROJECT_LENGTH)
  );
}

/** Entrées triées par clé : un fichier stable, des différences lisibles dans Git. */
function sortedEntries(entries: Record<string, CachedInterpretation>): Record<string, CachedInterpretation> {
  return Object.fromEntries(Object.entries(entries).sort(([a], [b]) => a.localeCompare(b)));
}

/**
 * `POST /api/reco/cache-llm` : remplit le cache commité des phrases de projet (T-REC-12) avec le
 * vrai prompt. **Développement seulement** (404 sinon) : la route écrit dans le dépôt.
 * Corps : `{ "phrases": string[] }`. Une phrase déjà enregistrée n'est pas réinterprétée.
 */
export async function POST(request: Request): Promise<Response> {
  if (process.env.NODE_ENV !== "development") return new Response(null, { status: 404 });

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Le corps de la requête doit être du JSON." }, { status: 400 });
  }
  const phrases = (body as { phrases?: unknown } | null)?.phrases;
  if (!isPhraseList(phrases)) {
    return Response.json({ error: `Attendu : { "phrases": [...] }, ${MAX_PHRASES} phrases au plus.` }, { status: 400 });
  }

  const file = path.join(process.cwd(), PROJECT_CACHE_FILE);
  const content = JSON.parse(await readFile(file, "utf8")) as CacheFile;
  const date = new Date().toISOString().slice(0, 10);
  let entries = content.entries;
  const added: string[] = [];
  const failed: string[] = [];
  for (const phrase of phrases) {
    const key = projectKey(phrase);
    if (entries[key] !== undefined) continue;
    const interpretation = await interpretProject(phrase);
    if (interpretation === null) {
      failed.push(phrase);
      continue;
    }
    entries = { ...entries, [key]: { phrase: phrase.trim(), tags: interpretation.tags, model: interpretation.model, date } };
    added.push(phrase);
  }
  if (added.length > 0) {
    await writeFile(file, `${JSON.stringify({ ...content, entries: sortedEntries(entries) }, null, 2)}\n`, "utf8");
  }
  return Response.json({ added, failed, total: Object.keys(entries).length });
}

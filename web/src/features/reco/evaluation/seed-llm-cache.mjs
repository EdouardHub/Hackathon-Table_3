/**
 * Remplit le cache commité des phrases de projet (T-REC-12) avec les phrases des profils de
 * `profiles.json` (démo et évaluation), par la route de développement `POST /api/reco/cache-llm`.
 *
 * Usage, serveur de dev lancé (`npm run dev` dans `web/`) :
 *   node src/features/reco/evaluation/seed-llm-cache.mjs [phrase supplémentaire…]
 * Puis commiter `src/features/reco/llm/project-cache.json`.
 */
import { readFile } from "node:fs/promises";
import path from "node:path";

const BASE_URL = process.env.RECO_EVAL_URL ?? "http://localhost:3000";
const { profiles } = JSON.parse(await readFile(path.join(import.meta.dirname, "profiles.json"), "utf8"));
const phrases = [...new Set([...profiles.map((profile) => profile.request.project).filter(Boolean), ...process.argv.slice(2)])];
// Formations actuelles du parcours master (T-REC-24), lues à l'écran qui suit « Quelle formation suis-tu ? ».
const programs = [...new Set(profiles.map((profile) => profile.request.profile.currentProgram).filter(Boolean))];

const response = await fetch(`${BASE_URL}/api/reco/cache-llm`, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ phrases, programs }),
});
const body = await response.json().catch(() => ({}));
if (!response.ok) {
  process.stderr.write(`Échec HTTP ${response.status} : ${body.error ?? "le serveur de dev est-il lancé ?"}\n`);
  process.exitCode = 1;
} else {
  process.stdout.write(`${body.added.length} textes ajoutés, ${body.failed.length} en échec, ${body.total} dans le cache.\n`);
  for (const text of body.failed) process.stdout.write(`  échec (LLM indisponible ?) : ${text}\n`);
}

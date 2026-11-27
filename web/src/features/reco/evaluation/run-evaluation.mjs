/**
 * Évaluation de la reco (T-REC-11) : chaque profil de `profiles.json` est envoyé à
 * `POST /api/reco` (vraies données, LLM compris), puis on cherche ses attendus dans les
 * 10 premières formations distinctes. Le rapport Markdown sert au jury et à l'équipe.
 *
 * Usage, serveur de dev lancé (`npm run dev` dans `web/`) :
 *   node src/features/reco/evaluation/run-evaluation.mjs [--out <rapport.md>]
 * Variable facultative : RECO_EVAL_URL (défaut http://localhost:3000).
 */
import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";

const TOP_N = 10;
const BASE_URL = process.env.RECO_EVAL_URL ?? "http://localhost:3000";
const PROFILES_PATH = path.join(import.meta.dirname, "profiles.json");
const DEFAULT_REPORT = path.resolve(import.meta.dirname, "../../../../../docs/equipe/reco/evaluation.md");

/** Minuscules, sans accents : les attendus s'écrivent sans se soucier de la casse. */
function normalize(text) {
  return text.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();
}

/** Texte comparé aux attendus : « type de diplôme | intitulé ». */
function matchText(result) {
  return normalize(`${result.summary.degreeType} | ${result.summary.programName}`);
}

function percent(value) {
  return value === null || value === undefined ? "n. r." : `${Math.round(value * 100)} %`;
}

async function callReco(request) {
  let response;
  try {
    response = await fetch(`${BASE_URL}/api/reco`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(request),
    });
  } catch (error) {
    throw new Error(`Serveur injoignable sur ${BASE_URL} (lance « npm run dev » dans web/) : ${error.message}`);
  }
  const body = await response.json();
  if (!response.ok) throw new Error(`HTTP ${response.status} : ${body.error ?? "réponse inattendue"}`);
  return body;
}

async function evaluateProfile(profile) {
  const startedAt = Date.now();
  const response = await callReco(profile.request);
  const top = response.results.slice(0, TOP_N);
  const expected = profile.expected.map(({ label, pattern }) => {
    const regex = new RegExp(pattern, "u");
    // Rang dans toute la liste : distingue « mal classé » (après le 10e) de « jamais retenu ».
    const index = response.results.findIndex((result) => regex.test(matchText(result)));
    const fullRank = index === -1 ? null : index + 1;
    return { label, fullRank, rank: fullRank !== null && fullRank <= TOP_N ? fullRank : null };
  });
  return {
    profile,
    top,
    expected,
    found: expected.filter(({ rank }) => rank !== null).length,
    foundInAll: expected.filter(({ fullRank }) => fullRank !== null).length,
    resultCount: response.results.length,
    withoutAccessRate: top.filter((result) => result.scores.selectivity === null).length,
    viaLlm: response.interpretedProfile.viaLlm,
    relaxations: response.relaxations.map(({ message }) => message),
    durationMs: Date.now() - startedAt,
  };
}

function summaryTable(evaluations) {
  const rows = evaluations.map((evaluation) => {
    const firstRank = Math.min(...evaluation.expected.map(({ rank }) => rank ?? Infinity));
    return [
      `\`${evaluation.profile.id}\``,
      evaluation.profile.origin,
      `${evaluation.found} / ${evaluation.expected.length}`,
      `${evaluation.foundInAll} / ${evaluation.expected.length}`,
      Number.isFinite(firstRank) ? String(firstRank) : "aucun",
      `${evaluation.withoutAccessRate} / ${evaluation.top.length}`,
      evaluation.viaLlm ? "oui" : "non",
    ].join(" | ");
  });
  return [
    "| Profil | Origine | Attendus dans le top 10 | Attendus dans la liste | Rang du 1er attendu | Top 10 sans taux d'accès | Phrase lue par le LLM |",
    "|---|---|---|---|---|---|---|",
    ...rows.map((row) => `| ${row} |`),
  ].join("\n");
}

function profileSection(evaluation) {
  const { profile, top, expected } = evaluation;
  const expectedLine = expected
    .map(({ label, fullRank }) => (fullRank === null ? `${label} : absent` : `${label} : rang ${fullRank}`))
    .join(" · ");
  const topLines = top.map((result, index) => {
    const { summary, scores } = result;
    const others = result.locationCount && result.locationCount > 1 ? `, ${result.locationCount} établissements` : "";
    return (
      `${index + 1}. **${percent(result.totalScore)}** · ${summary.programName} (${summary.degreeType}) · ` +
      `${summary.institutionName}${summary.city ? `, ${summary.city}` : ""}${others} · ` +
      `adéquation ${percent(scores.fit)}, sélectivité ${percent(scores.selectivity)} · ${summary.admissionPlatform}`
    );
  });
  return [
    `### \`${profile.id}\` · ${profile.label}`,
    "",
    `- Phrase de projet : « ${profile.request.project ?? ""} »`,
    `- Attendus (${evaluation.found} / ${expected.length}) : ${expectedLine}`,
    `- ${evaluation.resultCount} formations renvoyées en ${(evaluation.durationMs / 1000).toFixed(1)} s` +
      (evaluation.relaxations.length > 0 ? ` ; élargissement : ${evaluation.relaxations.join(" ; ")}` : ""),
    "",
    ...topLines,
  ].join("\n");
}

function buildReport(evaluations, startedAt) {
  const found = evaluations.reduce((sum, evaluation) => sum + evaluation.found, 0);
  const foundInAll = evaluations.reduce((sum, evaluation) => sum + evaluation.foundInAll, 0);
  const total = evaluations.reduce((sum, evaluation) => sum + evaluation.expected.length, 0);
  return [
    "# Évaluation de la reco (T-REC-11)",
    "",
    `*Rapport généré par \`web/src/features/reco/evaluation/run-evaluation.mjs\` le ${startedAt.toLocaleString("fr-FR")}, ` +
      "sur la base dev. Ne pas modifier à la main : relancer le script.*",
    "",
    `**Score global : ${found} attendus sur ${total} trouvés dans les ${TOP_N} premières formations (${percent(found / total)}).**`,
    `Dans toute la liste renvoyée (50 formations au plus) : ${foundInAll} sur ${total} (${percent(foundInAll / total)}).`,
    "",
    "Méthode : chaque profil est envoyé à `POST /api/reco` avec les poids par défaut. Un attendu est un type de formation " +
      `qu'un conseiller d'orientation proposerait ; il compte s'il apparaît dans les ${TOP_N} premières formations distinctes ` +
      "(les formations de même intitulé sont regroupées). Profils et attendus : `profiles.json`.",
    "",
    summaryTable(evaluations),
    "",
    "## Détail par profil",
    "",
    evaluations.map(profileSection).join("\n\n"),
    "",
  ].join("\n");
}

async function main() {
  const outIndex = process.argv.indexOf("--out");
  const reportPath = outIndex === -1 ? DEFAULT_REPORT : path.resolve(process.argv[outIndex + 1]);
  const { profiles } = JSON.parse(await readFile(PROFILES_PATH, "utf8"));
  const startedAt = new Date();
  const evaluations = [];
  for (const profile of profiles) {
    try {
      const evaluation = await evaluateProfile(profile);
      evaluations.push(evaluation);
      process.stdout.write(`${profile.id} : ${evaluation.found} / ${evaluation.expected.length}\n`);
    } catch (error) {
      process.stderr.write(`${profile.id} : échec, ${error.message}\n`);
      process.exitCode = 1;
      return;
    }
  }
  await writeFile(reportPath, buildReport(evaluations, startedAt), "utf8");
  process.stdout.write(`Rapport écrit dans ${reportPath}\n`);
}

await main();

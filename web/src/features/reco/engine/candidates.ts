import type { Track } from "../questionnaire";

/** Une formation candidate, avec les champs de C1 et C2 utiles au score et à l'affichage. */
export interface Candidate {
  id: string;
  institutionId: string;
  name: string;
  degreeType: string;
  durationYears: number | null;
  admissionPlatform: "parcoursup" | "monmaster" | "direct";
  accessRate: number | null;
  apprenticeship: boolean | null;
  description: string | null;
  source: string;
  license: string;
  isDemo: boolean;
  institutionName: string;
  city: string | null;
  sector: "public" | "private" | null;
}

export interface CandidateQuery {
  track: Track;
  /** Mots-clés cherchés dans l'intitulé et la description ; vide = sans filtre de contenu */
  keywords: readonly string[];
  /** Intitulés exacts à lire (tous les établissements des formations affichées) */
  names?: readonly string[];
  /** Toujours borné : la base contient toute la France (plus de 14 000 formations) */
  limit: number;
}

/** Accès aux formations (Supabase en vrai, liste en mémoire dans les tests). */
export interface ProgramRepository {
  findCandidates(query: CandidateQuery): Promise<Candidate[]>;
}

const PLATFORMS = ["parcoursup", "monmaster", "direct"] as const;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function stringOrNull(value: unknown): string | null {
  return typeof value === "string" && value.trim() !== "" ? value : null;
}

function numberOrNull(value: unknown): number | null {
  const number = typeof value === "string" ? Number(value) : value;
  return typeof number === "number" && Number.isFinite(number) ? number : null;
}

/** Ligne Supabase (`programs` + `institutions(...)`) → `Candidate` ; `null` si la ligne est inexploitable. */
export function parseCandidateRow(row: unknown): Candidate | null {
  if (!isRecord(row) || !isRecord(row.institutions)) return null;
  const id = stringOrNull(row.id);
  const institutionId = stringOrNull(row.institution_id);
  const name = stringOrNull(row.name);
  const degreeType = stringOrNull(row.degree_type);
  const institutionName = stringOrNull(row.institutions.name);
  const platform = PLATFORMS.find((value) => value === row.admission_platform);
  if (!id || !institutionId || !name || !degreeType || !institutionName || !platform) return null;
  const sector = row.institutions.sector;
  return {
    id,
    institutionId,
    name,
    degreeType,
    durationYears: numberOrNull(row.duration_years),
    admissionPlatform: platform,
    accessRate: numberOrNull(row.access_rate),
    apprenticeship: typeof row.apprenticeship === "boolean" ? row.apprenticeship : null,
    description: stringOrNull(row.description),
    source: stringOrNull(row.source) ?? "inconnue",
    license: stringOrNull(row.license) ?? "inconnue",
    isDemo: row.is_demo === true,
    institutionName,
    city: stringOrNull(row.institutions.city),
    sector: sector === "public" || sector === "private" ? sector : null,
  };
}

import type { OnisepJob } from "../jobs";
import type { PostBacProfile, RecoRequest } from "../types";

/**
 * Formations proposées au profil (C2 v1.2, Q-DAT-07, Q-DAT-08) : post-bac (Parcoursup et ONISEP, sans
 * master ni spécialisation après un bac + 5) ; master après un bac + 3 (Mon Master, entrée en M1) ;
 * après un bac + 4 (Mon Master et `entry_level` = 4 : M2 à entrée directe, MSc) ; après un bac + 5
 * (`entry_level` ≥ 4 : M2 à entrée directe, MSc, mastères spécialisés, ingénieurs spécialisés ; plus aucun M1).
 */
export type ProgramScope = "post_bac" | "after_bac2" | "master" | "after_m1" | "post_master";

function continues(profile: PostBacProfile): boolean {
  return profile.goal === "continue" && (profile.currentLevel === "bac_plus_1" || profile.currentLevel === "bac_plus_2");
}

/**
 * C5 v1.5 : un étudiant en santé (PASS, LAS) qui continue reste sur les formations post-bac du domaine
 * santé (paramédical, LAS) ; les 2es années de médecine, pharmacie, odontologie et maïeutique ne sont pas en base.
 */
export function continuesInHealth(profile: PostBacProfile): boolean {
  return continues(profile) && profile.currentStudies === "health";
}

/** C5 v1.5 : un étudiant en bac + 1 ou bac + 2 qui continue (hors santé) voit les formations accessibles après un bac + 2. */
function continuesAfterBac2(profile: PostBacProfile): boolean {
  return continues(profile) && profile.currentStudies !== "health";
}

export function scopeFor(request: RecoRequest): ProgramScope {
  if (request.track === "post_bac") return continuesAfterBac2(request.profile) ? "after_bac2" : "post_bac";
  if (request.profile.currentLevel === "bac_plus_5") return "post_master";
  return request.profile.currentLevel === "bac_plus_4" ? "after_m1" : "master";
}

/** Une formation candidate, avec les champs de C1 et C2 utiles au score et à l'affichage. */
export interface Candidate {
  id: string;
  institutionId: string;
  name: string;
  degreeType: string;
  durationYears: number | null;
  /** C2 v1.2 : années après le bac pour y entrer (0 après le bac, 2 après bac + 2…) ; `null` si inconnu */
  entryLevel: number | null;
  /** Niveau de sortie (bac + N) ; avec la durée, donne le niveau d'entrée quand il manque */
  levelAfterBac: number | null;
  admissionPlatform: "parcoursup" | "monmaster" | "direct";
  accessRate: number | null;
  /** Candidats en phase principale : avec le taux d'accès, donne le nombre de propositions */
  applicants: number | null;
  apprenticeship: boolean | null;
  description: string | null;
  source: string;
  license: string;
  isDemo: boolean;
  institutionName: string;
  city: string | null;
  sector: "public" | "private" | null;
  /** C2 v1.4 : diplôme reconnu par l'État, coût par an (ONISEP), internat, classe étoilée ; `null` = inconnu */
  stateRecognized: boolean | null;
  tuitionPerYear: number | null;
  hasBoarding: boolean | null;
  hasStarClass: boolean | null;
  /** Étiquettes C3 de la formation (`program_tags`, posées par data d'après l'ONISEP) */
  tagIds: readonly string[];
}

export interface CandidateQuery {
  scope: ProgramScope;
  /** Mots-clés cherchés dans l'intitulé et la description ; vide = sans filtre de contenu */
  keywords: readonly string[];
  /** Intitulés exacts à lire (tous les établissements des formations affichées) */
  names?: readonly string[];
  /** Identifiants exacts à lire (formations retenues par leurs étiquettes) */
  ids?: readonly string[];
  /** Types de diplôme à lire (les prépas d'une voie demandée, C5 v1.4) */
  degreeTypes?: readonly string[];
  /** Toujours borné : la base contient toute la France (plus de 30 000 formations) */
  limit: number;
}

/** Lien formation ↔ étiquette (C3), avec l'intitulé pour pré-classer sans tout charger. */
export interface TagLink {
  programId: string;
  programName: string;
  tagId: string;
}

export interface TagLinkQuery {
  scope: ProgramScope;
  tagIds: readonly string[];
}

/**
 * Insertion des diplômés d'un master (C2 v1.1, `program_outcomes`, source InserSup), 18 mois après
 * le diplôme (Q-DAT-04). Absente quand le ministère masque un petit effectif : jamais estimée.
 */
export interface ProgramOutcome {
  /** % des diplômés sortis des études en emploi salarié en France */
  employmentRate: number;
  /** % d'emplois stables PARMI les diplômés en emploi salarié (« dont X % en emploi stable ») */
  stableEmploymentRate: number | null;
  graduates: number | null;
  cohortYear: number | null;
  /** `mention` : chiffre de la mention dans l'établissement, tous parcours confondus */
  scope: "program" | "mention";
  source: string;
  license: string;
}

/** Accès aux formations (Supabase en vrai, liste en mémoire dans les tests). */
export interface ProgramRepository {
  findCandidates(query: CandidateQuery): Promise<Candidate[]>;
  /** Liens des formations du parcours qui portent au moins une de ces étiquettes */
  findTagLinks(query: TagLinkQuery): Promise<TagLink[]>;
  /** Insertion à 18 mois par formation ; vide si la table manque ou ne répond pas */
  findOutcomes(): Promise<ReadonlyMap<string, ProgramOutcome>>;
  /** Étiquettes (`job_tags`) de métiers ONISEP choisis (C3 v1.1) ; métier inconnu = absent */
  findJobTags(jobIds: readonly string[]): Promise<ReadonlyMap<string, string[]>>;
  /**
   * Métiers ONISEP reliés à au moins une de ces étiquettes, du plus grand au plus petit nombre
   * d'étiquettes en commun, `limit` au plus. Maquette (`isMock`) tant que la table manque.
   */
  findJobsForTags(tagIds: readonly string[], limit: number): Promise<{ jobs: OnisepJob[]; isMock: boolean }>;
}

const PLATFORMS = ["parcoursup", "monmaster", "direct"] as const;

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function stringOrNull(value: unknown): string | null {
  return typeof value === "string" && value.trim() !== "" ? value : null;
}

export function numberOrNull(value: unknown): number | null {
  const number = typeof value === "string" ? Number(value) : value;
  return typeof number === "number" && Number.isFinite(number) ? number : null;
}

/** Ligne `program_outcomes` → [identifiant de la formation, insertion] ; `null` si la ligne est inexploitable. */
export function parseOutcomeRow(row: unknown): [string, ProgramOutcome] | null {
  if (!isRecord(row)) return null;
  const programId = stringOrNull(row.program_id);
  const employmentRate = numberOrNull(row.employment_rate);
  const scope = row.scope === "program" || row.scope === "mention" ? row.scope : null;
  if (!programId || employmentRate === null || !scope) return null;
  return [
    programId,
    {
      employmentRate,
      stableEmploymentRate: numberOrNull(row.stable_employment_rate),
      graduates: numberOrNull(row.graduates),
      cohortYear: numberOrNull(row.cohort_year),
      scope,
      source: stringOrNull(row.source) ?? "InserSup",
      license: stringOrNull(row.license) ?? "inconnue",
    },
  ];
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
  const tagIds = Array.isArray(row.program_tags)
    ? row.program_tags.map((link: unknown) => (isRecord(link) ? stringOrNull(link.tag_id) : null)).filter((id): id is string => id !== null)
    : [];
  return {
    id,
    institutionId,
    name,
    degreeType,
    durationYears: numberOrNull(row.duration_years),
    entryLevel: numberOrNull(row.entry_level),
    levelAfterBac: numberOrNull(row.level_after_bac),
    admissionPlatform: platform,
    accessRate: numberOrNull(row.access_rate),
    applicants: numberOrNull(row.applicants),
    apprenticeship: typeof row.apprenticeship === "boolean" ? row.apprenticeship : null,
    description: stringOrNull(row.description),
    source: stringOrNull(row.source) ?? "inconnue",
    license: stringOrNull(row.license) ?? "inconnue",
    isDemo: row.is_demo === true,
    institutionName,
    city: stringOrNull(row.institutions.city),
    sector: sector === "public" || sector === "private" ? sector : null,
    stateRecognized: typeof row.is_state_recognized === "boolean" ? row.is_state_recognized : null,
    tuitionPerYear: numberOrNull(row.tuition_per_year_eur),
    hasBoarding: typeof row.has_boarding === "boolean" ? row.has_boarding : null,
    hasStarClass: typeof row.has_star_class === "boolean" ? row.has_star_class : null,
    tagIds,
  };
}

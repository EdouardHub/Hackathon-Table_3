import "server-only";
import type { createClient } from "@/lib/supabase/server";
import { isRecord, numberOrNull, stringOrNull } from "../engine/candidates";
import { checked, chunks, IDS_PER_REQUEST, PAGE_SIZE, readPages, type Page } from "../engine/supabase-pages";
import { PLATFORMS, SPECIALIZATION_TYPES } from "../engine/supabase-repository";
import type { SimilarRepository } from "./find-similar";
import type { AnchorProgram, SimilarCandidate, SimilarTagLink, WeightedTag } from "./rank-similar";

type ServerClient = Awaited<ReturnType<typeof createClient>>;

/** Borne de sécurité sur les liens lus (huit pages au plus). */
const MAX_TAG_LINKS = 8_000;

const ANCHOR_COLUMNS =
  "id,institution_id,name,degree_type,level_after_bac,admission_platform,institutions(region),program_tags(tag_id,weight)";
const CANDIDATE_COLUMNS = "id,institution_id,name,degree_type,is_demo,institutions(name,city,region),program_tags(tag_id,weight)";

const ADMISSION_PLATFORMS = ["parcoursup", "monmaster", "direct"] as const;

function weightedTags(value: unknown): WeightedTag[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((link: unknown) => {
    if (!isRecord(link)) return [];
    const tagId = stringOrNull(link.tag_id);
    const weight = numberOrNull(link.weight);
    return tagId !== null && weight !== null && weight > 0 ? [{ tagId, weight }] : [];
  });
}

function parseAnchor(row: unknown): AnchorProgram | null {
  if (!isRecord(row)) return null;
  const id = stringOrNull(row.id);
  const institutionId = stringOrNull(row.institution_id);
  const name = stringOrNull(row.name);
  const degreeType = stringOrNull(row.degree_type);
  const admissionPlatform = ADMISSION_PLATFORMS.find((platform) => platform === row.admission_platform);
  if (!id || !institutionId || !name || !degreeType || !admissionPlatform) return null;
  return {
    id,
    institutionId,
    name,
    degreeType,
    admissionPlatform,
    levelAfterBac: numberOrNull(row.level_after_bac),
    region: isRecord(row.institutions) ? stringOrNull(row.institutions.region) : null,
    tags: weightedTags(row.program_tags),
  };
}

function parseCandidate(row: unknown): SimilarCandidate | null {
  if (!isRecord(row) || !isRecord(row.institutions)) return null;
  const id = stringOrNull(row.id);
  const institutionId = stringOrNull(row.institution_id);
  const name = stringOrNull(row.name);
  const degreeType = stringOrNull(row.degree_type);
  const institutionName = stringOrNull(row.institutions.name);
  if (!id || !institutionId || !name || !degreeType || !institutionName) return null;
  return {
    id,
    institutionId,
    institutionName,
    name,
    degreeType,
    city: stringOrNull(row.institutions.city),
    region: stringOrNull(row.institutions.region),
    isDemo: row.is_demo === true,
    tags: weightedTags(row.program_tags),
  };
}

function parseLink(row: unknown): SimilarTagLink | null {
  if (!isRecord(row) || !isRecord(row.programs)) return null;
  const programId = stringOrNull(row.program_id);
  const tagId = stringOrNull(row.tag_id);
  const institutionId = stringOrNull(row.programs.institution_id);
  const programName = stringOrNull(row.programs.name);
  const weight = numberOrNull(row.weight);
  if (!programId || !tagId || !institutionId || !programName || weight === null) return null;
  const region = isRecord(row.programs.institutions) ? stringOrNull(row.programs.institutions.region) : null;
  return { programId, programName, institutionId, region, tagId, weight };
}

/** Même famille de plateforme que la formation de départ : Mon Master avec Mon Master, post-bac avec post-bac. */
function comparablePlatforms(anchor: AnchorProgram): readonly string[] {
  return anchor.admissionPlatform === "monmaster" ? PLATFORMS.master : PLATFORMS.post_bac;
}

/** Lecture des formations proches dans Supabase (lecture publique, RLS de data). Toujours avec une limite. */
export function createSupabaseSimilarRepository(client: ServerClient): SimilarRepository {
  return {
    async findAnchor(programId): Promise<AnchorProgram | null> {
      const { data, error } = await client.from("programs").select(ANCHOR_COLUMNS).eq("id", programId).maybeSingle();
      if (error) throw new Error(`Lecture de la formation ${programId} impossible (${error.code}) : ${error.message}`);
      return data === null ? null : parseAnchor(data);
    },

    async findTagLinks(anchor, tagIds): Promise<SimilarTagLink[]> {
      if (tagIds.length === 0) return [];
      // Un lycéen ne doit jamais se voir proposer une spécialisation après un bac + 5 (PR #101).
      const excludeSpecializations = !SPECIALIZATION_TYPES.includes(anchor.degreeType);
      const page: Page = (from, withCount) => {
        let query = client
          .from("program_tags")
          .select(
            "program_id,tag_id,weight,programs!inner(name,institution_id,level_after_bac,admission_platform,degree_type,institutions(region))",
            withCount ? { count: "exact" } : undefined,
          )
          .in("tag_id", [...tagIds])
          .in("programs.admission_platform", [...comparablePlatforms(anchor)])
          .neq("programs.institution_id", anchor.institutionId);
        if (anchor.levelAfterBac !== null) query = query.eq("programs.level_after_bac", anchor.levelAfterBac);
        if (excludeSpecializations) query = query.not("programs.degree_type", "in", `(${SPECIALIZATION_TYPES.join(",")})`);
        return query.order("program_id").order("tag_id").range(from, from + PAGE_SIZE - 1);
      };
      const rows = await readPages(page, MAX_TAG_LINKS, "liens des formations proches");
      return rows.map(parseLink).filter((link): link is SimilarTagLink => link !== null);
    },

    async findCandidates(ids): Promise<SimilarCandidate[]> {
      const results = await Promise.all(
        chunks(ids, IDS_PER_REQUEST).map((group) => client.from("programs").select(CANDIDATE_COLUMNS).in("id", group)),
      );
      return results
        .flatMap(checked)
        .map(parseCandidate)
        .filter((candidate): candidate is SimilarCandidate => candidate !== null);
    },
  };
}

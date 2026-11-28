import "server-only";
import type { Etablissement, FicheEtablissement, Formation, Insertion, MediaEtablissement } from "./types";
import { versTypeDiplome } from "./libelles";
import { etablissementsMaquette, formationsMaquette } from "@/lib/mock/etablissements";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";

/* Lignes telles que renvoyées par Supabase (colonnes de C1 et C2). */
export type LigneInstitution = {
  id: string; name: string; short_name: string | null; country_code: string; city: string | null;
  region: string | null; latitude: number | null; longitude: number | null; kind: Etablissement["kind"]; sector: Etablissement["sector"]; website: string | null;
  parent_id: string | null; source: string; license: string; imported_at: string; is_demo: boolean;
};
export type LigneProgramme = {
  // Texte libre côté base : un type que front ne connaît pas encore devient « other » (versTypeDiplome).
  id: string; institution_id: string; name: string; degree_type: string;
  level_after_bac: number | null; duration_years: number | null; admission_platform: Formation["admissionPlatform"];
  is_selective: boolean | null; capacity: number | null; applicants: number | null; access_rate: number | null;
  apprenticeship: boolean | null; url: string | null; source: string; license: string; imported_at: string; is_demo: boolean;
  // C2 v1.4 (filtres de la recherche)
  is_state_recognized: boolean | null; tuition_per_year_eur: number | null; has_boarding: boolean | null; has_star_class: boolean | null;
};

export const COLONNES_INSTITUTION =
  "id, name, short_name, country_code, city, region, latitude, longitude, kind, sector, website, parent_id, source, license, imported_at, is_demo";
export const COLONNES_PROGRAMME =
  "id, institution_id, name, degree_type, level_after_bac, duration_years, admission_platform, is_selective, capacity, applicants, access_rate, apprenticeship, url, source, license, imported_at, is_demo, " +
  "is_state_recognized, tuition_per_year_eur, has_boarding, has_star_class";

export function versEtablissement(l: LigneInstitution): Etablissement {
  return {
    id: l.id, name: l.name, shortName: l.short_name, countryCode: l.country_code, city: l.city, region: l.region,
    latitude: l.latitude, longitude: l.longitude, kind: l.kind, sector: l.sector, website: l.website, parentId: l.parent_id, source: l.source,
    license: l.license, importedAt: l.imported_at, isDemo: l.is_demo,
  };
}

export function versFormation(l: LigneProgramme): Formation {
  return {
    id: l.id, institutionId: l.institution_id, name: l.name, degreeType: versTypeDiplome(l.degree_type),
    levelAfterBac: l.level_after_bac, durationYears: l.duration_years === null ? null : Number(l.duration_years),
    admissionPlatform: l.admission_platform, isSelective: l.is_selective, capacity: l.capacity,
    applicants: l.applicants, accessRate: l.access_rate === null ? null : Number(l.access_rate),
    apprenticeship: l.apprenticeship, url: l.url, source: l.source, license: l.license,
    importedAt: l.imported_at, isDemo: l.is_demo,
    stateRecognized: l.is_state_recognized, tuitionPerYear: l.tuition_per_year_eur, hasBoarding: l.has_boarding, hasStarClass: l.has_star_class,
  };
}


type LigneInsertion = {
  program_id: string; months_after: number; employment_rate: number | null; stable_employment_rate: number | null;
  graduates: number | null; cohort_year: number | null; scope: string | null; source: string; license: string;
};

/**
 * Insertion à 18 mois des masters (table `program_outcomes`, Q-DAT-05).
 * Tant que la table n'existe pas, renvoie une table vide sans erreur.
 */
async function lireInsertions(supabase: Awaited<ReturnType<typeof createClient>>, ids: string[]): Promise<Map<string, Insertion>> {
  const resultat = new Map<string, Insertion>();
  for (let i = 0; i < ids.length; i += 150) {
    const { data, error } = await supabase
      .from("program_outcomes")
      .select("program_id, months_after, employment_rate, stable_employment_rate, graduates, cohort_year, scope, source, license")
      .in("program_id", ids.slice(i, i + 150))
      .eq("months_after", 18)
      .returns<LigneInsertion[]>();
    if (error) return resultat;
    for (const l of data ?? []) {
      if (l.employment_rate === null) continue;
      resultat.set(l.program_id, {
        tauxEmploi: Number(l.employment_rate),
        tauxStable: l.stable_employment_rate === null ? null : Number(l.stable_employment_rate),
        moisApres: l.months_after,
        diplomes: l.graduates,
        promotion: l.cohort_year,
        portee: l.scope === "mention" ? "mention" : "formation",
        source: l.source,
        license: l.license,
      });
    }
  }
  return resultat;
}

type LigneMedia = {
  kind: "logo" | "photo"; image_url: string; file_page: string; author: string | null; license: string;
  attribution_required: boolean; trademarked: boolean; inherited_from: string | null;
};

/** Logo et photo (C1 v1.1). Tant que la table n'existe pas, rien, sans erreur. */
async function lireMedias(
  supabase: Awaited<ReturnType<typeof createClient>>,
  id: string,
): Promise<{ logo: MediaEtablissement | null; photo: MediaEtablissement | null }> {
  const { data, error } = await supabase
    .from("institution_media")
    .select("kind, image_url, file_page, author, license, attribution_required, trademarked, inherited_from")
    .eq("institution_id", id)
    .returns<LigneMedia[]>();
  const vers = (l?: LigneMedia): MediaEtablissement | null =>
    l
      ? {
          imageUrl: l.image_url,
          filePage: l.file_page,
          author: l.author,
          license: l.license,
          attributionRequired: l.attribution_required,
          trademarked: l.trademarked,
          inheritedFrom: l.inherited_from,
        }
      : null;
  if (error || !data) return { logo: null, photo: null };
  return { logo: vers(data.find((l) => l.kind === "logo")), photo: vers(data.find((l) => l.kind === "photo")) };
}

/** Lecture dans Supabase. Renvoie undefined si la base n'est pas prête (pas de clés, pas encore de tables). */
async function depuisSupabase(id: string): Promise<FicheEtablissement | null | undefined> {
  if (!isSupabaseConfigured) return undefined;
  const supabase = await createClient();

  const { data: ligne, error } = await supabase.from("institutions").select(COLONNES_INSTITUTION).eq("id", id).maybeSingle<LigneInstitution>();
  if (error) {
    console.warn(`[fiche] Supabase indisponible (${error.message}), repli sur la maquette.`);
    return undefined;
  }
  if (!ligne) return null;

  const [parent, composantes, formations] = await Promise.all([
    ligne.parent_id
      ? supabase.from("institutions").select(COLONNES_INSTITUTION).eq("id", ligne.parent_id).maybeSingle<LigneInstitution>()
      : Promise.resolve({ data: null }),
    supabase.from("institutions").select(COLONNES_INSTITUTION).eq("parent_id", id).order("name").returns<LigneInstitution[]>(),
    supabase.from("programs").select(COLONNES_PROGRAMME).eq("institution_id", id).order("name").returns<LigneProgramme[]>(),
  ]);

  const listeFormations = (formations.data ?? []).map(versFormation);
  const masters = listeFormations.filter((f) => f.degreeType === "master").map((f) => f.id);
  const [insertions, medias] = await Promise.all([
    masters.length > 0 ? lireInsertions(supabase, masters) : Promise.resolve(new Map<string, Insertion>()),
    lireMedias(supabase, id),
  ]);

  return {
    etablissement: versEtablissement(ligne),
    parent: parent.data ? versEtablissement(parent.data) : null,
    composantes: (composantes.data ?? []).map(versEtablissement),
    formations: listeFormations.map((f) => ({ ...f, insertion: insertions.get(f.id) ?? null })),
    logo: medias.logo,
    photo: medias.photo,
  };
}

function depuisMaquette(id: string): FicheEtablissement | null {
  const etablissement = etablissementsMaquette.find((e) => e.id === id);
  if (!etablissement) return null;
  return {
    etablissement,
    parent: etablissementsMaquette.find((e) => e.id === etablissement.parentId) ?? null,
    composantes: etablissementsMaquette.filter((e) => e.parentId === id),
    formations: formationsMaquette.filter((f) => f.institutionId === id),
  };
}

/**
 * Fiche d'un établissement : Supabase (données de data) si la base est prête,
 * sinon la maquette. null si l'identifiant est inconnu.
 */
export async function getFicheEtablissement(id: string): Promise<FicheEtablissement | null> {
  const reel = await depuisSupabase(id);
  if (reel !== undefined && reel !== null) return reel;
  return depuisMaquette(id);
}

/**
 * Identifiant actuel d'un établissement fusionné (C1 : un id fusionné reste
 * valide comme alias, table `institution_identifiers`, scheme = 'alias').
 * null si l'id n'est pas un alias connu.
 */
export async function resoudreAlias(id: string): Promise<string | null> {
  if (!isSupabaseConfigured) return null;
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("institution_identifiers")
    .select("institution_id")
    .eq("scheme", "alias")
    .eq("value", id)
    .maybeSingle<{ institution_id: string }>();
  return error || !data ? null : data.institution_id;
}

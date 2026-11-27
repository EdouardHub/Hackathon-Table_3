import "server-only";
import {
  COLONNES_INSTITUTION,
  COLONNES_PROGRAMME,
  versEtablissement,
  versFormation,
  type LigneInstitution,
  type LigneProgramme,
} from "./etablissements";
import { LIBELLE_DIPLOME, LIBELLE_TYPE_ETABLISSEMENT } from "./libelles";
import type { Etablissement, Formation, TypeDiplome } from "./types";
import { DOMAINES, groupeDuTag, type IdDomaine } from "./domaines";
import { domainesMaquette, etablissementsMaquette, formationsMaquette } from "@/lib/mock/etablissements";
import type { Niveau } from "@/lib/niveaux";
import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import { isSupabaseConfigured, requireSupabaseEnv } from "@/lib/supabase/env";

export type CriteresRecherche = {
  q: string;
  /** « ville » : le texte est cherché dans la ville seulement ; « ecole » : vue établissements. */
  type: "formation" | "ecole" | "ville" | null;
  domaine: IdDomaine | null;
  niveau: Niveau | null;
};

export type ResultatFormation = Formation & { etablissement: Etablissement };
export type ResultatEtablissement = Etablissement & { nombreFormations: number };

export type ResultatsRecherche = {
  /** Les MAX_RESULTATS premiers ; les totaux donnent le nombre réel. */
  formations: ResultatFormation[];
  etablissements: ResultatEtablissement[];
  totalFormations: number;
  totalEtablissements: number;
  /** Faux tant que les formations n'ont pas d'étiquettes de domaine (C3). */
  domaineDisponible: boolean;
  /** Vrai si les résultats viennent de la maquette. */
  isDemo: boolean;
};

/** Diplômes qu'on vise depuis chaque niveau actuel. */
const DIPLOMES_VISES: Record<Niveau, TypeDiplome[]> = {
  lycee: ["bts", "but", "licence", "cpge", "dn_made", "deust", "engineering_degree", "school_degree", "other"],
  prepa: ["engineering_degree", "school_degree", "licence"],
  licence: ["licence_pro", "master", "engineering_degree", "school_degree"],
  master: ["master", "rncp_title", "school_degree"],
};

const MOTS_VIDES = new Set(["a", "au", "aux", "de", "des", "du", "en", "et", "la", "le", "les", "l", "d", "un", "une", "sur", "pour", "dans"]);

function normaliser(texte: string) {
  return texte.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();
}

function motsCles(q: string) {
  return normaliser(q)
    .split(/[^a-z0-9]+/)
    .filter((mot) => mot.length > 1 && !MOTS_VIDES.has(mot));
}

/** Nombre de mots de la requête présents dans le texte (0 = ne correspond pas). */
function score(mots: string[], texte: string) {
  const cible = normaliser(texte);
  return mots.reduce((total, mot) => total + (cible.includes(mot) ? 1 : 0), 0);
}

type Catalogue = {
  etablissements: Etablissement[];
  formations: Formation[];
  /** Grands domaines de chaque formation (taxonomie C3, étiquettes ONISEP `dom.*`). */
  domaines: Map<string, Set<IdDomaine>>;
  isDemo: boolean;
};

const TAILLE_PAGE = 1000; // maximum renvoyé par Supabase en une requête
const DUREE_CACHE_MS = 10 * 60 * 1000;
export const MAX_RESULTATS = 60;
const DOMAINES_IDS = DOMAINES.map((d) => d.id);

let cache: { catalogue: Promise<Catalogue | null>; expire: number } | null = null;

/** Lit toute une table par pages de 1 000 lignes (en parallèle), avec un filtre facultatif. */
async function toutLire<T>(
  table: string,
  colonnes: string,
  ordre: string[],
  filtre?: { colonne: string; motif: string },
): Promise<T[]> {
  const { url, key } = requireSupabaseEnv();
  const supabase = createSupabaseClient(url, key, { auth: { persistSession: false } });
  let compte = supabase.from(table).select("*", { count: "exact", head: true });
  if (filtre) compte = compte.like(filtre.colonne, filtre.motif);
  const { count, error } = await compte;
  if (error) throw new Error(error.message);
  const pages = Math.ceil((count ?? 0) / TAILLE_PAGE);
  const resultats = await Promise.all(
    Array.from({ length: pages }, (_, i) => {
      let requete = supabase.from(table).select(colonnes);
      if (filtre) requete = requete.like(filtre.colonne, filtre.motif);
      for (const colonne of ordre) requete = requete.order(colonne);
      return requete.range(i * TAILLE_PAGE, (i + 1) * TAILLE_PAGE - 1).returns<T[]>();
    }),
  );
  const erreur = resultats.find((r) => r.error)?.error;
  if (erreur) throw new Error(erreur.message);
  return resultats.flatMap((r) => r.data ?? []);
}

/** Domaines par formation ; table vide (et pas d'erreur) tant que C3 n'est pas chargée. */
async function lireDomaines(): Promise<Map<string, Set<IdDomaine>>> {
  const domaines = new Map<string, Set<IdDomaine>>();
  try {
    const liens = await toutLire<{ program_id: string; tag_id: string }>(
      "program_tags",
      "program_id, tag_id",
      ["program_id", "tag_id"],
      { colonne: "tag_id", motif: "dom.%" },
    );
    for (const { program_id, tag_id } of liens) {
      const groupe = groupeDuTag(tag_id);
      if (!groupe) continue;
      const ensemble = domaines.get(program_id) ?? new Set<IdDomaine>();
      ensemble.add(groupe);
      domaines.set(program_id, ensemble);
    }
  } catch (erreur) {
    console.warn(`[recherche] étiquettes C3 indisponibles (${(erreur as Error).message}).`);
  }
  return domaines;
}

async function lireDepuisSupabase(): Promise<Catalogue | null> {
  try {
    const [inst, prog, domaines] = await Promise.all([
      toutLire<LigneInstitution>("institutions", COLONNES_INSTITUTION, ["id"]),
      toutLire<LigneProgramme>("programs", COLONNES_PROGRAMME, ["id"]),
      lireDomaines(),
    ]);
    if (inst.length === 0) return null;
    return { etablissements: inst.map(versEtablissement), formations: prog.map(versFormation), domaines, isDemo: false };
  } catch (erreur) {
    console.warn(`[recherche] Supabase indisponible (${(erreur as Error).message}), repli sur la maquette.`);
    return null;
  }
}

/**
 * Catalogue complet (données publiques de data), gardé 10 min en mémoire :
 * la France entière tient en quelques Mo. Sinon, la maquette.
 * Plus tard, une recherche plein texte dans la base (fonction de data) évitera de tout charger.
 */
async function lireCatalogue(): Promise<Catalogue> {
  if (isSupabaseConfigured) {
    if (!cache || cache.expire < Date.now()) {
      cache = { catalogue: lireDepuisSupabase(), expire: Date.now() + DUREE_CACHE_MS };
    }
    const reel = await cache.catalogue;
    if (reel) return reel;
    cache = null; // on réessaiera à la prochaine requête
  }
  return {
    etablissements: etablissementsMaquette,
    formations: formationsMaquette,
    domaines: new Map(Object.entries(domainesMaquette).map(([id, liste]) => [id, new Set(liste)])),
    isDemo: true,
  };
}

/** Garde le meilleur palier : les éléments qui contiennent le plus de mots de la recherche. */
function meilleurPalier<T extends { pertinence: number }>(liste: T[], avecMots: boolean): T[] {
  if (!avecMots || liste.length === 0) return liste;
  const max = Math.max(...liste.map((x) => x.pertinence));
  return liste.filter((x) => x.pertinence === max);
}

export async function rechercher(criteres: CriteresRecherche): Promise<ResultatsRecherche> {
  const { etablissements, formations, domaines, isDemo } = await lireCatalogue();
  const parId = new Map(etablissements.map((e) => [e.id, e]));
  const mots = motsCles(criteres.q);
  const domaineDisponible = domaines.size > 0;

  const candidates = formations
    .map((f) => {
      const etablissement = parId.get(f.institutionId);
      if (!etablissement) return null;
      if (criteres.niveau && !DIPLOMES_VISES[criteres.niveau].includes(f.degreeType)) return null;
      if (criteres.domaine && domaineDisponible && !domaines.get(f.id)?.has(criteres.domaine)) return null;

      let pertinence = 1;
      if (mots.length > 0) {
        const texte =
          criteres.type === "ville"
            ? `${etablissement.city ?? ""} ${etablissement.region ?? ""}`
            : `${f.name} ${LIBELLE_DIPLOME[f.degreeType]} ${etablissement.name} ${etablissement.shortName ?? ""} ${etablissement.city ?? ""}`;
        pertinence = score(mots, texte);
        if (pertinence === 0) return null;
      }
      return { resultat: { ...f, etablissement }, pertinence };
    })
    .filter((x) => x !== null);

  const resultatsFormations = meilleurPalier(candidates, mots.length > 0)
    .sort((a, b) => a.resultat.name.localeCompare(b.resultat.name, "fr"))
    .map((x) => x.resultat);

  // Un établissement sort s'il a une formation retenue, ou si son nom ou sa ville correspond.
  const compte = new Map<string, number>();
  for (const f of resultatsFormations) compte.set(f.institutionId, (compte.get(f.institutionId) ?? 0) + 1);
  const filtresActifs = criteres.niveau !== null || (criteres.domaine !== null && domaineDisponible);

  const candidatsEtablissements = etablissements
    .map((e) => {
      const nombreFormations = compte.get(e.id) ?? 0;
      const texte =
        criteres.type === "ville"
          ? `${e.city ?? ""} ${e.region ?? ""}`
          : `${e.name} ${e.shortName ?? ""} ${e.city ?? ""} ${LIBELLE_TYPE_ETABLISSEMENT[e.kind]}`;
      const pertinence = mots.length > 0 ? score(mots, texte) : 0;
      const visible = nombreFormations > 0 || (pertinence > 0 && !filtresActifs) || (mots.length === 0 && !filtresActifs);
      return visible ? { resultat: { ...e, nombreFormations }, pertinence: Math.max(pertinence, nombreFormations > 0 ? mots.length : 0) } : null;
    })
    .filter((e) => e !== null);

  const resultatsEtablissements = meilleurPalier(candidatsEtablissements, mots.length > 0)
    .map((x) => x.resultat)
    .sort((a, b) => b.nombreFormations - a.nombreFormations || a.name.localeCompare(b.name, "fr"));

  return {
    formations: resultatsFormations.slice(0, MAX_RESULTATS),
    etablissements: resultatsEtablissements.slice(0, MAX_RESULTATS),
    totalFormations: resultatsFormations.length,
    totalEtablissements: resultatsEtablissements.length,
    domaineDisponible,
    isDemo,
  };
}

export type NombresParDomaine = { nombres: Record<IdDomaine, Record<Niveau, number>>; isDemo: boolean };

/**
 * Nombre de formations par grand domaine et par niveau (diplômes visés depuis
 * ce niveau), pour l'accueil. null si les domaines ne sont pas disponibles.
 */
export async function nombresParDomaine(): Promise<NombresParDomaine | null> {
  const { formations, domaines, isDemo } = await lireCatalogue();
  if (domaines.size === 0) return null;
  const niveaux = Object.keys(DIPLOMES_VISES) as Niveau[];
  const nombres = Object.fromEntries(
    DOMAINES_IDS.map((d) => [d, Object.fromEntries(niveaux.map((n) => [n, 0]))]),
  ) as Record<IdDomaine, Record<Niveau, number>>;
  for (const f of formations) {
    const groupes = domaines.get(f.id);
    if (!groupes) continue;
    for (const niveau of niveaux) {
      if (!DIPLOMES_VISES[niveau].includes(f.degreeType)) continue;
      for (const g of groupes) nombres[g][niveau] += 1;
    }
  }
  return { nombres, isDemo };
}

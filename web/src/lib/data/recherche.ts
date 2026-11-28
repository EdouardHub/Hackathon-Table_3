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
import { DOMAINES, groupeDuTag, MOTS_CLES_DOMAINE, type IdDomaine } from "./domaines";
import { MOTS_INTENTION, SYNONYMES } from "./synonymes";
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
  /** Ordre des résultats ; « pertinence » par défaut. */
  tri: TriRecherche;
} & FiltresRecherche;

/** Filtres de la recherche (T-FRT-27, C2 v1.4) ; tous inactifs par défaut. */
export type FiltresRecherche = {
  secteur: "public" | "private" | null;
  alternance: boolean;
  /** Retire seulement les diplômes non reconnus ; « non renseigné » reste (règle d'Edouard, D-DAT-07). */
  reconnu: boolean;
  /** Retire seulement les coûts connus au-dessus du seuil : le coût du public n'est pas dans la base. */
  coutMax: CoutMax | null;
  internat: boolean;
  etoilee: boolean;
};

export const COUTS_MAX = [3000, 5000, 10000] as const;
export type CoutMax = (typeof COUTS_MAX)[number];

export const SANS_FILTRES: FiltresRecherche = { secteur: null, alternance: false, reconnu: false, coutMax: null, internat: false, etoilee: false };

/** Filtres qui changeraient quelque chose à la liste affichée (règle d'Edouard : sinon, on ne les montre pas). */
export type FiltresDisponibles = Record<"secteur" | "alternance" | "reconnu" | "cout" | "internat" | "etoilee", boolean>;

export type TriRecherche = "pertinence" | "selectives" | "accessibles" | "nom";
export const TRIS: TriRecherche[] = ["pertinence", "selectives", "accessibles", "nom"];

export type ResultatFormation = Formation & { etablissement: Etablissement };
/** `tauxMin` / `tauxMax` : taux d'accès extrêmes de ses formations retenues (null si aucun connu). */
export type ResultatEtablissement = Etablissement & { nombreFormations: number; tauxMin: number | null; tauxMax: number | null };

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
  /** Mots ajoutés à la recherche par les synonymes (affichés à l'élève). */
  motsAjoutes: string[];
  /** Avec un niveau choisi : nombre de formations sans ce filtre (null sans niveau). */
  totalSansNiveau: number | null;
  filtresDisponibles: FiltresDisponibles;
};

/** Diplômes qu'on vise depuis chaque niveau actuel. */
const DIPLOMES_VISES: Record<Niveau, TypeDiplome[]> = {
  lycee: ["bts", "but", "licence", "cpge", "dn_made", "deust", "engineering_degree", "school_degree", "other"],
  prepa: ["engineering_degree", "school_degree", "licence"],
  licence: ["licence_pro", "master", "engineering_degree", "school_degree"],
  // Après un master ou un bac + 5 : aussi les spécialisations (C2 v1.2).
  master: ["master", "rncp_title", "school_degree", "specialized_master", "master_of_science", "specialized_engineering_degree"],
};

const MOTS_VIDES = new Set(["a", "au", "aux", "de", "des", "du", "en", "et", "la", "le", "les", "l", "d", "un", "une", "sur", "pour", "dans"]);

function normaliser(texte: string) {
  return texte.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();
}

/**
 * Mots de la recherche, chacun avec ses variantes (lui-même, puis ses synonymes) :
 * un groupe compte pour un seul mot, avec sa meilleure correspondance.
 */
function motsCles(q: string): string[][] {
  const mots = normaliser(q)
    .split(/[^a-z0-9]+/)
    .filter((mot) => mot.length > 1 && !MOTS_VIDES.has(mot) && !MOTS_INTENTION.has(mot));
  return [...new Set(mots)].map((mot) => [mot, ...(SYNONYMES[mot] ?? []).map(normaliser)]);
}

/** Mots ajoutés par les synonymes, tels qu'affichés (« filmer » → audiovisuel, cinéma…). */
function motsAjoutes(q: string): string[] {
  const ajoutes = normaliser(q)
    .split(/[^a-z0-9]+/)
    .flatMap((mot) => SYNONYMES[mot] ?? []);
  return [...new Set(ajoutes)];
}

/**
 * Pertinence d'un résultat (D-FRT-05). Pour chaque mot de la recherche, on garde
 * sa meilleure correspondance dans les champs du résultat :
 * mot exact = 3, début de mot = 2, bout de mot = 1 (seulement pour les mots de
 * 5 lettres et plus : « ens » ne trouve pas « enseignement »), multiplié par le
 * poids du champ (sigle > intitulé > nom de l'établissement > ville).
 * Un bonus récompense les résultats qui contiennent tous les mots.
 */
type Champ = { texte: string | null | undefined; poids: number };

function qualite(mot: string, mots: string[], texte: string) {
  if (mots.includes(mot)) return 3;
  if (mots.some((m) => m.startsWith(mot))) return 2;
  if (mot.length >= 5 && texte.includes(mot)) return 1;
  return 0;
}

function pertinence(requete: string[][], champs: Champ[]) {
  const prepares = champs
    .filter((c) => c.texte)
    .map((c) => {
      const texte = normaliser(c.texte as string);
      return { texte, mots: texte.split(/[^a-z0-9]+/).filter(Boolean), poids: c.poids };
    });
  let score = 0;
  let trouves = 0;
  for (const variantes of requete) {
    const meilleur = Math.max(
      0,
      ...variantes.flatMap((mot) => prepares.map((c) => qualite(mot, c.mots, c.texte) * c.poids)),
    );
    if (meilleur > 0) trouves += 1;
    score += meilleur;
  }
  return { score: score + (trouves === requete.length ? 5 : 0), tous: trouves === requete.length, aucun: trouves === 0 };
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

/** Si les domaines n'ont pas pu être lus, on réessaie vite au lieu de garder 10 min un catalogue sans domaines. */
const DUREE_CACHE_SANS_DOMAINES_MS = 30 * 1000;
/** Pages lues en même temps : assez pour aller vite, pas trop pour ne pas saturer la base (statement timeout). */
const PAGES_EN_PARALLELE = 8;

let cache: { catalogue: Promise<Catalogue | null>; expire: number } | null = null;

/** Exécute une lecture, et la retente deux fois (délai croissant) si la base répond par une erreur passagère. */
async function avecReessais<T>(lecture: () => PromiseLike<{ data: T | null; error: { message: string } | null }>): Promise<T> {
  let derniere = "";
  for (let essai = 0; essai < 3; essai += 1) {
    if (essai > 0) await new Promise((fin) => setTimeout(fin, 400 * essai));
    const { data, error } = await lecture();
    if (!error) return data as T;
    derniere = error.message;
  }
  throw new Error(derniere);
}

/**
 * Lit toute une table par pages de 1 000 lignes (8 à la fois), avec un intervalle facultatif sur une colonne
 * (`>= de` et `< a`) : contrairement à un LIKE, un intervalle profite de l'index de la colonne.
 */
async function toutLire<T>(
  table: string,
  colonnes: string,
  ordre: string[],
  intervalle?: { colonne: string; de: string; a: string },
): Promise<T[]> {
  const { url, key } = requireSupabaseEnv();
  const supabase = createSupabaseClient(url, key, { auth: { persistSession: false } });
  const filtrer = <Q extends { gte: (c: string, v: string) => Q; lt: (c: string, v: string) => Q }>(requete: Q) =>
    intervalle ? requete.gte(intervalle.colonne, intervalle.de).lt(intervalle.colonne, intervalle.a) : requete;

  const { count, error } = await filtrer(supabase.from(table).select("*", { count: "exact", head: true }));
  if (error) throw new Error(error.message);
  const pages = Math.ceil((count ?? 0) / TAILLE_PAGE);

  const lignes: T[] = [];
  for (let debut = 0; debut < pages; debut += PAGES_EN_PARALLELE) {
    const lot = Array.from({ length: Math.min(PAGES_EN_PARALLELE, pages - debut) }, (_, k) => {
      const i = debut + k;
      return avecReessais<T[]>(() => {
        let requete = filtrer(supabase.from(table).select(colonnes));
        for (const colonne of ordre) requete = requete.order(colonne);
        return requete.range(i * TAILLE_PAGE, (i + 1) * TAILLE_PAGE - 1).returns<T[]>();
      });
    });
    for (const page of await Promise.all(lot)) lignes.push(...(page ?? []));
  }
  return lignes;
}

/**
 * Domaines par formation (étiquettes ONISEP `dom.*` de C3). `ok` est faux si la lecture a échoué :
 * le catalogue n'est alors gardé que 30 s, pour retrouver vite le filtre par domaine.
 */
async function lireDomaines(): Promise<{ domaines: Map<string, Set<IdDomaine>>; ok: boolean }> {
  const domaines = new Map<string, Set<IdDomaine>>();
  try {
    const liens = await toutLire<{ program_id: string; tag_id: string }>(
      "program_tags",
      "program_id, tag_id",
      ["tag_id", "program_id"],
      { colonne: "tag_id", de: "dom.", a: "dom/" }, // « / » suit « . » : tous les identifiants « dom.* »
    );
    for (const { program_id, tag_id } of liens) {
      const groupe = groupeDuTag(tag_id);
      if (!groupe) continue;
      const ensemble = domaines.get(program_id) ?? new Set<IdDomaine>();
      ensemble.add(groupe);
      domaines.set(program_id, ensemble);
    }
    return { domaines, ok: true };
  } catch (erreur) {
    console.warn(`[recherche] étiquettes C3 indisponibles (${(erreur as Error).message}).`);
    return { domaines, ok: false };
  }
}

async function lireDepuisSupabase(): Promise<Catalogue | null> {
  try {
    const [inst, prog, { domaines, ok }] = await Promise.all([
      toutLire<LigneInstitution>("institutions", COLONNES_INSTITUTION, ["id"]),
      toutLire<LigneProgramme>("programs", COLONNES_PROGRAMME, ["id"]),
      lireDomaines(),
    ]);
    if (inst.length === 0) return null;
    if (!ok && cache) cache.expire = Date.now() + DUREE_CACHE_SANS_DOMAINES_MS;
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

/** Vrai si un mot de l'intitulé commence par un mot-clé du domaine (secours sans étiquettes ONISEP). */
function correspondAuDomaine(nom: string, domaine: IdDomaine) {
  const mots = normaliser(nom).split(/[^a-z0-9]+/);
  return MOTS_CLES_DOMAINE[domaine].some((cle) => mots.some((mot) => mot.startsWith(cle)));
}

function passeLesFiltres(f: Formation, e: Etablissement, c: FiltresRecherche) {
  if (c.secteur && e.sector !== c.secteur) return false;
  if (c.alternance && f.apprenticeship !== true) return false;
  if (c.reconnu && f.stateRecognized === false) return false;
  if (c.coutMax !== null && f.tuitionPerYear != null && f.tuitionPerYear > c.coutMax) return false;
  if (c.internat && f.hasBoarding !== true) return false;
  if (c.etoilee && f.hasStarClass !== true) return false;
  return true;
}

export function filtresActifs(c: FiltresRecherche) {
  return c.secteur !== null || c.alternance || c.reconnu || c.coutMax !== null || c.internat || c.etoilee;
}

/** Un filtre n'est proposé que s'il retirerait au moins une formation de la liste (avant les filtres). */
function filtresDisponibles(liste: ResultatFormation[]): FiltresDisponibles {
  const secteurs = new Set(liste.map((f) => f.etablissement.sector));
  return {
    secteur: secteurs.has("public") && secteurs.has("private"),
    alternance: liste.some((f) => f.apprenticeship === true) && liste.some((f) => f.apprenticeship !== true),
    reconnu: liste.some((f) => f.stateRecognized === false),
    cout: liste.some((f) => f.tuitionPerYear != null && f.tuitionPerYear > COUTS_MAX[0]),
    internat: liste.some((f) => f.hasBoarding === true) && liste.some((f) => f.hasBoarding !== true),
    etoilee: liste.some((f) => f.hasStarClass === true) && liste.some((f) => f.hasStarClass !== true),
  };
}

/** Si certains résultats contiennent tous les mots de la recherche, on ne garde qu'eux. */
function filtrerComplets<T extends { tous: boolean }>(liste: T[]): T[] {
  return liste.some((x) => x.tous) ? liste.filter((x) => x.tous) : liste;
}

/** Ordre des formations : pertinence (puis nom), taux d'accès croissant ou décroissant, nom. */
function comparerFormations(tri: TriRecherche) {
  const nom = (a: ResultatFormation, b: ResultatFormation) => a.name.localeCompare(b.name, "fr");
  const taux = (f: ResultatFormation, inconnu: number) => f.accessRate ?? inconnu;
  return (a: { resultat: ResultatFormation; score: number }, b: { resultat: ResultatFormation; score: number }) => {
    if (tri === "selectives") return taux(a.resultat, 999) - taux(b.resultat, 999) || b.score - a.score || nom(a.resultat, b.resultat);
    if (tri === "accessibles") return taux(b.resultat, -1) - taux(a.resultat, -1) || b.score - a.score || nom(a.resultat, b.resultat);
    if (tri === "nom") return nom(a.resultat, b.resultat);
    return b.score - a.score || nom(a.resultat, b.resultat);
  };
}

/** Les filtres sont facultatifs : les autres appelants (suggestions, social) cherchent sans eux. */
export async function rechercher(entree: Omit<CriteresRecherche, keyof FiltresRecherche> & Partial<FiltresRecherche>): Promise<ResultatsRecherche> {
  const criteres: CriteresRecherche = { ...SANS_FILTRES, ...entree };
  const { etablissements, formations, domaines, isDemo } = await lireCatalogue();
  const parId = new Map(etablissements.map((e) => [e.id, e]));
  const mots = motsCles(criteres.q);
  const domaineDisponible = domaines.size > 0;

  // Un seul passage : chaque candidat retient s'il correspond au niveau, pour compter aussi ceux qu'il écarte.
  const tousNiveaux = formations
    .map((f) => {
      const etablissement = parId.get(f.institutionId);
      if (!etablissement) return null;
      const niveauOk = !criteres.niveau || DIPLOMES_VISES[criteres.niveau].includes(f.degreeType);
      const filtresOk = passeLesFiltres(f, etablissement, criteres);
      if (criteres.domaine && domaineDisponible && !domaines.get(f.id)?.has(criteres.domaine)) return null;
      // Secours : sans étiquettes ONISEP, le domaine filtre par mots-clés de l'intitulé plutôt que de tout montrer.
      if (criteres.domaine && !domaineDisponible && !correspondAuDomaine(f.name, criteres.domaine)) return null;

      if (mots.length === 0) return { resultat: { ...f, etablissement }, score: 0, tous: true, niveauOk, filtresOk };
      const champs: Champ[] =
        criteres.type === "ville"
          ? [{ texte: etablissement.city, poids: 3 }, { texte: etablissement.region, poids: 2 }]
          : [
              { texte: etablissement.shortName, poids: 3 },
              { texte: f.name, poids: 2 },
              { texte: etablissement.name, poids: 1.5 },
              { texte: LIBELLE_DIPLOME[f.degreeType], poids: 1 },
              { texte: etablissement.city, poids: 1 },
            ];
      const p = pertinence(mots, champs);
      if (p.aucun) return null;
      return { resultat: { ...f, etablissement }, score: p.score, tous: p.tous, niveauOk, filtresOk };
    })
    .filter((x) => x !== null);
  const candidates = tousNiveaux.filter((x) => x.niveauOk && x.filtresOk);
  // Formations écartées par le niveau seulement (« N autres formations à d'autres niveaux · tout voir »).
  const totalSansNiveau = criteres.niveau ? filtrerComplets(tousNiveaux.filter((x) => x.filtresOk)).length : null;
  // Filtres proposés d'après la liste vue sans eux : un filtre actif ne se cache pas lui-même.
  const disponibles = filtresDisponibles(filtrerComplets(tousNiveaux.filter((x) => x.niveauOk)).map((x) => x.resultat));

  const resultatsFormations = filtrerComplets(candidates)
    .sort(comparerFormations(criteres.tri))
    .map((x) => x.resultat);

  // Un établissement sort s'il a une formation retenue, ou si son nom ou sa ville correspond.
  const compte = new Map<string, number>();
  for (const f of resultatsFormations) compte.set(f.institutionId, (compte.get(f.institutionId) ?? 0) + 1);
  const avecFiltres = criteres.niveau !== null || criteres.domaine !== null || filtresActifs(criteres);

  const candidatsEtablissements = etablissements
    .map((e) => {
      const nombreFormations = compte.get(e.id) ?? 0;
      const champs: Champ[] =
        criteres.type === "ville"
          ? [{ texte: e.city, poids: 3 }, { texte: e.region, poids: 2 }]
          : [
              { texte: e.shortName, poids: 3 },
              { texte: e.name, poids: 2 },
              { texte: LIBELLE_TYPE_ETABLISSEMENT[e.kind], poids: 1 },
              { texte: e.city, poids: 1 },
            ];
      const p = mots.length > 0 ? pertinence(mots, champs) : { score: 0, tous: true, aucun: true };
      const parNom = mots.length > 0 && !p.aucun;
      const visible = nombreFormations > 0 || (parNom && !avecFiltres) || (mots.length === 0 && !avecFiltres);
      if (!visible) return null;
      // Une formation retenue vaut au moins « tous les mots trouvés » pour son établissement.
      return { resultat: { ...e, nombreFormations, tauxMin: null, tauxMax: null }, score: p.score, tous: p.tous || nombreFormations > 0 };
    })
    .filter((e) => e !== null);

  // Taux d'accès de chaque établissement, d'après ses formations retenues : le plus bas (« Plus sélectives »)
  // et le plus haut (« Plus accessibles »). Sans taux connu, l'établissement passe en fin de liste.
  const taux = new Map<string, { min: number; max: number }>();
  for (const f of resultatsFormations) {
    if (f.accessRate === null) continue;
    const t = taux.get(f.institutionId);
    taux.set(f.institutionId, t ? { min: Math.min(t.min, f.accessRate), max: Math.max(t.max, f.accessRate) } : { min: f.accessRate, max: f.accessRate });
  }
  const nomEtab = (a: { resultat: Etablissement }, b: { resultat: Etablissement }) => a.resultat.name.localeCompare(b.resultat.name, "fr");
  const pertinenceEtab = (a: { score: number; resultat: ResultatEtablissement }, b: { score: number; resultat: ResultatEtablissement }) =>
    b.score - a.score || b.resultat.nombreFormations - a.resultat.nombreFormations || nomEtab(a, b);

  const resultatsEtablissements = filtrerComplets(candidatsEtablissements)
    .sort((a, b) => {
      if (criteres.tri === "nom") return nomEtab(a, b);
      if (criteres.tri === "selectives") {
        return (taux.get(a.resultat.id)?.min ?? 999) - (taux.get(b.resultat.id)?.min ?? 999) || pertinenceEtab(a, b);
      }
      if (criteres.tri === "accessibles") {
        return (taux.get(b.resultat.id)?.max ?? -1) - (taux.get(a.resultat.id)?.max ?? -1) || pertinenceEtab(a, b);
      }
      return pertinenceEtab(a, b);
    })
    .map((x) => ({ ...x.resultat, tauxMin: taux.get(x.resultat.id)?.min ?? null, tauxMax: taux.get(x.resultat.id)?.max ?? null }));

  return {
    formations: resultatsFormations.slice(0, MAX_RESULTATS),
    etablissements: resultatsEtablissements.slice(0, MAX_RESULTATS),
    totalFormations: resultatsFormations.length,
    totalEtablissements: resultatsEtablissements.length,
    domaineDisponible,
    isDemo,
    motsAjoutes: motsAjoutes(criteres.q),
    totalSansNiveau,
    filtresDisponibles: disponibles,
  };
}

/** Par domaine : nombre de formations par niveau, et `tous` (toutes les formations du domaine, sans filtre). */
export type NombresParDomaine = { nombres: Record<IdDomaine, Record<Niveau | "tous", number>>; isDemo: boolean };

/**
 * Nombre de formations par grand domaine et par niveau (diplômes visés depuis
 * ce niveau), pour l'accueil. null si les domaines ne sont pas disponibles.
 */
export async function nombresParDomaine(): Promise<NombresParDomaine | null> {
  const { formations, domaines, isDemo } = await lireCatalogue();
  if (domaines.size === 0) return null;
  const niveaux = Object.keys(DIPLOMES_VISES) as Niveau[];
  const nombres = Object.fromEntries(
    DOMAINES_IDS.map((d) => [d, Object.fromEntries([...niveaux, "tous"].map((n) => [n, 0]))]),
  ) as Record<IdDomaine, Record<Niveau | "tous", number>>;
  for (const f of formations) {
    const groupes = domaines.get(f.id);
    if (!groupes) continue;
    for (const g of groupes) nombres[g].tous += 1;
    for (const niveau of niveaux) {
      if (!DIPLOMES_VISES[niveau].includes(f.degreeType)) continue;
      for (const g of groupes) nombres[g][niveau] += 1;
    }
  }
  return { nombres, isDemo };
}

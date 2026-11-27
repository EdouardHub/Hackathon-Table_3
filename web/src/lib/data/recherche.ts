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
import type { IdDomaine } from "@/lib/mock/accueil";
import { domainesMaquette, etablissementsMaquette, formationsMaquette } from "@/lib/mock/etablissements";
import type { Niveau } from "@/lib/niveaux";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";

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
  formations: ResultatFormation[];
  etablissements: ResultatEtablissement[];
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

type Catalogue = { etablissements: Etablissement[]; formations: Formation[]; isDemo: boolean };

/**
 * Catalogue complet depuis Supabase, sinon la maquette.
 * Suffisant pour l'échantillon de data (quelques centaines de lignes) ; avec la
 * France entière, il faudra filtrer dans la base (recherche plein texte).
 */
async function lireCatalogue(): Promise<Catalogue> {
  if (isSupabaseConfigured) {
    const supabase = await createClient();
    const [inst, prog] = await Promise.all([
      supabase.from("institutions").select(COLONNES_INSTITUTION).limit(5000).returns<LigneInstitution[]>(),
      supabase.from("programs").select(COLONNES_PROGRAMME).limit(20000).returns<LigneProgramme[]>(),
    ]);
    if (!inst.error && !prog.error && inst.data.length > 0) {
      return {
        etablissements: inst.data.map(versEtablissement),
        formations: prog.data.map(versFormation),
        isDemo: false,
      };
    }
    if (inst.error) console.warn(`[recherche] Supabase indisponible (${inst.error.message}), repli sur la maquette.`);
  }
  return { etablissements: etablissementsMaquette, formations: formationsMaquette, isDemo: true };
}

export async function rechercher(criteres: CriteresRecherche): Promise<ResultatsRecherche> {
  const { etablissements, formations, isDemo } = await lireCatalogue();
  const parId = new Map(etablissements.map((e) => [e.id, e]));
  const mots = motsCles(criteres.q);
  const domaineDisponible = isDemo;

  const formationsFiltrees = formations
    .map((f) => {
      const etablissement = parId.get(f.institutionId);
      if (!etablissement) return null;
      if (criteres.niveau && !DIPLOMES_VISES[criteres.niveau].includes(f.degreeType)) return null;
      if (criteres.domaine && domaineDisponible && !(domainesMaquette[f.id] ?? []).includes(criteres.domaine)) return null;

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
    .filter((x) => x !== null)
    .sort((a, b) => b.pertinence - a.pertinence || a.resultat.name.localeCompare(b.resultat.name, "fr"));

  const resultatsFormations = formationsFiltrees.map((x) => x.resultat);

  // Un établissement sort s'il a une formation qui correspond, ou si son nom ou sa ville correspond.
  const compte = new Map<string, number>();
  for (const f of resultatsFormations) compte.set(f.institutionId, (compte.get(f.institutionId) ?? 0) + 1);
  const filtresActifs = criteres.niveau !== null || (criteres.domaine !== null && domaineDisponible);

  const resultatsEtablissements = etablissements
    .map((e) => {
      const nombreFormations = compte.get(e.id) ?? 0;
      const texte = `${e.name} ${e.shortName ?? ""} ${e.city ?? ""} ${LIBELLE_TYPE_ETABLISSEMENT[e.kind]}`;
      const parNom = mots.length > 0 && score(mots, criteres.type === "ville" ? `${e.city ?? ""} ${e.region ?? ""}` : texte) > 0;
      const visible = nombreFormations > 0 || (parNom && !filtresActifs) || (mots.length === 0 && !filtresActifs);
      return visible ? { ...e, nombreFormations } : null;
    })
    .filter((e) => e !== null)
    .sort((a, b) => b.nombreFormations - a.nombreFormations || a.name.localeCompare(b.name, "fr"));

  return { formations: resultatsFormations, etablissements: resultatsEtablissements, domaineDisponible, isDemo };
}

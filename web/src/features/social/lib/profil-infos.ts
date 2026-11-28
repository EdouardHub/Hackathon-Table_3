import "server-only";
import { cache } from "react";
import { estIdDomaineOnisep, type IdDomaineOnisep } from "@/lib/data/domaines";
import { estNiveauActuel } from "./niveaux";
import { createClient } from "@/lib/supabase/server";
import { getCurrentUser } from "./current-user";
import { mesCursus } from "./cursus";

/** Infos facultatives du profil de l'utilisateur connecté (C6 v3). */
export type MesInfos = {
  /** Niveau actuel (« M1 », « Terminale »…), C6 v3.1. */
  niveau: string | null;
  /** Domaines ONISEP (5 au plus), C6 v3.1. */
  interets: IdDomaineOnisep[];
  bio: string | null;
  /** Faux tant que la migration *_social_profil_infos n'est pas appliquée : la page affiche un aperçu. */
  basePrete: boolean;
};

const VIDE: MesInfos = { niveau: null, interets: [], bio: null, basePrete: false };

type Ligne = { current_level: string | null; interests: string[] | null; bio: string | null };

/** Lit les infos facultatives de l'utilisateur connecté, ou null s'il n'a pas encore de profil. */
export const getMesInfos = cache(async (): Promise<MesInfos | null> => {
  const utilisateur = await getCurrentUser();
  if (!utilisateur?.profileComplete) return null;

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("profiles")
    .select("current_level, interests, bio")
    .eq("id", utilisateur.id)
    .maybeSingle<Ligne>();
  // Colonnes absentes (migration pas encore appliquée) : le profil s'affiche comme avant.
  if (error || !data) return VIDE;

  return {
    niveau: estNiveauActuel(data.current_level) ? data.current_level : null,
    interets: (data.interests ?? []).filter(estIdDomaineOnisep),
    bio: data.bio,
    basePrete: true,
  };
});

/** Cursus déclaré principal (C6 v2.1, PR #135) : pour la carte du profil, le premier établissement vérifié. */
/** Cursus déclaré, tel que les autres le voient sur le badge (les morceaux masqués par l'étudiant sont à null). */
export type ResumeCursus = {
  etablissement: string;
  abreviation: string | null;
  formation: string | null;
  niveau: string | null;
  promo: number | null;
};

export const getResumeCursus = cache(async (): Promise<ResumeCursus | null> => {
  const [premier] = await mesCursus();
  if (!premier) return null;
  let formation: string | null = null;
  if (premier.programId && premier.showProgram) {
    const supabase = await createClient();
    const { data } = await supabase.from("programs").select("name").eq("id", premier.programId).maybeSingle<{ name: string }>();
    formation = data?.name ?? null;
  }
  return {
    etablissement: premier.institutionName,
    abreviation: premier.institutionShortName,
    formation,
    niveau: premier.showLevel ? premier.level : null,
    promo: premier.showPromo ? premier.promoYear : null,
  };
});

/** Nombre de réponses que l'utilisateur connecté a données (carte du profil). null si inconnu. */
export const getMonNombreReponses = cache(async (): Promise<number | null> => {
  const utilisateur = await getCurrentUser();
  if (!utilisateur) return null;
  const supabase = await createClient();
  const { count, error } = await supabase
    .from("answers")
    .select("id", { count: "exact", head: true })
    .eq("author_id", utilisateur.id);
  return error ? null : (count ?? 0);
});

"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";
import { getCurrentUser } from "./lib/current-user";
import { AGE_MINIMUM, PSEUDO_REGEX, calculerAge, cheminDeRetour } from "./lib/profil";
import { textesSocial } from "./textes";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/* ---------- Connexion par lien magique ---------- */

export type EtatConnexion =
  | { statut: "initial" }
  | { statut: "envoye"; email: string }
  | { statut: "erreur"; message: string; email: string };

/** Adresse du site vue par le navigateur (localhost en développement). */
async function origineDuSite(): Promise<string> {
  const h = await headers();
  const origine = h.get("origin");
  if (origine) return origine;
  const hote = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3000";
  const protocole = h.get("x-forwarded-proto") ?? (hote.startsWith("localhost") ? "http" : "https");
  return `${protocole}://${hote}`;
}

/** Envoie un lien de connexion. Le compte est créé au premier lien. */
export async function envoyerLienConnexion(_precedent: EtatConnexion, formData: FormData): Promise<EtatConnexion> {
  const textes = textesSocial.connexion;
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const suivant = cheminDeRetour(formData.get("suivant"));

  if (!EMAIL_REGEX.test(email)) return { statut: "erreur", message: textes.erreurEmail, email };
  if (!isSupabaseConfigured) return { statut: "erreur", message: textes.erreurConfig, email };

  const supabase = await createClient();
  const retour = new URL("/auth/confirm", await origineDuSite());
  retour.searchParams.set("suivant", suivant);

  const { error } = await supabase.auth.signInWithOtp({
    email,
    options: { emailRedirectTo: retour.toString(), shouldCreateUser: true },
  });

  if (error) {
    const tropDeDemandes = error.status === 429 || error.code === "over_email_send_rate_limit";
    return { statut: "erreur", message: tropDeDemandes ? textes.erreurTropDeDemandes : textes.erreurEnvoi, email };
  }
  return { statut: "envoye", email };
}

/* ---------- Profil ---------- */

export type EtatProfil =
  | { statut: "initial" }
  | { statut: "enregistre" }
  | { statut: "erreur"; message: string; champ?: "pseudo" | "naissance" };

/**
 * Crée le profil (pseudo + date de naissance) ou modifie le pseudo.
 * La date de naissance n'est plus modifiable une fois enregistrée.
 */
export async function enregistrerProfil(_precedent: EtatProfil, formData: FormData): Promise<EtatProfil> {
  const textes = textesSocial.profil;
  const utilisateur = await getCurrentUser();
  if (!utilisateur) redirect("/connexion?suivant=/profil");

  const pseudo = String(formData.get("pseudo") ?? "").trim();
  const suivant = cheminDeRetour(formData.get("suivant"), "");
  if (!PSEUDO_REGEX.test(pseudo)) return { statut: "erreur", message: textes.erreurPseudo, champ: "pseudo" };

  const supabase = await createClient();
  let erreur: { code?: string; message?: string } | null;

  if (utilisateur.profileComplete) {
    ({ error: erreur } = await supabase.from("profiles").update({ pseudo }).eq("id", utilisateur.id));
  } else {
    const naissance = String(formData.get("naissance") ?? "");
    const age = calculerAge(naissance);
    if (age === null || age > 120) return { statut: "erreur", message: textes.erreurNaissance, champ: "naissance" };
    if (age < AGE_MINIMUM) return { statut: "erreur", message: textes.erreurAge, champ: "naissance" };
    ({ error: erreur } = await supabase
      .from("profiles")
      .insert({ id: utilisateur.id, pseudo, birth_date: naissance }));
    // Vérification automatique : si le domaine de l'adresse de connexion est celui d'un établissement,
    // l'étudiant est vérifié dès la création de son profil. Un échec ici n'empêche pas l'inscription.
    if (!erreur) await supabase.rpc("verify_my_email_affiliation");
  }

  if (erreur) {
    if (erreur.code === "23505") return { statut: "erreur", message: textes.erreurPseudoPris, champ: "pseudo" };
    if (erreur.code === "P0001") return { statut: "erreur", message: textes.erreurAge, champ: "naissance" };
    if (erreur.code === "PGRST205" || erreur.code === "42P01") return { statut: "erreur", message: textes.erreurBasePasPrete };
    return { statut: "erreur", message: textes.erreurBase };
  }

  // Création : la page d'arrivée est rendue à neuf (toutes les pages lisent la session à chaque requête).
  if (suivant) redirect(suivant);
  // Modification du pseudo : on ne rafraîchit que /profil. Un revalidatePath("/", "layout") forçait Next
  // à recompiler tout le site en développement (45 s d'attente constatées le 27/11).
  revalidatePath("/profil");
  return { statut: "enregistre" };
}

/* ---------- Vérification étudiante ---------- */

export type EtatVerification = { statut: "initial" } | { statut: "aucune" } | { statut: "verifie" };

/** Relance la vérification par le domaine de l'adresse de connexion (bouton du profil). */
export async function verifierMonAdresse(): Promise<EtatVerification> {
  const utilisateur = await getCurrentUser();
  if (!utilisateur) redirect("/connexion?suivant=/profil");
  if (!utilisateur.profileComplete) redirect("/profil");

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("verify_my_email_affiliation");
  if (error || !data) return { statut: "aucune" };
  revalidatePath("/profil");
  return { statut: "verifie" };
}

/* ---------- Questions-réponses ---------- */

export type EtatPublication = { statut: "initial" } | { statut: "erreur"; message: string; texte: string };

/** Publie une question dans l'espace d'un établissement, puis ouvre sa page. */
export async function poserQuestion(
  institutionId: string,
  _precedent: EtatPublication,
  formData: FormData,
): Promise<EtatPublication> {
  const textes = textesSocial.question;
  const utilisateur = await getCurrentUser();
  if (!utilisateur) redirect(`/connexion?suivant=${encodeURIComponent(`/social/${institutionId}`)}`);
  if (!utilisateur.profileComplete) redirect(`/profil?suivant=${encodeURIComponent(`/social/${institutionId}`)}`);

  const texte = String(formData.get("question") ?? "").trim();
  const programme = String(formData.get("formation") ?? "") || null;
  if (texte.length < 10 || texte.length > 1000) return { statut: "erreur", message: textes.erreurLongueur, texte };

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("questions")
    .insert({ institution_id: institutionId, program_id: programme, author_id: utilisateur.id, body: texte })
    .select("id")
    .single<{ id: string }>();
  if (error || !data) return { statut: "erreur", message: textes.erreurBase, texte };

  revalidatePath(`/social/${institutionId}`);
  redirect(`/social/${encodeURIComponent(institutionId)}/questions/${data.id}`);
}

/** Publie une réponse officielle. La base refuse si l'auteur n'est pas vérifié pour l'établissement. */
export async function repondre(
  institutionId: string,
  questionId: string,
  _precedent: EtatPublication,
  formData: FormData,
): Promise<EtatPublication> {
  const textes = textesSocial.question;
  const chemin = `/social/${encodeURIComponent(institutionId)}/questions/${questionId}`;
  const utilisateur = await getCurrentUser();
  if (!utilisateur) redirect(`/connexion?suivant=${encodeURIComponent(chemin)}`);

  const texte = String(formData.get("reponse") ?? "").trim();
  if (texte.length < 2 || texte.length > 2000) return { statut: "erreur", message: textes.erreurReponseLongueur, texte };

  const supabase = await createClient();
  const { error } = await supabase
    .from("answers")
    .insert({ question_id: questionId, author_id: utilisateur.id, body: texte });
  if (error) {
    // 42501 : la politique RLS a refusé (auteur non vérifié pour cet établissement).
    const refuse = error.code === "42501";
    return { statut: "erreur", message: refuse ? textes.erreurReponseRefusee : textes.erreurReponseBase, texte };
  }

  revalidatePath(chemin);
  return { statut: "initial" };
}

/* ---------- Déconnexion ---------- */

export async function seDeconnecter(): Promise<void> {
  if (isSupabaseConfigured) {
    const supabase = await createClient();
    await supabase.auth.signOut();
  }
  // Pas de revalidatePath global : l'accueil est rendu à neuf après la redirection.
  redirect("/");
}

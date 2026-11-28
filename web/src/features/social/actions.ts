"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { estCouleurAvatar, estIconeAvatar } from "@/components/profil/avatar";
import { createClient } from "@/lib/supabase/server";
import { AVATARS_BUCKET, CHEMIN_PHOTO_REGEX } from "./lib/avatars";
import { getCurrentUser } from "./lib/current-user";
import { anneesDePromo, estNiveauCursus } from "./lib/cursus";
import { TABLES_JAIME, type CibleJAime } from "./lib/likes";
import {
  AGE_MINIMUM,
  BIO_MAX,
  INTERETS_MAX,
  MOT_DE_PASSE_MAX,
  MOT_DE_PASSE_MIN,
  PSEUDO_REGEX,
  calculerAge,
  cheminDeRetour,
} from "./lib/profil";
import { estIdDomaine } from "@/lib/data/domaines";
import { estNiveau } from "@/lib/niveaux";
import { rechercher } from "@/lib/data/recherche";
import { CHIFFRES_PAR_TYPE, decrireFormations } from "./lib/chiffres";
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

/* ---------- Connexion par mot de passe ---------- */

export type EtatConnexionMotDePasse = { statut: "initial" } | { statut: "erreur"; message: string; email: string };

/**
 * Connexion habituelle : e-mail + mot de passe. Le mot de passe est choisi à la création du profil,
 * après un premier lien par e-mail (qui prouve l'adresse et sert à la vérification étudiante).
 */
export async function seConnecterAvecMotDePasse(
  _precedent: EtatConnexionMotDePasse,
  formData: FormData,
): Promise<EtatConnexionMotDePasse> {
  const textes = textesSocial.connexion;
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const motDePasse = String(formData.get("motdepasse") ?? "");
  const suivant = cheminDeRetour(formData.get("suivant"));

  if (!EMAIL_REGEX.test(email)) return { statut: "erreur", message: textes.erreurEmail, email };
  if (!motDePasse) return { statut: "erreur", message: textes.erreurMotDePasseVide, email };
  if (!isSupabaseConfigured) return { statut: "erreur", message: textes.erreurConfig, email };

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithPassword({ email, password: motDePasse });
  if (error || !data.user) {
    if (error?.status === 429) return { statut: "erreur", message: textes.erreurTropDeDemandes, email };
    // Mauvais identifiants, ou compte créé sans mot de passe : même message, sans dire lequel.
    const identifiants = error?.code === "invalid_credentials" || error?.status === 400;
    return { statut: "erreur", message: identifiants ? textes.erreurIdentifiants : textes.erreurConnexion, email };
  }

  // Même client : il porte déjà la nouvelle session.
  const { data: profil } = await supabase.from("profiles").select("id").eq("id", data.user.id).maybeSingle();
  redirect(profil ? suivant : `/profil?suivant=${encodeURIComponent(suivant)}`);
}

/** Message d'erreur de Supabase Auth sur un mot de passe refusé (trop faible, identique, etc.). */
function erreurMotDePasse(code: string | undefined): string {
  const textes = textesSocial.profil;
  return code === "weak_password" || code === "same_password" ? textes.erreurMotDePasseRefuse : textes.erreurBase;
}

/* ---------- Profil ---------- */

export type EtatProfil =
  | { statut: "initial" }
  | { statut: "enregistre" }
  | { statut: "erreur"; message: string; champ?: "pseudo" | "naissance" | "motdepasse" };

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

    // Mot de passe des prochaines connexions, enregistré avant le profil : s'il est refusé, rien n'est créé.
    const motDePasse = String(formData.get("motdepasse") ?? "");
    if (motDePasse.length < MOT_DE_PASSE_MIN || motDePasse.length > MOT_DE_PASSE_MAX) {
      return { statut: "erreur", message: textes.erreurMotDePasse, champ: "motdepasse" };
    }
    const { error: erreurMdp } = await supabase.auth.updateUser({ password: motDePasse });
    if (erreurMdp) return { statut: "erreur", message: erreurMotDePasse(erreurMdp.code), champ: "motdepasse" };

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

/* ---------- Infos facultatives du profil (C6 v3) ---------- */

export type EtatInfosProfil = { statut: "initial" } | { statut: "enregistre" } | { statut: "erreur"; message: string };

/** Enregistre le niveau actuel, les domaines d'intérêt et la présentation. La base vérifie aussi chaque valeur. */
export async function enregistrerInfosProfil(_precedent: EtatInfosProfil, formData: FormData): Promise<EtatInfosProfil> {
  const textes = textesSocial.profilInfos;
  const utilisateur = await getCurrentUser();
  if (!utilisateur) redirect("/connexion?suivant=/profil");
  if (!utilisateur.profileComplete) return { statut: "erreur", message: textes.erreurBase };

  const texte = (cle: string) => String(formData.get(cle) ?? "").trim();
  const niveau = texte("niveau");
  const bio = texte("bio");
  const interets = [...new Set(formData.getAll("interets").map(String))];
  if (niveau && !estNiveau(niveau)) return { statut: "erreur", message: textes.erreurBase };
  if (bio.length > BIO_MAX) return { statut: "erreur", message: textes.erreurBio };
  if (interets.length > INTERETS_MAX || !interets.every(estIdDomaine)) {
    return { statut: "erreur", message: textes.erreurInterets };
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("profiles")
    .update({ current_level: niveau || null, interests: interets, bio: bio || null })
    .eq("id", utilisateur.id);
  if (error) {
    // 42703 / PGRST204 : colonne inconnue, la migration *_social_profil_infos n'est pas encore appliquée.
    const pasPrete = error.code === "42703" || error.code === "PGRST204";
    return { statut: "erreur", message: pasPrete ? textes.basePasPrete : textes.erreurBase };
  }

  revalidatePath("/profil");
  return { statut: "enregistre" };
}

/* ---------- Mot de passe ---------- */

export type EtatChangementMotDePasse = { statut: "initial" } | { statut: "enregistre" } | { statut: "erreur"; message: string };

/** Définit ou change le mot de passe de l'utilisateur connecté (section « Mot de passe » du profil). */
export async function changerMotDePasse(
  _precedent: EtatChangementMotDePasse,
  formData: FormData,
): Promise<EtatChangementMotDePasse> {
  const textes = textesSocial.profil;
  const utilisateur = await getCurrentUser();
  if (!utilisateur) redirect("/connexion?suivant=/profil");

  const motDePasse = String(formData.get("motdepasse") ?? "");
  if (motDePasse.length < MOT_DE_PASSE_MIN || motDePasse.length > MOT_DE_PASSE_MAX) {
    return { statut: "erreur", message: textes.erreurMotDePasse };
  }
  const supabase = await createClient();
  const { error } = await supabase.auth.updateUser({ password: motDePasse });
  if (error) return { statut: "erreur", message: erreurMotDePasse(error.code) };
  return { statut: "enregistre" };
}

/* ---------- Avatar ---------- */

export type EtatAvatar = { statut: "initial" } | { statut: "enregistre"; message: string } | { statut: "erreur"; message: string };

/** Couleur et icône de l'avatar (champs avatar_color et avatar_icon de <AvatarPicker> ; icône vide = initiale). */
export async function enregistrerAvatar(_precedent: EtatAvatar, formData: FormData): Promise<EtatAvatar> {
  const textes = textesSocial.profil;
  const utilisateur = await getCurrentUser();
  if (!utilisateur) redirect("/connexion?suivant=/profil");
  if (!utilisateur.profileComplete) redirect("/profil");

  const couleur = String(formData.get("avatar_color") ?? "");
  const icone = String(formData.get("avatar_icon") ?? "");
  if (!estCouleurAvatar(couleur) || (icone !== "" && !estIconeAvatar(icone))) {
    return { statut: "erreur", message: textes.avatarErreur };
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("profiles")
    .update({ avatar_color: couleur, avatar_icon: icone || null })
    .eq("id", utilisateur.id);
  if (error) return { statut: "erreur", message: textes.avatarErreur };
  revalidatePath("/profil");
  return { statut: "enregistre", message: textes.avatarEnregistre };
}

/** Chemin de la photo enregistrée de l'utilisateur connecté, ou null. */
async function cheminPhotoActuel(userId: string): Promise<string | null> {
  const supabase = await createClient();
  const { data } = await supabase.from("profiles").select("avatar_path").eq("id", userId).maybeSingle<{ avatar_path: string | null }>();
  return data?.avatar_path ?? null;
}

/**
 * Enregistre la photo que le navigateur vient d'envoyer dans Storage (bucket avatars, dossier de
 * l'utilisateur), puis supprime l'ancienne. La base refuse la photo à qui n'est pas vérifié et majeur.
 */
export async function enregistrerPhotoAvatar(chemin: string): Promise<EtatAvatar> {
  const textes = textesSocial.profil;
  const utilisateur = await getCurrentUser();
  if (!utilisateur) redirect("/connexion?suivant=/profil");
  if (!CHEMIN_PHOTO_REGEX.test(chemin) || !chemin.startsWith(`${utilisateur.id}/`)) {
    return { statut: "erreur", message: textes.photoErreurEnvoi };
  }

  const supabase = await createClient();
  const ancien = await cheminPhotoActuel(utilisateur.id);
  const { error } = await supabase.from("profiles").update({ avatar_path: chemin }).eq("id", utilisateur.id);
  if (error) {
    // Photo refusée par la base : on ne laisse pas le fichier envoyé dans Storage.
    await supabase.storage.from(AVATARS_BUCKET).remove([chemin]);
    return { statut: "erreur", message: error.code === "P0001" ? textes.photoReservee : textes.photoErreurEnvoi };
  }
  if (ancien && ancien !== chemin) await supabase.storage.from(AVATARS_BUCKET).remove([ancien]);
  revalidatePath("/profil");
  return { statut: "enregistre", message: textes.photoEnregistree };
}

/** Retire la photo : l'avatar revient à la couleur et à l'icône choisies. */
export async function retirerPhotoAvatar(): Promise<EtatAvatar> {
  const textes = textesSocial.profil;
  const utilisateur = await getCurrentUser();
  if (!utilisateur) redirect("/connexion?suivant=/profil");

  const supabase = await createClient();
  const ancien = await cheminPhotoActuel(utilisateur.id);
  const { error } = await supabase.from("profiles").update({ avatar_path: null }).eq("id", utilisateur.id);
  if (error) return { statut: "erreur", message: textes.photoErreurEnvoi };
  if (ancien) await supabase.storage.from(AVATARS_BUCKET).remove([ancien]);
  revalidatePath("/profil");
  return { statut: "enregistre", message: textes.photoRetiree };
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

/* ---------- Cursus déclaré (formation, niveau, promo) ---------- */

export type EtatCursus = { statut: "initial" } | { statut: "enregistre" } | { statut: "erreur"; message: string };

/**
 * Enregistre le cursus déclaré sur une affiliation vérifiée de l'utilisateur. La base refuse une formation
 * qui n'est pas de cet établissement (ni d'une de ses composantes) et un niveau hors liste.
 */
export async function enregistrerCursus(affiliationId: string, _precedent: EtatCursus, formData: FormData): Promise<EtatCursus> {
  const textes = textesSocial.cursus;
  const utilisateur = await getCurrentUser();
  if (!utilisateur) redirect("/connexion?suivant=/profil");
  if (!/^[0-9a-f-]{36}$/i.test(affiliationId)) return { statut: "erreur", message: textes.erreurBase };

  const formation = String(formData.get("formation") ?? "") || null;
  const niveau = String(formData.get("niveau") ?? "") || null;
  const promoBrute = String(formData.get("promo") ?? "");
  const promo = promoBrute ? Number(promoBrute) : null;
  if (niveau && !estNiveauCursus(niveau)) return { statut: "erreur", message: textes.erreurNiveau };
  if (promo !== null && !anneesDePromo().includes(promo)) return { statut: "erreur", message: textes.erreurPromo };

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("affiliations")
    .update({
      program_id: formation,
      level_label: niveau,
      promo_year: promo,
      show_program: formData.get("afficherFormation") === "on",
      show_level: formData.get("afficherNiveau") === "on",
      show_promo: formData.get("afficherPromo") === "on",
    })
    .eq("id", affiliationId)
    .eq("user_id", utilisateur.id)
    .select("id");
  if (error) return { statut: "erreur", message: error.code === "42501" ? textes.erreurFormation : textes.erreurBase };
  if (!data || data.length === 0) return { statut: "erreur", message: textes.erreurBase };

  revalidatePath("/profil");
  return { statut: "enregistre" };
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

/* ---------- FAQ par modèles (D-SOC-06) ---------- */

/**
 * Répond à une question préécrite de la FAQ. La question de l'établissement est créée à la première
 * réponse (ensure_faq_question, réservée aux vérifiés) ; la réponse suit ensuite les règles habituelles.
 */
export async function repondreFaq(
  institutionId: string,
  templateId: string,
  chemin: string,
  _precedent: EtatPublication,
  formData: FormData,
): Promise<EtatPublication> {
  const textes = textesSocial.question;
  const page = pageInterne(chemin);
  const utilisateur = await getCurrentUser();
  if (!utilisateur) redirect(`/connexion?suivant=${encodeURIComponent(page)}`);

  const texte = String(formData.get("reponse") ?? "").trim();
  if (texte.length < 2 || texte.length > 2000) return { statut: "erreur", message: textes.erreurReponseLongueur, texte };

  const supabase = await createClient();
  const { data: questionId, error: erreurQuestion } = await supabase.rpc("ensure_faq_question", {
    p_template: templateId,
    p_institution: institutionId,
  });
  if (erreurQuestion || typeof questionId !== "string") {
    const refuse = erreurQuestion?.hint === "faq_not_verified";
    return { statut: "erreur", message: refuse ? textes.erreurReponseRefusee : textes.erreurReponseBase, texte };
  }
  const { error } = await supabase.from("answers").insert({ question_id: questionId, author_id: utilisateur.id, body: texte });
  if (error) {
    const message =
      error.hint === "faq_already_answered"
        ? textesSocial.faq.dejaRepondu
        : error.code === "42501"
          ? textes.erreurReponseRefusee
          : textes.erreurReponseBase;
    return { statut: "erreur", message, texte };
  }

  revalidatePath(`/social/${institutionId}`);
  return { statut: "initial" };
}

/* ---------- Canal ---------- */

/** Envoie un message dans le Canal. La base refuse sans profil, et au-delà de 10 messages par minute. */
export async function envoyerMessageCanal(
  institutionId: string,
  _precedent: EtatPublication,
  formData: FormData,
): Promise<EtatPublication> {
  const textes = textesSocial.canal;
  const chemin = `/social/${encodeURIComponent(institutionId)}`;
  const retour = encodeURIComponent(`${chemin}?onglet=canal`);
  const utilisateur = await getCurrentUser();
  if (!utilisateur) redirect(`/connexion?suivant=${retour}`);
  if (!utilisateur.profileComplete) redirect(`/profil?suivant=${retour}`);

  const texte = String(formData.get("message") ?? "").trim();
  if (texte.length < 1 || texte.length > 500) return { statut: "erreur", message: textes.erreurLongueur, texte };

  const supabase = await createClient();
  const { error } = await supabase
    .from("channel_messages")
    .insert({ institution_id: institutionId, author_id: utilisateur.id, body: texte });
  if (error) {
    const tropVite = error.hint === "channel_rate_limit" || error.message.includes("Trop de messages");
    return { statut: "erreur", message: tropVite ? textes.erreurTropVite : textes.erreurBase, texte };
  }

  revalidatePath(chemin);
  return { statut: "initial" };
}

/** Supprime un message du Canal. La base ne laisse supprimer que ses propres messages. */
export async function supprimerMessageCanal(institutionId: string, messageId: string): Promise<void> {
  const chemin = `/social/${encodeURIComponent(institutionId)}`;
  const utilisateur = await getCurrentUser();
  if (!utilisateur) redirect(`/connexion?suivant=${encodeURIComponent(`${chemin}?onglet=canal`)}`);
  const supabase = await createClient();
  await supabase.from("channel_messages").delete().eq("id", messageId).eq("author_id", utilisateur.id);
  revalidatePath(chemin);
}

/* ---------- « J'aime » ---------- */

/**
 * Ajoute ou retire le « j'aime » de l'utilisateur connecté sur une question, une réponse ou un avis.
 * La base décide qui peut aimer quoi (RLS) et tient les compteurs. `chemin` : page à rafraîchir.
 */
export async function basculerJAime(cible: CibleJAime, id: string, chemin: string): Promise<void> {
  // Page affichée (sans les paramètres) : revalidatePath ne rafraîchit tout de suite que la page en cours.
  const page = pageInterne(chemin);
  const utilisateur = await getCurrentUser();
  if (!utilisateur) redirect(`/connexion?suivant=${encodeURIComponent(page)}`);
  if (!Object.hasOwn(TABLES_JAIME, cible) || !/^[0-9a-f-]{36}$/i.test(id)) return;

  const { table, colonne } = TABLES_JAIME[cible];
  const supabase = await createClient();
  const { data: existant } = await supabase
    .from(table)
    .select(colonne)
    .eq(colonne, id)
    .eq("user_id", utilisateur.id)
    .maybeSingle();
  if (existant) {
    await supabase.from(table).delete().eq(colonne, id).eq("user_id", utilisateur.id);
  } else {
    await supabase.from(table).insert({ [colonne]: id, user_id: utilisateur.id });
  }
  revalidatePath(page);
}

/* ---------- Signalements et modération ---------- */

export type CibleSignalement =
  | "question"
  | "answer"
  | "review"
  | "channel_message"
  | "private_message"
  | "contact_request";
export type EtatSignalement = { statut: "initial" } | { statut: "envoye" } | { statut: "erreur"; message: string };

const CIBLES_SIGNALEMENT: CibleSignalement[] = [
  "question",
  "answer",
  "review",
  "channel_message",
  "private_message",
  "contact_request",
];
const MOTIFS_SIGNALEMENT = ["inappropriate", "fake_status", "advertising", "out_of_scope", "other"];
const UUID_REGEX = /^[0-9a-f-]{36}$/i;

/** Page à rafraîchir après une action (chemin interne de l'appli, sans paramètres). */
function pageInterne(chemin: string): string {
  const sansParametres = chemin.split("?")[0];
  return /^\/(social|etablissements|moderation|messages)(\/|$)/.test(sansParametres) ? sansParametres : "/";
}

/**
 * Signale un contenu avec un motif. La base refuse son propre contenu, un double signalement, et
 * « hors périmètre » à qui n'est pas vérifié pour l'établissement ; elle masque le contenu à 3 signalements.
 */
export async function signaler(
  cible: CibleSignalement,
  id: string,
  chemin: string,
  _precedent: EtatSignalement,
  formData: FormData,
): Promise<EtatSignalement> {
  const textes = textesSocial.signalement;
  const page = pageInterne(chemin);
  const utilisateur = await getCurrentUser();
  if (!utilisateur) redirect(`/connexion?suivant=${encodeURIComponent(page)}`);
  if (!utilisateur.profileComplete) redirect(`/profil?suivant=${encodeURIComponent(page)}`);

  const motif = String(formData.get("motif") ?? "");
  const precisions = String(formData.get("precisions") ?? "").trim();
  if (!CIBLES_SIGNALEMENT.includes(cible) || !UUID_REGEX.test(id)) return { statut: "erreur", message: textes.erreurBase };
  if (!MOTIFS_SIGNALEMENT.includes(motif)) return { statut: "erreur", message: textes.erreurMotif };
  if (precisions.length > 300) return { statut: "erreur", message: textes.erreurPrecisions };

  const supabase = await createClient();
  const { error } = await supabase.from("reports").insert({
    target_type: cible,
    target_id: id,
    reporter_id: utilisateur.id,
    reason: motif,
    details: precisions || null,
  });
  if (error) {
    if (error.code === "23505") return { statut: "erreur", message: textes.erreurDeja };
    if (error.hint === "report_out_of_scope") return { statut: "erreur", message: textes.erreurHorsPerimetre };
    if (error.hint === "report_own") return { statut: "erreur", message: textes.erreurSien };
    return { statut: "erreur", message: textes.erreurBase };
  }
  revalidatePath(page);
  return { statut: "envoye" };
}

/** Action d'un modérateur sur un contenu signalé. La base refuse à qui n'est pas modérateur. */
export async function moderer(cible: CibleSignalement, id: string, action: "hide" | "restore" | "delete"): Promise<void> {
  const utilisateur = await getCurrentUser();
  if (!utilisateur) redirect("/connexion?suivant=%2Fmoderation");
  if (!CIBLES_SIGNALEMENT.includes(cible) || !UUID_REGEX.test(id)) return;
  const supabase = await createClient();
  await supabase.rpc("moderate", { p_type: cible, p_id: id, p_action: action });
  revalidatePath("/moderation");
}

/* ---------- Messages privés ---------- */

export type EtatDemandeContact = { statut: "initial" } | { statut: "erreur"; message: string; texte: string };

/**
 * Demande le contact d'un étudiant vérifié (le candidat écrit un premier message, que l'étudiant lit
 * avant d'accepter). La base vérifie l'âge des deux, le statut de chacun et le quota de 2 demandes.
 */
export async function demanderContact(
  institutionId: string,
  destinataireId: string,
  _precedent: EtatDemandeContact,
  formData: FormData,
): Promise<EtatDemandeContact> {
  const textes = textesSocial.messages;
  const retour = `/messages/nouveau?a=${destinataireId}&etablissement=${encodeURIComponent(institutionId)}`;
  const utilisateur = await getCurrentUser();
  if (!utilisateur) redirect(`/connexion?suivant=${encodeURIComponent(retour)}`);
  if (!utilisateur.profileComplete) redirect(`/profil?suivant=${encodeURIComponent(retour)}`);

  const texte = String(formData.get("message") ?? "").trim();
  if (texte.length < 10 || texte.length > 500) return { statut: "erreur", message: textes.erreurLongueurDemande, texte };
  if (!UUID_REGEX.test(destinataireId)) return { statut: "erreur", message: textes.erreurIndisponible, texte };

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("contact_requests")
    .insert({ requester_id: utilisateur.id, recipient_id: destinataireId, institution_id: institutionId, message: texte })
    .select("id")
    .single<{ id: string }>();
  if (error || !data) {
    const messages: Record<string, string> = {
      contact_minor_self: textes.reserveMajeurs,
      contact_unavailable: textes.erreurIndisponible,
      contact_already_member: textes.erreurDejaMembre,
      contact_quota: textes.erreurQuota,
    };
    const message = error?.code === "23505" ? textes.erreurDejaDemande : messages[error?.hint ?? ""] ?? textes.erreurBase;
    return { statut: "erreur", message, texte };
  }
  revalidatePath("/messages");
  redirect(`/messages/${data.id}`);
}

/** L'étudiant sollicité accepte ou refuse une demande. */
export async function repondreDemande(requestId: string, accepter: boolean): Promise<void> {
  const utilisateur = await getCurrentUser();
  if (!utilisateur) redirect(`/connexion?suivant=${encodeURIComponent(`/messages/${requestId}`)}`);
  if (!UUID_REGEX.test(requestId)) return;
  const supabase = await createClient();
  await supabase.rpc("respond_contact_request", { p_request: requestId, p_accept: accepter });
  revalidatePath("/messages");
  revalidatePath(`/messages/${requestId}`);
}

/** Ferme une conversation, ou retire une demande en attente. */
export async function fermerConversation(requestId: string): Promise<void> {
  const utilisateur = await getCurrentUser();
  if (!utilisateur) redirect(`/connexion?suivant=${encodeURIComponent(`/messages/${requestId}`)}`);
  if (!UUID_REGEX.test(requestId)) return;
  const supabase = await createClient();
  await supabase.rpc("close_contact", { p_request: requestId });
  revalidatePath("/messages");
  revalidatePath(`/messages/${requestId}`);
}

/** Envoie un message dans une conversation acceptée. */
export async function envoyerMessagePrive(
  requestId: string,
  _precedent: EtatPublication,
  formData: FormData,
): Promise<EtatPublication> {
  const textes = textesSocial.messages;
  const chemin = `/messages/${requestId}`;
  const utilisateur = await getCurrentUser();
  if (!utilisateur) redirect(`/connexion?suivant=${encodeURIComponent(chemin)}`);

  const texte = String(formData.get("message") ?? "").trim();
  if (texte.length < 1 || texte.length > 1000) return { statut: "erreur", message: textes.erreurLongueurMessage, texte };
  if (!UUID_REGEX.test(requestId)) return { statut: "erreur", message: textes.erreurBase, texte };

  const supabase = await createClient();
  const { error } = await supabase
    .from("private_messages")
    .insert({ request_id: requestId, author_id: utilisateur.id, body: texte });
  if (error) return { statut: "erreur", message: error.code === "42501" ? textes.erreurFermee : textes.erreurBase, texte };
  revalidatePath(chemin);
  return { statut: "initial" };
}

/* ---------- Avis (C8) ---------- */

export type EtatAvis = { statut: "initial" } | { statut: "enregistre" } | { statut: "erreur"; message: string };

const CRITERES_AVIS = ["atmosphere", "teaching", "support", "campus"] as const;

/** Crée ou modifie l'avis de l'utilisateur connecté. La base refuse s'il n'est pas vérifié pour l'établissement. */
export async function enregistrerAvis(institutionId: string, _precedent: EtatAvis, formData: FormData): Promise<EtatAvis> {
  const textes = textesSocial.avis;
  const chemin = `/social/${encodeURIComponent(institutionId)}/avis`;
  const utilisateur = await getCurrentUser();
  if (!utilisateur) redirect(`/connexion?suivant=${encodeURIComponent(chemin)}`);

  const notes = Object.fromEntries(CRITERES_AVIS.map((c) => [c, Number(formData.get(c))]));
  if (CRITERES_AVIS.some((c) => !Number.isInteger(notes[c]) || notes[c] < 1 || notes[c] > 5)) {
    return { statut: "erreur", message: textes.erreurNotes };
  }
  const commentaire = String(formData.get("commentaire") ?? "").trim();
  if (commentaire.length > 500) return { statut: "erreur", message: textes.erreurCommentaire };

  const supabase = await createClient();
  const { data: existant } = await supabase
    .from("reviews")
    .select("id")
    .eq("institution_id", institutionId)
    .eq("user_id", utilisateur.id)
    .maybeSingle<{ id: string }>();

  const champs = { ...notes, comment: commentaire || null };
  const { error } = existant
    ? await supabase.from("reviews").update({ ...champs, updated_at: new Date().toISOString() }).eq("id", existant.id)
    : await supabase.from("reviews").insert({ ...champs, user_id: utilisateur.id, institution_id: institutionId });
  if (error) return { statut: "erreur", message: error.code === "42501" ? textes.erreurRefuse : textes.erreurBase };

  revalidatePath(chemin);
  return { statut: "enregistre" };
}

/** Supprime l'avis de l'utilisateur connecté pour cet établissement (la base ne laisse supprimer que le sien). */
export async function supprimerAvis(institutionId: string): Promise<void> {
  const chemin = `/social/${encodeURIComponent(institutionId)}/avis`;
  const utilisateur = await getCurrentUser();
  if (!utilisateur) redirect(`/connexion?suivant=${encodeURIComponent(chemin)}`);
  const supabase = await createClient();
  await supabase.from("reviews").delete().eq("institution_id", institutionId).eq("user_id", utilisateur.id);
  revalidatePath(chemin);
}

/** Supprime une réponse. La base ne laisse supprimer que ses propres réponses. */
export async function supprimerReponse(institutionId: string, questionId: string, answerId: string): Promise<void> {
  const chemin = `/social/${encodeURIComponent(institutionId)}/questions/${questionId}`;
  const utilisateur = await getCurrentUser();
  if (!utilisateur) redirect(`/connexion?suivant=${encodeURIComponent(chemin)}`);
  const supabase = await createClient();
  await supabase.from("answers").delete().eq("id", answerId).eq("author_id", utilisateur.id);
  revalidatePath(chemin);
  revalidatePath(`/social/${encodeURIComponent(institutionId)}`); // FAQ (D-SOC-06)
}

/* ---------- Formations précédentes : « Où vont les anciens » (D-SOC-09) ---------- */

export type ResultatFormationPrecedente = { id: string; nom: string; etablissement: string };
export type EtatRechercheFormation =
  | { statut: "initial" }
  | { statut: "resultats"; texte: string; resultats: ResultatFormationPrecedente[] }
  | { statut: "erreur"; message: string; texte: string };

/** Cherche une formation précédente dans le catalogue (intitulé, établissement, ville). */
export async function chercherFormationPrecedente(
  _precedent: EtatRechercheFormation,
  formData: FormData,
): Promise<EtatRechercheFormation> {
  const textes = textesSocial.anciens;
  const texte = String(formData.get("recherche") ?? "").trim();
  if (texte.length < 3) return { statut: "erreur", message: textes.erreurRechercheCourte, texte };
  const { formations } = await rechercher({ q: texte, type: "formation", domaine: null, niveau: null, tri: "pertinence" });
  return {
    statut: "resultats",
    texte,
    resultats: formations.slice(0, 8).map((f) => ({
      id: f.id,
      nom: f.name,
      etablissement: [f.etablissement.shortName ?? f.etablissement.name, f.etablissement.city].filter(Boolean).join(", "),
    })),
  };
}

export type EtatAjoutFormation = { statut: "initial" } | { statut: "ajoute" } | { statut: "erreur"; message: string };

/** Ajoute une formation précédente à une affiliation vérifiée (3 au plus, la base vérifie tout). */
export async function ajouterFormationPrecedente(
  affiliationId: string,
  _precedent: EtatAjoutFormation,
  formData: FormData,
): Promise<EtatAjoutFormation> {
  const textes = textesSocial.anciens;
  const utilisateur = await getCurrentUser();
  if (!utilisateur) redirect("/connexion?suivant=/profil");
  const programId = String(formData.get("formation") ?? "");
  const annee = Number(formData.get("annee") ?? "");
  if (!UUID_REGEX.test(affiliationId) || !programId) return { statut: "erreur", message: textes.erreurChoix };

  const supabase = await createClient();
  const { error } = await supabase.from("previous_programs").insert({
    user_id: utilisateur.id,
    affiliation_id: affiliationId,
    program_id: programId,
    exit_year: Number.isInteger(annee) && annee > 1990 ? annee : null,
  });
  if (error) {
    const message =
      error.code === "23505" ? textes.erreurDoublon : error.hint === "previous_quota" ? textes.erreurQuota : textes.erreurBase;
    return { statut: "erreur", message };
  }
  revalidatePath("/profil");
  return { statut: "ajoute" };
}

/** Retire une de ses formations précédentes. */
export async function retirerFormationPrecedente(id: string): Promise<void> {
  const utilisateur = await getCurrentUser();
  if (!utilisateur) redirect("/connexion?suivant=/profil");
  if (!UUID_REGEX.test(id)) return;
  const supabase = await createClient();
  await supabase.from("previous_programs").delete().eq("id", id).eq("user_id", utilisateur.id);
  revalidatePath("/profil");
}

/* ---------- Chiffres des étudiants (D-SOC-09, idée D2) ---------- */

export type EtatChiffres = { statut: "initial" } | { statut: "enregistre" } | { statut: "erreur"; message: string };

/**
 * Enregistre les réponses factuelles sur une formation (actuelle ou précédente). Une case vide efface
 * la réponse. La base vérifie que la formation est bien la sienne (can_describe_program).
 */
export async function enregistrerChiffres(programId: string, _precedent: EtatChiffres, formData: FormData): Promise<EtatChiffres> {
  const textes = textesSocial.chiffres;
  const utilisateur = await getCurrentUser();
  if (!utilisateur) redirect("/connexion?suivant=/profil");
  const formation = (await decrireFormations([programId])).get(programId);
  if (!formation) return { statut: "erreur", message: textes.erreurBase };

  const aGarder: { user_id: string; program_id: string; fact: string; value_num: number | null; value_choice: string | null }[] = [];
  const aEffacer: string[] = [];
  for (const question of CHIFFRES_PAR_TYPE[formation.type]) {
    const brut = String(formData.get(question.cle) ?? "").trim().replace(",", ".");
    if (!brut) {
      aEffacer.push(question.cle);
      continue;
    }
    if (question.type === "nombre") {
      const valeur = Number(brut);
      if (!Number.isFinite(valeur) || valeur < question.min || valeur > question.max) {
        return { statut: "erreur", message: textes.erreurValeur(textes.questions[question.cle]) };
      }
      aGarder.push({ user_id: utilisateur.id, program_id: programId, fact: question.cle, value_num: valeur, value_choice: null });
    } else if (question.options.includes(brut)) {
      aGarder.push({ user_id: utilisateur.id, program_id: programId, fact: question.cle, value_num: null, value_choice: brut });
    }
  }

  const supabase = await createClient();
  if (aGarder.length > 0) {
    const { error } = await supabase.from("student_facts").upsert(aGarder, { onConflict: "user_id,program_id,fact" });
    if (error) return { statut: "erreur", message: textes.erreurBase };
  }
  if (aEffacer.length > 0) {
    await supabase.from("student_facts").delete().eq("user_id", utilisateur.id).eq("program_id", programId).in("fact", aEffacer);
  }
  revalidatePath("/profil");
  return { statut: "enregistre" };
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

import "server-only";
import type { ChoixAvatar } from "@/components/profil/avatar";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";
import { lireProfilsPublics } from "./avatars";

export const MESSAGE_DEMANDE_MIN = 10;
export const MESSAGE_DEMANDE_MAX = 500;
export const MESSAGE_PRIVE_MAX = 1000;

export type StatutDemande = "pending" | "accepted" | "declined" | "closed";

/** Une demande de contact, vue par l'un de ses deux participants. */
export type DemandeContact = {
  id: string;
  status: StatutDemande;
  /** « recue » : je suis l'étudiant sollicité ; « envoyee » : je suis le candidat. */
  sens: "recue" | "envoyee";
  message: string;
  institutionId: string;
  institutionName: string;
  autreId: string;
  autrePseudo: string;
  autreAvatar: ChoixAvatar | null;
  isDemo: boolean;
  createdAt: string;
};

export type MessagePrive = {
  id: string;
  authorId: string;
  body: string;
  isDemo: boolean;
  createdAt: string;
};

type LigneDemande = {
  id: string;
  requester_id: string;
  recipient_id: string;
  institution_id: string;
  message: string;
  status: StatutDemande;
  is_demo: boolean;
  created_at: string;
  institutions: { name: string; short_name: string | null } | null;
};

const COLONNES_DEMANDE =
  "id, requester_id, recipient_id, institution_id, message, status, is_demo, created_at, institutions(name, short_name)";

/** L'utilisateur connecté a-t-il 18 ans ? (sa propre date de naissance seulement). */
export async function estMajeur(): Promise<boolean> {
  if (!isSupabaseConfigured) return false;
  const supabase = await createClient();
  const { data } = await supabase.rpc("i_am_adult");
  return data === true;
}

/** Nombre de demandes reçues qui attendent une réponse (pastille de l'en-tête). */
export async function nombreDemandesEnAttente(userId: string): Promise<number> {
  if (!isSupabaseConfigured) return 0;
  const supabase = await createClient();
  const { count } = await supabase
    .from("contact_requests")
    .select("id", { count: "exact", head: true })
    .eq("recipient_id", userId)
    .eq("status", "pending");
  return count ?? 0;
}

async function versDemandes(lignes: LigneDemande[], userId: string): Promise<DemandeContact[]> {
  const supabase = await createClient();
  const autres = lignes.map((l) => (l.requester_id === userId ? l.recipient_id : l.requester_id));
  const profils = await lireProfilsPublics(supabase, autres);
  return lignes.map((l) => {
    const autreId = l.requester_id === userId ? l.recipient_id : l.requester_id;
    return {
      id: l.id,
      status: l.status,
      sens: l.recipient_id === userId ? "recue" : "envoyee",
      message: l.message,
      institutionId: l.institution_id,
      institutionName: l.institutions?.short_name ?? l.institutions?.name ?? l.institution_id,
      autreId,
      autrePseudo: profils.get(autreId)?.pseudo ?? "?",
      autreAvatar: profils.get(autreId)?.avatar ?? null,
      isDemo: l.is_demo,
      createdAt: l.created_at,
    };
  });
}

/** Limites des demandes envoyées (D-SOC-02 et D-SOC-08 ; mêmes valeurs que check_contact_request). */
export const DEMANDES_EN_ATTENTE_MAX = 2;
export const DEMANDES_PAR_SEMAINE_MAX = 2;

export type QuotaDemandes = {
  /** Demandes que l'utilisateur peut encore envoyer maintenant (0 à 2). */
  restantes: number;
  /** Limite atteinte : « attente » (2 en attente) ou « semaine » (2 sur 7 jours). */
  bloque: "attente" | "semaine" | null;
  /** Quand une demande de la semaine se libère (ISO), si c'est la limite de la semaine qui bloque. */
  libreLe: string | null;
};

/** Ce qui reste du quota de demandes de l'utilisateur. La base revérifie à l'envoi. */
export async function quotaDemandes(userId: string): Promise<QuotaDemandes> {
  const libre: QuotaDemandes = { restantes: DEMANDES_PAR_SEMAINE_MAX, bloque: null, libreLe: null };
  if (!isSupabaseConfigured) return libre;
  const supabase = await createClient();
  const SEPT_JOURS = 7 * 24 * 3600 * 1000;
  const limite = Date.now() - SEPT_JOURS;
  const ilYA7Jours = new Date(limite).toISOString();
  const { data, error } = await supabase
    .from("contact_requests")
    .select("status, created_at")
    .eq("requester_id", userId)
    .or(`status.eq.pending,created_at.gt.${ilYA7Jours}`)
    .order("created_at", { ascending: true });
  if (error || !data) return libre;

  const enAttente = data.filter((d) => d.status === "pending").length;
  const semaine = data.filter((d) => new Date(d.created_at).getTime() > limite);
  const resteAttente = Math.max(0, DEMANDES_EN_ATTENTE_MAX - enAttente);
  const resteSemaine = Math.max(0, DEMANDES_PAR_SEMAINE_MAX - semaine.length);
  const restantes = Math.min(resteAttente, resteSemaine);
  if (restantes > 0) return { restantes, bloque: null, libreLe: null };
  if (resteSemaine === 0) {
    const plusAncienne = semaine[semaine.length - DEMANDES_PAR_SEMAINE_MAX] ?? semaine[0];
    const libreLe = new Date(new Date(plusAncienne.created_at).getTime() + SEPT_JOURS).toISOString();
    return { restantes: 0, bloque: "semaine", libreLe };
  }
  return { restantes: 0, bloque: "attente", libreLe: null };
}

/** Toutes les demandes et conversations de l'utilisateur, les plus récentes d'abord. */
export async function listDemandes(userId: string): Promise<DemandeContact[]> {
  if (!isSupabaseConfigured) return [];
  const supabase = await createClient();
  const { data } = await supabase
    .from("contact_requests")
    .select(COLONNES_DEMANDE)
    .order("created_at", { ascending: false })
    .limit(100);
  return versDemandes((data ?? []) as unknown as LigneDemande[], userId);
}

/** Une conversation (demande + messages), ou null si l'utilisateur n'y participe pas. */
export async function getConversation(
  requestId: string,
  userId: string,
): Promise<{ demande: DemandeContact; messages: MessagePrive[] } | null> {
  if (!isSupabaseConfigured || !/^[0-9a-f-]{36}$/i.test(requestId)) return null;
  const supabase = await createClient();
  const [{ data: ligne }, { data: lignesMessages }] = await Promise.all([
    supabase.from("contact_requests").select(COLONNES_DEMANDE).eq("id", requestId).maybeSingle(),
    supabase
      .from("private_messages")
      .select("id, author_id, body, is_demo, created_at")
      .eq("request_id", requestId)
      .order("created_at", { ascending: true })
      .limit(500),
  ]);
  if (!ligne) return null;
  const [demande] = await versDemandes([ligne as unknown as LigneDemande], userId);
  const messages = ((lignesMessages ?? []) as {
    id: string; author_id: string; body: string; is_demo: boolean; created_at: string;
  }[]).map((m) => ({ id: m.id, authorId: m.author_id, body: m.body, isDemo: m.is_demo, createdAt: m.created_at }));
  return { demande, messages };
}

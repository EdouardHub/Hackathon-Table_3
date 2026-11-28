"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/client";

type Props = {
  /** Table surveillée : « answers » sur la page d'une question, « questions » sur la liste, « channel_messages » dans le Canal. */
  table: "answers" | "questions" | "channel_messages" | "private_messages" | "contact_requests";
  /** Filtre Realtime, ex. `question_id=eq.<uuid>` ou `institution_id=eq.uai-…`. */
  filtre: string;
};

/**
 * Recharge la page (données serveur) dès qu'une ligne est ajoutée ou modifiée dans la table surveillée.
 * C'est ce qui fait apparaître « en direct » la réponse d'un étudiant (scène Léa et Hugo). Les
 * modifications comptent aussi : le badge « Exemple » d'un compte de démo, un compteur de « j'aime »,
 * une demande acceptée arrivent par un UPDATE juste après l'insertion.
 */
export function RealtimeRefresh({ table, filtre }: Props) {
  const router = useRouter();

  useEffect(() => {
    if (!isSupabaseConfigured) return;
    const supabase = createClient();
    let canal: ReturnType<typeof supabase.channel> | null = null;
    let annule = false;
    // Le temps réel vérifie les droits de lecture avec le jeton envoyé à l'abonnement : sans la session
    // de l'utilisateur, il s'abonne en visiteur anonyme, qui ne lit ni le Canal ni les messages privés.
    void (async () => {
      const { data } = await supabase.auth.getSession();
      if (data.session) await supabase.realtime.setAuth(data.session.access_token);
      if (annule) return;
      canal = supabase
        .channel(`social-${table}-${filtre}`)
        .on("postgres_changes", { event: "INSERT", schema: "public", table, filter: filtre }, () => router.refresh())
        .on("postgres_changes", { event: "UPDATE", schema: "public", table, filter: filtre }, () => router.refresh())
        .subscribe();
    })();
    return () => {
      annule = true;
      if (canal) void supabase.removeChannel(canal);
    };
  }, [router, table, filtre]);

  return null;
}

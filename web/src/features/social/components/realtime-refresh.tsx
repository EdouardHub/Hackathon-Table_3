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
    const canal = supabase
      .channel(`social-${table}-${filtre}`)
      .on("postgres_changes", { event: "INSERT", schema: "public", table, filter: filtre }, () => router.refresh())
      .on("postgres_changes", { event: "UPDATE", schema: "public", table, filter: filtre }, () => router.refresh())
      .subscribe();
    return () => {
      void supabase.removeChannel(canal);
    };
  }, [router, table, filtre]);

  return null;
}

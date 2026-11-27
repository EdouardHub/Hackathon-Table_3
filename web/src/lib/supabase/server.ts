import "server-only";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { requireSupabaseEnv } from "./env";

/**
 * Client Supabase pour les composants serveur, les Server Actions et les
 * routes API. À recréer à chaque requête (ne pas le stocker dans une variable globale).
 */
export async function createClient() {
  const { url, key } = requireSupabaseEnv();
  const cookieStore = await cookies();

  return createServerClient(url, key, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options),
          );
        } catch {
          // Appelé depuis un composant serveur : impossible d'écrire les
          // cookies ici. Sans gravité, src/proxy.ts rafraîchit la session.
        }
      },
    },
  });
}

export const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
export const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

/** Vrai quand web/.env.local (ou Vercel) fournit les deux variables Supabase. */
export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseKey);

export function requireSupabaseEnv(): { url: string; key: string } {
  if (!supabaseUrl || !supabaseKey) {
    throw new Error(
      "Variables Supabase manquantes : copie web/.env.example en web/.env.local et remplis-les.",
    );
  }
  return { url: supabaseUrl, key: supabaseKey };
}

import type { EmailOtpType } from "@supabase/supabase-js";
import { NextResponse, type NextRequest } from "next/server";
import { cheminDeRetour } from "@/features/social/lib/profil";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";

/**
 * Arrivée depuis le lien de l'e-mail. Ouvre la session, puis envoie vers la
 * création du profil (première connexion) ou vers la page d'origine (`suivant`).
 * Deux formats de lien : `?code=` (flux PKCE par défaut) ou `?token_hash=&type=`.
 */
export async function GET(request: NextRequest) {
  const parametres = request.nextUrl.searchParams;
  const suivant = cheminDeRetour(parametres.get("suivant"));
  const versConnexion = (erreur: string) => {
    const url = new URL("/connexion", request.nextUrl.origin);
    url.searchParams.set("erreur", erreur);
    url.searchParams.set("suivant", suivant);
    return NextResponse.redirect(url);
  };

  if (!isSupabaseConfigured || parametres.get("error")) return versConnexion("lien");

  const supabase = await createClient();
  const code = parametres.get("code");
  const tokenHash = parametres.get("token_hash");
  const type = parametres.get("type") as EmailOtpType | null;

  let userId: string | undefined;
  if (code) {
    const { data, error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) userId = data.user?.id;
  } else if (tokenHash && type) {
    const { data, error } = await supabase.auth.verifyOtp({ type, token_hash: tokenHash });
    if (!error) userId = data.user?.id;
  }
  if (!userId) return versConnexion("lien");

  // Même client que celui qui vient d'ouvrir la session : il porte déjà le jeton.
  const { data: profil } = await supabase.from("profiles").select("id").eq("id", userId).maybeSingle();
  const destination = profil ? suivant : `/profil?suivant=${encodeURIComponent(suivant)}`;
  return NextResponse.redirect(new URL(destination, request.nextUrl.origin));
}

"use client";

import { ChevronLeft } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { routes } from "@/lib/routes";
import { t } from "@/lib/textes";

/** Nombre de pages vues dans cet onglet (sessionStorage : rien n'est envoyé, rien ne survit à l'onglet). */
const CLE_PAGES = "whatsup:pages-vues";

function lirePagesVues() {
  try {
    return Number(sessionStorage.getItem(CLE_PAGES) ?? "0");
  } catch {
    return 0;
  }
}

/**
 * « ← Retour », sous l'en-tête, sur toutes les pages sauf l'accueil.
 * Revient à la page précédente du site ; si l'élève est arrivé directement
 * par un lien (première page vue dans l'onglet), mène à l'accueil plutôt
 * que de le faire sortir du site.
 */
export function BoutonRetour() {
  const chemin = usePathname();
  const router = useRouter();

  useEffect(() => {
    try {
      sessionStorage.setItem(CLE_PAGES, String(lirePagesVues() + 1));
    } catch {
      // Stockage indisponible (navigation privée stricte) : le bouton mène alors à l'accueil.
    }
  }, [chemin]);

  if (chemin === routes.accueil) return null;

  return (
    <div className="mx-auto w-full max-w-6xl px-4 pt-4 sm:px-6">
      <button
        type="button"
        onClick={() => (lirePagesVues() > 1 ? router.back() : router.push(routes.accueil))}
        className="-ml-2 inline-flex h-10 items-center gap-1 rounded-full px-2 pr-3 text-base font-semibold text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        <ChevronLeft aria-hidden className="size-5" />
        {t.navigation.retour}
      </button>
    </div>
  );
}

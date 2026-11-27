import Link from "next/link";
import { routes, type OngletFiche } from "@/lib/routes";
import { t } from "@/lib/textes";
import { cn } from "@/lib/utils";

const textes = t.fiche.onglets;

/**
 * Onglets de la fiche, sous forme de liens (l'URL garde l'onglet ouvert).
 * École et Formations sont des pages de front ; Social mène à la page de
 * social, /social/[institutionId] (Q-FRT-04, Q-SOC-01).
 */
export function FicheOnglets({ id, actif, nombreFormations }: { id: string; actif: OngletFiche; nombreFormations: number }) {
  const onglets = [
    { cle: "ecole", libelle: textes.ecole, href: routes.etablissement(id) },
    { cle: "formations", libelle: `${textes.formations} (${nombreFormations})`, href: routes.etablissement(id, "formations") },
    { cle: "social", libelle: textes.social, href: routes.social(id) },
  ] as const;

  return (
    <nav aria-label={textes.label} className="sticky top-16 z-30 border-b border-border bg-background/95 backdrop-blur">
      <ul className="mx-auto flex w-full max-w-6xl gap-1 overflow-x-auto px-4 sm:px-6">
        {onglets.map((onglet) => {
          const courant = onglet.cle === actif;
          return (
            <li key={onglet.cle}>
              <Link
                href={onglet.href}
                aria-current={courant ? "page" : undefined}
                className={cn(
                  "relative flex h-12 items-center px-3 text-base font-semibold whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring sm:px-4",
                  courant
                    ? "text-primary after:absolute after:inset-x-2 after:bottom-0 after:h-0.5 after:rounded-full after:bg-primary"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                {onglet.libelle}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

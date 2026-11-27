import Link from "next/link";
import { cn } from "@/lib/utils";
import { textesSocial } from "../textes";

export type SousOnglet = "faq" | "questions" | "canal";

const textes = textesSocial.espace.sousOnglets;

/** Sous-onglets FAQ, Questions-Réponses et Canal (liens : l'URL garde l'onglet ouvert). */
export function SocialSubTabs({ institutionId, actif }: { institutionId: string; actif: SousOnglet }) {
  const base = `/social/${encodeURIComponent(institutionId)}`;
  const onglets = [
    { cle: "faq", libelle: textes.faq, href: `${base}?onglet=faq` },
    { cle: "questions", libelle: textes.questions, href: base },
    { cle: "canal", libelle: textes.canal, href: `${base}?onglet=canal` },
  ] as const;

  return (
    <nav aria-label={textes.label}>
      <ul className="flex flex-wrap gap-2">
        {onglets.map((onglet) => {
          const courant = onglet.cle === actif;
          return (
            <li key={onglet.cle}>
              <Link
                href={onglet.href}
                aria-current={courant ? "page" : undefined}
                className={cn(
                  "inline-flex h-10 items-center rounded-full px-4 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                  courant ? "bg-primary text-primary-foreground" : "bg-muted text-foreground hover:bg-accent",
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

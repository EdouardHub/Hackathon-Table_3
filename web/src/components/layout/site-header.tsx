import Link from "next/link";
import { t } from "@/lib/textes";

export function SiteHeader() {
  return (
    <header className="border-b border-border/70 bg-background">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link
          href="/"
          className="font-heading text-xl font-bold tracking-tight text-primary focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
        >
          {t.site.nom}
        </Link>
        {/* Le bouton « Se connecter » arrive avec C6 (social, Q-FRT-04). */}
      </div>
    </header>
  );
}

import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { BoutonRetour } from "@/components/navigation/bouton-retour";
import { t } from "@/lib/textes";
import "./globals.css";

// Polices dans le dépôt (src/app/fonts, licence OFL) : aucun accès réseau au
// développement ni à la build. Avec next/font/google, Turbopack restait bloqué
// sur les machines qui n'atteignent pas Google Fonts (retour de social).

// Texte courant : très lisible, pensé pour tous les lecteurs.
const body = localFont({
  src: "./fonts/atkinson-hyperlegible-next-latin-wght-normal.woff2",
  variable: "--font-body",
  weight: "200 800",
  display: "swap",
  fallback: ["system-ui", "sans-serif"],
});

// Titres : une grotesque expressive, plus jeune que le texte courant.
const display = localFont({
  src: "./fonts/bricolage-grotesque-latin-wght-normal.woff2",
  variable: "--font-display",
  weight: "200 800",
  display: "swap",
  fallback: ["system-ui", "sans-serif"],
});

export const metadata: Metadata = {
  title: { default: t.site.nom, template: `%s · ${t.site.nom}` },
  description: t.site.description,
};

export const viewport: Viewport = { themeColor: "#ffffff" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="fr"
      className={`${body.variable} ${display.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        <a
          href="#contenu"
          className="sr-only rounded-full bg-primary px-4 py-2 font-semibold text-primary-foreground focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50"
        >
          Aller au contenu
        </a>
        <SiteHeader />
        <main id="contenu" tabIndex={-1} className="flex flex-1 flex-col outline-none">
          <BoutonRetour />
          {children}
        </main>
        <SiteFooter />
      </body>
    </html>
  );
}

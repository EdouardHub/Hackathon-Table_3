import type { NextConfig } from "next";

// Cache Components est désactivé volontairement (D-FRT-01) : avec lui, toute
// lecture de cookies() hors d'un <Suspense> casse la build, ce qui piégerait
// l'auth Supabase de social et les pages des autres rôles. Rendu dynamique
// classique, plus simple pour un hackathon.
const nextConfig: NextConfig = {
  // Logos et photos des établissements (C1 v1.1, `institution_media`) : Wikimedia Commons uniquement.
  images: {
    remotePatterns: [
      new URL("https://upload.wikimedia.org/wikipedia/commons/**"),
      new URL("https://thumb.wikimedia.org/wikipedia/commons/**"),
    ],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;

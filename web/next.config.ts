import type { NextConfig } from "next";

// Cache Components est désactivé volontairement (D-FRT-01) : avec lui, toute
// lecture de cookies() hors d'un <Suspense> casse la build, ce qui piégerait
// l'auth Supabase de social et les pages des autres rôles. Rendu dynamique
// classique, plus simple pour un hackathon.
const nextConfig: NextConfig = {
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

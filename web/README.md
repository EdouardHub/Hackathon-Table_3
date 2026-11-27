# web/ : l'application Next.js

Next.js 16 (App Router, TypeScript, Tailwind 4), shadcn/ui, Supabase via `@supabase/ssr`. Gérée par front (Milyan).

## Lancer en local
```bash
cd web
npm install
cp .env.example .env.local   # puis remplir les valeurs Supabase
npm run dev                  # http://localhost:3000
```
Avant de pousser, lance ce que la CI vérifie : `npm run lint && npm run typecheck && npm run build`.

## Où ranger quoi
| Chemin | Propriétaire | Contenu |
|---|---|---|
| `src/app/(reco)/` | reco | pages de reco (ex. `src/app/(reco)/resultats/page.tsx` → `/resultats`) |
| `src/app/(social)/` | social | pages de social (ex. `src/app/(social)/canal/[id]/page.tsx`) |
| `src/app/api/reco/`, `src/app/api/social/` | reco, social | routes API |
| `src/features/reco/`, `src/features/social/` | reco, social | composants et logique ; **`index.ts` = vitrine publique** |
| `src/app/` (le reste), `src/components/`, `src/lib/` | front | pages communes, layout, design, utilitaires |

Les parenthèses d'un groupe de routes n'apparaissent pas dans l'URL.

## Conventions
- **Design** : lis `web/DESIGN.md` avant de construire un écran (couleurs, composants, ton, contenu de démonstration marqué « Exemple »).
- **Imports entre rôles** : uniquement par la vitrine, `import { RecoResults } from "@/features/reco"`. Jamais de chemin profond dans le dossier d'un autre rôle.
- **Composants d'interface** : ceux de `@/components/ui` (shadcn). Pour en ajouter un : `npx shadcn@latest add <nom>`, dans une PR de front ou en le signalant à front.
- **Couleurs** : les classes du thème (`bg-primary`, `text-muted-foreground`, `border-border`…), jamais de couleur en dur. `primary` est le bleu ENSAI, la seule couleur forte.
- **Polices** : `font-heading` (Bricolage Grotesque) pour les titres, appliquée d'office aux `h1` à `h3` ; Atkinson Hyperlegible Next pour le texte.
- **Textes** : front dans `src/lib/textes/fr.ts` (lus via `import { t } from "@/lib/textes"`) ; reco et social dans `src/features/<rôle>/textes.ts`, même format (Q-REC-07). On prépare ainsi la traduction.
- **Supabase** : `createClient` de `@/lib/supabase/server` dans les composants serveur, Server Actions et routes API ; de `@/lib/supabase/client` dans un composant `"use client"`. `src/proxy.ts` rafraîchit la session (Next 16 a renommé `middleware` en `proxy`).
- **Cache Components désactivé** (D-FRT-01) : rendu dynamique classique, `cookies()` utilisable partout côté serveur.
- **Next 16** : les API diffèrent de ce que connaissent les LLM. La doc de la version installée est dans `node_modules/next/dist/docs/` (voir `AGENTS.md`).

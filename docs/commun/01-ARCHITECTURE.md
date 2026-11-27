# 01 · Architecture

*Fichier commun : modifié par PR avec une relecture. Gardien : Milyan (front). Chaque responsable tient à jour la ligne de ses dossiers.*

## Stack et raisons
| Brique | Choix | Pourquoi |
|---|---|---|
| Application web | Next.js (App Router, TypeScript, Tailwind) | Un seul projet pour l'interface et les routes API, déploiement en un clic |
| Base de données | Supabase (Postgres) | Base partagée en ligne, SQL classique, types TypeScript générés |
| Comptes | Supabase Auth, connexion par lien e-mail | Vérifier un e-mail universitaire revient à se connecter avec lui |
| Chat | Supabase Realtime | Messages en temps réel sans serveur à écrire |
| Recherche sémantique | pgvector (extension Postgres) | Embeddings dans la même base que les données |
| Règles d'accès | Row Level Security (RLS) de Postgres | Qui peut lire et écrire quoi, appliqué par la base elle-même |
| LLM | API Claude, appelée côté serveur uniquement | La clé ne part jamais dans le navigateur |
| Pipeline de données | Python (pandas), hors ligne | Outils familiers à l'ENSAI ; le résultat est chargé dans Supabase |
| Hébergement | Vercel | Une URL de prévisualisation par PR, production sur `main` |

## Arborescence et propriétaires
```
Hackathon-Table_3/
├── CLAUDE.md, README.md, .claude/, .github/   # partagés (README : front)
├── docs/commun/                               # partagés, voir CLAUDE.md
├── docs/equipe/<rôle>.md                      # chaque responsable
├── data/                                      # data : pipeline Python hors ligne
│   ├── raw/                                   #   fichiers téléchargés (non versionnés)
│   └── ...                                    #   structure choisie par data
├── supabase/
│   ├── migrations/                            # partagé : <horodatage>_<rôle>_<sujet>.sql, relu par un autre
│   └── seed/                                  # data : données de base et de démo
├── scripts/                                   # outils d'équipe (ex. proteger-main.sh)
└── web/                                       # créé par front (create-next-app)
    └── src/
        ├── app/                               # front : layout, navigation, pages communes
        │   ├── (social)/                      #   social : pages connexion, profil, canal
        │   ├── (reco)/                        #   reco : pages de recommandation et de classement
        │   ├── api/reco/                      #   reco : routes API
        │   └── api/social/                    #   social : routes API (si nécessaires)
        ├── components/ui/                     # front : composants génériques (boutons, cartes…)
        ├── features/
        │   ├── reco/                          # reco : logique, prompts, composants de résultats
        │   └── social/                        # social : logique, composants (ChannelPreview…)
        └── lib/
            ├── supabase/                      # front : clients Supabase (navigateur et serveur)
            └── types/                         # partagé : types générés depuis la base
```
Les dossiers entre parenthèses, comme `(social)`, sont des groupes de routes Next.js : ils n'apparaissent pas dans l'URL. Ils permettent à chaque rôle d'avoir ses propres pages sans toucher aux fichiers des autres.

**Composition des pages** : une page commune (par exemple la fiche établissement, côté front) importe les composants exposés par les autres rôles, par exemple `<ChannelPreview etablissementId=…>` (social) ou `<SimilarFormations …>` (reco). Ces composants et leurs propriétés sont des contrats (voir [02-CONTRATS.md](02-CONTRATS.md)).

## Flux de données
```
Sources ouvertes ──► data/ (Python : nettoyage, dédoublonnage, identifiants)
                         │ chargement
                         ▼
                 Supabase Postgres ◄── migrations (supabase/migrations)
                  │      │      │
        lecture   │      │      │ Realtime + RLS
                  ▼      ▼      ▼
           front (pages)  reco (API + LLM)  social (comptes, canaux)
                  └──────┴──────┴──► web/ déployé sur Vercel
```

## Environnements
| Environnement | Base | Application | Usage |
|---|---|---|---|
| dev | projet Supabase « dev » partagé | prévisualisations Vercel des PR + `localhost` | tout le monde, pendant le hackathon |
| demo | projet Supabase « demo », créé au gel du code | production Vercel (`main`) | la démo devant le jury, données propres |

Le schéma ne change que par migration mergée sur `main`. Une fois sa PR fusionnée, l'auteur de la migration l'applique sur dev (`supabase db push`) et prévient l'équipe.

## Variables d'environnement (proposition, à confirmer par front)
| Variable | Côté | Utilisée par |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | navigateur et serveur | tous |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | navigateur et serveur | tous |
| `SUPABASE_SERVICE_ROLE_KEY` | serveur et scripts uniquement | data (chargement), social (modération) |
| `ANTHROPIC_API_KEY` | serveur uniquement | reco |

Les valeurs circulent par le canal privé de l'équipe, jamais dans Git. `web/.env.example` liste les noms.

## Encore à décider
Voir les contrats à l'état « à définir » dans [02-CONTRATS.md](02-CONTRATS.md) et les questions d'équipe dans [03-PLANNING.md](03-PLANNING.md).

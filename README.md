# Hackathon-Table_3 · réseau social d'orientation étudiante

*Nom du projet à venir. README tenu par le rôle front (Milyan).*

Choisir ses études, c'est aujourd'hui lire des sites qui cherchent à vendre leur établissement. Notre application rassemble au même endroit les informations sur les formations et met les futurs étudiants en relation directe avec des étudiants actuels vérifiés. Un élève décrit ce qu'il aime et ce qu'il vise, il reçoit des formations réelles qui y correspondent, puis il pose ses questions à ceux qui y sont déjà.

→ Vision complète et parcours de démo : [docs/commun/00-VISION.md](docs/commun/00-VISION.md)

## Équipe (ENSAI)
| Rôle | Membre |
|---|---|
| Données : référentiel des établissements et des formations | Edouard (@EdouardHub) |
| Recommandation et IA | @theauclt |
| Social : comptes, vérification, canaux, modération | Nassim (@NassimTahri) |
| Interface et intégration | Milyan (@Milyanvk) |

## Stack
Next.js (TypeScript, Tailwind) · Supabase (Postgres, Auth, Realtime, pgvector) · API Claude · Vercel · Python pour le pipeline de données. Détails : [docs/commun/01-ARCHITECTURE.md](docs/commun/01-ARCHITECTURE.md).

## Démarrage pour un membre de l'équipe (5 min)
1. Installer [Claude Code](https://claude.com/claude-code) et `gh` (`brew install gh` ou `winget install GitHub.cli`), puis `gh auth login`.
2. Cloner : `gh repo clone EdouardHub/Hackathon-Table_3 && cd Hackathon-Table_3`
3. Lancer `claude` dans le dossier et accepter de faire confiance au projet : cela active les hooks de l'équipe.
4. Taper `/demarrage`. Ton Claude te demande ton rôle, te fait lire la doc et mène l'entretien de cadrage.
5. Ensuite, à chaque session : `/debut` en arrivant (le hook le rappelle), `/fin` en partant.

## Organisation : comment l'équipe travaille
| Où | Quoi |
|---|---|
| [CLAUDE.md](CLAUDE.md) | Règles communes, lues automatiquement par chaque Claude |
| [docs/commun/](docs/commun/) | Vision, architecture, contrats d'interface, planning, décisions, flux Git |
| [docs/equipe/](docs/equipe/) | Un fichier par rôle (mission, état, tâches, questions), un seul rédacteur chacun |
| [.claude/skills/](.claude/skills/) | Commandes `/demarrage`, `/debut`, `/fin`, `/question`, `/contrat`, `/point` |
| [.claude/hooks/](.claude/hooks/) | Rappel automatique en début de session ; blocage du push direct sur `main` et du force-push |

## Données
Sources et licences : [docs/equipe/data.md](docs/equipe/data.md) *(à compléter au fil des imports)*.

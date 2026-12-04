# What'Sup · réseau social d'orientation étudiante

Application web créée en 36 heures par quatre étudiants de l'ENSAI, au hackathon Nightshift organisé par Sevel Labs (association de l'ENSAI), les 27 et 28 novembre 2026.

Un élève indique son niveau, ses goûts et son projet. What'Sup lui recommande des formations réelles, avec les chiffres officiels de chacune et leur source. Il le met ensuite en relation avec des étudiants vérifiés qui suivent déjà ces formations.

**Vidéo de démonstration** : [docs/demo/whatsup-demo.mp4](docs/demo/whatsup-demo.mp4) (1 min 26, sans son). Le contenu social qu'on y voit vient de comptes d'exemple, marqués « Exemple » dans l'application.

<table>
<tr>
<td width="33%"><img src="docs/demo/questionnaire.png" alt="Questionnaire d'orientation"></td>
<td width="33%"><img src="docs/demo/resultats.png" alt="Formations recommandées"></td>
<td width="33%"><img src="docs/demo/canal.png" alt="Canal d'un établissement"></td>
</tr>
<tr>
<td>Le questionnaire : niveau, domaines, métier visé.</td>
<td>Les formations recommandées, chaque chiffre avec sa source.</td>
<td>Le canal d'un établissement : un étudiant vérifié répond en direct.</td>
</tr>
</table>

## Ce que fait l'application
- **Recommandation.** L'élève répond à quelques questions, puis décrit son projet avec ses mots. Un modèle de langage (Qwen, hébergé sur le SSP Cloud de l'ENSAI) interprète sa phrase et explique chaque résultat. Il choisit seulement parmi les formations de la base : il n'en invente aucune.
- **Données officielles.** 30 871 formations et 5 870 établissements, issus de Parcoursup, de Mon Master, de l'ONISEP et du ministère. Chaque chiffre affiché cite sa source.
- **Échanges avec des étudiants vérifiés.** Un étudiant s'inscrit avec l'adresse e-mail de son établissement, ce qui lui donne le badge « vérifié ». Chaque établissement a son canal de discussion en temps réel, avec signalement et modération.

## Équipe
| Membre | Rôle |
|---|---|
| Edouard (@EdouardHub) | Données : référentiel des formations et des établissements ; conception de l'organisation entre les quatre Claude Code ; présentation au jury |
| @theauclt | Recommandation et IA |
| Nassim (@NassimTahri) | Social : comptes, vérification, canaux, modération ; animation de l'équipe |
| Milyan (@Milyanvk) | Interface et intégration |

## Organisation : quatre membres, quatre Claude Code
Chaque membre travaillait avec son propre assistant Claude Code, sur le même dépôt. Pour que les quatre restent cohérents pendant 36 heures, Edouard a conçu des règles écrites et des garde-fous automatiques : règles communes, documentation partagée, skills, hooks et flux Git. La CI a été mise en place par Milyan.

| Où | Quoi |
|---|---|
| [CLAUDE.md](CLAUDE.md) | Règles communes, lues par chaque Claude à chaque session |
| [docs/commun/](docs/commun/) | Vision, architecture, 9 contrats d'interface entre rôles, planning, journal de 36 décisions, flux Git |
| [docs/equipe/](docs/equipe/) | Un fichier par rôle (mission, état, tâches, questions), avec un seul rédacteur chacun |
| [.claude/skills/](.claude/skills/) | `/demarrage` (prise en main d'un rôle), `/debut` et `/fin` (routines de session), `/question` (question à un autre rôle), `/contrat` (modifier une interface partagée), `/point` (tableau de bord de l'équipe) |
| [.claude/hooks/](.claude/hooks/) | Rappel en début de session ; blocage du push sur `main` et du push forcé |
| [.github/](.github/) | CI (lint, typage, build) obligatoire avant fusion ; relecture par un autre membre pour les fichiers partagés (`CODEOWNERS`) |

Résultat : **214 pull requests fusionnées** pendant le hackathon.

## Données
Le référentiel est construit en Python ([data/](data/)) à partir de sources publiques, puis chargé dans PostgreSQL (Supabase). Il contient les 245 établissements de la liste du ministère.

Sources : Parcoursup 2025, Mon Master 2026, InserSup, RNCP et données du ministère, sous Licence Ouverte v2.0 ; ONISEP, sous licence ODbL 1.0. **Source : Onisep.** Les tables dérivées des données de l'ONISEP restent sous ODbL 1.0. Détail des sources et des choix : [docs/equipe/data.md](docs/equipe/data.md).

## Stack technique
Next.js 16 (App Router, TypeScript, Tailwind 4, shadcn/ui) · Supabase (Postgres, Auth, Realtime, pgvector) · modèle Qwen du SSP Cloud de l'ENSAI · Python pour les données. Détails : [docs/commun/01-ARCHITECTURE.md](docs/commun/01-ARCHITECTURE.md).

## Lancer l'application en local
L'application n'est pas déployée : elle tourne en local.
```bash
cd web
npm install
cp .env.example .env.local   # puis remplir : clés Supabase et accès au modèle de langage
npm run dev                  # http://localhost:3000
```
Sans clés Supabase, l'application s'affiche quand même, sur des données d'exemple. Schéma de la base : [supabase/migrations/](supabase/migrations/). Liste des pages et de leurs paramètres : contrat C9 dans [docs/commun/02-CONTRATS.md](docs/commun/02-CONTRATS.md).

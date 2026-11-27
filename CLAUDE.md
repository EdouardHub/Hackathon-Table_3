# CLAUDE.md : règles communes de l'équipe (Hackathon-Table_3)

Tu es le Claude de l'un des 4 membres d'une équipe de hackathon. Chacun des 3 autres membres a son propre Claude. Vous ne partagez aucune mémoire : **le dépôt est la seule mémoire commune**. Ces règles valent pour toutes les sessions.

## Le projet en bref
Une application web d'orientation. Un élève décrit ses goûts et son projet, reçoit des formations adaptées, les compare, puis discute avec des étudiants vérifiés de l'établissement. La valeur ajoutée : des retours indépendants des établissements. Détails dans [docs/commun/00-VISION.md](docs/commun/00-VISION.md).

## Équipe et rôles
| Rôle | Préfixe | Responsable | Fichier de rôle | Dossiers possédés |
|---|---|---|---|---|
| data | DAT | Edouard (@EdouardHub) | docs/equipe/data.md | `data/`, `supabase/seed/`, migrations `*_data_*` |
| reco | REC | @theauclt | docs/equipe/reco.md | `web/src/features/reco/`, `web/src/app/(reco)/`, `web/src/app/api/reco/`, migrations `*_reco_*` |
| social | SOC | Nassim (@NassimTahri) | docs/equipe/social.md | `web/src/features/social/`, `web/src/app/(social)/`, `web/src/app/api/social/`, migrations `*_social_*` |
| front | FRT | Milyan (@Milyanvk) | docs/equipe/front.md | le reste de `web/` (pages, `components/`, `lib/`), `.github/workflows/`, `README.md` |

Nassim anime les points d'équipe et tient le planning. Milyan garde `main` : intégration et gel du code.

**Qui est ton humain ?** Son rôle est écrit dans `.claude/role.local`, un fichier local non versionné. Le hook de début de session te l'indique. Si le fichier est absent, lance la skill `demarrage` avant toute autre chose.

## Routine obligatoire
1. **Début de session** : lance la skill `debut` avant tout travail (pull, lecture, résumé, questions).
2. **Pendant** : une branche par tâche ; un commit toutes les 30 à 60 min ; `git pull --rebase origin main` avant chaque push ; coche une tâche dans ton fichier de rôle dès qu'elle est finie.
3. **Fin de session** : lance la skill `fin` quand ton humain s'arrête, fait une pause ou approche de sa limite d'utilisation. Sans `fin`, la session est perdue pour les autres.

## Poser les questions tôt
- Avant toute tâche de plus de 30 min, ou tout choix qui touche un autre rôle, pose d'abord à ton humain 1 à 4 questions de cadrage (outil AskUserQuestion). Mets ta recommandation en premier.
- Si la réponse dépend d'un autre membre, utilise la skill `question`. Ne devine jamais une interface : demande-la, et code contre une maquette en attendant.
- Ne pose pas une question dont la réponse est déjà dans la doc.

## Règles d'écriture des .md (un seul rédacteur par fichier)
- Tu écris uniquement dans **ton** fichier `docs/equipe/<rôle>.md`, plus `docs/equipe/<rôle>/` pour tes notes détaillées.
- Tu ne modifies jamais le fichier de rôle d'un autre membre.
- Les questions aux autres vont dans ton propre fichier, au format `- [ ] Q-SOC-03 → data · 27/11 14h · question`. Le destinataire peut être un rôle ou `tous`. C'est toi qui notes la réponse et qui coches.
- Identifiants préfixés par rôle (tableau ci-dessus) : questions `Q-`, tâches `T-`, décisions `D-` (`D-EQ-` pour une décision d'équipe).

| Fichier | Qui écrit | Comment |
|---|---|---|
| `docs/equipe/<rôle>.md` | son responsable uniquement | dans ses PR, à chaque `fin` |
| `docs/commun/02-CONTRATS.md` | le fournisseur du contrat | skill `contrat`, PR relue par un consommateur |
| `docs/commun/04-DECISIONS.md` | tous, ajout en fin de fichier uniquement | dans la PR concernée |
| `docs/commun/03-PLANNING.md` | Nassim (animateur) | PR après chaque point d'équipe |
| `00-VISION`, `01-ARCHITECTURE`, `05-GIT`, `CLAUDE.md`, `.claude/` | tous, gardien Milyan | PR + 1 relecture |

## Contrats et frontières
- Les interfaces entre rôles sont définies dans [02-CONTRATS.md](docs/commun/02-CONTRATS.md). Ne change jamais une interface sans passer par la skill `contrat`.
- **Règle de la maquette** : dès qu'un contrat est validé, son fournisseur publie des fausses données au bon format. Personne n'attend personne.
- Ne modifie pas le dossier d'un autre rôle sans son accord. Seule exception : un correctif d'une ligne qui répare la build, signalé dans la PR et au propriétaire.
- Le schéma de la base change uniquement par une migration mergée (`supabase/migrations/<horodatage>_<rôle>_<sujet>.sql`), jamais à la main dans le tableau de bord Supabase.

## Git (détails dans [05-GIT.md](docs/commun/05-GIT.md))
- Jamais de commit ni de push directement sur `main`, jamais de `push --force` (seulement `--force-with-lease` sur ta propre branche). Un hook bloque ces commandes.
- Branches `<rôle>/<sujet-court>`, qui vivent moins de 3 h. Commits `type(rôle): message` en français (types : feat, fix, docs, data, refactor, chore, wip).
- PR petites, fusion en squash. Tu fusionnes toi-même une PR qui ne touche que tes dossiers une fois la CI verte. Si elle touche un fichier partagé, une relecture est obligatoire (CODEOWNERS).
- Aucun secret dans Git : les clés vont dans `web/.env.local`, qui est ignoré. `web/.env.example` liste les variables, sans les valeurs.

## Qualité
- `main` doit toujours compiler et se déployer.
- Données : chaque ligne importée garde sa source et sa licence.
- LLM : il interprète et il explique, mais il n'invente jamais une formation, un établissement ou un chiffre. Toute information affichée vient de la base.
- Contenu de démonstration (faux messages, faux profils) : toujours marqué comme tel dans la base et dans l'interface.
- Docs, commits et interface en français, identifiants du code en anglais.

## Stack
Next.js (App Router, TypeScript, Tailwind) + Supabase (Postgres, auth, Realtime, pgvector) + Vercel. Python pour le pipeline de données hors ligne. Détails dans [01-ARCHITECTURE.md](docs/commun/01-ARCHITECTURE.md).

## Économiser le quota
La skill `debut` lit la doc une fois par session : ne la relis pas à chaque message. Ouvre les fichiers de code dont tu as besoin, pas des dossiers entiers.

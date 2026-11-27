# Rôle : reco (recommandation et IA)

- **Responsable** : @theauclt · **Préfixe** : REC
- **Dossiers possédés** : `web/src/features/reco/`, `web/src/app/(reco)/`, `web/src/app/api/reco/`, migrations `supabase/migrations/*_reco_*`
- **Binôme** : data (taxonomie et enrichissement), et renfort de data quand il est en retard
- **Dernière mise à jour** : 27/11 18h (route `POST /api/reco` sur les vraies données : T-REC-07 fait)

*Seul le responsable modifie ce fichier. Les autres le lisent ; leurs questions vont dans leur propre fichier, adressées `→ reco`.*

## Mission
Transformer le projet d'un élève (niveau, matières, débouché visé, contraintes) en une liste de **formations réelles**, classées de façon transparente et expliquées. Permettre ensuite un classement personnalisé selon les critères que l'élève choisit. C'est la fonction qui apporte de la valeur même sans utilisateurs sur le réseau.

## Périmètre
**Je fais** : questionnaire d'orientation (deux parcours : post-bac et master), définition de la taxonomie (C3) avec data, API de recommandation (C5), prompts, calcul du score, interface des résultats et du classement personnalisé, enrichissement des formations par LLM hors ligne (en binôme avec data), évaluation sur des profils types.
**Je ne fais pas** : l'import des sources (data), les pages communes (front), les comptes et les canaux (social).

## Je fournis
| Contrat | À qui | Pour quand | Statut |
|---|---|---|---|
| C3 Taxonomie, définition | data, front | point 0 | proposé ([reco/contrats-proposition.md](reco/contrats-proposition.md)) |
| C5 API de recommandation | front | proposition au point 0, maquette à J0 | **implémenté (v1)** : `POST /api/reco` sur les vraies données ; maquette toujours exportée pour les tests |
| Pages `/orientation` (questionnaire) et `/resultats` dans `app/(reco)/` | front | J1 | **fait sur la maquette** : accueil → `/orientation?projet=…` → `/resultats?profil=…` ; curseurs et vraie API à venir |
| Vitrine `features/reco/index.ts` | front | J1 (fiche après J2) | types C5, score (`computeTotalScore`, `rankResults`) et maquette exportés ; composants à faire |

## J'ai besoin de
| De qui | Quoi | Pour quand | Statut |
|---|---|---|---|
| data | C1, C2 et un échantillon, avec les champs utiles au score | J0 | **reçu** : France entière dans Supabase dev (14 252 formations Parcoursup, 4 123 établissements) ; insertion/réussite et apprentissage absents |
| data | Mon Master chargé pour le parcours master | J2 | en attente (Q-REC-04) |
| data | Accord pour écrire l'étiquetage C3 en Python dans `data/enrichissement/` | J1 | en attente (Q-REC-05) |
| équipe | Décision : démo en local ou application déployée sur Vercel | point 0 | réglé : local (D-FRT-02) |
| social | C6 : fonction « utilisateur connecté », pour réserver `/resultats` aux comptes | J1 | en attente (C6 proposé par social) |
| front | Variables `LLM_*` dans `web/.env.example` | J0 | fait (Q-REC-02) |
| front | Accueil → `/orientation` au lieu du champ texte libre ; liens vers `/etablissements/[id]` | point 0 | fait (Q-REC-06) |
| social | Avis agrégés (C8) : **affichage seulement** sur les résultats pour J2, pas dans le score (réponse à Q-SOC-02) | J2 | facultatif |

## État
**Fait** : démarrage, entretien de cadrage, propositions C3 et C5 dans `docs/equipe/reco/contrats-proposition.md`, test de l'API LLM du SSP Cloud (résultats dans « Choix techniques locaux », ligne LLM), maquette C5 avec types et fonction de score dans `web/src/features/reco/` (typage et lint OK, comportement vérifié par un script d'assertions), questionnaire `/orientation` (une question par écran, deux parcours) et page `/resultats` avec curseurs, **route `POST /api/reco` et page `/resultats` sur les vraies données Supabase** (14 252 formations ; moteur dans `web/src/features/reco/engine/`).
**En cours** : T-REC-03 (taxonomie C3 v1), qui attend la liste ONISEP qu'Edouard prépare. Prochaines options : interprétation LLM de la phrase de projet (T-REC-10), ou diversité des résultats (voir T-REC-06).
**Bloqué** : —

## Prochaines tâches
- [x] T-REC-01 · Lancer `demarrage` (entretien de cadrage)
- [x] T-REC-02 · Tester l'API LLM du SSP Cloud depuis le PC : format compatible OpenAI, sortie JSON imposée, latence, parallélisme, thinking désactivable, embeddings disponibles (détails dans « Choix techniques locaux »)
- [ ] T-REC-03 · Taxonomie C3 v1 pour le point 0 : structure et identifiants alignés sur les domaines, sous-domaines et métiers de l'ONISEP (avec data, qui connaît le jeu), plus les 13 spécialités du bac ajoutées par reco
- [x] T-REC-04 · Maquette de C5 (3 profils : lycéen data, lycéen « filière discrète » cinéma, M1 ENSAI) dans `web/src/features/reco/mocks/reco-responses.ts`, avec les types (`types.ts`) et le score (`scoring.ts`)
- [x] T-REC-05 · Questionnaire `/orientation` : une question par écran, deux parcours (post-bac : 7 écrans, master : 8), options tirées d'une liste provisoire d'étiquettes C3 (`taxonomy-draft.ts`), envoi vers `/resultats?profil=…`
- [ ] T-REC-06 · Moteur de score : **fait en v1** (`engine/subscores.ts` : adéquation par mots-clés pondérés métier 3 / matière 2 / domaine 1, sélectivité 1 − taux/100, statut, alternance, durée ; élargissement sous 5 résultats ; données manquantes retirées de la moyenne). Reste à trancher : (1) une donnée manquante **avantage** une formation mal renseignée (option : 0,5 neutre) ; (2) l'adéquation **sature** (beaucoup de formations à 1, la sélectivité départage seule) ; (3) la liste répète la même formation dans plusieurs établissements (option : regrouper par intitulé) ; (4) tests unitaires à ajouter (outil de test à demander à front, par exemple Vitest)
- [x] T-REC-07 · Route `POST /api/reco` sur les vraies données Supabase, explications par gabarit (testée : 3 profils, 400 sur requête invalide) ; `/resultats` appelle le même moteur côté serveur
- [x] T-REC-08 · Résultats : page `/resultats` (liste, explications, sources, « non renseigné », critères élargis) avec **curseurs d'importance** (0 à 5) et classement recalculé dans le navigateur (`rankResults`) ; un curseur n'apparaît que si le critère a des données (`criteriaWithData`)
- [ ] T-REC-18 · `<SimilarFormations>` pour la fiche établissement de front (après J2, demandé dans la note de front)
- [ ] T-REC-14 · Remplacer `taxonomy-draft.ts` par la vraie liste C3 quand T-REC-03 est fait
- [ ] T-REC-15 · Réserver `/resultats` aux comptes (questionnaire public) dès que la fonction C6 de social existe ; si l'élève n'est pas connecté, le renvoyer vers la connexion puis vers ses résultats. À valider au point de 18h (Q-FRT-07, Q-SOC-03)
- [ ] T-REC-16 · Afficher la synthèse des avis C8 sur chaque résultat (sans l'utiliser dans le score), quand C8 est disponible (J2)
- [x] T-REC-17 · `/orientation?niveau=lycee|prepa|licence|master` pré-choisit le parcours : seuls les niveaux correspondants sont proposés, avec un lien « Je suis dans une autre situation » (Q-FRT-06)
- [ ] T-REC-09 · Script d'étiquetage C3 par LLM dans `data/enrichissement/`, seulement pour les formations sans étiquette ONISEP (binôme avec T-DAT-11), avec l'accord de data (J1 → J2)
- [ ] T-REC-10 · Interprétation LLM de la phrase de projet, explications LLM, cache (J2)
- [ ] T-REC-11 · Évaluation : 5 profils écrits à la main (dont le profil « filière discrète », par exemple « j'aime filmer »), 5 générés par LLM puis relus, script « attendus trouvés dans le top 10 » (J2)
- [ ] T-REC-12 · Cache des réponses des profils de démo (avant J3)
- [ ] T-REC-13 · v2 : embeddings multilingual-e5-small et pgvector, si le temps le permet après J2

## Pistes de départ (propositions à discuter pendant le cadrage)
- **Chaîne en quatre temps** : le questionnaire (et le LLM pour la phrase de projet) donne des critères structurés ; la base sélectionne les formations ; un score transparent les classe ; une explication ne cite que les données récupérées.
- **Jamais d'invention** : une formation ou un chiffre qui ne vient pas de la base ne s'affiche pas.
- **Démo** : mettre en cache les réponses des profils de démo pour ne dépendre ni du réseau ni du quota.

## Choix techniques locaux
| Sujet | Choix | Raison |
|---|---|---|
| Matching | Réponses du questionnaire → étiquettes C3 et contraintes → filtres SQL → score pondéré transparent. Recherche sémantique (pgvector) en v2 | Sûr pour J1, explicable au jury |
| Taxonomie C3 | Partir de l'**ONISEP** (domaines, sous-domaines, métiers, déjà reliés aux formations), comme le propose data (Q-DAT-01, accepté le 27/11 15h). On garde notre format : identifiants stables `dom.*`, `mat.*`, `met.*` avec un champ `code_onisep`. Reco ajoute ce que l'ONISEP n'a pas (les 13 spécialités du bac `spe.*`). Le LLM ne fait que combler les trous, et chaque étiquette garde sa source (`onisep`, `llm:<modèle>` ou `manuel`) | La plupart des étiquettes viennent d'une source officielle et non du LLM : défendable devant le jury |
| Saisie | Questionnaire court en **deux parcours** selon la première question « Où en es-tu ? ». Post-bac (lycée, réorientation bac+1/+2 ; Parcoursup) : type de bac, spécialités, matières préférées, domaines d'intérêt, préférences de format (durée, alternance, public/privé), 1-2 phrases de projet pro. Master (bac+3 et plus ; Mon Master) : formation actuelle, discipline, spécialisation visée, métier visé, pro ou recherche, format, phrase de projet. Questions décrites dans un fichier de config, même moteur pour les deux | Un élève ne remplit pas un long texte ; on ne pose pas les mêmes questions à un lycéen et à un M1 |
| Public pour J2 | Post-bac et master tous les deux | Dépend de Mon Master côté data (Q-REC-04) |
| LLM | Qwen3.6-35B-A3B (`qwen3-6-35b-moe`) du SSP Cloud de l'ENSAI. Une clé API par membre, dans `web/.env.local` (à la racine du dépôt tant que `web/` n'existe pas), appel côté serveur uniquement. Client interchangeable dans `features/reco/llm/`. Voir D-REC-01 | Clé gratuite fournie par l'école |
| API du SSP Cloud (testée le 27/11 15h) | Open WebUI au format OpenAI : `LLM_BASE_URL=https://llm.lab.sspcloud.fr/api`, puis `/chat/completions`, `/embeddings`, `/models`, clé en `Authorization: Bearer`. Utilisable avec le SDK `openai` (TypeScript et Python) en passant cette `baseURL`. **Thinking à couper** avec `chat_template_kwargs: {"enable_thinking": false}` : 0,5 s au lieu de 2,4 s pour une phrase. **Sortie JSON imposée** par `response_format: {type: "json_schema", strict: true}`, et un `enum` d'identifiants C3 est respecté (doublons possibles : dédupliquer). 5 requêtes en parallèle passent sans refus, environ 2 s chacune. Sous Windows, envoyer les corps avec accents depuis un fichier UTF-8 (`curl --data-binary @fichier`). Autres modèles disponibles : `qwen3-8-27b`, `gemma4-26b-moe`, `qwen3-vl`, `chandra-ocr-2`, `qwen3-embedding-8b` | Format standard, donc pas de code propre à l'école ; le JSON imposé garantit des identifiants C3 valides |
| Robustesse | La reco fonctionne sans LLM (explications par gabarit à partir des sous-scores) ; les profils de démo sont en cache | Pas de dépendance au réseau de l'école le jour J |
| Déploiement | Démo en local, pas de Vercel (D-FRT-02, réponse à Q-REC-01) | La clé SSP Cloud est personnelle ; pitch en vidéo enregistrée en local |
| Accès (position de reco, 27/11 16h15) | Questionnaire `/orientation` public ; **`/resultats` réservé aux comptes**. Position donnée sur Q-FRT-07 et Q-SOC-03, à valider au point de 18h ; mise en œuvre avec la fonction C6 de social (T-REC-15) | Choix de ton humain : inciter à créer un compte. Attention : le parcours de démo devra inclure la connexion avant les résultats |
| Avis C8 | Affichés sur les résultats, pas utilisés dans le score pour J2 (réponse à Q-SOC-02) | Les avis de démo sont fictifs : classer des formations réelles avec eux serait trompeur |
| Entrée depuis l'accueil | `?niveau=lycee`, `prepa` ou `licence` → parcours post-bac, `?niveau=master` → parcours master (`trackFromNiveau`) ; `?projet=` reste accepté (Q-FRT-06) | Accueil « recherche d'abord » de front |
| Critères | Adéquation au projet (toujours), **sélectivité (prioritaire)**, puis à parts égales : insertion/réussite, public/privé, alternance, durée. Poids par défaut : 3 / 2 / 1 / 1 / 1 / 1 (`DEFAULT_WEIGHTS`). Un critère de format « indifférent » prend un poids de 0 (`weightsForFormat`) | Préférence exprimée au cadrage |
| Sens de la sélectivité | **Plus sélective = meilleur score** : sous-score = 1 − taux d'accès / 100 ; `null` si le taux est inconnu (décidé le 27/11 15h30) | Choix de ton humain : la sélectivité vue comme un signal de niveau |
| Nommage | Identifiants du contrat C5 et des tables C3 en anglais (`track`, `results`, `relaxations`, `program_tags`…), textes en français | Règle de `CLAUDE.md`, alignement sur la proposition de data |
| Insertion / réussite | Aucune source prévue par data : `success` reste `null` (« non renseigné ») pour l'instant | Jamais de chiffre inventé |
| Reclassement | Curseurs de poids ; recalcul instantané côté client, sans rappeler l'API ni le LLM ; explications générées une seule fois par formation | Étape 3 de la démo fluide |
| Curseurs (27/11 17h20) | `<input type="range">` natif (0 à 5, libellés « Ignoré » à « Prioritaire »), sans composant ajouté à `components/ui/` ; état dans `RecoResultsView`, liste purement présentationnelle ; bouton « Revenir aux réglages de départ » ; annonce du nouveau premier pour les lecteurs d'écran (`aria-live`) | Aucun fichier de front modifié ; accessible au clavier |
| Moteur v1 (27/11 18h) | `features/reco/engine/` : `recommend()` (orchestration), `supabase-repository.ts` (lecture bornée), `keywords.ts` (mots-clés par étiquette provisoire), `subscores.ts`, `explain.ts` (gabarits). La base filtre (ILIKE sur intitulé et description, lettres accentuées remplacées par `_`, au plus 800 lignes triées par taux d'accès croissant), le code vérifie (début de mot, sans accents) et calcule. Élargissement : 50 formations sans filtre si moins de 5 correspondent | Jamais de requête sans limite (14 000 lignes, consigne d'Edouard) ; dépôt (`ProgramRepository`) remplaçable par une liste en mémoire pour les tests |
| Source des formations | Supabase seulement : le repli sur les CSV de seed, choisi quand les tables manquaient, n'a pas été codé, car Edouard a chargé la France entière entre-temps | Une seule source, résultats cohérents |
| Phrase de projet (v1) | Mots-clés repérés dans la phrase (`tagsInText`), ajoutés au profil s'ils ne sont pas déjà cochés ; `viaLlm: false`. Le LLM viendra avec T-REC-10 | Pas de dépendance au réseau de l'école pour cette version |
| Parcours master | Aucune formation Mon Master chargée : 0 résultat et le message « Les formations de master ne sont pas encore chargées » (pas de maquette mélangée aux vraies données) | Choix du 27/11 ; Mon Master promis pour J2 |
| Effet des curseurs sur la maquette | Maquette data : sélectivité 2 → 5 fait passer la prépa MPSI en tête (bon moment de démo). Maquette cinéma : la sélectivité ne change rien, car l'école hors Parcoursup n'a pas de taux d'accès (critère retiré de sa moyenne) : illustration du point à trancher dans T-REC-06 | Choisir le profil data pour montrer l'étape 3 |
| Aucun résultat, donnée manquante | Élargissement automatique (format, puis sélectivité, puis domaine voisin) jusqu'à au moins 5 résultats, avec « critère élargi » à l'écran. Donnée manquante : « non renseigné », critère retiré de la moyenne (poids renormalisés), jamais inventée | Jamais d'écran vide, jamais d'invention |
| Embeddings (v2) | multilingual-e5-small (384 dimensions) calculé hors ligne en Python, requête encodée par le même modèle côté serveur (transformers.js). Option découverte au test, à trancher en v2 : `qwen3-embedding-8b` du SSP Cloud, qui renvoie 4096 dimensions sans permettre de les réduire (`dimensions` refusé). Il faudrait alors tronquer à 1024 et renormaliser, ou faire une recherche exacte sans index, car les index pgvector sont limités à 2000 dimensions | Gratuit, comprend le français |
| Évaluation | 10 profils : 5 écrits à la main, 5 générés par LLM puis relus ; 3 à 5 formations ou types attendus chacun ; mesure = attendus trouvés dans le top 10 ; les profils de démo en font partie, y compris le 2e profil « filière discrète » (Q-DAT-03, accepté) | Choix du cadrage |
| Enrichissement | Étiquettes ONISEP d'abord (data, T-DAT-11), puis script Python écrit par reco dans `data/enrichissement/` pour les formations restées sans étiquette (accord de data demandé : Q-REC-05) ; sortie `formation_etiquette` chargée par data | S'intègre au pipeline de data ; le LLM n'intervient que là où l'ONISEP manque |
| Exposition à front | Vitrine `web/src/features/reco/index.ts` ; composants d'interface shadcn/ui de `web/src/components/ui/` (convention de front) | Front n'importe que depuis la vitrine |
| Questionnaire (27/11 16h) | **Une question par écran**, barre de progression, focus déplacé sur chaque nouvelle question. Obligatoires : niveau, type de bac, formation actuelle (master) ; les choix multiples peuvent être passés. Spécialités seulement pour le bac général (3 au plus). Choix en boutons (`choice-group.tsx`, rôles radio et `aria-pressed`), sans composant ajouté à `components/ui/` | Choix de ton humain ; aucun fichier de front modifié |
| Transmission vers `/resultats` | Requête C5 encodée en base64url dans `?profil=` (`profile-url.ts`), décodée côté serveur et **validée** par `parseRecoRequest` (`request-validation.ts`), qui servira aussi à la route API. URL abîmée → message et lien vers le questionnaire | Page rechargeable et partageable ; aucune donnée non vérifiée n'entre dans le moteur |
| Validation des entrées | Validateur écrit à la main (identifiants C3 `^(dom\|mat\|met\|spe)\.[a-z0-9-]+$`, énumérations, 300 caractères pour le projet, poids de 0 à 10), car zod n'est pas installé et `package.json` appartient à front | Pas de dépendance ajoutée ; à remplacer par zod si front l'ajoute |
| Textes de reco | `web/src/features/reco/textes.ts`, et non `src/lib/textes/fr.ts` (fichier de front) ; à fusionner au moment de la traduction (T-FRT-07). `DESIGN.md` demande `fr.ts` : question posée à front (Q-REC-07) | Un seul rédacteur par fichier |
| Alignement sur `web/DESIGN.md` (27/11 17h) | Badge `<DemoBadge />` (« Exemple ») sur le bandeau et sur chaque résultat fictif ; choix exclusifs navigables aux flèches (comme `level-chips.tsx`) ; cibles d'au moins 40 px ; textes principaux en 16 px ; espace insécable avant `? : %` | Règles de front pour tout le site |
| Liste d'options provisoire | `taxonomy-draft.ts` : 16 domaines, 24 matières, 16 familles de métiers, 13 spécialités, mêmes identifiants que la proposition C3 ; mention « liste provisoire » à l'écran | La page fonctionne avant la vraie C3 (T-REC-14) |
| Maquettes | Dans `web/src/features/reco/mocks/`, en TypeScript typé (`RecoResponse`), exportées par la vitrine ; tout est fictif et marqué `meta.isMock = true` | Le compilateur vérifie que la maquette respecte le contrat |

## Questions de cadrage (traitées par `demarrage`, noter la réponse puis cocher)
- [x] Approche du matching : filtres et score, recherche sémantique, ou mélange des deux ? · Réponse : filtres SQL et score pondéré transparent d'abord, recherche sémantique en v2
- [x] Taxonomie : quels niveaux (domaines, matières, métiers), quelle granularité, quelle source de référence ? · Réponse : 3 niveaux (domaine, matière, métier) plus les spécialités du bac, identifiants stables ; source = ONISEP, comblée par LLM (révisé le 27/11 15h après Q-DAT-01 ; d'abord prévu « maison »)
- [x] Embeddings pour la recherche sémantique : quel fournisseur, ou un modèle local calculé hors ligne par le pipeline ? · Réponse : modèle local multilingue (multilingual-e5-small) calculé hors ligne, en v2
- [x] Clé API LLM de l'application : qui la fournit, quel budget, quels modèles ? · Réponse : LLM du SSP Cloud de l'ENSAI (Qwen3.6-35B-A3B), une clé gratuite par membre, utilisation en local
- [x] Saisie du projet : texte libre, questions guidées, ou les deux ? · Réponse : questionnaire court guidé en deux parcours (post-bac / master) selon le niveau, puis 1-2 phrases de projet pro
- [x] Critères du classement personnalisé : lesquels sont disponibles dans les données ? · Réponse : sélectivité en priorité, puis insertion/réussite, public/privé, alternance, durée à parts égales ; disponibilité à confirmer avec data (Q-REC-03)
- [x] Évaluation : quels 10 profils types, et quels résultats attendus ? · Réponse : 5 profils écrits à la main et 5 générés par LLM puis relus, 3 à 5 attendus chacun, mesure dans le top 10
- [x] Que montrer quand il n'y a pas de résultat ou que des données manquent ? · Réponse : élargir automatiquement en le signalant ; donnée manquante affichée « non renseigné » et non pénalisée

## Questions aux autres
*(Format : `- [ ] Q-REC-01 → data · 27/11 14h · question · Besoin pour : J0`)*
- [x] Q-REC-01 → tous · 27/11 14h · Démo en local (chacun lance l'app sur son PC avec sa clé LLM du SSP Cloud) ou application déployée sur Vercel comme prévu pour J0, J1 et J4 ? Préférence de reco : local, car la clé de l'école est personnelle et le pitch est une vidéo pré-enregistrée · Besoin pour : point 0 · Réponse : local, pas de Vercel (D-FRT-02) (de front, 15h30)
- [x] Q-REC-02 → front · 27/11 14h · Dans `web/.env.example`, remplacer `ANTHROPIC_API_KEY` par `LLM_BASE_URL`, `LLM_API_KEY` et `LLM_MODEL` (serveur uniquement, voir D-REC-01) ? · Besoin pour : J0 · Réponse : fait par front dans le squelette (`web/.env.example`, PR #4) (de front, 15h)
- [x] Q-REC-03 → data · 27/11 14h · Parmi ces champs de C2, lesquels sont réellement disponibles : niveau d'entrée (post-bac / master), type de diplôme, durée, public/privé, alternance possible, taux d'accès, insertion ou réussite ? · Besoin pour : point 0 · Réponse partielle (proposition de data, PR #2, non validée) : tout est prévu (`admission_platform`, `level_after_bac`, `degree_type`, `duration_years`, `sector`, `apprenticeship`, `access_rate`) sauf insertion/réussite ; à confirmer au point 0 · Réponse : Parcoursup donne type de diplôme, public/privé (via l'établissement), apprentissage, sélectivité et taux d'accès ; durée déduite du type ; insertion/réussite absente avant J2 (de data, 17h30). Constaté dans la base : l'apprentissage n'est jamais rempli
- [x] Q-REC-04 → data · 27/11 14h · Peux-tu charger Mon Master dès J2, en plus de Parcoursup, pour le parcours master du questionnaire ? · Besoin pour : point 0 · Réponse : oui, Mon Master pour J2 (de data, 17h30)
- [x] Q-REC-05 → data · 27/11 14h · D'accord pour que j'écrive l'étiquetage C3 des formations en Python dans `data/enrichissement/`, avec une sortie `formation_etiquette` (formation_id, etiquette_id, poids, source) que tu charges ? · Besoin pour : J1 · Réponse : oui ; ONISEP d'abord (data), script LLM de reco pour les trous, sortie chargée dans `program_tags` (de data, 15h)
- [x] Q-REC-06 → front · 27/11 14h · Réponse à Q-FRT-03 : la saisie devient un questionnaire court (page reco `/orientation`), puis `/resultats?profil=<encodé>`, chaque résultat renvoyant vers `/etablissements/[id]` (OK pour ta proposition). L'accueil peut-il mener à `/orientation` (bouton, ou ton champ texte comme pré-remplissage de la phrase de projet via `/orientation?projet=…`) ? L'étape 1 de `00-VISION.md` est à ajuster · Besoin pour : point 0 · Réponse : oui, l'accueil du squelette envoie vers `/orientation?projet=…` (champ facultatif de 300 caractères) (de front, 15h)

- [ ] Q-REC-07 → front · 27/11 17h · `DESIGN.md` demande les textes dans `src/lib/textes/fr.ts`, mais c'est ton fichier. Je garde ceux de reco dans `features/reco/textes.ts` (même format, fusion facile pour la traduction), ou tu préfères que j'ajoute une section `reco` dans `fr.ts` dans mes PR ? Préférence de reco : garder mon fichier, un seul rédacteur par fichier · Besoin pour : J2

## Journal
*(Le plus récent en haut. Format : `- 27/11 16h · ce qui a été fait ou décidé`)*
- 27/11 18h · T-REC-07 fait : `POST /api/reco` et `/resultats` sur les vraies données Supabase (France entière). Testé : profil data → BUT Science des données en tête (réponse en 0,7 à 1,9 s côté serveur), profil cinéma → BTS audiovisuel, master → 0 résultat avec message, requêtes invalides → 400. Q-REC-03, Q-REC-04 et Q-REC-05 réglées (réponses dans le fichier de data). `mocks/pick-mock.ts` supprimé (plus utilisé).
- 27/11 17h20 · T-REC-08 fait : curseurs d'importance sur `/resultats`, classement recalculé dans le navigateur. Vérifié : typage, lint, logique sur les 3 maquettes, rendu (4 curseurs pour le profil cinéma). La migration du référentiel de data (C1, C2) est sur `main` : la route `POST /api/reco` (T-REC-07) devient possible dès que des données sont chargées.
- 27/11 17h · Pages de reco alignées sur `web/DESIGN.md` (badge « Exemple », flèches du clavier, cibles de 40 px, 16 px, ponctuation). Signalement de Milyan sur `?niveau=` vérifié : déjà réglé par la PR #14 (testé de bout en bout avec le nouvel accueil). Q-REC-07 posée à front.
- 27/11 16h15 · `/orientation` lit `?niveau=` (Q-FRT-06 : oui, fait). Réponses données dans le chat : Q-FRT-07 et Q-SOC-03, reco souhaite `/resultats` réservé aux comptes avec un questionnaire public ; Q-SOC-02, C8 affiché seulement, pas dans le score pour J2. Q-REC-01 réglée par D-FRT-02 (local, pas de Vercel).
- 27/11 16h · T-REC-05 fait : questionnaire `/orientation` (une question par écran, deux parcours, liste provisoire d'étiquettes) et page `/resultats` minimale sur la maquette. Profil transmis dans l'URL (base64url) et validé côté serveur. Le parcours accueil → orientation → résultats fonctionne de bout en bout sur `npm run dev`.
- 27/11 15h45 · T-REC-04 fait : types C5 (`types.ts`, noms anglais), score (`scoring.ts` : moyenne pondérée des sous-scores connus, tri sans mutation) et maquette à 3 profils (`mocks/reco-responses.ts`), exportés par la vitrine. Sélectivité : plus sélective = meilleur score. Q-REC-02 et Q-REC-06 réglées par le squelette de front. Environnement local prêt (`web/.env.local` : LLM et Supabase ; `npm run dev` OK).
- 27/11 15h05 · T-REC-02 fait : l'API LLM du SSP Cloud (Open WebUI, format OpenAI, `https://llm.lab.sspcloud.fr/api`) fonctionne avec la clé personnelle. Thinking coupable (0,5 s par réponse courte), JSON imposé avec enum respecté, 5 requêtes parallèles OK, embeddings `qwen3-embedding-8b` en 4096 dimensions.
- 27/11 15h · Réponses données à data dans le chat : Q-DAT-01 oui (C3 part de l'ONISEP, avec nos identifiants stables et `code_onisep` ; LLM pour les trous) ; Q-DAT-03 oui (2e profil « filière discrète » dans la démo et l'évaluation). Q-FRT-03 traitée par Q-REC-06. Proposition C3 mise à jour.
- 27/11 14h30 · Démarrage fait : cadrage terminé (questionnaire à deux parcours post-bac / master, score transparent avec sélectivité prioritaire, LLM Qwen du SSP Cloud, reco utilisable sans LLM), propositions C3 et C5 dans `docs/equipe/reco/contrats-proposition.md`, décision D-REC-01, 6 questions posées.
- 27/11 12h · Fichier pré-rempli par Nassim lors de la mise en place du dépôt.

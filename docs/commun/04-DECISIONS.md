# 04 · Journal des décisions

*Fichier commun, en ajout seulement : on ajoute en fin de fichier et on ne modifie pas une entrée existante. Pour revenir sur une décision, on en ajoute une nouvelle qui la remplace. Git fusionne automatiquement les ajouts simultanés (`merge=union` dans `.gitattributes`).*

On consigne ici toute décision qui touche plus d'un rôle. Les choix internes à un rôle vont dans la section « Choix techniques locaux » de son fichier.

Format :
```
### D-<PRÉFIXE>-nn · <JJ/MM HHh> · <auteur>
**Décision** : …
**Pourquoi** : …
**Impact** : quels rôles, quels contrats.
```
Préfixes : DAT, REC, SOC, FRT, et EQ pour une décision d'équipe.

---

### D-EQ-01 · 27/11 12h · Nassim, pour l'équipe
**Décision** : stack Next.js (TypeScript, Tailwind) + Supabase (Postgres, Auth, Realtime, pgvector) + Vercel. Python uniquement pour le pipeline de données hors ligne.
**Pourquoi** : un seul service à déployer ; chaque brique de Supabase couvre un rôle (base pour data, pgvector pour reco, Auth et Realtime pour social) ; une prévisualisation Vercel par PR facilite l'intégration.
**Impact** : tous. Front crée le squelette dans `web/`.

### D-EQ-02 · 27/11 12h · Nassim, pour l'équipe
**Décision** : un responsable par rôle. Data : Edouard. Reco : theauclt. Social : Nassim. Front et intégration : Milyan. Nassim anime les points d'équipe, Milyan garde `main`. Binômes prévus : data + reco sur la taxonomie et l'enrichissement des formations ; reco est le renfort de data, front celui de social.
**Pourquoi** : une partie qui a deux responsables n'appartient à personne. Les données sont la partie la plus lourde, et reco en dépend.
**Impact** : tous, voir CLAUDE.md.

### D-EQ-03 · 27/11 12h · Nassim, pour l'équipe
**Décision** : chaque fichier de doc a un seul rédacteur. Chacun écrit dans son fichier de rôle ; les questions aux autres vont dans son propre fichier ; les fichiers communs changent par PR ; les interfaces passent par 02-CONTRATS.md.
**Pourquoi** : 4 Claude sans mémoire partagée ; éviter les conflits Git sur la doc.
**Impact** : tous.

### D-EQ-04 · 27/11 12h · Nassim, pour l'équipe
**Décision** : branches courtes `<rôle>/<sujet>`, PR obligatoires, fusion en squash. L'auteur fusionne seul ce qui ne touche que ses dossiers ; une relecture est obligatoire sur les fichiers partagés (CODEOWNERS). Les hooks Claude bloquent le push direct sur `main` et le force-push.
**Pourquoi** : `main` doit rester déployable sans ralentir le travail de chacun.
**Impact** : tous, voir 05-GIT.md.

### D-REC-01 · 27/11 14h · theauclt (reco)
**Décision** : le LLM de la reco est Qwen3.6-35B-A3B (`qwen3-6-35b-moe`), fourni par le SSP Cloud de l'ENSAI, à la place de l'API Claude prévue dans `01-ARCHITECTURE.md`. Chaque membre utilise sa propre clé, générée par l'école, dans `web/.env.local`, et le LLM n'est appelé que côté serveur. Variables proposées : `LLM_BASE_URL`, `LLM_API_KEY`, `LLM_MODEL` (au lieu de `ANTHROPIC_API_KEY`). La reco fonctionne aussi sans LLM (explications par gabarit, profils de démo en cache).
**Pourquoi** : clé gratuite pour tous les membres, alors que l'API Claude demandait un budget ; le cœur de la reco (questionnaire, score transparent) ne dépend pas du LLM, ce qui limite le risque le jour J.
**Impact** : front (`web/.env.example`, Q-REC-02) ; `01-ARCHITECTURE.md` (ligne LLM et variables d'environnement) à corriger par une PR relue ; data (l'enrichissement hors ligne utilise le même LLM). Si l'équipe choisit de déployer (Q-REC-01), il faudra vérifier qu'une clé SSP Cloud peut servir depuis Vercel.
### D-FRT-01 · 27/11 15h · Milyan (front)
**Décision** : squelette `web/` en Next.js 16.4 (App Router, `src/`, Tailwind 4, shadcn/ui style base-nova sur Base UI) et `@supabase/ssr`. L'option Cache Components, activée par défaut par `create-next-app`, est désactivée.
**Pourquoi** : avec Cache Components, lire `cookies()` (donc la session Supabase) hors d'un `<Suspense>` fait échouer la build : un piège pour social et pour toute page qui lit l'utilisateur. Le rendu dynamique classique suffit pour la démo.
**Impact** : tous. Next 16 diffère de ce que connaissent les LLM : `middleware` s'appelle `proxy` (`web/src/proxy.ts`), et la doc de la version installée est dans `web/node_modules/next/dist/docs/`. Conventions dans `web/README.md`.

### D-FRT-02 · 27/11 15h30 · Milyan (front, garde de `main`)
**Décision** : pas de déploiement Vercel. L'application tourne en local (`npm run dev` dans `web/`) avec le projet Supabase dev, et la vidéo de démo est enregistrée en local.
**Pourquoi** : la clé LLM du SSP Cloud est personnelle (Q-REC-01, D-REC-01), le pitch est une vidéo pré-enregistrée, et on gagne le temps de configuration.
**Impact** : tous. Les critères « URL déployée » de J0, J1 et J4 dans `03-PLANNING.md` deviennent « en local sur `main` » (à reporter par Nassim). La CI (lint, typage, build) reste le garde-fou de `main`.

### D-FRT-03 · 27/11 16h · Milyan (front)
**Décision** : l'accueil d'un visiteur non connecté est « recherche d'abord ». Une grande barre de recherche avec suggestions (formations, écoles, villes) et un choix de niveau (Lycée, Prépa, Licence, Master) qui adapte toute la page. Dessous : stories d'étudiants, domaines, questions des canaux, parcours d'ambassadeurs, appel au questionnaire. Le lien « Je ne sais pas quoi chercher » et le bouton « Chercher une formation » mènent à `/orientation?niveau=…`. Ce qui demande un compte (canaux, messages privés, contact des ambassadeurs) reste visible mais flouté, avec une modale « Crée ton compte pour continuer ». Système de design commun dans `web/DESIGN.md`.
**Pourquoi** : un élève qui sait ce qu'il cherche doit y arriver en une saisie ; celui qui ne sait pas a le questionnaire à un clic. Montrer les échanges d'étudiants, même verrouillés, rend visible notre valeur ajoutée.
**Impact** : reco (`/orientation` lit `niveau`, Q-FRT-06) ; social (règles d'accès, URL de connexion, contenu des stories, questions et parcours, Q-FRT-05) ; tous (règle d'accès à valider, Q-FRT-07). Remplace l'accueil à champ libre de D-FRT-01/Q-REC-06.

### D-FRT-04 · 27/11 17h · Milyan (front)
**Décision** : nouveau contrat C9 « Pages, URL et paramètres », coordonné par front. Il liste chaque page, son propriétaire, ses paramètres et son niveau d'accès. Tous les liens du site passent par `web/src/lib/routes.ts`.
**Pourquoi** : les URL entre les rôles ont changé trois fois depuis midi ; un lien cassé ne se voit qu'en jouant tout le parcours de démo.
**Impact** : tous. Reco et social vérifient leurs lignes dans la PR du contrat et utilisent `routes` pour leurs liens vers les pages des autres.

### D-EQ-05 · 27/11 17h · Milyan, pour l'équipe
**Décision** : règle d'accès. Sans compte : accueil, recherche, fiche établissement (présentation, formations, synthèse des avis), questionnaire `/orientation` et quelques questions-réponses lisibles. Avec un compte seulement : **`/resultats` (choix de reco, accepté par l'équipe)**, la suite des questions-réponses, le canal, poser une question, voter, donner un avis, les messages et le contact des ambassadeurs.
**Pourquoi** : on montre assez de valeur pour donner envie de s'inscrire (Q-SOC-03), et le compte permet de garder les résultats du questionnaire de l'élève.
**Impact** : reco (T-REC-15 : renvoyer vers la connexion puis vers les résultats), social (contrôle d'accès des pages de `(social)`), front (modale « Crée ton compte pour continuer » sur les contenus verrouillés). Répond à Q-FRT-07 et Q-SOC-03. Voir aussi C9.

### D-DAT-01 · 27/11 18h · Edouard (data)
**Décision** : contrats C1, C2 et C4 en version 1, tels qu'implémentés (migration `20261127164000_data_referentiel.sql`) et chargés sur dev à partir de Parcoursup 2025, Mon Master 2026, la liste du ministère, l'ONISEP et ROR. Identifiant d'établissement `uai-…` / `ror-…`, figé, jamais supprimé (fusion = alias) ; identifiant de formation jamais réutilisé, mais une formation peut être retirée à la reconstruction : les tables qui pointent vers `programs(id)` utilisent `on delete set null`.
**Pourquoi** : les consommateurs codent déjà contre ces tables (fiche de front, vérification de social) ; la règle sur les formations évite qu'un choix d'utilisateur bloque le chargement de data (relecture de la PR #27).
**Impact** : reco, social, front. Social : `program_id … on delete set null` dans `affiliations` et `questions`. Front : afficher « Source : Onisep » (ODbL), déjà fait (#31).

### D-DAT-02 · 27/11 19h45 · Edouard (data)
**Décision** : contrat C2 en v1.1, avec la table `program_outcomes` : insertion professionnelle des diplômés de master d'après InserSup (taux d'emploi salarié en France et part d'emplois stables à 12 et 18 mois, par établissement et mention). Les taux d'accès des masters restent les vrais chiffres de Mon Master, même fragiles (réponse à Q-REC-08).
**Pourquoi** : reco avait un critère « insertion » toujours vide et front affiche déjà la ligne d'insertion ; InserSup est la source officielle la plus récente (2026). Une table à part plutôt que des colonnes dans `programs`, parce qu'il y a plusieurs durées et que 30 % des masters n'ont pas de chiffre.
**Impact** : reco (`success` = `employment_rate` à 18 mois, T-REC-20), front (libellé « en emploi salarié en France », mention « tous parcours » quand `scope = mention`). Social : aucun.

### D-FRT-05 · 27/11 20h30 · Milyan (front)
**Décision** : la recherche classe par pertinence, et le dit. Pour chaque mot cherché, on garde sa meilleure correspondance : mot exact (3), début de mot (2), bout de mot (1, seulement pour les mots de 5 lettres ou plus), multipliée par le poids du champ (sigle de l'établissement 3, intitulé de la formation 2, nom de l'établissement 1,5, type de diplôme et ville 1). Un bonus va aux résultats qui contiennent tous les mots, et s'il y en a, on ne garde qu'eux. L'élève peut aussi trier par sélectivité ou par nom (`?tri=`), et une phrase sous le tri explique l'ordre affiché.
**Pourquoi** : « ENS » en prépa donnait 387 formations triées par ordre alphabétique, avec « enseignement » et « ENSA » avant l'ENS de Lyon. Le niveau s'appelle désormais « Niveau actuel » : il filtre les diplômes visés depuis là où l'élève en est.
**Impact** : front (`web/src/lib/data/recherche.ts`) ; C9 : nouveau paramètre `tri` de `/recherche`. Data : l'ENS Paris, l'ENS Paris-Saclay et l'ENS Rennes manquent dans la base.

### D-EQ-06 · 27/11 21h · Milyan, pour l'équipe
**Décision** : l'application s'appelle **What'Sup** (au lieu du nom provisoire « VVSUP »). Le nom est remplacé partout dans le dépôt (interface, README, DESIGN.md, scénario de démo).
**Pourquoi** : choix de l'équipe ; répond à la question d'équipe ouverte « Nom du projet ? » de `03-PLANNING.md`.
**Impact** : tous. Nassim coche la question d'équipe dans le planning. Les textes de reco et de social qui citeraient le nom passent par `t.site.nom` (front).
### D-DAT-03 · 27/11 20h30 · Edouard (data)
**Décision** : contrat C1 en v1.1, avec la table `institution_media` : logo et photo des établissements, pris uniquement sur Wikimedia Commons (via Wikidata), avec licence, auteur et mention « marque déposée ». Aucun logo récupéré sur le site d'une école. Une composante sans logo reprend celui de sa maison mère.
**Pourquoi** : une fiche avec le logo de l'établissement se reconnaît tout de suite (Université de Rennes, l'établissement de la démo, en a un). Commons est la seule source dont la licence est connue pour chaque fichier ; la correspondance passe par le ROR d'abord, parce que l'identifiant Wikidata de la liste du ministère est parfois périmé.
**Impact** : front (affichage, crédit sous l'image, domaines Wikimedia autorisés pour les images). Reco et social : aucun.

### D-FRT-06 · 27/11 21h25 · Milyan (front)
**Décision** : le logo de What'Sup est la proposition B (`docs/equipe/front/schemas/logo-b-bulle-w.png`) : une bulle de discussion bleue avec un « W » blanc tracé comme une ligne qui monte et redescend. Il est utilisé dans l'en-tête, comme icône d'onglet et d'écran d'accueil, et sur les slides du pitch (`web/public/marque/`).
**Pourquoi** : choix de Milyan parmi six propositions ; la bulle dit « on parle à des étudiants », et le « W » reste lisible jusqu'à 16 px.
**Impact** : tous. Pour afficher le logo dans une page : `<MarqueLogo />` ou `<Logo />` de `@/components/marque/logo` ; règles d'usage dans `web/DESIGN.md`.

### D-DAT-04 · 27/11 22h45 · Edouard (data)
**Décision** : contrat C2 en v1.2. Chaque formation peut dire à quel niveau on y entre (`entry_level`, rempli seulement quand il est sûr), et la base accueille les spécialisations après un bac + 5 : mastères spécialisés, Master of Science, diplômes d'ingénieur spécialisé (ONISEP). Le vocabulaire de l'équipe : un diplôme d'ingénieur ou d'architecte donne le « grade de master » (bac + 5) sans être un diplôme national de master ; un mastère spécialisé n'est pas un master.
**Pourquoi** : un diplômé d'école (par exemple de l'ENSA Nantes, qui veut se spécialiser dans le bois) se voyait proposer des M1. Il lui faut des formations accessibles après un bac + 5.
**Impact** : front (libellés des trois types avant le chargement, filtre de niveau), reco (profil `bac_plus_5` : `entry_level >= 4`). Social : aucun.
### D-REC-02 · 27/11 20h40 · theauclt (reco)
**Décision** : l'écran « Quels métiers t'intéressent ? » du questionnaire propose des **métiers officiels de l'ONISEP** (jeu Idéo-Métiers, environ 1 000 métiers) au lieu des 17 familles de reco, dans les deux parcours (post-bac et master). Les métiers montrés sont ceux reliés aux sous-domaines choisis ; le LLM ne fait que les trier dans cette liste fermée. Un métier choisi apporte ses domaines et sous-domaines ONISEP au profil ; les résultats citent ces étiquettes, pas l'intitulé du métier.
**Pourquoi** : les 17 familles étaient trop pauvres (« Finance et actuariat » au lieu d'« Actuaire », « Analyste financier »). Les métiers ONISEP sont indexés dans la même nomenclature que nos étiquettes de formations : le lien est direct, sourcé, et le LLM n'invente aucun intitulé.
**Impact** : C3 v1.1 (métiers en `tags`, nouvelle table `job_tags`, migration `20261127203000_reco_metiers.sql`) ; C5 v1.2 (`targetJobs` facultatif en post-bac, métiers ONISEP acceptés) ; data charge Idéo-Métiers (T-DAT-15) ; front et social : aucun changement.

### D-SOC-01 · 27/11 22h50 · Nassim (social)
**Décision** : contrats C6 (v2), C7 (v1) et C8 (v1) reportés dans `02-CONTRATS.md` d'après ce qui est réellement en place, faute de réunion contrats (point 0). Trois règles de social y figurent : photo de profil réservée aux étudiants vérifiés majeurs ; badge « vérifié » réservé aux adresses étudiantes quand l'établissement en a une connue (C4 `audience = 'students'`) ; tout contenu écrit par un compte de démo marqué automatiquement.
**Pourquoi** : front et reco utilisent déjà ces interfaces sans trace commune ; le personnel d'un établissement ne doit pas pouvoir se présenter en étudiant vérifié (argument d'indépendance) ; la démo est une vidéo tournée avec des comptes de démo.
**Impact** : front (avatar dans `CurrentUser`, composants d'avis), reco (C8, colonnes `avg_*`), data (Q-SOC-08 : domaines étudiants et domaines à retirer).

### D-SOC-02 · 28/11 00h55 · Nassim (social)
**Décision** : les messages privés passent du pitch à l'appli. Seul un candidat majeur demande le contact d'un étudiant vérifié de l'établissement, jamais l'inverse ; l'étudiant lit un premier message avant d'accepter ou de refuser ; 2 demandes en attente au plus ; rien sous 18 ans, dans un sens comme dans l'autre. La conversation n'est lisible que par ses deux participants ; un message signalé arrive dans la file de modération.
**Pourquoi** : échanger en tête-à-tête avec un étudiant vérifié est le prolongement naturel des questions-réponses, et le sas, le quota et l'âge minimum gardent la sécurité des lycéens. Annule la réponse donnée à Q-FRT-05 le 27/11 (« pas de messages privés montrés comme disponibles »).
**Impact** : front (l'accueil peut mener vers la vraie page `/messages` pour un compte majeur ; icône « Messages » dans `<LoginButton />`), social (PR #111). Data et reco : aucun.

### D-DAT-05 · 28/11 01h05 · Edouard (data)
**Décision** : contrat C4 en v1.1. Les domaines des adresses étudiantes sont en `audience = 'students'` : là où un établissement en a un, c'est le seul qui donne le badge « étudiant vérifié » (règle de social, T-SOC-17). Data les trouve par le DNS public : un sous-domaine `etu.`, `etudiant.`, `eleve.`, `student.`… qui reçoit vraiment des e-mails, avec un nom témoin contre les domaines « joker ». 89 domaines pour 85 établissements, dont l'ENSAI et Rennes. Raccourcisseurs, collectivités et ministère des Armées ne sont jamais retenus.
**Pourquoi** : les domaines venaient des sites web, donc le personnel avait le badge comme les étudiants et pouvait noter sa propre école, ce qui contredit l'indépendance des avis (Q-SOC-08). Une liste écrite de mémoire bloquerait les vrais étudiants si un domaine était faux ; l'enregistrement MX est une preuve publique, revérifiable.
**Impact** : social (règle déjà en place, PR #95 ; suggestion pour les composantes), front et reco : aucun. Les établissements sans domaine étudiant connu ne changent pas.
### D-SOC-03 · 28/11 01h15 · Nassim (social)
**Décision** : un avis ou une réponse n'est masqué automatiquement qu'au 3e signalement d'étudiants vérifiés de l'établissement. Les signalements des autres membres arrivent quand même dans la file de modération, sans masquer. Pour les questions et les messages (Canal, messages privés), 3 signalements de membres suffisent toujours.
**Pourquoi** : remarque d'Edouard sur la #109. Sans cette règle, trois comptes Gmail créés par le personnel d'une école suffiraient à cacher un avis négatif d'un étudiant, ce qui contredit notre argument d'indépendance.
**Impact** : social (migration `20261128021000_social_ajustements`). Front, data, reco : aucun.

### D-SOC-04 · 28/11 01h35 · Nassim (social)
**Décision** : une demande de contact adressée à un étudiant vérifié de moins de 18 ans est enregistrée sans erreur, mais ne lui est jamais montrée. Le candidat la voit « en attente », comme face à quelqu'un qui ne répond pas ; elle compte dans son quota de 2 et il peut la retirer.
**Pourquoi** : remarque d'Edouard sur la #111. Le badge « vérifié » est public ; un refus visible (« cette personne ne peut pas recevoir de demande ») révélait qu'un étudiant vérifié (un L1 de 17 ans) est mineur. Hors quota, le quota l'aurait révélé aussi.
**Impact** : social (migration `20261128021000_social_ajustements`). Front, data, reco : aucun.
### D-SOC-05 · 28/11 01h50 · Nassim (social)
**Décision** : en plus de l'adresse e-mail, un étudiant vérifié déclare sur son profil sa formation dans son école (quelle licence, quel master), son niveau et sa promo. Ils s'affichent dans son badge quand il écrit dans le Canal, répond à une question ou donne un avis. Formation et niveau sont affichés par défaut, la **promo aussi** dès qu'elle est renseignée (la conception la cachait par défaut) ; chacun peut masquer chaque élément. Contrat C6 en v2.1.
**Pourquoi** : un candidat doit savoir à qui il parle (« M1 du master de stat » plutôt que « étudiant de Rennes ») pour juger une réponse ou un avis.
**Impact** : front (badges plus longs ; `CurrentUser.affiliations` expose `level` et `promoYear`, Q-SOC-09), reco (peut lire le niveau déclaré), social (PR #135). Data : aucun.

### D-SOC-06 · 28/11 04h · Nassim (social)
**Décision** : la FAQ de chaque fiche est remplie d'office de **questions préécrites**, choisies selon les formations de l'établissement : d'abord un tronc commun (logement et accès, vie sur place), propre au genre d'établissement (université, école, lycée), puis un onglet par type de formation présent (prépa, BTS, BUT, licence, PASS et L.AS, master, ingénieur, commerce, Sciences Po, art et architecture, paramédical et social, autres formations). Seuls les étudiants vérifiés de l'établissement y répondent, une réponse chacun ; une question reste « en attente » tant que personne n'a répondu. Quand la base a le chiffre officiel (places, taux d'accès, apprentissage, insertion), il s'affiche sous la question. L'**onglet Questions-Réponses disparaît** : l'espace Social ne garde que FAQ et Canal, et les questions libres des élèves passent dans un onglet « Questions des élèves » de la FAQ (tri par « j'aime », bloc « À toi de répondre » pour un vérifié). L'épinglage en FAQ par un modérateur est supprimé. Liste : [social/faq-modeles.md](../equipe/social/faq-modeles.md).
**Pourquoi** : chacun des 5 890 établissements a tout de suite une FAQ utile au lieu d'un espace vide (D-FRT-07) ; répondre à une question écrite est plus facile que d'en inventer une ; les mêmes questions pour tous les établissements d'un type permettent de les comparer.
**Impact** : social (migration, page Social, `demo.sql`, PR à venir) ; front (sous-onglets de l'espace Social, liens vers l'ancien onglet Questions, scénario de la vidéo) ; data (relecture des règles qui reconnaissent un type par son intitulé). Reco : aucun.

### D-SOC-07 · 28/11 04h · Nassim (social)
**Décision** : chaque membre a un **profil public** (`/membres/[id]`) qui montre uniquement son avatar, son pseudo et son badge de cursus (établissement, formation, niveau, promo, selon ses réglages), avec un bouton « Envoyer un message privé » quand les règles de D-SOC-02 le permettent. Le pseudo devient cliquable partout (réponses, Canal, avis). Aucun nom réel. Les infos facultatives du profil (niveau actuel, ville, domaines, présentation, PR #110) restent visibles par leur seul propriétaire.
**Pourquoi** : on ne trouvait pas comment écrire à quelqu'un qui a répondu ; l'identité reste un pseudonyme parce que la vérification ne prouve que le domaine de l'adresse, et que des élèves de 17 ans utilisent l'appli.
**Impact** : social (page, composant du pseudo, vue `public_profiles` inchangée) ; front (route dans C9, PR #110 corrigée en ce sens). Data, reco : aucun.

### D-SOC-08 · 28/11 04h · Nassim (social)
**Décision** : 2 nouvelles demandes de message privé au plus par 7 jours glissants, en plus de la limite de 2 demandes en attente (D-SOC-02).
**Pourquoi** : pousser les échanges dans le Canal et la FAQ, où ils servent à tous, et garder le privé pour ce qui ne peut pas se dire en public.
**Impact** : social (migration de la règle des demandes, message clair dans l'appli). Autres : aucun.

### D-SOC-09 · 28/11 05h50 · Nassim (social)
**Décision** : une **page par formation** (`/formations/[id]`, C2 `programs.id`), construite par social dans `web/src/app/(social)/`, qui change selon le type de formation (fiche par type, idée B de [data/proposition-resultats-utiles.md](../equipe/data/proposition-resultats-utiles.md)). On y arrive en cliquant sur une formation, dans l'onglet Formations de la fiche ou dans la recherche. Elle réunit des **statistiques** :
- les faits de la base, avec leur source et leur année : places, candidats, taux d'accès, apprentissage, insertion (C2), puis les faits que data chargera (internat, classes étoilées, coût, reconnaissance du diplôme…) ;
- **« Où vont les anciens »** (idée D1 de data) : un étudiant vérifié dans son école actuelle déclare sa formation précédente, choisie dans la base, avec l'année de sortie, et la page de cette formation affiche « selon N étudiants vérifiés : 4 à l'ENSAI, 3 à Centrale Nantes, 5 ailleurs ». Dans l'autre sens, la page d'une formation d'arrivée dit d'où viennent ses étudiants ;
- les **chiffres des étudiants** (idée D2) : quelques questions factuelles selon le type (heures de travail, colles, coût réel, prix de l'internat, taille des TD…), dont on affiche la médiane ou la répartition.

La formation précédente et les questions factuelles se remplissent **dans « Mon cursus »**, en même temps que la formation actuelle. Une paire origine → arrivée ou un chiffre ne s'affiche qu'à partir de **3 étudiants distincts** (seuil de C8) ; en dessous, la paire va dans « ailleurs ». Texte : « selon N étudiants vérifiés », jamais un taux officiel ni un classement. L'arrivée est vérifiée par l'e-mail de l'école ; l'origine et les chiffres sont déclarés, signalables et modérés.
**Pourquoi** : il n'existe aucune page pour une formation précise (la MPSI d'un lycée donné). Les résultats aux concours des prépas et le devenir des diplômés de BUT ou de licence sont introuvables en données ouvertes : les étudiants vérifiés les connaissent. « Où vont les anciens » marche même pour les prépas et les BTS de lycée, dont personne ne peut être vérifié, puisque c'est l'école d'arrivée qui l'est.
**Impact** : social (page, « Mon cursus », migration, agrégats) ; front (liens de l'onglet Formations et de la recherche vers la page, route dans C9 : Q-SOC-10) ; data (faits par type, contrat à écrire : Q-SOC-11) ; reco (peut lier ses résultats à la page).
### D-DAT-07 · 28/11 06h30 · Edouard (data)
**Décision** : C2 v1.4 ajoute à `programs` les colonnes de 4 filtres (diplôme reconnu par l'État, coût par an, internat, classe étoilée). Chaque filtre ne vaut que pour certains types de formation : la reconnaissance et le coût pour les écoles hors Parcoursup (cinéma, art, commerce, privées), l'internat pour les prépas, les BTS en lycée et les écoles qui en ont un, la classe étoilée pour les prépas. Le coût par an n'est jamais calculé : seulement écrit par l'ONISEP.
**Pourquoi** : demande de front, après la proposition « résultats utiles » : un filtre retire vraiment des formations, un curseur les réordonnait à peine. Choix d'Edouard : un filtre adapté au type de formation (« la reconnaissance et le coût, c'est cool pour le cinéma, pas pour une prépa »). 1 332 formations hors Parcoursup ne délivrent qu'un certificat d'école, dont 56 en cinéma, audiovisuel ou animation, parfois à plus de 20 000 €.
**Impact** : front (filtres de `/resultats` et de la recherche), reco (peut s'en servir). Social : aucun.
### D-DAT-06 · 28/11 03h30 · Edouard (data)
**Décision** : C2 v1.3 ajoute à `programs` le profil des admis néo-bacheliers de Parcoursup (`admitted_new_bac` et 5 pourcentages : mention Très bien, Très bien avec félicitations, bac général, technologique, professionnel), en colonnes plutôt que dans une table à part. Les licences conseillées des masters (Q-REC-14) ne sont pas chargées.
**Pourquoi** : demande de reco (Q-REC-13) pour comparer les prépas d'une même filière et remplacer la règle écrite des prérequis du bac par des chiffres. Colonnes, comme le préférait reco : même source et même ligne que `access_rate`, une valeur par formation. Q-REC-14 écartée : la source (« Trouver mon master », 2019 à 2021) ne couvre que 25 % des masters et rien pour le master de la démo.
**Complément (28/11 06h)** : la filière Parcoursup (`parcoursup_track`), pour que social reconnaisse les L.AS, les IFSI et le travail social sans deviner par l'intitulé.
**Complément (28/11 05h30)** : la même migration ajoute l'internat des prépas (candidats et admis en internat), le recrutement (même académie, même lycée, boursiers) et la part de filles, pour la fiche prépa de la proposition « résultats utiles » ; même source, même ligne.
**Impact** : reco (T-REC-28), front (peut afficher « X % de mentions Très bien parmi les admis », « 63 internes sur 144 admis »). Social : aucun.

### D-SOC-10 · 28/11 07h50 · Nassim (social)
**Décision** : le niveau actuel, les domaines d'intérêt et la présentation ne sont plus privés. Un membre connecté les voit sur le profil public `/membres/[id]` d'un autre membre, avec son pseudo, son avatar (photo comprise) et son badge. Un visiteur sans compte voit seulement le pseudo, l'avatar et le badge. Pour un compte de moins de 18 ans, ces trois infos ne sont jamais montrées aux autres, sans dire pourquoi. Remplace la phrase de D-SOC-07 « les infos facultatives restent visibles par leur seul propriétaire ».
**Pourquoi** : choix de Nassim. Un profil réduit au pseudo et au badge ne dit rien de la personne à qui on veut écrire. La règle des comptes (D-EQ-05) et la protection des 17 ans (photo déjà réservée aux majeurs, D-SOC-04) restent tenues.
**Impact** : social (fonction `member_infos`, page `/membres/[id]`, carte de `/profil` : « Ce que voient les membres connectés »), contrat C6 v3.2. Front, data, reco : aucun.

### D-FRT-07 · 28/11 1h · Milyan (front, garde de `main`)
**Décision** : produit d'abord. On construit une application qui marche pour n'importe quel élève, établissement ou formation du catalogue, et pas un parcours préparé pour le jury. Une fonctionnalité est finie quand elle marche sur les vraies données et dans les cas courants (aucun résultat, aucun avis, visiteur sans compte, téléphone). La vidéo du pitch est tournée sur ce produit ; son scénario devient une annexe (`docs/equipe/front/scenario-demo.md`). `00-VISION.md` est mis à jour en ce sens.
**Pourquoi** : choix de Milyan. Tout optimiser pour un seul parcours (le master de Rennes, Léa et Hugo) donne une application qui casse dès qu'on sort du script, et ce qu'on montre au jury doit être le vrai produit.
**Impact** : tous. Le contenu de démonstration reste utile pour que les espaces ne soient pas vides, toujours marqué « Exemple ». Planning (J3, J4) à ajuster par Nassim : la répétition et le tournage restent, mais les dernières heures servent d'abord à fiabiliser les pages sur tout le catalogue.

### D-REC-03 · 28/11 0h20 · theauclt (reco)
**Décision** : reco fournit `<SimilarFormations programId>` (C5 v1.3), rattaché à **une formation** et non à l'établissement entier comme dans la proposition de front. Sur la fiche, front l'affiche à la fin de l'onglet Formations quand une formation est mise en avant (`?formation=`). Il montre 6 formations au plus, dans d'autres établissements : d'abord la même formation ailleurs, puis les plus proches par leurs sous-domaines ONISEP en commun, au même niveau. La vitrine `@/features/reco` s'importe désormais côté serveur seulement, comme celle de social.
**Pourquoi** : une université couvre toutes les disciplines, donc des formations « proches de l'établissement » ne voudraient rien dire. L'élève qui arrive des résultats ou de la recherche regarde une formation précise, et c'est d'elle qu'il veut des alternatives. Les étiquettes ONISEP sont déjà en base et sourcées : aucun LLM, aucun chiffre inventé.
**Impact** : front (insérer une ligne dans `OngletFormations`, importer depuis un composant serveur) ; data et social : aucun.

### D-REC-04 · 28/11 06h20 · theauclt (reco)
**Décision** : la sélectivité ne compte plus dans le classement de la reco. Le taux d'accès reste affiché comme un fait. Une formation proposée par plusieurs établissements devient une **carte de filière** : aucun établissement en tête, la fourchette des taux d'accès, et la liste de tous les établissements rangés par ville. Les candidats ne sont plus lus du plus sélectif au moins sélectif (les plus demandés d'abord, toutes les prépas). Quand l'élève dit une voie (« prépa »), les formations des autres voies passent derrière à adéquation égale.
**Pourquoi** : test « pilote + prépa » d'Edouard : les MPSI, MP2I et PCSI de Louis-le-Grand en tête (4 à 7 % d'accès), la sélectivité faisant 40 % du score (proposition « résultats utiles » de data, idée A). On ne juge ni l'élève ni les établissements sur leur sélectivité ; c'est aussi le recadrage de Milyan (classements non biaisés). Remplace le choix du 27/11 « plus sélective = meilleur, critère prioritaire ».
**Impact** : reco (moteur et `/resultats`, PR #176). Évaluation : 26/52 dans le top 10 (29 avant), 42/52 dans la liste (43 avant) ; « pilote + prépa » : MPSI, PCSI, PTSI, MP2I en tête. Contrat C5 : types inchangés, poids par défaut de `selectivity` à 0, `otherLocations` rangés par ville. Front, data, social : rien à changer ; les faits de C2 v1.3 (profil des admis, internat) serviront à l'affichage, jamais au classement.

### D-REC-05 · 28/11 10h30 · theauclt (reco)
**Décision** : au questionnaire, un étudiant en bac + 1 ou bac + 2 dit quelle formation il suit (licence, prépa, santé, BTS ou BUT, autre) et s'il veut continuer ou se réorienter. Continuer : formations accessibles après un bac + 2 (licences pro, écoles d'ingénieurs), sans l'écran « après le bac ». Se réorienter : parcours post-bac, écran des voies retitré « Vers quel type de formation veux-tu te réorienter ? ».
**Pourquoi** : signalé par Théau. « Bac+1 » et « Bac+2 » voulaient dire « je me réoriente », alors que la plupart sont en L2, en prépa, en santé ou en BTS ou BUT et veulent continuer. La base a de quoi leur répondre : 922 formations recrutent après un bac + 2.
**Impact** : reco (questionnaire, moteur, PR #205), contrat C5 v1.5 (deux champs facultatifs, rien ne casse). Front, data, social : aucun.

### D-REC-06 · 28/11 11h45 · theauclt (reco)
**Décision** : `/resultats` a des filtres qui retirent des formations (public, alternance, diplôme reconnu par l'État, internat, classe étoilée, coût maximal), au-dessus des curseurs, qui restent. Un filtre n'apparaît que s'il change la liste ; une carte de filière reste si un de ses établissements passe.
**Pourquoi** : proposition « résultats utiles » d'Edouard (D-DAT-07) : un curseur réordonne, un filtre retire. Choix de Théau. Les curseurs restent parce que la vidéo de démo en bouge un.
**Impact** : reco (PR #217), contrat C5 v1.6 (champ facultatif `filters`, rien ne casse). Front, data, social : aucun.

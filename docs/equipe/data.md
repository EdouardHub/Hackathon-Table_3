# Rôle : data (données)

- **Responsable** : Edouard (@EdouardHub) · **Préfixe** : DAT
- **Dossiers possédés** : `data/`, `supabase/seed/`, migrations `supabase/migrations/*_data_*`
- **Renfort désigné** : reco (@theauclt)
- **Dernière mise à jour** : 27/11 20h35 (session 2 : insertion chargée sur dev, logos et photos en relecture)

*Seul le responsable modifie ce fichier. Les autres le lisent ; leurs questions vont dans leur propre fichier, adressées `→ data`.*

## Mission
Construire le référentiel le plus complet possible des établissements et des formations, et le charger dans la base pour qu'il serve de socle à reco, social et front. « Aucun établissement oublié » doit se **mesurer** : on affiche un taux de couverture par rapport à une liste officielle.
Une force voulue de l'application : **ne pas oublier les formations discrètes** (par exemple le cinéma après le bac, l'art, l'artisanat, les écoles privées absentes de Parcoursup), pas seulement les grandes filières.

## Périmètre
**Je fais** : téléchargement et nettoyage des sources, dédoublonnage, identifiants internes stables, chargement dans Supabase, remplissage de la taxonomie (avec reco), table des domaines e-mail, mesure de couverture, documentation des sources et licences, données de démo du référentiel.
**Je ne fais pas** : la logique de recommandation (reco), les pages (front), les comptes et les canaux (social).

## Je fournis
| Contrat | À qui | Pour quand | Statut |
|---|---|---|---|
| C1 Établissement | reco, social, front | J0 | implémenté, sur dev ; v1 écrite dans `02-CONTRATS.md` (PR #34, relecture d'un consommateur attendue) |
| C2 Formation | reco, front, social | J0 | implémenté, sur dev (Parcoursup + Mon Master + ONISEP) ; v1 dans la PR #34 |
| C4 Domaines e-mail → établissement | social | J1 | implémenté, sur dev (880 domaines, `institution_for_email`) ; v1 dans la PR #34 |
| C3 Taxonomie, remplissage | reco, front | J2 | **chargé sur dev** (27/11 19h10) : migration `20261127183000_reco_taxonomie.sql` (PR #40, approuvée par reco) ; 152 étiquettes ONISEP, 110 848 liens sur 27 512 formations (98 % des prépas) |
| Mon Master | reco | J2 | fait : 7 467 masters sur dev, 90 % avec leurs domaines ONISEP |
| Projet Supabase « dev » | tous | J0 | `hackathon-table3-dev` (Paris, id `wtsdmczgzqfrnnatzrbc`) ; invitations des 3 autres à vérifier |

## J'ai besoin de
| De qui | Quoi | Pour quand | Statut |
|---|---|---|---|
| reco | Relecture de la migration C3 (`tags`, `program_tags`) écrite par data d'après sa proposition | J2 | fait : approuvée par reco (PR #40, fusionnée) ; poids uniforme 1 gardé, reco pondère au calcul |
| reco | Validation des étiquettes `data/sorties/tags.csv` ; ajout de `spe.*` et `met.*` par reco | J2 | fait : reco s'en sert (`web/src/features/reco/taxonomy-onisep.ts`) et ajoute 13 `spe.*` et 16 `met.*` (source `manual`, jamais purgées par `--sync`) |
| reco | Script d'étiquetage LLM pour les formations sans étiquette ONISEP, dans `data/enrichissement/` | après J2 | facultatif |
| un consommateur (reco, social ou front) | Relecture de la PR #34 (C1, C2, C4 v1 dans `02-CONTRATS.md`) | J2 | fait : approuvée par social, fusionnée |
| reco, social, front | Choix de l'établissement et du master du scénario de démo | J2 | proposition de data : `mm-1701347rrjgm` (Université de Rennes) |

## État
**Fait** :
- Cadrage du rôle ; `main` protégée (ruleset « Protection de main » : PR obligatoire, squash, **CI « lint, typage, build » obligatoire**) ; projet Supabase dev créé.
- Migration `20261127164000_data_referentiel.sql` appliquée sur dev (tables C1, C2, C4, RLS en lecture publique, `institution_for_email`).
- Référentiel France entière chargé sur dev (27/11 18h) : **5 861 établissements, 30 242 formations** (14 252 Parcoursup 2025 + 7 467 masters Mon Master 2026 + 8 523 ONISEP hors Parcoursup), **880 domaines e-mail**, environ 850 composantes (IUT, UFR) rattachées à leur université par `parent_id`.
- Couverture : liste du ministère 245/245 présents, 222/245 avec des formations (91 %) ; par domaine ONISEP, Parcoursup seul → nous : arts 29 % → 98 %, information-communication et audiovisuel 31 % → 93 %, santé et social 52 % → 91 % ; tous les domaines entre 84 % et 98 % (`data/sorties/couverture_domaines.csv`). Page du pitch (graphique par domaine) : artifact privé d'Edouard, « Aucune formation oubliée ».
- Relectures pour social : PR #20 approuvée (fusionnée), PR #27 approuvée après la correction `program_id … on delete set null`.

**En cours** : logos et photos (`institution_media`, C1 v1.1) : construits et testés en local, PR en relecture par front ; puis `db push` et rechargement.

**Bloqué** : —

**Pour reprendre** (lire avant toute action) :
- **Reconstruire et recharger** (depuis la racine du dépôt, environ 1 minute) :
  ```bash
  python3 data/referentiel.py                                        # télécharge (cache data/cache/), construit, affiche la couverture
  uv run --project data data/load.py data/cache/referentiel --sync   # upsert sur dev + retrait des lignes périmées, en une transaction
  ```
  `--sync` est refusé avec l'échantillon. Un second `--sync` doit afficher 0 ligne périmée (la construction est reproductible). Si une table d'un autre rôle pointe vers un établissement à retirer, la base refuse et rien n'est modifié.
- **Secret** : `data/.env` contient `DATABASE_URL` (connexion « Session pooler » ; le mot de passe est gardé par Edouard). Ce fichier n'existe que sur le Mac d'Edouard. **Ne jamais en afficher le contenu** : pour le vérifier, `grep -c '^DATABASE_URL=' data/.env` suffit.
- **Vérifier la base sans secret** : connecteur Supabase, projet `wtsdmczgzqfrnnatzrbc` (requêtes `select` seulement).
- **CLI Supabase** : `npx supabase …` (Homebrew refuse de l'installer : Command Line Tools trop anciens) ; `db push` vise la base locale par défaut, il faut `--remote`.
- **Hook de garde** : depuis `main`, toute commande qui contient un envoi Git est bloquée, même la suppression d'une branche, et même si les mots n'apparaissent que dans un texte ; créer d'abord la branche `data/…` dans une commande séparée.
- **Questions reçues déjà répondues** (réponses dans le Journal, c'est à leurs auteurs de cocher ; le hook peut encore les afficher) : Q-FRT-01, Q-FRT-02, Q-REC-01, Q-REC-03, Q-REC-04, Q-REC-05, Q-SOC-05. Q-FRT-07 et Q-SOC-03 : tranchées par D-EQ-05, data d'accord.
- **Prochaine action conseillée** : T-DAT-13 (insertion InserSup, format accepté par reco : Q-DAT-04) ; rapprochement déjà testé : 5 261 masters sur 7 467 ont un taux d'emploi à 18 mois (UAI + mention, jeu `fr-esr-insersup` filtré sur `genre`, `nationalite`, `regime_inscription` = « ensemble » et `obtention_diplome` = « diplômé »). Prendre la promotion la plus récente qui a un chiffre. Puis T-DAT-17 (diplômes d'ingénieur).
- **Tester sans toucher à dev** : Postgres 17 de Homebrew (`/opt/homebrew/opt/postgresql@17/bin`) ; `initdb` dans le dossier temporaire, démarrage avec `LC_ALL=fr_FR.UTF-8` et `-c listen_addresses=localhost -c unix_socket_directories=''` (le chemin du dossier temporaire est trop long pour une socket) ; créer les rôles `anon` et `authenticated`, appliquer les migrations, puis `DATABASE_URL=postgresql://postgres@localhost:<port>/postgres uv run --project data data/load.py …` (la variable d'environnement passe avant `data/.env`). Le dossier chargé doit être dans le dépôt (`data/cache/…`).

## Prochaines tâches
- [x] T-DAT-01 · Lancer `demarrage` (entretien de cadrage)
- [x] T-DAT-02 · Lancer `bash scripts/proteger-main.sh` ; CI « lint, typage, build » rendue obligatoire sur `main` (demande de front)
- [x] T-DAT-03 · Créer le projet Supabase dev · à vérifier par Edouard : les 3 autres sont invités dans l'organisation (Organization → Team)
- [x] T-DAT-04 · C1, C2 et C4 v1 dans `02-CONTRATS.md` : PR #34 approuvée par social, fusionnée
- [x] T-DAT-05 · Échantillon versionné en vraies données (`data/echantillon.py` → `supabase/seed/`, 73 établissements, 121 formations)
- [x] T-DAT-06 · Migration `20261127164000_data_referentiel.sql` (appliquée sur dev)
- [x] T-DAT-07 · Parcoursup France entière (`data/referentiel.py`) et Mon Master 2026 (`data/monmaster.py`), chargés sur dev
- [x] T-DAT-08 · ONISEP (`data/onisep.py`) : formations hors Parcoursup, université de rattachement, types d'établissement, domaines
- [x] T-DAT-11 · Étiquettes C3 chargées sur dev (27/11 19h10) : migration écrite par data avec l'accord de reco, approuvée par reco (PR #40), appliquée par `npx supabase db push --remote=<url> --yes` ; `load.py` charge `tags` et `program_tags` (une étiquette n'est jamais supprimée : obsolète ; seuls les liens `onisep` sont purgés)
- [x] T-DAT-13 · Insertion après le master chargée sur dev (27/11 20h10) : `program_outcomes` (InserSup 2026), 5 261 masters, C2 v1.1 + D-DAT-02 (PR #60 et #61, approuvées par reco) ; front l'affiche sur la fiche
- [x] T-DAT-14 · Rapprochement Parcoursup ↔ ONISEP : le vrai trou était les prépas (16 % étiquetées, l'ONISEP décrit chaque classe de 1re et 2e année) → 98 % par la filière dans le même lycée ; BUT reliés à toutes leurs fiches de parcours. Couverture par domaine : 75 % à 97 % partout (sciences 40 → 83 %, histoire-psycho-socio 35 → 93 %, lettres 45 → 87 %). Aucune formation ajoutée ni retirée ; liens 102 217 → 110 848
- [ ] T-DAT-18 · Logos et photos des établissements (`data/medias.py`, table `institution_media`, C1 v1.1, D-DAT-03) : 185 logos + 637 hérités, 535 photos, Wikidata + Commons ; reste : relecture de front, fusion, `db push`, rechargement, affichage par front
- [ ] T-DAT-17 · Diplômes d'ingénieur (18 % reliés à l'ONISEP) et diplômes d'école (52 %) : intitulés Parcoursup trop génériques (« Formation d'ingénieur Bac + 5 »), à relier par l'établissement plutôt que par les mots
- [ ] T-DAT-15 · Métiers ONISEP (`met.*`, jeu Idéo-Métiers) pour reco, si reco les veut
- [x] T-DAT-16 · Mentions Mon Master sans accents : les 29 mentions sans fiche ONISEP (1 051 masters) prennent l'orthographe de « Trouver mon master » (19) ou une table manuelle (10, surtout M2E 2026) ; première lettre en majuscule ; parcours qui répète la mention retiré (895). Restent 395 parcours sans accents, texte saisi par les établissements, laissé tel quel
- [x] T-DAT-10 · Couverture pour le pitch : graphique par domaine (Parcoursup seul contre notre base) et trois chiffres clés, page publiée ; pas dans l'appli (choix d'Edouard)
- [ ] T-DAT-09 · Domaines e-mail de la démo : vérifier le domaine réel des adresses de l'équipe (`@eleve.ensai.fr` déjà reconnu)
- [ ] T-DAT-12 · Couche mondiale ROR (nom, pays, ville, site web), après J2

## Pistes de départ (propositions à discuter pendant le cadrage)
- **Identifiants** : un identifiant interne stable, plus une table de correspondance vers les identifiants externes (UAI, ROR, code Parcoursup…). Social rattache les canaux à cet identifiant : il ne doit jamais changer.
- **Couches** : établissements du monde entier (nom, pays, site web) via ROR ou OpenAlex ; formations détaillées pour la France via Parcoursup et Mon Master.
- **Traçabilité** : chaque ligne garde sa source, sa date d'import et sa licence.
- **Couverture** : comparer avec une liste officielle (par exemple l'annuaire des établissements de l'enseignement supérieur) et afficher le taux.
- **Enrichissement** : matières et débouchés par formation, à partir de données existantes (ONISEP, à vérifier) et/ou d'une extraction par LLM hors ligne, en binôme avec reco.
- **Sources repérées le 26/11** (résumés de recherche, jeux de données ni téléchargés ni testés) :
  - ROR, registre mondial d'organisations de recherche, CC0 : https://ror.org/
  - OpenAlex, institutions, API gratuite, CC0 : https://developers.openalex.org/
  - Parcoursup, jeu annuel, Licence Ouverte : https://data.enseignementsup-recherche.gouv.fr/
  - Mon Master, sur le même portail
  - Cartographie des formations Parcoursup : https://www.data.gouv.fr/datasets/cartographie-des-formations-parcoursup-1/informations
  - College Scorecard (États-Unis) : https://collegescorecard.ed.gov/data/api-documentation/
  - À vérifier : Hipolabs university-domains-list (domaines web, utile pour C4), Discover Uni (Royaume-Uni), WHED (conditions de réutilisation inconnues), ONISEP (open data formations et métiers).

## Choix techniques locaux
| Sujet | Choix | Raison |
|---|---|---|
| Périmètre | France détaillée d'abord (formations, statistiques), liste mondiale simple via ROR (CC0) après J2 | Le parcours de démo est sur la France (00-VISION) ; la couche mondiale est un import peu coûteux qui peut attendre |
| Identifiant d'établissement (C1) | Texte tiré de l'identifiant officiel : `uai-<UAI en minuscules>` en France, `ror-<identifiant ROR>` ailleurs. Figé une fois publié, jamais réutilisé. Les autres identifiants (ROR, SIRET, Wikidata, Paysage, ONISEP) vont dans une table de correspondance | Lisible dans les URL et les journaux, identique à chaque relance du pipeline, et social y rattache les canaux |
| Granularité | Une ligne par lieu de formation (l'UAI que donnent Parcoursup, Mon Master ou l'ONISEP : IUT, UFR, école, lycée pour les BTS et prépas), avec un `parent_id` facultatif vers la maison mère (université) | Fiches et canaux précis ; social peut regrouper par maison mère ; un domaine e-mail posé sur l'université peut valoir pour ses composantes |
| Couverture | Établissements : part de la liste du ministère « Principaux établissements d'enseignement supérieur » (nom exact du jeu à vérifier). Formations : part du catalogue ONISEP retrouvée dans la base, détaillée par domaine | Un taux facile à expliquer au jury ; le détail par domaine montre que les filières discrètes sont couvertes elles aussi |
| Sources des formations | Parcoursup et Mon Master (statistiques d'admission) + ONISEP (catalogue large, y compris hors Parcoursup ; licence ODbL : « Source : Onisep » à afficher) | Parcoursup seul oublie les écoles privées et beaucoup de formations artistiques ou techniques |
| Enrichissement (matières, débouchés) | ONISEP d'abord, accepté par reco le 27/11 15h. La taxonomie C3 de reco reprend les domaines, sous-domaines et métiers de l'ONISEP (champ `code_onisep`) ; data pose ces étiquettes sur les formations. Le script LLM de reco (`data/enrichissement/`) ne traite que les formations restées sans étiquette. Sortie commune `program_tags(program_id, tag_id, weight, source)` ; chaque étiquette garde sa source (`onisep`, `llm:<modèle>`, `manuel`) | La plupart des étiquettes viennent d'une source officielle : défendable face à la règle « le LLM n'invente jamais » |
| Doublons | Identifiants officiels d'abord (UAI ↔ ROR via Wikidata ou Paysage) ; ensuite nom normalisé + même ville (rapidfuzz), seulement signalé pour vérification ; jamais de fusion automatique sur le nom seul ; un id fusionné reste valide comme alias | Une fusion ratée casse un canal ; une fusion manquée est seulement un doublon visible |
| Pipeline (tel que construit) | `data/commun.py` (téléchargement avec cache, règles C1/C2/C4) ; `data/echantillon.py` (maquette) ; `data/referentiel.py` = Parcoursup + liste du ministère → `monmaster.py` → `onisep.py` ; `data/load.py` (upsert psycopg, `--sync`). Bibliothèque standard sauf `load.py` (psycopg, environnement `uv`) | Une commande reconstruit tout ; reproductible (départage stable) ; chaque étape documentée dans `data/README.md` |
| Fichiers | Téléchargements et référentiel complet dans `data/cache/` (ignoré par Git). Versionnés : scripts, maquette (`supabase/seed/`) et petites sorties (`data/sorties/`) | Les fichiers lourds se retéléchargent en quelques secondes |
| Secrets | `DATABASE_URL` (chaîne de connexion Postgres du projet dev) dans `data/.env`, ignoré par Git | Le chargement passe par une connexion directe, jamais par une clé dans le code |
| Démo | Pôle data/stats parfait (ENSAI, ENSAE, BUT Science des données, licences MIASHS et maths, Dauphine…) + au moins une filière discrète soignée (proposition : cinéma et audiovisuel après le bac, Q-DAT-03) | Le profil de démo « maths et data » doit tomber juste, et la filière discrète montre la force de la couverture |
| Insertion (T-DAT-13), hypothèse en attendant Q-DAT-04 | InserSup filtré sur les masters (diplômés, ensemble des genres, nationalités et régimes), relié aux masters par l'UAI de l'établissement et le libellé du diplôme ; table `program_outcomes` à part, migration `*_data_*`, contrat C2 v1.2 par la skill `contrat` | Si reco préfère des colonnes dans `programs`, seule la dernière étape change (le rapprochement reste le même) |
| Projet Supabase dev | `hackathon-table3-dev`, région eu-west-3 (Paris), organisation d'Edouard. URL et clés publiques transmises dans le canal privé de l'équipe, jamais dans Git | Critère J0 ; une seule base partagée pendant le hackathon |
| Projet « demo » (J4) | À décider. Si la démo se fait en local (avis de data et de reco, Q-REC-01), un nettoyage de la base dev peut suffire. Sinon : l'offre gratuite autorise 2 projets actifs par organisation (à vérifier) et l'organisation en a déjà 2 | Éviter une mauvaise surprise au moment du gel |

## Questions de cadrage (traitées par `demarrage`, noter la réponse puis cocher)
- [x] Périmètre : établissements du monde entier en liste simple et formations détaillées pour la France seulement, ou autre découpage ? · Réponse : oui (00-VISION) ; France d'abord, couche mondiale ROR après J2
- [x] Quelle source fait référence pour la liste des établissements français, et comment mesurer la couverture ? · Réponse : liste du ministère « Principaux établissements d'ESR » pour les établissements ; catalogue ONISEP par domaine pour les formations
- [x] Format de l'identifiant interne (texte lisible, UUID…) et identifiants externes à conserver ? · Réponse : `uai-…` / `ror-…`, figé une fois publié ; ROR, SIRET, Wikidata, Paysage, ONISEP dans une table de correspondance
- [x] Organisation du pipeline : un script par source ? Versionner les fichiers produits ou seulement les scripts ? Comment charger dans Supabase ? · Réponse : un script par source, puis build et load ; uv ; upsert psycopg ; on versionne les scripts et les petites sorties
- [x] Rapprochement des doublons entre sources (même établissement sous deux noms) : quelle règle ? · Réponse : identifiants officiels d'abord, rapprochement par nom seulement signalé, jamais fusionné automatiquement
- [x] Enrichissement en matières et débouchés : quelles données, et quelle part par LLM (avec reco) ? · Réponse : ONISEP d'abord, LLM pour les trous, source gardée par étiquette
- [x] Quels établissements doivent être parfaits pour le parcours de démo ? · Réponse : pôle data/stats autour de l'ENSAI, plus au moins une filière discrète (cinéma après le bac, par exemple)
- [x] Qui crée le projet Supabase (proposition : toi) ? · Réponse : Edouard, fait le 27/11 14h

## Questions aux autres
*Réponses données par data aux questions reçues : voir le Journal.*
*(Format : `- [ ] Q-DAT-01 → reco · 27/11 14h · question · Besoin pour : J0`)*
- [x] Q-DAT-01 → reco · 27/11 14h · Taxonomie C3 : peut-on partir des domaines et sous-domaines de l'ONISEP (déjà reliés aux formations et aux métiers), avec 2 ou 3 niveaux (domaine, matière, métier) ? Préférence de data : oui, parce que l'essentiel des étiquettes viendrait alors de l'ONISEP et pas du LLM · Besoin pour : point 0 · Réponse : oui, C3 part de l'ONISEP avec les identifiants stables de reco et un champ `code_onisep` ; LLM pour les trous (de reco, 27/11 15h)
- [x] Q-DAT-02 → social · 27/11 14h · C4 : une fonction SQL `institution_for_email(email)` fournie par data (elle renvoie l'établissement du domaine le plus long qui correspond, sous-domaines compris, ou null) te convient-elle ? Et un domaine posé sur une université vaut-il aussi pour ses composantes (IUT, UFR) ? Préférence de data : oui aux deux · Besoin pour : J0 · Réponse : oui aux deux ; social ne stocke que le domaine, jamais l'adresse (de social, `docs/equipe/social.md`, 27/11 16h)
- [x] Q-DAT-03 → tous · 27/11 14h · Ajoute-t-on au parcours de démo un 2e profil « formation discrète » (par exemple « j'aime filmer » → BTS audiovisuel, licence cinéma, écoles hors Parcoursup) pour montrer qu'aucune filière n'est oubliée ? Préférence de data : oui, en profil secondaire de la vidéo · Besoin pour : point 0 · Réponse : oui pour reco (2e profil dans la démo et l'évaluation, 27/11 15h) ; à confirmer par social et front au point 0
- [x] Q-DAT-04 → reco · 27/11 18h45 · Insertion après le master (T-DAT-13, pour ton critère `success`, resté null) : je peux charger InserSup (ministère, `fr-esr-insersup`, données 2026, Licence Ouverte) : part des diplômés en emploi salarié en France et part en emploi stable, à 12 et 18 mois, par établissement et diplôme ; null quand le ministère masque un petit effectif. Le chiffre porte parfois sur la discipline du master dans l'établissement plutôt que sur le master lui-même (colonne `scope`). Format proposé : une table à part `program_outcomes(program_id, months_after, employment_rate, stable_employment_rate, graduates, scope, source, license)` plutôt que des colonnes dans `programs`, parce qu'il y a plusieurs durées et que tous les masters n'auront pas de chiffre. Ce format te va-t-il, et quelle valeur prends-tu pour `success` ? Préférence de data : table à part, `success` = emploi salarié à 18 mois · Besoin pour : J2 · Réponse : oui, table à part `program_outcomes` ; `success` = `employment_rate` avec `months_after = 18` ; reco signale dans l'explication quand le chiffre porte sur la discipline (`scope`) (de reco, chat, noté dans `docs/equipe/reco.md` 27/11 20h15)
- [ ] Q-DAT-05 → front · 27/11 18h45 · Sur la fiche d'un master, veux-tu afficher l'insertion (« 87 % en emploi salarié 18 mois après le diplôme · Source : InserSup ») ? Elle viendrait de la table `program_outcomes` proposée à reco (Q-DAT-04), absente pour une partie des masters. Préférence de data : oui, une ligne sous le taux d'accès, avec la source et la mention « discipline » quand le chiffre ne porte pas sur le master seul · Besoin pour : J2

## Journal
*(Le plus récent en haut. Format : `- 27/11 16h · ce qui a été fait ou décidé`)*
- 27/11 21h · ENS (signalé par Edouard : un élève de prépa qui cherche « ENS » ne trouvait que Lyon) : ENS de la rue d'Ulm, de Rennes et Paris-Saclay ajoutées depuis les structures ONISEP avec leurs 30 masters ONISEP (PR #76, fusionnée, chargée) ; absentes de Parcoursup, de la liste du ministère et de Mon Master (masters rangés sous PSL et Paris-Saclay). PR #64 de social (avis, migration `…210000`) relue et approuvée : attention, elle est plus récente que la migration des logos (`…202000`), donc `db push --include-all` si elle passe d'abord. T-DAT-10 : graphique de couverture pour le pitch publié (choix d'Edouard : pitch d'abord, pas dans l'appli).
- 27/11 20h35 · Logos (demande d'Edouard, « à fond un moment ») : seule source dont la licence est connue = Wikimedia Commons via Wikidata. Correspondance par ROR, puis UAI, puis identifiant du ministère : 3 161 établissements reliés à Wikidata (contre 239). L'identifiant Wikidata du ministère pour Rennes désignait l'université d'avant 1969 ; la nouvelle (Q126050081) a un logo (domaine public, marque déposée). Résultat : 185 logos + 637 composantes qui reprennent celui de leur université, 535 photos ; licences CC BY-SA, CC BY, CC0, domaine public ; 3 fichiers sans auteur écartés. Test local : la contrainte d'URL refusait `thumb.wikimedia.org`, corrigée. Wikimedia limite le débit (429) : pause et reprises dans `medias.py`, tout en cache.
- 27/11 20h10 · Insertion chargée sur dev : PR #60 (C2 v1.1) et #61 approuvées par reco et fusionnées, migration `20261127194000_data_outcomes.sql` appliquée, 10 522 lignes ; la fiche de front l'affiche (« 45 % en emploi salarié en France 18 mois après le diplôme, dont 47 % en emploi stable »).
- 27/11 20h15 · Q-REC-09 (reco : 2 014 formations Parcoursup et 716 masters sans étiquette) : trois règles dans `onisep.py` (PR #65) : BUT comparés sans le nom du parcours (80 → 0), écoles d'ingénieurs reliées à leurs fiches d'un seul site (479 → 95), formations sans fiche → étiquettes de la même mention ailleurs, poids 0,8 (masters 716 → 8). Aucune formation ni aucun établissement touché. Logos des écoles : seule source libre = Wikidata (P154) : 125 établissements sur 5 861, pas l'Université de Rennes ; photos libres (P18) : 160 dont Rennes. Proposé : pas de logo (monogramme de front, argument d'indépendance) ; photos en bannière avec auteur et licence si front les affiche (question à Milyan, par Edouard).
- 27/11 19h50 · T-DAT-13 prête : `program_outcomes` construit (10 522 lignes, 12 et 18 mois, 5 261 masters), testé sur un Postgres local (deux `--sync`, contraintes, RLS, cascade). Attention de sens repérée : la part d'emplois stables d'InserSup se calcule parmi les diplômés en emploi salarié, elle peut dépasser le taux d'emploi (libellé précisé dans C2 v1.1). Front lit déjà la table (PR #56). Vue d'ensemble de l'équipe faite avec Edouard : tout le parcours de démo existe ; risques = histoire de démo non alignée (master chez social, lycéenne dans le scénario de front), planning non tenu depuis 16h, base « demo » de J4 à décider, envoi d'e-mails Supabase limité. Coupés : T-DAT-09 (domaines déjà testés), T-DAT-12, T-DAT-15, T-DAT-17.
- 27/11 19h10 · C3 chargée sur dev : PR #40 approuvée par reco puis fusionnée, migration appliquée par `supabase db push`, `load.py --sync` : 152 étiquettes, 110 848 liens, 0 ligne périmée. Sigles corrigés en place (« Université Rennes »). Reco à prévenir par Edouard (sa pondération et T-REC-19 en dépendent).
- 27/11 19h30 · T-DAT-14 (PR #51) : prépas étiquetées 16 % → 98 % (reliées par filière dans leur lycée), BUT reliés à tous leurs parcours ; couverture ONISEP entre 75 % et 97 % par domaine. T-DAT-16 (PR #43) : 1 051 masters aux mentions sans accents corrigés (« Trouver mon master » + 10 mentions à la main), majuscule initiale, parcours en double retiré ; rechargé sur dev.
- 27/11 19h · Réponse à Q-REC-08 (reco, taux d'accès à 0 % des masters), donnée par Edouard dans le chat : data garde les vrais chiffres de Mon Master (propositions ÷ candidats en phase principale), rien à null. Rien ne prouve qu'ils sont faux : le recrutement hors plateforme n'est déclaré que par 34 des 351 masters à 1 à 4 propositions. Ils sont seulement fragiles quand il y a moins de 5 propositions (510 masters, dont les 159 à 0 %). Reco atténue la sélectivité dans ces cas (nombre de propositions = `access_rate × applicants / 100`) ; pour 0 %, libellé « aucune proposition en phase principale » conseillé.
- 27/11 18h30 · Blocage croisé repéré avec reco : reco attendait la liste ONISEP (déjà sur `main`), data attendait la migration de reco. Choix d'Edouard : data écrit la migration C3 d'après la proposition de reco, et reco la relit. `tags.csv` et `program_tags.csv` remplacent les fichiers « brouillon ». Testé sur un Postgres local : deux `--sync` de suite sans ligne périmée ; une étiquette retirée passe obsolète puis redevient active ; un lien `llm:` survit au `--sync` ; contraintes de format, RLS et cascade vérifiées. Pour reco : les étiquettes ONISEP sont larges (23 pour le diplôme de l'ENSAI ; le master de démo reçoit aussi « Matières premières, fabrication, industries ») et toutes ont le poids 1.0. Sigles : UNIVRENNES, UNIROUEN, UNILEHAVRE remplacés par « Université Rennes », « Université Rouen », « Université Le Havre » (remarque de social sur la PR #34). PR #34 approuvée par social.
- 27/11 18h10 · Fin de session 1 : C1, C2, C4 v1 écrits dans `02-CONTRATS.md` avec D-DAT-01 (PR #34, relecteurs : reco, social, front) ; PR #27 de social approuvée après correction. Fichier de rôle remis à jour pour reprendre sans contexte (section « Pour reprendre »).
- 27/11 18h · Mon Master 2026 chargé sur dev : 7 467 masters (capacité, candidats, taux d'accès, alternance), rattachés à l'établissement porteur (dont le domaine e-mail sert à la vérification), 90 % reliés à une fiche master ONISEP. Total : 30 242 formations, 5 861 établissements, 880 domaines. Construction rendue reproductible (départage stable). Candidat pour la démo master : `mm-1701347rrjgm`, Université de Rennes, « Science des données, statistique et économétrie », 20 places, 15 % d'accès, domaine `univ-rennes.fr` reconnu.
- 27/11 18h · Réponse à Q-SOC-05 (social) : `parent_id` est rempli depuis le chargement ONISEP de 17h45 pour 190/197 IUT et 457/471 UFR ; `is_verified_for` de social s'en sert déjà. Relecture des PR de social : #20 approuvée ; #27 : correction demandée (`program_id … on delete set null` dans `affiliations` et `questions`, sinon `load.py --sync` échoue quand une formation disparaît).
- 27/11 18h · Pour reco (critère insertion, Q-REC-03) : le ministère publie l'insertion professionnelle après le master par établissement et discipline (`fr-esr-insertion_professionnelle-master`, Licence Ouverte). Pas encore chargé.
- 27/11 17h45 · ONISEP chargé sur dev : 22 776 formations (dont 8 524 hors Parcoursup : écoles d'art, de cinéma, privées…), 5 857 établissements, 854 rattachés à leur université, 879 domaines e-mail (sites ONISEP limités au supérieur identifié pour éviter les faux « vérifiés »). Brouillon C3 pour reco dans `data/sorties/tags_brouillon.csv`. Couverture par domaine : arts 23 % → 91 %, audiovisuel 23 % → 84 %. ENSAI et ENSAE : un doublon créé puis fusionné, l'id `ror-…` reste. `load.py --sync` retire les lignes périmées.
- 27/11 17h20 · France entière chargée sur dev : 4 123 établissements (dont les 245 de la liste du ministère, y compris les écoles hors Parcoursup comme La Fémis et Louis-Lumière), 14 252 formations Parcoursup 2025, 243 domaines e-mail. Couverture : 100 % de la liste du ministère présente, 74 % avec des formations. Code réorganisé : `data/commun.py` partagé par `echantillon.py` et `referentiel.py`. Pas de lien IUT → université dans Parcoursup : `parent_id` reste vide pour l'instant.
- 27/11 17h30 · T-DAT-05 : `data/echantillon.py` produit `supabase/seed/*.csv` en vraies données : 73 établissements, 121 formations Parcoursup 2025 (data/stats, MIASHS, maths en Bretagne et Île-de-France, cinéma et audiovisuel), 27 domaines e-mail, plus ENSAI et ENSAE prises dans ROR (absentes de Parcoursup et de la liste du ministère : premier exemple concret de trou de couverture). `data/load.py` charge en upsert. Testés ensemble sur un Postgres local avec la migration. Migration T-DAT-06 fusionnée (PR #18, relue par front).
- 27/11 16h45 · Migration C1/C2/C4 écrite d'après les propositions (colonnes identiques à celles que lit la fiche de front) : tables, contraintes, RLS en lecture publique, fonction `institution_for_email`. CI obligatoire sur main confirmée à front.
- 27/11 16h · Social accepte C1, C2 et C4 tels que proposés (Q-DAT-02 répondue). Signalé à social : le service d'e-mail par défaut de Supabase n'envoie qu'aux membres de l'organisation, avec peu d'envois par heure (à vérifier), donc à prévoir pour la vérification en direct avec des adresses ENSAI.
- 27/11 15h · Réponses de data aux questions reçues (c'est à leurs auteurs de les noter dans leur fichier) :
  - Q-FRT-01 (front) : les champs de la fiche sont couverts par C1/C2, sauf le logo (aucune source ouverte fiable). Échantillon C1/C2 en vraies données Parcoursup vers 16h, une fois les contrats validés au point 0.
  - Q-FRT-02 (front) : pas de déploiement Vercel ; la démo se fait en local (même avis que reco dans Q-REC-01).
  - Q-REC-01 (tous) : avis de data : démo en local, pas de déploiement.
  - Q-REC-03 (reco) : Parcoursup donne le type de diplôme, le public/privé (statut de l'établissement), l'apprentissage, la sélectivité et le taux d'accès. La durée se déduit du type de diplôme. Le niveau d'entrée vient de la source (Parcoursup = post-bac, Mon Master = master). L'insertion et la réussite ne sont pas dans Parcoursup : des jeux du ministère existent pour une partie des formations (à vérifier), pas avant J2. Noms de colonnes à vérifier sur les fichiers téléchargés.
  - Q-REC-04 (reco) : oui, Mon Master chargé pour J2.
  - Q-REC-05 (reco) : oui, script dans `data/enrichissement/`, pour les formations restées sans étiquette ONISEP. Data fournit en entrée la description ONISEP quand elle existe. Sortie à nommer `program_tags(program_id, tag_id, weight, source)`, en anglais comme le demande CLAUDE.md, au lieu de `formation_etiquette`. Data la charge dans la base.
- 27/11 14h · `demarrage` fait : cadrage noté, `main` protégée (ruleset actif), projet Supabase dev `hackathon-table3-dev` créé, propositions C1/C2/C4 dans `docs/equipe/data/contrats-proposition.md`, questions Q-DAT-01 à 03 posées.
- 27/11 12h · Fichier pré-rempli par Nassim lors de la mise en place du dépôt.

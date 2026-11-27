# Rôle : data (données)

- **Responsable** : Edouard (@EdouardHub) · **Préfixe** : DAT
- **Dossiers possédés** : `data/`, `supabase/seed/`, migrations `supabase/migrations/*_data_*`
- **Renfort désigné** : reco (@theauclt)
- **Dernière mise à jour** : 27/11 18h (Mon Master chargé sur dev)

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
| C1 Établissement | reco, social, front | proposition au point 0, maquette à J0 | proposé (note : [data/contrats-proposition.md](data/contrats-proposition.md)) |
| C2 Formation | reco, front | proposition au point 0, maquette à J0 | proposé (même note) |
| C3 Taxonomie, remplissage | reco, front | J1 | accord avec reco (27/11 15h) : étiquettes ONISEP d'abord (data), script LLM de reco pour les trous, sortie chargée dans `program_tags` |
| Mon Master | reco | J2 | fait : 7 467 masters sur dev, 90 % avec leurs domaines ONISEP |
| C4 Domaines e-mail → établissement | social | maquette à J1 | proposé (même note) |
| Projet Supabase « dev » | tous | J0 | créé le 27/11 14h (`hackathon-table3-dev`, Paris) ; invitations à envoyer |

## J'ai besoin de
| De qui | Quoi | Pour quand | Statut |
|---|---|---|---|
| reco | Définition de la taxonomie (C3) | point 0 | reçu : 3 niveaux `dom.*`, `mat.*`, `met.*` alignés sur l'ONISEP (champ `code_onisep`) + spécialités du bac `spe.*`, voir `docs/equipe/reco.md` |
| reco | Script d'étiquetage LLM pour les formations sans étiquette ONISEP, dans `data/enrichissement/` | J1 | en attente |
| front | Champs affichés sur la fiche établissement | point 0 | reçu : proposition de front (`docs/equipe/front/contrats-proposition.md`), couverte par C1/C2 |
| social | Format attendu pour C4 (sous-domaines, plusieurs domaines) | J0 | reçu : `institution_for_email` et composantes via `parent_id` acceptés (Q-DAT-02) ; C1, C2 et C4 conviennent à social |
| équipe | Un 2e profil de démo « formation discrète » | point 0 | accepté par reco (Q-DAT-03) ; avis de social et front à confirmer au point 0 |

## État
**Fait** : cadrage du rôle ; `main` protégée (ruleset « Protection de main » actif, fusion en squash uniquement, branches supprimées après fusion) ; projet Supabase dev créé ; propositions C1, C2 et C4 rédigées.
**En cours** : reporter C1, C2 et C4 dans `docs/commun/02-CONTRATS.md` (skill `contrat`). En attente : migration `tags` / `program_tags` de reco pour charger les 102 000 liens formation → étiquette ; correction `on delete set null` dans la PR #27 de social avant de l'approuver.
**Bloqué** : —
**Pour reprendre** : après le point 0, reporter C1, C2 et C4 dans `docs/commun/02-CONTRATS.md` (skill `contrat`), puis T-DAT-05 (maquette en vraies données).

## Prochaines tâches
- [x] T-DAT-01 · Lancer `demarrage` (entretien de cadrage)
- [x] T-DAT-02 · Lancer `bash scripts/proteger-main.sh` (tu es le seul admin du dépôt)
- [x] T-DAT-03 · Créer le projet Supabase dev · reste à faire à la main : inviter les 3 autres dans l'organisation Supabase (tableau de bord → Organization → Team) ; réinitialiser le mot de passe de la base (gardé par Edouard) ; `DATABASE_URL` via « Connect » → **Session pooler** (la connexion directe est en IPv6 seulement) ; avec social : URL de redirection `http://localhost:3000` et limites du service d'e-mail par défaut de Supabase (à vérifier)
- [ ] T-DAT-04 · Présenter C1, C2 et C4 au point 0, puis les écrire dans `02-CONTRATS.md` avec la skill `contrat`
- [x] T-DAT-05 · Maquette en vraies données : ~50 établissements et ~200 formations tirés de Parcoursup (pôle data/stats de la démo + quelques formations discrètes, par exemple l'audiovisuel), au format C1/C2, dans `supabase/seed/`
- [x] T-DAT-06 · Migration `supabase/migrations/<horodatage>_data_referentiel.sql` : tables C1, C2, C4, lecture publique (RLS), écriture par la clé service, fonction `institution_for_email`
- [x] T-DAT-07 · Pipeline Parcoursup et Mon Master, chargement par `data/load.py` · Mon Master 2026 fait (`data/monmaster.py`, 7 467 masters, chargé sur dev le 27/11 18h) ; Parcoursup France entière fait (`data/referentiel.py`, 14 252 formations, chargé sur dev le 27/11 17h20) ; Mon Master promis à reco pour J2
- [x] T-DAT-08 · Import ONISEP : formations hors Parcoursup (écoles privées, art, audiovisuel…), domaines et métiers · 8 524 formations ajoutées, université de rattachement, chargé sur dev le 27/11 17h45 ; métiers pas encore utilisés
- [ ] T-DAT-09 · C4 : domaines e-mail (liste Hipolabs + saisie à la main des établissements de la démo, dont les adresses ENSAI réelles de l'équipe)
- [ ] T-DAT-10 · Mesure de la couverture (liste du ministère pour les établissements, catalogue ONISEP par domaine pour les formations) · premier chiffre : liste du ministère 245/245 présents, 182/245 avec des formations (affiché par `data/referentiel.py`) ; reste la partie ONISEP
- [ ] T-DAT-11 · Enrichissement C3 (liens prêts : 83 000 dans `data/cache/referentiel/program_tags_brouillon.csv`, en attente des tables de reco) : étiqueter les formations à partir de l'ONISEP (domaines, sous-domaines, métiers → identifiants de reco via `code_onisep`), puis charger aussi les étiquettes LLM produites par le script de reco pour les trous, dans `program_tags`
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
| Pipeline | `data/sources/<source>.py` (téléchargement et nettoyage) → `data/build.py` (fusion, identifiants) → `data/load.py` (upsert en Postgres avec psycopg). Environnement géré par `uv` (`data/pyproject.toml`) | Chaque source se relance seule ; tout le pipeline se rejoue d'une commande |
| Fichiers | Bruts dans `data/raw/`, intermédiaires dans `data/cache/` (tous deux ignorés par Git). Versionnés : scripts, petites sorties et maquette (`supabase/seed/`) | Les fichiers lourds se retéléchargent ; la maquette doit être disponible pour tous |
| Secrets | `DATABASE_URL` (chaîne de connexion Postgres du projet dev) dans `data/.env`, ignoré par Git | Le chargement passe par une connexion directe, jamais par une clé dans le code |
| Démo | Pôle data/stats parfait (ENSAI, ENSAE, BUT Science des données, licences MIASHS et maths, Dauphine…) + au moins une filière discrète soignée (proposition : cinéma et audiovisuel après le bac, Q-DAT-03) | Le profil de démo « maths et data » doit tomber juste, et la filière discrète montre la force de la couverture |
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

## Journal
*(Le plus récent en haut. Format : `- 27/11 16h · ce qui a été fait ou décidé`)*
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

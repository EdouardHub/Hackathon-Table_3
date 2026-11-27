# 02 · Contrats d'interface

*Fichier commun. Chaque contrat a un seul fournisseur : lui seul le modifie, avec la skill `contrat`, dans une PR relue par au moins un consommateur. Un consommateur qui veut un changement le demande avec la skill `question`.*

## À quoi sert ce fichier
Quatre Claude travaillent en parallèle sans se voir. Ils ne peuvent s'accorder que sur ce qui est écrit ici. Tout ce qu'un rôle fournit à un autre (une table, une route API, un composant, une liste de valeurs) est un contrat.

**Statuts** : `à définir` → `proposé` → `validé` → `maquette dispo` → `implémenté`.
**Règle de la maquette** : dès qu'un contrat est validé, le fournisseur publie des fausses données au bon format (chemin indiqué dans le contrat). Les consommateurs codent contre la maquette sans attendre.
**Changement cassant** : il est annoncé en tête du contrat (« CHANGEMENT CASSANT ») et dans le chat d'équipe, et tous les consommateurs relisent la PR.

## Carte des contrats
| ID | Contrat | Fournisseur | Consommateurs | Statut | Version |
|---|---|---|---|---|---|
| C1 | Établissement (et logo, photo) | data | reco, social, front | implémenté (v1.1 proposée : `institution_media`) | 1.1 |
| C2 | Formation (et insertion des diplômés) | data | reco, front, social | implémenté (v1.2 proposée : niveau d'entrée, spécialisations) | 1.2 |
| C3 | Taxonomie (domaines, matières, débouchés) | reco définit, data remplit | data, front | à définir | 0 |
| C4 | Domaines e-mail → établissement | data | social | implémenté | 1 |
| C5 | API de recommandation | reco | front | à définir | 0 |
| C6 | Utilisateur, profil, statut vérifié | social | front, reco | à définir | 0 |
| C7 | Composants et canaux exposés par social | social | front | à définir | 0 |
| C8 | Avis agrégés par établissement (facultatif) | social | reco, front | à définir | 0 |
| C9 | Pages, URL et paramètres | front (coordonne ; chaque rôle tient ses lignes) | tous | implémenté | 2 |

C1 à C7 se fixent pendant la réunion contrats du point 0 (voir [03-PLANNING.md](03-PLANNING.md)). Le fournisseur arrive avec une proposition, la réunion la valide ou la corrige.

---

## Modèle d'un contrat
Pour chaque contrat, on remplit :
- **Fournisseur / consommateurs / statut / version**
- **Définition** : champs, types, obligatoire ou non, exemple concret (SQL, JSON ou signature TypeScript)
- **Maquette** : chemin du fichier de fausses données
- **Garanties** : ce que le fournisseur promet (ex. « l'identifiant ne change jamais »)
- **Historique** : une ligne par version

---

### C1 · Établissement
- Fournisseur : data · Consommateurs : reco, social, front · Statut : implémenté ; v1.1 (`institution_media`) proposée, relecture de front demandée · Version : 1.1
- **Définition** (migration `supabase/migrations/20261127164000_data_referentiel.sql`) : un établissement est un **lieu de formation** (université, UFR, IUT, école, lycée qui porte des BTS ou des prépas), avec un lien facultatif vers sa maison mère.

```sql
create table public.institutions (
  id            text primary key,          -- 'uai-0353074b' (France, UAI en minuscules), 'ror-00k206f19' (ROR) ; regex ^(uai|ror|demo)-[a-z0-9]+$
  name          text not null,             -- nom officiel (liste du ministère si connu, sinon Parcoursup, ONISEP ou Mon Master)
  short_name    text,                      -- sigle : 'ENSAI', 'UNIVRENNES'
  country_code  char(2) not null,          -- ISO 3166-1 alpha-2 : 'FR'
  city          text,
  region        text,
  latitude      double precision,
  longitude     double precision,
  kind          text not null,             -- university | engineering_school | business_school | iut | ufr | lycee | art_school | other
  sector        text,                      -- public | private | null (inconnu)
  website       text,
  parent_id     text references public.institutions (id),  -- composante → université (IUT, UFR), d'après l'ONISEP
  source        text not null,             -- 'parcoursup-2025', 'parcoursup-2025+mesr', 'mesr', 'onisep', 'monmaster-2026', 'ror'
  license       text not null,             -- 'Licence Ouverte v2.0 (Etalab)', 'ODbL 1.0 (Onisep)', 'CC0 1.0'
  imported_at   date not null,
  is_demo       boolean not null default false
);

create table public.institution_identifiers (
  institution_id text not null references public.institutions (id) on delete cascade,
  scheme         text not null,            -- uai | ror | siret | wikidata | paysage | onisep | openalex | alias
  value          text not null,            -- scheme = 'alias' : ancien id C1 fusionné dans institution_id
  primary key (scheme, value)
);
```
- **Contenu** (27/11 18h, base dev) : 5 861 établissements, dont les 245 de la liste du ministère (100 %), 222 avec des formations ; environ 850 composantes rattachées à leur université par `parent_id`.
- **Maquette** : `supabase/seed/institutions.csv` et `supabase/seed/institution_identifiers.csv` (73 vrais établissements du parcours de démo), chargés par `data/load.py`. Référentiel complet : `data/referentiel.py` puis `data/load.py data/cache/referentiel --sync`.
- **Logo et photo (v1.1)** : table `institution_media`, migration `20261127202000_data_media.sql`. Fichiers de Wikimedia Commons trouvés par Wikidata (logo P154 ou P8972, photo P18), tous libres ou du domaine public. **Jamais un logo pris sur le site d'une école.**

```sql
create table public.institution_media (
  institution_id       text not null references public.institutions (id),
  kind                 text not null,     -- logo | photo (au plus un de chaque par établissement)
  image_url            text not null,     -- vignette d'environ 400 px sur upload.wikimedia.org ou thumb.wikimedia.org
  file_page            text not null,     -- page du fichier sur commons.wikimedia.org (licence complète) : lien du crédit
  author               text,              -- texte simple ; non null quand attribution_required
  license              text not null,     -- 'CC BY-SA 4.0', 'CC BY 4.0', 'CC0', 'Public domain'…
  attribution_required boolean not null,  -- true : afficher « auteur · licence » avec un lien vers file_page
  trademarked          boolean not null,  -- logo déposé comme marque : l'afficher pour identifier, sans le modifier
  inherited_from       text,              -- id de la maison mère dont une composante (IUT, UFR) reprend le logo
  source               text not null,     -- 'wikidata+commons'
  primary key (institution_id, kind)
);
```
  - Contenu (27/11 20h30, construit ; chargé sur dev après la fusion) : 185 établissements avec leur logo, plus 637 composantes qui reprennent celui de leur maison mère, et 535 photos. Exemples : Université de Rennes (`uai-0353074b`) → logo, domaine public, marque déposée, repris par ses 13 composantes ; ENSAE Paris → logo (CC BY-SA 4.0) et photo (CC BY 4.0) ; ENSAI → photo seulement.
  - Usage pour front : afficher `image_url` ; pour Next.js `<Image>`, autoriser `upload.wikimedia.org` et `thumb.wikimedia.org` dans `images.remotePatterns`. Sous l'image, crédit « auteur · licence » lié à `file_page` quand `attribution_required`. Sans ligne, garder le monogramme.
  - Garanties : seulement des fichiers sous licence libre ou du domaine public ; un fichier qui exige une attribution sans donner d'auteur est écarté ; une photo n'est jamais héritée (elle montrerait un autre bâtiment) ; lecture publique (RLS), écriture par data seulement.
  - Maquette : `data/sorties/institution_media_exemple.csv` (extrait réel : Rennes, ENSAE, ENSAI, une composante de Rennes).
- **Garanties** :
  - un `id` publié **n'est jamais modifié, réutilisé ni supprimé**. Si deux fiches sont fusionnées, l'ancien id reste valide comme alias (`institution_identifiers`, `scheme = 'alias'`) ; front le redirige déjà (`web/src/lib/data/etablissements.ts`). Les tables qui pointent vers `institutions(id)` peuvent donc rester sans `on delete` ;
  - un établissement d'abord connu par ROR garde son id `ror-…` même quand son UAI est trouvée ensuite (ENSAI `ror-00k206f19`, ENSAE `ror-01fz7mn40`) : l'UAI est ajoutée comme identifiant ;
  - chaque ligne porte `source`, `license` et `imported_at` ; les lignes ONISEP sont en ODbL : afficher « Source : Onisep » ;
  - `null` veut dire « inconnu », jamais zéro ou faux ;
  - lecture publique (RLS : `select` pour `anon` et `authenticated`) ; aucune écriture par l'API ; le schéma ne change que par une migration `*_data_*`.
- **Historique** :
  - v1 · 27/11 18h · Edouard (data) · reprend la proposition de `docs/equipe/data/contrats-proposition.md`, acceptée par front et social (Q-DAT-02), telle qu'implémentée par la migration du 27/11 16h40 et chargée sur dev.
  - v1.1 · 27/11 20h30 · Edouard (data) · ajout de `institution_media` (logo et photo libres, Wikidata + Commons), demande d'Edouard pour la fiche ; aucune colonne existante ne change.

### C2 · Formation
- Fournisseur : data · Consommateurs : reco, front, social · Statut : v1.1 implémenté ; v1.2 (niveau d'entrée, spécialisations après un bac + 5) proposée, relecture de reco et de front demandée · Version : 1.2
- **Définition** (même migration) :

```sql
create table public.programs (
  id                 text primary key,     -- 'psup-25184' (Parcoursup), 'mm-1701347rrjgm' (Mon Master), 'onisep-af112855' (ONISEP) ; regex ^(psup|mm|onisep|demo)-[a-z0-9_-]+$
  institution_id     text not null references public.institutions (id),
  name               text not null,        -- « BUT - Science des données », « Master Mathématiques appliquées, statistique - Science des Données, … »
  degree_type        text not null,        -- bts | but | licence | licence_pro | cpge | dn_made | deust | master | engineering_degree | school_degree | rncp_title | other | specialized_master | master_of_science | specialized_engineering_degree (v1.2)
  level_after_bac    smallint,             -- niveau atteint à la sortie : 2 (BTS), 3 (licence, BUT), 5 (master, ingénieur)
  entry_level        smallint,             -- v1.2 : niveau minimal pour entrer, en années après le bac ; null = inconnu
  duration_years     numeric(3, 1),
  admission_platform text not null,        -- parcoursup | monmaster | direct (candidature auprès de l'école : formations ONISEP hors Parcoursup)
  is_selective       boolean,              -- true pour tous les masters ; Parcoursup : « formation sélective »
  capacity           integer,              -- places (Parcoursup capa_fin, Mon Master col)
  applicants         integer,              -- candidats (Parcoursup voe_tot ; Mon Master n_can_pp, phase principale)
  access_rate        numeric(5, 2),        -- en % : Parcoursup taux_acces_ens ; Mon Master 100 × n_prop_pp / n_can_pp
  apprenticeship     boolean,              -- Mon Master : connu pour tous ; ailleurs true si l'intitulé le dit, sinon null
  url                text,                 -- fiche officielle (Parcoursup, ONISEP) ; null pour Mon Master
  description        text,                 -- texte pour la recherche sémantique de reco, avec « Domaines ONISEP : … » quand ils sont connus
  source             text not null,        -- 'parcoursup-2025', 'monmaster-2026', 'onisep'
  license            text not null,
  imported_at        date not null,
  is_demo            boolean not null default false
);
```
- **Contenu** (27/11 18h, base dev) : 30 242 formations = 14 252 Parcoursup 2025 + 7 467 masters Mon Master 2026 + 8 523 formations ONISEP post-bac absentes de Parcoursup (écoles d'art, de cinéma, privées, santé… ; masters exclus pour éviter les doublons). Statistiques d'admission nulles pour les formations ONISEP.
- **Liens vers C3** : chargés sur dev dans `program_tags` (110 848 liens formation → étiquette `dom.*`, `mat.*`, sur 27 512 formations ; migration `20261127183000_reco_taxonomie.sql`) ; étiquettes : `data/sorties/tags.csv`.
- **Maquette** : `supabase/seed/programs.csv` (121 vraies formations Parcoursup du parcours de démo : data/stats, maths, cinéma et audiovisuel).
- **Insertion des diplômés (v1.1)** : table `program_outcomes`, migration `20261127194000_data_outcomes.sql`. Source InserSup (`fr-esr-insersup`, ministère, édition 2026_S1, Licence Ouverte v2.0), qui suit les diplômés sortis des études à partir de données administratives.

```sql
create table public.program_outcomes (
  program_id             text not null references public.programs (id) on delete cascade,
  months_after           smallint not null,     -- 12 | 18 (le schéma accepte 6, 12, 18, 24, 30)
  employment_rate        numeric(5, 2) not null, -- % des diplômés sortis des études en emploi salarié en France
  stable_employment_rate numeric(5, 2),         -- % d'emplois stables (CDI, fonctionnaire…) PARMI les diplômés en emploi salarié, pas parmi tous
  graduates              integer,               -- diplômés sortis des études, base du calcul (20 au moins)
  cohort_year            smallint,              -- promotion : la plus récente qui a un chiffre (2024 pour 96 % des lignes)
  scope                  text not null,         -- program : le master lui-même ; mention : la mention dans l'établissement, tous parcours
  source                 text not null,         -- 'insersup-2026_s1'
  license                text not null,         -- 'Licence Ouverte v2.0 (Etalab)'
  primary key (program_id, months_after)
);
```
  - Contenu (27/11 19h45, construit, chargé sur dev après la fusion) : masters de Mon Master seulement, 5 261 sur 7 467 (70 %), une ligne à 12 mois et une à 18 mois. Rapprochement par l'UAI de l'établissement et la mention du master. Exemple : `mm-1701347rrjgm` (Rennes, mathématiques appliquées, statistique) → 18 mois, 72,41 % en emploi salarié, dont 66,67 % en emploi stable, 29 diplômés, promotion 2024, `scope = mention`.
  - Usage convenu : reco prend `employment_rate` à `months_after = 18` pour le critère « insertion » (`success`, Q-DAT-04) ; front affiche la ligne sur la carte du master (PR #56, Q-DAT-05). Libellé exact : « en emploi salarié en France », et pour `scope = mention`, « chiffre de la mention, tous parcours ». `stable_employment_rate` se lit « dont X % en emploi stable » : il peut dépasser `employment_rate`.
  - Garanties : **aucun chiffre estimé** ; pas de ligne quand le ministère masque un petit effectif (moins de 20 sortants) ; lecture publique (RLS), écriture par data seulement ; les lignes d'une formation retirée disparaissent avec elle (`on delete cascade`).
  - Maquette : `data/sorties/program_outcomes_exemple.csv` (extrait réel : le master de démo et un master sans parcours, `scope = program`).
- **Garanties** :
  - un `id` de formation n'est **jamais réutilisé** ni modifié ;
  - une formation **peut être retirée** quand le référentiel est reconstruit (formation fermée, doublon ONISEP remplacé par sa fiche Parcoursup ou Mon Master) : les tables qui pointent vers `programs(id)` doivent utiliser `on delete set null` (ou `cascade` si la ligne n'a pas de sens sans la formation), sinon le chargement de data est refusé en entier ;
  - mêmes garanties que C1 pour `source`, `license`, `null`, RLS et migrations.
- **v1.2 · Niveau d'entrée et spécialisations après un bac + 5 (proposée)** : migration `20261127223000_data_niveau_entree.sql`.
  - **À adapter avant le chargement (front)** : trois valeurs de `degree_type` en plus. `LIBELLE_DIPLOME[f.degreeType]` est appelé avec `.toLowerCase()` dans `web/src/components/recherche/resultats.tsx` : sans libellé, la page de résultats planterait. Data ne charge les nouvelles formations qu'après l'ajout des libellés par front. Le niveau d'entrée, lui, ne casse rien.
  - Pourquoi : un ingénieur ou un architecte (bac + 5, « grade de master ») qui veut se spécialiser ne cherche pas un M1, mais un M2 à entrée directe, un mastère spécialisé ou un diplôme d'ingénieur spécialisé. Il faut savoir à quel niveau on **entre** dans une formation, pas seulement à quel niveau on en sort.
  - `entry_level` : niveau minimal pour entrer, en années d'études après le bac. Rempli seulement quand il est sûr, `null` sinon : 0 pour Parcoursup et les BTS, BUT, DN MADE, DEUST de l'ONISEP ; 2 pour une licence professionnelle et le diplôme d'une ENS (après une prépa) ; 3 pour un M1 de Mon Master ; pour une spécialisation, niveau de sortie moins durée (mastère spécialisé bac + 6 en 1 an → 5). Inconnu pour les licences et masters de l'ONISEP et les diplômes d'ingénieur, parce qu'un M2 peut recruter directement en 2e année. Toujours inférieur à `level_after_bac` (contrainte).
  - Nouveaux types : `specialized_master` (mastère spécialisé, label de la Conférence des grandes écoles, 313), `master_of_science` (Master of Science, 100), `specialized_engineering_degree` (diplôme d'ingénieur spécialisé, 20, dont ceux de l'IFP School, auparavant en `engineering_degree`). Aucun n'est un diplôme national de master. Tous en `admission_platform = 'direct'`, sans statistiques, avec leurs étiquettes ONISEP.
  - Libellés proposés pour front : « Mastère spécialisé », « Master of Science (MSc) », « Diplôme d'ingénieur spécialisé ». Pour le filtre de niveau, ils relèvent d'un niveau « bac + 5 et plus ».
  - Usage pour reco : à un profil master `bac_plus_5`, proposer les formations dont `entry_level >= 4`, plutôt que des M1 (`entry_level = 3`).
  - Manque connu : les M2 à entrée directe (Master ABC de l'ENSTIB, par exemple) sont absents de Mon Master, et l'ONISEP ne nomme pas toujours leur parcours. Ils restent à ajouter.
  - Maquette : `data/sorties/programmes_specialisation_exemple.csv` (vraies lignes : un mastère spécialisé, un MSc, un ingénieur spécialisé, un BUT, un M1, le diplôme de l'ENS Rennes).
- **Historique** :
  - v1 · 27/11 18h · Edouard (data) · première version implémentée : Parcoursup, ONISEP et Mon Master chargés sur dev ; règle de suppression des formations ajoutée après la relecture de la PR #27 de social.
  - v1.1 · 27/11 19h45 · Edouard (data) · ajout de `program_outcomes` (insertion InserSup des masters), format accepté par reco (Q-DAT-04) et déjà lu par front (PR #56) ; aucune colonne existante ne change.
  - v1.2 · 27/11 22h45 · Edouard (data) · `entry_level` et trois types de spécialisation après un bac + 5 (question d'Edouard sur les diplômés d'école d'ingénieur ou d'architecture) ; à adapter par front avant le chargement (libellés).

### C3 · Taxonomie
- Définition : reco · Remplissage : data · Consommateurs : front (filtres) · Statut : à définir · Version : 0
- À décider : niveaux (domaines, matières, débouchés ou métiers), granularité, source de référence, format des étiquettes.
- Définition : *(à remplir)*
- Maquette : *(à remplir)*

### C4 · Domaines e-mail → établissement
- Fournisseur : data · Consommateur : social · Statut : implémenté (relecture d'un consommateur demandée) · Version : 1
- **Définition** (même migration) :

```sql
create table public.institution_email_domains (
  domain              text primary key,    -- en minuscules, sans '@' : 'ensai.fr', 'univ-rennes.fr'
  institution_id      text not null references public.institutions (id),
  includes_subdomains boolean not null default true,  -- 'eleve.ensai.fr' et 'etudiant.univ-rennes.fr' correspondent
  audience            text not null default 'all',    -- students | staff | all
  source              text not null        -- 'site-web-mesr', 'site-web-onisep', 'ror'
);

-- Établissement de l'adresse : domaine exact, ou sous-domaine si includes_subdomains ;
-- le domaine enregistré le plus long l'emporte ; null si aucun (ou adresse invalide).
public.institution_for_email(email text) returns text   -- id C1
-- institution_for_email('prenom.nom@eleve.ensai.fr')        → 'ror-00k206f19'
-- institution_for_email('x@etudiant.univ-rennes.fr')        → 'uai-0353074b'
```
- **Règles** : plusieurs domaines par établissement possibles ; un établissement sans domaine connu n'a pas de ligne (repli : vérification manuelle de social) ; un domaine posé sur une université vaut pour ses composantes par `parent_id` (c'est `is_verified_for` de social qui le prend en compte).
- **Contenu** (27/11 18h) : 880 domaines, tirés des sites officiels (liste du ministère, ONISEP) et de ROR. Pour éviter les faux « étudiants vérifiés », ne sont **jamais** retenus : les sites des lycées, IFSI, MFR, CFA et associations (souvent un hôpital, une fédération ou un réseau), les domaines académiques ou partagés (`ac-*.fr`, `gouv.fr`, hébergeurs) ; un site partagé entre une fiche officielle et ses antennes va à la fiche officielle.
- **Maquette** : `supabase/seed/institution_email_domains.csv`.
- **Garanties** : la signature de `institution_for_email` ne change pas sans nouvelle version ; un domaine n'est jamais rattaché à un établissement s'il est partagé par plusieurs établissements sans fiche officielle commune.
- **Historique** :
  - v1 · 27/11 18h · Edouard (data) · fonction proposée en Q-DAT-02 et acceptée par social ; règles d'exclusion des domaines ajoutées après vérification d'un échantillon.

### C5 · API de recommandation
- Fournisseur : reco · Consommateur : front · Statut : à définir · Version : 0
- À décider : route (`POST /api/reco/...`), entrée (texte libre, critères structurés, pondérations), sortie (liste de formations C2 avec score, explication et sources), délai de réponse attendu, comportement si aucun résultat.
- Définition : *(à remplir)*
- Maquette : *(à remplir)*

### C6 · Utilisateur, profil, statut vérifié
- Fournisseur : social · Consommateurs : front, reco · Statut : à définir · Version : 0
- À décider : champs publics du profil, niveaux de vérification, comment front lit l'utilisateur connecté (fonction ou hook fourni par social).
- Définition : *(à remplir)*
- Maquette : *(à remplir)*

### C7 · Composants et canaux exposés par social
- Fournisseur : social · Consommateur : front · Statut : à définir · Version : 0
- À décider : liste des composants (`<ChannelPreview>`, `<VerifiedBadge>`…), leurs propriétés, chemins d'import, URL des pages de `(social)`.
- Définition : *(à remplir)*
- Maquette : *(à remplir)*

### C8 · Avis agrégés par établissement (facultatif)
- Fournisseur : social · Consommateurs : reco (critère de classement), front · Statut : à définir · Version : 0
- À décider si le temps le permet, après le jalon J2.

### C9 · Pages, URL et paramètres
- Fournisseur : front (tient la liste et `web/src/lib/routes.ts`) ; chaque rôle reste propriétaire de ses pages · Consommateurs : tous · Statut : implémenté · Version : 2 (non cassante)
- **Pourquoi** : les liens entre les pages des 4 rôles ont changé trois fois (Q-FRT-03, Q-FRT-04, Q-REC-06, Q-FRT-06). Une URL ou un paramètre qui change sans prévenir casse silencieusement le parcours de démo.
- **Définition** :

| URL | Propriétaire | Paramètres (tous facultatifs) | Accès |
|---|---|---|---|
| `/` | front | `niveau` = `lycee` \| `prepa` \| `licence` \| `master` (défaut `lycee`) | public |
| `/recherche` | front | `q` (texte, 200 car. max) · `type` = `formation` \| `ecole` \| `ville` · `domaine` = id de domaine (provisoire, puis C3) · `niveau` (niveau actuel de l'élève) · `tri` = `selectives` \| `accessibles` \| `nom` (absent = pertinence, D-FRT-05) | public |
| `/etablissements/[id]` | front | `id` = C1 `institutions.id` ; un ancien id fusionné (alias C1) redirige (308) vers l'id actuel · `onglet` = `formations` (absent = École) · `formation` = C2 `programs.id` : ouvre l'onglet Formations et met la formation en évidence (ancre `#formation-<id>`) · `bac` = 0 à 8, filtre l'onglet Formations sur un niveau de sortie (0 = non renseigné) | public |
| `/orientation` | reco | `niveau` (`lycee`, `prepa`, `licence` → parcours post-bac ; `master` → parcours master) · `projet` (texte, accepté) | public |
| `/resultats` | reco | `profil` = profil encodé par reco (`resultsHref` dans `web/src/features/reco/profile-url.ts` ; à exporter par `@/features/reco` si un autre rôle en a besoin) | **compte requis** (D-EQ-05) |
| `/connexion` | social | `suivant` = chemin interne où revenir après la connexion (doit commencer par `/` ; sinon retour à l'accueil) · `erreur=lien` (posé par social seul) | public |
| `/profil` | social | `suivant` (même règle, après la création du profil) | compte requis |
| `/auth/confirm` | social | route technique, cible du lien de l'e-mail ; ne pas la lier depuis le site (doit rester dans les Redirect URLs de Supabase : `http://localhost:3000/**`) | — |
| `/social/[institutionId]` | social | `onglet` = `faq` \| `questions` \| `canal` (défaut `questions`) · `formation` = C2 `programs.id` | lecture partielle sans compte (Q-SOC-03) |
| `/social/[institutionId]/questions/[questionId]` | social | — | idem |
| `/social/[institutionId]/avis` | social | — (donner ou modifier son avis, étudiant vérifié de l'établissement) | compte requis |

```ts
// web/src/lib/routes.ts : à utiliser pour tout lien vers une autre page
import { routes } from "@/lib/routes";
routes.orientation("master");                         // "/orientation?niveau=master"
routes.recherche({ q: "BTS audiovisuel", niveau: "lycee" });
routes.etablissement("uai-0350000x", "formations");   // "/etablissements/uai-0350000x?onglet=formations"
routes.etablissement("uai-0350000x", "formations", { formation: "psup-1234" });
// "/etablissements/uai-0350000x?onglet=formations&formation=psup-1234#formation-psup-1234"
routes.social("uai-0350000x", { onglet: "canal", formation: "psup-1234" });
routes.question("uai-0350000x", "8b1c…");           // id de question = UUID
routes.connexionPuis("/social/uai-0350000x");          // "/connexion?suivant=%2Fsocial%2Fuai-0350000x"
```
- **Maquette** : `web/src/lib/routes.ts` (implémentation réelle, utilisée par l'accueil, la recherche et la fiche).
- **Garanties** :
  - une URL ou un paramètre de ce tableau ne change pas sans nouvelle version de C9 et sans prévenir les consommateurs ;
  - toute page **ignore** un paramètre inconnu ou invalide (pas d'erreur, valeur par défaut) ;
  - les identifiants dans les URL sont ceux de C1 et C2, encodés avec `encodeURIComponent` ;
  - un id d'établissement fusionné reste un lien valide (redirection, garantie d'alias de C1) ; un id de formation retiré (C2) dans `formation` est ignoré comme tout paramètre inconnu : chaque page qui lit `formation` doit le traiter ainsi.
- **Règle d'évolution** : le propriétaire d'une page ajoute ou modifie sa ligne dans une PR qui touche ce tableau et `routes.ts`, relue par front.
- **Historique** :
  - v1 · 27/11 17h · Milyan (front) · première version : URL réellement en place sur `main` et URL annoncées par social (C7) et reco.
  - v1 · 27/11 17h45 · relue par social (Nassim) : paramètres `suivant` et `erreur` de `/connexion`, `/profil?suivant=`, route `/auth/confirm`, `routes.connexionPuis()`. Statut : validé.
  - v2 · 27/11 18h15 · Milyan (front) · non cassante : statut « implémenté » (`routes.ts` utilisé par l'accueil, la recherche, la fiche et les composants de social) ; redirection des id fusionnés (alias C1, #31) ; règle pour un id de formation retiré (C2 v1) ; nouveaux paramètres `formation` et `bac` de la fiche (schéma de Milyan, #53) ; `tri` de `/recherche` (#70) ; page `/social/[id]/avis` (social, #64, Q-SOC-07).

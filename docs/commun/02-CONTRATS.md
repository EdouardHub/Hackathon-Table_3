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
| C2 | Formation (et insertion des diplômés) | data | reco, front, social | implémenté (v1.4 : colonnes des filtres ; v1.3 proposée : profil des admis, internat et recrutement des prépas) | 1.4 |
| C3 | Taxonomie (domaines, matières, métiers) | reco définit, data remplit | data, front, reco | implémenté (v1.1 proposée : métiers ONISEP) | 1.1 |
| C4 | Domaines e-mail → établissement | data | social | validé et implémenté (v1.1 : sens de `audience`, domaines étudiants) | 1.1 |
| C5 | API de recommandation (et formations proches) | reco | front | implémenté (v1.1 à v1.5) ; v1.6 proposée : faits des filtres de `/resultats` | 1.6 |
| C6 | Utilisateur, profil, statut vérifié | social | front, reco | implémenté en v3.1 (v3.2 proposée : infos du profil visibles des membres connectés) | 3.2 |
| C7 | Composants et pages de social | social | front | implémenté (avis : PR #64) | 1 |
| C8 | Avis agrégés par établissement et par formation | social | reco, front | proposé (implémenté dans la PR #64) | 1 |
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
- Fournisseur : data · Consommateurs : reco, front, social · Statut : v1.2 implémentée ; v1.3 (profil des admis Parcoursup) proposée, relecture de reco demandée · Version : 1.3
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
  admitted_new_bac             integer,      -- v1.3 : Parcoursup acc_neobac, admis néo-bacheliers (base des 5 pourcentages qui suivent)
  admitted_pct_very_good       numeric(5, 2), -- v1.3 : Parcoursup pct_tb, % de mention Très bien (sans félicitations)
  admitted_pct_highest_honours numeric(5, 2), -- v1.3 : Parcoursup pct_tbf, % de Très bien avec félicitations (s'ajoute au précédent)
  admitted_pct_general_bac     numeric(5, 2), -- v1.3 : Parcoursup pct_bg, % de bacs généraux
  admitted_pct_techno_bac      numeric(5, 2), -- v1.3 : Parcoursup pct_bt, % de bacs technologiques
  admitted_pct_vocational_bac  numeric(5, 2), -- v1.3 : Parcoursup pct_bp, % de bacs professionnels
  admitted_pct_same_academy    numeric(5, 2), -- v1.3 : Parcoursup pct_aca_orig, % de la même académie (néo-bacheliers)
  admitted_pct_same_academy_idf numeric(5, 2), -- v1.3 : Parcoursup pct_aca_orig_idf, idem, Paris, Créteil et Versailles réunies
  admitted_pct_same_school     numeric(5, 2), -- v1.3 : Parcoursup pct_etab_orig, % du même lycée (BTS, prépas ; néo-bacheliers)
  admitted_pct_scholarship     numeric(5, 2), -- v1.3 : Parcoursup pct_bours, % de boursiers (néo-bacheliers)
  admitted_total               integer,      -- v1.3 : Parcoursup acc_tot, tous les admis (base de admitted_pct_women)
  admitted_pct_women           numeric(5, 2), -- v1.3 : Parcoursup pct_f, % de filles parmi tous les admis
  boarding_applicants          integer,      -- v1.3 : Parcoursup nb_voe_pp_internat, candidats à l'internat (prépas seulement)
  admitted_boarding            integer,      -- v1.3 : Parcoursup acc_internat, admis en internat (prépas seulement)
  parcoursup_track             text,         -- v1.3 : Parcoursup fili, filière (PASS, Licence_Las, IFSI, EFTS…) ; null hors Parcoursup
  apprenticeship     boolean,              -- Mon Master : connu pour tous ; ailleurs true si l'intitulé le dit, sinon null
  url                text,                 -- fiche officielle (Parcoursup, ONISEP) ; null pour Mon Master
  description        text,                 -- texte pour la recherche sémantique de reco, avec « Domaines ONISEP : … » quand ils sont connus
  source             text not null,        -- 'parcoursup-2025', 'monmaster-2026', 'onisep'
  license            text not null,
  imported_at        date not null,
  is_demo            boolean not null default false,
  -- v1.4 · filtres (chacun ne vaut que pour certains types : voir « Filtres par type » plus bas)
  state_recognition  text,        -- national | visa | grade_licence | grade_master | engineering_cti | rncp | rncp_expired | school_certificate | university_diploma | local_course | private_label
  is_state_recognized boolean,    -- filtre « Diplôme reconnu par l'État »
  tuition_per_year_eur integer,   -- filtre « Coût maximal par an » : écrit par l'ONISEP, jamais calculé
  tuition_year       smallint,
  tuition_free_apprenticeship boolean,
  tuition_text       text,        -- texte de l'ONISEP tel quel, à afficher
  has_boarding       boolean,     -- filtre « Avec internat »
  boarding_note      text,        -- texte de l'ONISEP tel quel
  has_star_class     boolean,     -- filtre « Avec une classe étoilée » (prépas de 1re année)
  star_classes       text[]       -- {MP*,PSI*}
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
  - `entry_level` : niveau minimal pour entrer, en années d'études après le bac. Rempli seulement quand il est sûr, `null` sinon : 0 pour Parcoursup et les BTS, BUT, DN MADE, DEUST de l'ONISEP ; 2 pour une licence professionnelle et le diplôme d'une ENS (après une prépa) ; 3 pour un M1 de Mon Master ; pour une spécialisation, niveau de sortie moins durée (mastère spécialisé bac + 6 en 1 an → 5). Pour un diplôme d'ingénieur de l'ONISEP (28/11, Q-REC-12), niveau de sortie moins durée : 2 pour une école en 3 ans (après une prépa), 0 pour une prépa intégrée ou un cycle en 5 ans ; inconnu pour un diplôme en 1 an. Inconnu pour les licences et masters de l'ONISEP en 2 ans, parce qu'un M2 peut recruter directement en 2e année. Toujours inférieur à `level_after_bac` (contrainte).
  - Nouveaux types : `specialized_master` (mastère spécialisé, label de la Conférence des grandes écoles, 313), `master_of_science` (Master of Science, 100), `specialized_engineering_degree` (diplôme d'ingénieur spécialisé, 20, dont ceux de l'IFP School, auparavant en `engineering_degree`). Aucun n'est un diplôme national de master. Tous en `admission_platform = 'direct'`, sans statistiques, avec leurs étiquettes ONISEP.
  - Libellés proposés pour front : « Mastère spécialisé », « Master of Science (MSc) », « Diplôme d'ingénieur spécialisé ». Pour le filtre de niveau, ils relèvent d'un niveau « bac + 5 et plus ».
  - Usage pour reco : à un profil master `bac_plus_5`, proposer les formations dont `entry_level >= 4`, plutôt que des M1 (`entry_level = 3`).
  - Master ONISEP d'1 an : c'est un M2 (Mon Master ne recrute qu'en M1), donc `entry_level = 4` (28/11, aujourd'hui les 4 masters d'1 an des ENS).
  - M2 à entrée directe (T-DAT-20, chargés sur dev le 28/11 01h30) : 135 masters ONISEP d'1 an absents de Mon Master (Master ABC de l'ENSTIB…), en `degree_type = 'master'`, `admission_platform = 'direct'`, `entry_level = 4`. **Pour un consommateur** : un `master` en candidature `direct` n'est jamais une formation post-bac (reco l'exclut du post-bac, PR #129). Les masters ONISEP de 2 ans absents de Mon Master restent hors périmètre (doublons possibles).
  - Maquette : `data/sorties/programmes_specialisation_exemple.csv` (vraies lignes : un mastère spécialisé, un MSc, un ingénieur spécialisé, un BUT, un M1, le diplôme de l'ENS Rennes).
- **v1.3 · Profil des admis Parcoursup, internat et recrutement des prépas (proposée)** : migration `20261128033000_data_admis_parcoursup.sql`, demandée par reco (Q-REC-13, T-REC-28), complétée pour la fiche prépa de la proposition « résultats utiles » (`docs/equipe/data/proposition-resultats-utiles.md`). Ajout de 15 colonnes, rien ne change pour les lecteurs actuels.
  - Filière Parcoursup (ajout du 28/11 06h, demande de social pour les modèles de FAQ) : `parcoursup_track` = champ `fili` de Parcoursup, tel quel. Valeurs 2025 : `BTS` 5 351, `Licence` 3 052, `Autre formation` 1 815, `CPGE` 986, `BUT` 820, `Ecole d'Ingénieur` 585, `Licence_Las` 513, `IFSI` 344, `PASS` 287, `Ecole de Commerce` 256, `EFTS` 243. **Seul moyen sûr de reconnaître une L.AS** : 450 sur 513 ne le disent pas dans leur nom (« Licence - Portail Informatique »). `EFTS` = travail social (éducateur spécialisé, assistant de service social), pas le paramédical. La liste peut changer d'une année à l'autre : pas de contrainte sur les valeurs, seulement leur longueur.
  - Internat et recrutement (ajout du 28/11 05h30) : `boarding_applicants` et `admitted_boarding` ne sont remplis que pour les **986 prépas** (Parcoursup ne les donne pas ailleurs) ; 738 ont au moins un interne. `boarding_applicants = 0` : personne n'a demandé l'internat, en général parce qu'il n'y en a pas (à dire « pas d'internat sur Parcoursup », pas « pas d'internat »). Exemple : MPSI de Louis-le-Grand, 356 demandes et 63 internes sur 144 admis ; 37 % de la même académie (58 % d'Île-de-France), 17 % de boursiers. `admitted_pct_women` se lit sur tous les admis (`admitted_total`) ; les autres pourcentages sur les admis néo-bacheliers (`admitted_new_bac`).
  - Pourquoi : le taux d'accès seul ne dit pas le niveau d'une formation. Deux prépas MPSI peuvent prendre autant de monde, mais pas les mêmes élèves : au lycée Bellevue, 3 % des admis avaient la mention Très bien ; à Lakanal, 87 %, plus 11 % avec félicitations. Et la part de bacs technologiques et professionnels remplace par un chiffre la règle écrite des prérequis du bac de reco.
  - Source : Parcoursup 2025 (`fr-esr-parcoursup`, Licence Ouverte v2.0), la même ligne que `access_rate`, champs `acc_neobac`, `pct_tb`, `pct_tbf`, `pct_bg`, `pct_bt`, `pct_bp`. Les noms de colonnes sont en anglais (CLAUDE.md), le champ Parcoursup est rappelé en commentaire.
  - Sens : les pourcentages portent sur les **admis néo-bacheliers** (bac de l'année), pas sur tous les admis ni sur les candidats. `admitted_pct_very_good` et `admitted_pct_highest_honours` sont deux cases distinctes : « mention Très bien ou mieux » = leur somme. `general + techno + vocational` font 100 (arrondis du ministère).
  - Contenu (28/11 03h30, construit, pas encore chargé) : les 14 252 formations Parcoursup ont `admitted_new_bac` ; 13 954 ont les pourcentages ; les 298 autres n'ont aucun admis néo-bachelier (`admitted_new_bac = 0`, pourcentages `null`). Formations Mon Master et ONISEP : tout à `null`.
  - **Pour un consommateur** : 3 143 formations ont moins de 10 admis néo-bacheliers ; leurs pourcentages sont fragiles (un BTS à 5 admis peut afficher « 100 % de bacs pro »). Conseil : ne pas comparer ni afficher un pourcentage sous 10 admis, ou le dire (« sur 5 admis »).
  - Garanties : chiffres de la source, jamais recalculés ni estimés ; `null` = inconnu ; contraintes `0 ≤ pourcentage ≤ 100` et `admitted_new_bac ≥ 0`.
  - Maquette : `data/sorties/programs_admis_exemple.csv` (vraies lignes : les MPSI de Louis-le-Grand et de Fermat (internat, recrutement), deux MPSI de niveaux opposés, un BUT Science des données, un BTS à 5 admis, une formation sans admis néo-bachelier, le master de la démo à `null`).
- **v1.4 · Colonnes des filtres (proposée)** : migration `20261128061000_data_filtres.sql`, demandée par front (Milyan) pour remplacer les curseurs par des filtres (proposition « résultats utiles », `docs/equipe/data/proposition-resultats-utiles.md`). Ajout de colonnes, rien ne change pour les lecteurs actuels. Public ou privé et alternance existent déjà (`institutions.sector`, `programs.apprenticeship`).
  - **Filtres par type** : un filtre n'a de sens que pour certains types de formation. Front ne l'affiche que si la liste de résultats en contient.

| Filtre | Colonne | Pour quelles formations | Ailleurs |
|---|---|---|---|
| Diplôme reconnu par l'État | `is_state_recognized` (+ `state_recognition` pour le libellé) | écoles hors Parcoursup (`admission_platform = 'direct'` : art, cinéma, commerce, écoles privées) | Parcoursup et Mon Master : `national` quand la filière Parcoursup le garantit (licence, L.AS, PASS, BUT, BTS, IFSI, travail social) et pour les masters ; sinon `null` |
| Coût maximal par an | `tuition_per_year_eur` (+ `tuition_text` à afficher) | écoles hors Parcoursup, surtout privées | `null` : le coût des formations publiques (droits d'inscription) n'est pas dans la base |
| Avec internat | `has_boarding` (+ `boarding_note`) | prépas, BTS en lycée, écoles qui en ont un | rempli dès que l'ONISEP décrit l'hébergement du lieu |
| Avec une classe étoilée | `has_star_class` (+ `star_classes`) | prépas de 1re année (MPSI, MP2I, PCSI, PTSI) | `null` |

  - **Reconnaissance** : nature du diplôme selon l'ONISEP (`for_nature_du_certificat`), corrigée par le RNCP de France Compétences (Licence Ouverte) : un titre dont l'enregistrement a pris fin passe en `rncp_expired`, un label privé de la CGE avec un titre RNCP actif passe en `rncp`. `is_state_recognized` : `true` pour `national`, `visa`, `grade_licence`, `grade_master`, `engineering_cti`, `rncp` ; `false` pour `school_certificate`, `rncp_expired`, `university_diploma`, `local_course`, `private_label`. Libellés proposés pour front : « Diplôme national », « Diplôme visé par l'État », « Grade de licence », « Grade de master », « Titre d'ingénieur (CTI) », « Titre RNCP », « Titre RNCP expiré », « Certificat d'école, non reconnu par l'État », « Diplôme d'université », « Formation locale, sans diplôme national », « Label privé ».
  - **Coût** : `tuition_per_year_eur` vient seulement d'un coût par an écrit par l'ONISEP (« 9650 euros par an »), du coût total d'une formation d'un an, ou d'une formation gratuite (0). **Jamais calculé** (choix d'Edouard) : sinon `null`, et `tuition_text` reste affichable. `tuition_year` est l'année écrite (« en 2026 »).
  - **Internat** : `true` si l'ONISEP décrit un internat ouvert à cette formation, en lisant ses restrictions (« CPGE uniquement » vaut seulement pour une prépa, « sections de lycée uniquement » exclut le post-bac, « sauf BTS » exclut les BTS). Pour une prépa, `true` aussi dès qu'un admis est interne selon Parcoursup. `false` pour « sans hébergement » et « hébergement organisé hors établissement » (le texte reste dans `boarding_note`).
  - **Classe étoilée** : classes de 2e année du même lycée (ministère, effectifs 2025-2026, `data/cpge.py`) dans la suite de la filière : MPSI → MP*, PSI* ; MP2I → MPI*, MP* ; PCSI → PC*, PSI* ; PTSI → PT*, PSI*.
  - Contenu (construit le 28/11 vers 6h30, chargé après la relecture) : reconnaissance connue pour 27 197 formations, dont 9 094 des 9 126 formations hors Parcoursup ; parmi elles, **2 059 non reconnues par l'État** (1 332 certificats d'école, 292 labels privés sans titre RNCP actif, 163 DU, 142 titres RNCP expirés, 130 FCIL). Coût par an : 4 787 formations (médiane autour de 6 500 €). Internat : oui pour 5 334, non pour 16 731. Classe étoilée : 180 des 372 prépas scientifiques de 1re année. `null` pour la reconnaissance des prépas, des écoles d'ingénieurs et de commerce de Parcoursup et des « autres formations » de Parcoursup (lien Parcoursup ↔ ONISEP pas encore gardé).
  - Maquette : `data/sorties/programs_filtres_exemple.csv` (vraies lignes : ESRA, AIS et ECV en cinéma et animation, La Fémis, Louis-Lumière, un titre RNCP expiré, les MPSI de Louis-le-Grand, Fermat et Orsay, un BTS dont l'internat exclut les BTS).
- **Historique** :
  - v1 · 27/11 18h · Edouard (data) · première version implémentée : Parcoursup, ONISEP et Mon Master chargés sur dev ; règle de suppression des formations ajoutée après la relecture de la PR #27 de social.
  - v1.1 · 27/11 19h45 · Edouard (data) · ajout de `program_outcomes` (insertion InserSup des masters), format accepté par reco (Q-DAT-04) et déjà lu par front (PR #56) ; aucune colonne existante ne change.
  - v1.2, précision · 28/11 03h20 · Edouard (data) · `entry_level` rempli pour 200 diplômes d'ingénieur de l'ONISEP (sortie moins durée), demandé par reco (Q-REC-12) ; chargé sur dev (PR #159, aucun champ ne change).
  - v1.2, précision · 28/11 01h35 · Edouard (data) · `entry_level = 4` pour un master ONISEP d'1 an ; 135 M2 à entrée directe chargés après Q-DAT-08 (aucun champ ne change).
  - v1.2 · 27/11 22h45 · Edouard (data) · `entry_level` et trois types de spécialisation après un bac + 5 (question d'Edouard sur les diplômés d'école d'ingénieur ou d'architecture) ; à adapter par front avant le chargement (libellés).
  - v1.3 · 28/11 03h30 · Edouard (data) · profil des admis Parcoursup (mention Très bien, type de bac), demandé par reco (Q-REC-13) ; ajout de colonnes, rien ne casse (D-DAT-06).
  - v1.4 · 28/11 06h30 · Edouard (data) · colonnes des filtres (reconnaissance, coût par an, internat, classe étoilée), demandées par front ; chaque filtre ne vaut que pour certains types (D-DAT-07). La v1.3 (PR #161) est indépendante.

### C3 · Taxonomie
- Définition : reco · Remplissage : data · Consommateurs : data, front (filtres), reco (score, questionnaire) · Statut : v1 implémenté ; v1.1 (métiers ONISEP) proposée, relecture de data demandée · Version : 1.1
- **Définition v1** (migration `20261127183000_reco_taxonomie.sql`, écrite par data d'après la proposition de reco, PR #40) :

```sql
create table public.tags (
  id           text primary key,  -- 'dom.sciences', 'mat.mathematiques', 'met.onisep-123', 'spe.maths' ; ^(dom|mat|met|spe)\.[a-z0-9]+(-[a-z0-9]+)*$
  level        text not null,     -- domain | subject | job | specialty (préfixe dom | mat | met | spe)
  label        text not null,     -- affiché tel quel
  parent_id    text references public.tags (id),  -- sous-domaine → son domaine ; null sinon
  onisep_code  text,              -- libellé ou identifiant ONISEP ; null pour ce qu'ajoute reco
  synonyms     text[] not null default '{}',
  is_obsolete  boolean not null default false,
  source       text not null,     -- 'onisep' | 'manual'
  license      text               -- 'ODbL 1.0 (Onisep)' pour les étiquettes ONISEP
);
create table public.program_tags (
  program_id  text not null references public.programs (id) on delete cascade,  -- C2
  tag_id      text not null references public.tags (id),
  weight      real not null,      -- 0 à 1 : 1 = lien ONISEP direct, 0,8 = déduit de la même mention ailleurs (Q-REC-09)
  source      text not null,      -- 'onisep' | 'manual' | 'llm:<modèle>'
  created_at  timestamptz not null default now(),
  primary key (program_id, tag_id)
);
```
  - Contenu sur dev : 20 domaines `dom.*` et 132 sous-domaines `mat.*` de l'ONISEP, plus de 110 000 liens formation → étiquette. Reco ajoute dans son code, pas en base, 13 spécialités du bac `spe.*` et 17 familles de métiers `met.<famille>` (source `manual`), utilisées pour lire la phrase de projet.
- **v1.1 · Métiers ONISEP (proposée)** :
  - Les métiers du jeu [Idéo-Métiers de l'ONISEP](https://www.data.gouv.fr/datasets/ideo-metiers-onisep) (environ 1 000) entrent dans `tags` : `id = 'met.onisep-<numéro>'` (numéro de l'identifiant ONISEP `MET.<numéro>`), `level = 'job'`, `label` = libellé ONISEP tel quel (200 caractères au plus : la limite de `tags.label` passe de 120 à 200 dans la même migration), `parent_id = null`, `onisep_code = 'MET.<numéro>'`, `source = 'onisep'`, `license = 'ODbL 1.0 (Onisep)'`.
  - Nouvelle table `job_tags` (migration `20261127203000_reco_metiers.sql`, reco) : l'indexation ONISEP de chaque métier par domaine et sous-domaine, dans la même nomenclature que les formations.

```sql
create table public.job_tags (
  job_id  text not null references public.tags (id) on delete cascade,  -- métier ONISEP 'met.onisep-*'
  tag_id  text not null references public.tags (id),                     -- 'dom.*' ou 'mat.*'
  source  text not null default 'onisep',
  primary key (job_id, tag_id)
);
```
  - Lecture publique (RLS), écriture par data seulement. Un métier sans aucune indexation n'est pas chargé.
  - Usage : écran « Quels métiers t'intéressent ? » du questionnaire de reco, dans les deux parcours. On y montre les métiers reliés aux sous-domaines choisis, triés par le LLM dans cette liste fermée ; un métier choisi apporte ses étiquettes au profil (C5 v1.2).
- **Maquette** : `web/src/features/reco/mocks/onisep-jobs.ts` (8 métiers, reliés à de vrais `mat.*`, marqués maquette).
- **Garanties** : identifiants stables (un métier retiré par l'ONISEP passe `is_obsolete`, il n'est jamais supprimé) ; libellés ONISEP non modifiés ; chaque ligne garde sa source et sa licence.
- **Historique** :
  - v1 · 27/11 19h30 · reco (définition), data (migration et remplissage, PR #40) · domaines et sous-domaines ONISEP, liens avec les formations.
  - v1.1 · 27/11 20h40 · reco · métiers ONISEP (Idéo-Métiers) et table `job_tags` ; aucune colonne existante ne change.

### C4 · Domaines e-mail → établissement
- Fournisseur : data · Consommateur : social · Statut : validé (v1.1 relue par social, partie C2 par reco) et implémenté sur dev · Version : 1.1
- **Définition** (même migration) :

```sql
create table public.institution_email_domains (
  domain              text primary key,    -- en minuscules, sans '@' : 'ensai.fr', 'univ-rennes.fr'
  institution_id      text not null references public.institutions (id),
  includes_subdomains boolean not null default true,  -- 'eleve.ensai.fr' et 'etudiant.univ-rennes.fr' correspondent
  audience            text not null default 'all',    -- students | staff | all (sens : voir « Audience », v1.1)
  source              text not null        -- 'site-web-mesr', 'site-web-onisep', 'ror', 'dns-mx' (v1.1)
);

-- Établissement de l'adresse : domaine exact, ou sous-domaine si includes_subdomains ;
-- le domaine enregistré le plus long l'emporte ; null si aucun (ou adresse invalide).
public.institution_for_email(email text) returns text   -- id C1
-- institution_for_email('prenom.nom@eleve.ensai.fr')        → 'ror-00k206f19'
-- institution_for_email('x@etudiant.univ-rennes.fr')        → 'uai-0353074b'
```
- **Règles** : plusieurs domaines par établissement possibles ; un établissement sans domaine connu n'a pas de ligne (repli : vérification manuelle de social) ; un domaine posé sur une université vaut pour ses composantes par `parent_id` (c'est `is_verified_for` de social qui le prend en compte).
- **Contenu** (28/11 01h05, base dev) : 967 domaines, dont **89 domaines étudiants** pour 85 établissements (50 universités sur 73, 22 écoles d'ingénieurs sur 98, 9 écoles de commerce sur 72, 4 écoles d'art sur 179). Contenu de la v1 (27/11 18h) : 880 domaines, tirés des sites officiels (liste du ministère, ONISEP) et de ROR. Pour éviter les faux « étudiants vérifiés », ne sont **jamais** retenus : les sites des lycées, IFSI, MFR, CFA et associations (souvent un hôpital, une fédération ou un réseau), les domaines académiques ou partagés (`ac-*.fr`, `gouv.fr`, hébergeurs) ; un site partagé entre une fiche officielle et ses antennes va à la fiche officielle.
- **Audience (v1.1)** : le schéma ne change pas, seul le sens de la colonne est fixé.
  - `students` : domaine des **adresses étudiantes** (`eleve.ensai.fr`, `etudiant.univ-rennes.fr`). Là où un établissement en a au moins un, c'est **le seul** qui donne le badge « étudiant vérifié » : son domaine général ne vérifie plus personne (règle de social, T-SOC-17, `verify_my_email_affiliation`). Le personnel n'a donc plus le badge dans ces établissements.
  - `all` : domaine général, tiré du site web (étudiants et personnel confondus). Il vérifie seulement là où aucun domaine `students` n'est connu.
  - `staff` : prévu, jamais rempli par data aujourd'hui ; social ne le fait jamais vérifier.
- **Domaines étudiants (v1.1, source `dns-mx`)** : pour chaque domaine d'une université ou d'une école sans maison mère, data demande au DNS public (Cloudflare, DNS sur HTTPS) si `etu.`, `etud.`, `etudiant(s).`, `eleve(s).` ou `student(s).` devant ce domaine **reçoit vraiment des e-mails** (enregistrement MX). Un nom inventé sert de témoin : un domaine qui accepte n'importe quel nom (« joker ») est écarté. Le préfixe `edu.` est écarté (il peut désigner les enseignants). Rien n'est déduit d'un nom seul. Le domaine étudiant est rattaché au même établissement que le domaine général. Preuve par domaine (serveurs de messagerie, date) : `data/sorties/domaines_etudiants.csv`.
- **Jamais retenus (v1.1)**, quelle que soit la source : raccourcisseurs de liens (`bit.ly`…), collectivités (`*agglo*`, `*metropole*`) et ministère des Armées (`defense.gouv.fr`), en plus des exclusions de la v1 (Q-SOC-08).
- **Maquette** : `supabase/seed/institution_email_domains.csv` (avec deux lignes `students` : `eleve.ensai.fr`, `etudiant.univ-rennes.fr`) ; liste complète des domaines étudiants : `data/sorties/domaines_etudiants.csv`.
- **Garanties** : la signature de `institution_for_email` ne change pas sans nouvelle version ; un domaine n'est jamais rattaché à un établissement s'il est partagé par plusieurs établissements sans fiche officielle commune ; un domaine `students` a toujours une preuve publique (MX) ou un test réel ; un établissement sans domaine `students` garde son domaine général en `all`.
- **Limite connue** : une ancienne adresse étudiante qui reçoit encore des e-mails passerait pour l'actuelle ; et les composantes (IUT, UFR) ont parfois leur propre domaine de site (`iut-rennes.univ-rennes.fr`), sans domaine étudiant (suggestion faite à social dans la PR #95 : chercher aussi le domaine étudiant de la maison mère).
- **Historique** :
  - v1 · 27/11 18h · Edouard (data) · fonction proposée en Q-DAT-02 et acceptée par social ; règles d'exclusion des domaines ajoutées après vérification d'un échantillon.
  - v1.1 · 28/11 01h05 · Edouard (data) · sens de `audience` (règle T-SOC-17 de social), domaines étudiants `dns-mx`, exclusions de Q-SOC-08 (D-DAT-05) ; schéma inchangé.

### C5 · API de recommandation
- Fournisseur : reco · Consommateurs : front, pages de reco · Statut : v1.1 à v1.5 implémentées (v1.5 validée dans la #207) ; v1.6 proposée · Version : 1.6
- **Route** : `POST /api/reco` (serveur ; le LLM n'est jamais appelé depuis le navigateur). 400 si l'entrée est invalide, 503 si la base ne répond pas ; un résultat vide n'est jamais une erreur (élargissement automatique, signalé dans `relaxations`).
- **Définition de référence** : `web/src/features/reco/types.ts`, importable par `import type { RecoRequest, RecoResponse } from "@/features/reco"`. Résumé :

```ts
type RecoRequest =
  | { track: "post_bac"; profile: { currentLevel: "seconde" | "premiere" | "terminale" | "bac_plus_1" | "bac_plus_2";
        bacType: "general" | "technological" | "vocational"; specialties: string[]; favoriteSubjects: string[];
        interestDomains: string[]; targetJobs?: string[] /* v1.2 */; pathways?: Pathway[] /* v1.4 */;
        currentStudies?: "licence" | "cpge" | "health" | "bts_but" | "other" /* v1.5 */; goal?: "continue" | "reorient" /* v1.5 */;
        format: FormatPreferences };
      project?: string; weights?: Partial<Weights> }
  | { track: "master"; profile: { currentLevel: "bac_plus_3" | "bac_plus_4" | "bac_plus_5"; currentProgram: string;
        disciplines: string[]; specialization: string[]; targetJobs: string[];
        orientation: "professional" | "research" | "any"; format: FormatPreferences };
      project?: string; weights?: Partial<Weights> };
// RecoResponse : interpretedProfile, weights, relaxations, results (50 au plus : programId, institutionId, summary,
// scores, totalScore, explanation { text, source, facts }, otherLocations?, locationCount?), meta { model, durationMs, version, isMock }
// v1.6 : summary.filters? et otherLocations[].filters? : { sector, apprenticeship, stateRecognized, tuitionPerYear, hasBoarding, hasStarClass } (null = inconnu)
```
  - Critères : `fit`, `selectivity` (plus sélective = mieux ; taux fragile, sous 5 propositions, compté comme inconnu), `success` (insertion à 18 mois des masters, C2 v1.1), `sector`, `apprenticeship`, `duration`. Donnée manquante : affichée « non renseignée », comptée à la médiane de la liste au classement.
  - Depuis D-REC-04 (28/11) : `selectivity` reste calculée et affichée, mais son poids par défaut vaut 0 et elle n'a pas de curseur ; une formation proposée dans plusieurs établissements a une seule carte, et `otherLocations` est rangée par ville (aucun établissement mis en avant). La forme de la réponse ne change pas.
- **v1.2 (proposée)** : `targetJobs` devient facultatif dans le profil post-bac (absent = aucun métier). Dans les deux parcours, il peut contenir des métiers ONISEP `met.onisep-*` (C3 v1.1) en plus des familles `met.*` de reco ; le moteur remplace chaque métier ONISEP par ses étiquettes (`job_tags`), avec le poids d'un métier visé. Ajout facultatif : rien ne casse.
- **v1.3 (proposée) · Composant `<SimilarFormations>`** : les formations proches d'une formation, dans d'autres établissements, pour la fiche établissement de front (T-REC-18, attendu dans la proposition de contrats de front). Ajout facultatif : rien ne casse.

```tsx
import { SimilarFormations } from "@/features/reco";
// Composant serveur : il lit la base lui-même. À placer dans un composant serveur, jamais sous "use client".
<SimilarFormations programId={formation.id} className="mt-6" />  // programId = C2 programs.id (obligatoire) ; className facultatif
```
  - Contenu : 6 formations au plus, une par titre (les parcours d'un même master comptent pour un). D'abord la même formation ailleurs (« Même formation », « Aussi dans N autres établissements »), puis les plus proches par leurs sous-domaines ONISEP en commun (C3 `program_tags`, indice de Jaccard pondéré, « (généralités) » comptés à moitié), au même niveau de sortie (`level_after_bac`), sur la même famille de plateforme (post-bac ou Mon Master), hors établissement de départ ; jamais de spécialisation après un bac + 5 pour une formation post-bac. Chaque carte affiche le type de diplôme, l'établissement, la ville, jusqu'à 3 étiquettes en commun, et mène à `routes.etablissement(id, "formations", { formation })` (C9).
  - Rendu : titre `<h3>` « Formations proches dans d'autres établissements », prévu pour la fin de la `<section>` de l'onglet Formations (sous son `<h2>`). Squelette pendant le chargement (`Suspense` intégré, la fiche n'attend pas). **Aucun rendu** si la formation n'existe pas, si rien n'est assez proche ou si la base ne répond pas : la fiche n'est jamais cassée.
  - Emplacement proposé à front, dernière ligne de la `<section>` de `OngletFormations` : `{selectionnee && <SimilarFormations programId={selectionnee.id} className="mt-6" />}`.
  - Comme celle de social, la vitrine `@/features/reco` s'importe désormais côté serveur seulement (composants serveur, routes) : un composant `"use client"` qui l'importerait casserait la build.
- **v1.4 · Voies post-bac** : `pathways?: Pathway[]` dans le profil post-bac, facultatif ; `Pathway = "cpge" | "engineering_school" | "but" | "bts" | "licence" | "art_school"` (liste `PATHWAYS` de `web/src/features/reco/types.ts`). Rempli par la question « Quel type de formation envisages-tu après le bac ? » du questionnaire ; le moteur y ajoute les voies lues dans la phrase de projet (LLM, liste fermée, puis mots-clés). Effet : une prépa est jugée sur sa destination (écoles d'ingénieurs, de commerce, agro-véto, ENS) et sur les spécialités conseillées ; une voie demandée remonte dans le classement ; un lycéen ne voit plus les formations qui recrutent à bac + 2 (écoles post-prépa). Une valeur hors liste rend la requête invalide (400). Ajout facultatif : rien ne casse (T-REC-27, anomalie « aucune CPGE pour un projet prépa puis école d'ingénieur »).
- **v1.5 · Bac + 1 et bac + 2 : continuer ou se réorienter** (T-REC-34, signalé par Théau : un étudiant en bac + 1 ou bac + 2 était toujours traité comme en réorientation). Deux champs facultatifs dans le profil post-bac, gardés seulement quand `currentLevel` vaut `bac_plus_1` ou `bac_plus_2` (ignorés sinon) :
  - `currentStudies` : formation suivie, `"licence" | "cpge" | "health" | "bts_but" | "other"` (licence, prépa, santé PASS ou LAS, BTS ou BUT, autre). Enregistrée et affichée, pas encore utilisée dans le score.
  - `goal` : `"continue"` → formations accessibles après un bac + 2 (C2 `entry_level` = 2 : licences pro, écoles d'ingénieurs), sans logique de voie « après le bac » ; absent ou `"reorient"` → parcours post-bac habituel (v1.4).
  - Exception, santé (`currentStudies` = `"health"`, PASS ou LAS) avec `goal` = `"continue"` : formations post-bac du domaine santé (sous-domaines C3 médical, paramédical, santé en général), sans le PASS ni les formations qui recrutent à bac + 2 (code dans la PR #208). Les 2es années de médecine, pharmacie, odontologie et maïeutique ne sont pas dans C2 : elles ne sont jamais proposées.
  - Une valeur hors liste rend la requête invalide (400). Sans ces champs, rien ne change : ajout facultatif, rien ne casse.
  - Exemple : `{ "track": "post_bac", "profile": { "currentLevel": "bac_plus_2", "bacType": "general", "specialties": [], "favoriteSubjects": ["mat.mathematiques"], "interestDomains": ["dom.sciences"], "currentStudies": "cpge", "goal": "continue", "format": { "duration": "any", "apprenticeship": "any", "sector": "any" } } }` → écoles d'ingénieurs et licences pro.
- **v1.6 (proposée) · Faits des filtres de `/resultats`** (T-REC-36, D-DAT-07). Champ facultatif `filters` dans `summary` et dans chaque `otherLocations[]` : `{ sector: "public" | "private" | null; apprenticeship: boolean | null; stateRecognized: boolean | null; tuitionPerYear: number | null; hasBoarding: boolean | null; hasStarClass: boolean | null }`, lu dans C1 (`sector`) et C2 v1.4 (`apprenticeship`, `is_state_recognized`, `tuition_per_year_eur`, `has_boarding`, `has_star_class`) ; `null` = inconnu, jamais deviné. La page de reco s'en sert pour des filtres qui retirent des formations (même règle que la recherche de front). Ajout facultatif : rien ne casse.
- **Maquette** : `web/src/features/reco/mocks/reco-responses.ts` (3 profils, `meta.isMock = true`). v1.3 : pas de maquette, le composant lit directement les vraies données ; exemple à ouvrir : `/etablissements/uai-0061817t?onglet=formations&formation=psup-2327` (BUT Science des données). v1.5 : pas de nouvelle maquette, seule la requête gagne deux champs facultatifs.
- **Garanties** : jamais d'invention (toute formation, tout établissement et tout chiffre viennent de C1 et C2) ; chaque chiffre cité dans `facts` avec sa source ; la route répond sans LLM (explications par gabarit). `<SimilarFormations>` : propriétés stables, aucun appel au LLM, contenu de démonstration marqué « Exemple ».
- **Historique** :
  - v1 · 27/11 18h · reco · route sur les vraies données (T-REC-07).
  - v1.1 · 27/11 18h30 · reco · `otherLocations` et `locationCount` (formations identiques regroupées).
  - v1.2 · 27/11 20h40 · reco · `targetJobs` facultatif en post-bac, métiers ONISEP acceptés.
  - v1.3 · 28/11 0h20 · reco · composant `<SimilarFormations programId>` pour la fiche établissement (T-REC-18).
  - v1.4 · 28/11 3h · reco · voies post-bac `pathways` (T-REC-27).
  - v1.5 · 28/11 10h30 · reco · bac + 1 et bac + 2 : `currentStudies` et `goal` (T-REC-34, code dans la PR #205) ; rappel de D-REC-04 (sélectivité affichée, poids 0, établissements rangés par ville).
  - v1.6 · 28/11 11h45 · reco · faits des filtres `summary.filters` et `otherLocations[].filters` (T-REC-36, code dans la PR #217).

### C6 · Utilisateur, profil, statut vérifié
- Fournisseur : social · Consommateurs : front (en-tête, avatar), reco (personnalisation éventuelle) · Statut : v3.1 implémentée (PR #110, #195) ; v3.2 (infos du profil visibles des membres connectés, D-SOC-10) proposée · Version : 3.2
- **Principe** : pas de rôle global. « Vérifié » vaut toujours *pour un établissement donné* (licence à Rennes 2, candidat à Rennes) : utiliser `getBadge` ou `<VerifiedBadge>`, ne jamais recalculer.
- **Définition** (migrations `*_social_profiles`, `*_social_affiliations`, `*_social_avatars`) :

```sql
-- Lecture par les autres rôles : uniquement la vue publique (jamais la date de naissance ni l'e-mail).
public.public_profiles (
  id           uuid,      -- = auth.users.id
  pseudo       text,      -- 3 à 30 caractères [A-Za-z0-9_.-], unique sans tenir compte de la casse
  is_demo      boolean,   -- profil fabriqué pour la démo : afficher « Exemple »
  avatar_color text,      -- v2 · clé de COULEURS_AVATAR (web/src/components/profil/avatar.tsx), null = déduite du pseudo
  avatar_icon  text,      -- v2 · clé de ICONES_AVATAR, null = initiale du pseudo
  avatar_path  text       -- v2 · photo « <uid>/<nom>.jpg|png|webp » du bucket public avatars, null = aucune
)
-- Statut d'une affiliation (table affiliations, privée : visible seulement par les badges)
verification_status : 'declared' | 'email_verified' | 'sponsored' | 'manual_pending' | 'manual_verified'
```

```ts
// import { getCurrentUser, getBadge } from "@/features/social"   (côté serveur)
export type CurrentUser = {
  id: string;
  pseudo: string | null;        // null juste après le premier lien, tant que le profil n'est pas créé
  profileComplete: boolean;     // false = envoyer vers /profil
  isAdult: boolean | null;      // calculé côté serveur ; l'âge et la date de naissance ne sortent jamais
  affiliations: {
    institutionId: string;
    programId: string | null;   // v2.1 · formation déclarée (de l'établissement ou d'une composante), null = non dite
    level: NiveauCursus | null; // v2.2 · niveau déclaré, union des valeurs de NIVEAUX_CURSUS (import type { NiveauCursus } from "@/features/social")
    promoYear: number | null;   // v2.1 · promo déclarée : année du diplôme
    status: VerificationStatus;
  }[];
  avatar: ChoixAvatar;          // v2 · à passer tel quel à <Avatar choix={…} /> de front
} | null;                       // null = personne n'est connecté
export async function getCurrentUser(): Promise<CurrentUser>;

export type Badge = {
  kind: "verified" | "declared" | "candidate";
  institutionName?: string;     // présent si kind = "verified" ou "declared"
  programName?: string;         // déclarés sur /profil (v2.1), selon les réglages de l'utilisateur :
  level?: string;               // « L3 », « M1 »… (formation et niveau affichés par défaut,
  promoYear?: number;           // promo affichée par défaut dès qu'elle est renseignée)
  isDemo: boolean;
};
export async function getBadge(userId: string, institutionId: string): Promise<Badge>;
```
- **Règles** : `verified` si l'utilisateur a une affiliation `email_verified`, `sponsored` ou `manual_verified` à l'établissement, à sa maison mère (`parent_id` de C1) ou à l'une de ses composantes ; `declared` s'il n'a qu'une affiliation déclarée ; sinon `candidate`. La vérification par e-mail utilise C4, sur une adresse prouvée par le lien de connexion ; si l'établissement a un domaine `audience = 'students'`, seul celui-ci vérifie (PR #95). Compte : 17 ans minimum. Photo (v2) : réservée aux étudiants vérifiés **et majeurs**, contrôlée par la base et par Storage (2 Mo, JPEG, PNG ou WebP).
- **Cursus déclaré (v2.1)** : sur `/profil`, un étudiant vérifié choisit sa formation parmi celles de son établissement et de ses composantes, son niveau dans une liste fixe, rangée par famille (`GROUPES_NIVEAUX`, exportée par la vitrine) : L1 à L3 et LP, M1 et M2, BUT 1 à 3, BTS 1 et 2, CPGE 1 et 2, études de santé (PASS, LAS 1 à 3, DFGSM 2 et 3, DFASM 1 à 3, Internat, depuis la v2.2), DN MADE 1 à 3 (v2.2), 1A à 5A, Doctorat, Diplômé et sa promo (année du diplôme). La base refuse une formation d'un autre établissement et un niveau hors liste (`program_belongs_to`, `is_known_level`). Ce sont des informations **déclarées** : seul l'établissement est vérifié.
- **Infos facultatives (v3, v3.1)** : sur `/profil`, chacun peut indiquer son niveau actuel, 5 domaines d'intérêt au plus et une présentation courte (pas de ville, choix de Nassim). La base refuse toute valeur hors liste. Depuis la v3.1 (PR #195, demande de Milyan) : niveau actuel = Seconde, Première, Terminale puis la liste du cursus (`GROUPES_NIVEAUX_ACTUELS`), les anciennes valeurs `lycee`, `prepa`, `licence`, `master` restant acceptées ; domaines = les 20 domaines ONISEP de C3 (`dom.*`), les anciens grands domaines ayant été convertis.
- **Visibilité (v3.2, D-SOC-10, remplace « privées » de la v3)** : un **membre connecté** voit le niveau actuel, les domaines et la présentation d'un autre membre sur son profil public `/membres/[id]`, avec le pseudo, l'avatar (photo comprise) et le badge. Un visiteur sans compte ne voit que le pseudo, l'avatar et le badge. Pour un compte de **moins de 18 ans**, ces trois infos ne sont jamais montrées aux autres, et rien n'indique pourquoi (comme pour la demande cachée, D-SOC-04 : on ne révèle pas qu'un membre est mineur). Elles restent hors de `public_profiles`, lisible sans compte.

```sql
-- Table profiles (lecture directe : son propriétaire seulement, politique profiles_select_own)
current_level text,           -- v3.1 · 'Seconde' | 'Première' | 'Terminale' | une valeur de NIVEAUX_CURSUS ; anciennes 'lycee' | 'prepa' | 'licence' | 'master' ; null = non dit
interests     text[] not null default '{}',  -- v3.1 · 5 au plus, ids dom.* de C3 (DOMAINES_ONISEP de web/src/lib/data/domaines.ts)
bio           text            -- 200 caractères au plus, null = aucune

-- v3.2 · lecture par un autre membre (security definer)
public.member_infos(p_user uuid) returns table (current_level text, interests text[], bio text)
-- Réservée aux connectés. 1 ligne pour un membre existant ; pour un compte de moins de 18 ans, les trois
-- colonnes sont vides, exactement comme un profil non rempli (on ne révèle pas l'âge).
public.member_badges(p_user uuid) returns table (institution_id text, kind text, institution_name text,
  program_name text, level_label text, promo_year smallint, is_demo boolean)
-- v3.2 · badges du membre dans tous ses établissements (mêmes colonnes et mêmes réglages que badges_for), lisible par tous.
-- select * from public.member_infos('…uuid d''Hugo…');  → ('M1', '{dom.sciences,dom.informatique-internet}', 'En M1 à Rennes…')
```
- **Maquette** : comptes de démo de `web/src/features/social/demo/demo.sql` (Léa candidate ; Hugo vérifié à l'Université de Rennes, M1 du master `mm-1701347rrjgm`, ce qui donne le badge « Étudiant vérifié · Université Rennes · Master … · M1 »), sur la base dev.
- **Garanties** : l'`id` d'un utilisateur ne change jamais ; ni l'e-mail ni la date de naissance ne sont lisibles par un autre utilisateur (RLS) ; tout contenu d'un compte de démo est `is_demo` (PR #97) ; `getCurrentUser` lit la base une seule fois par requête.
- **Historique** :
  - v1 · 27/11 18h30 · Nassim (social) · profils, affiliations, `getCurrentUser`, `getBadge` (PR #20 et #27). Proposition présentée hors réunion (le point 0 n'a pas eu lieu) ; utilisée par front depuis Q-SOC-04.
  - v2 · 27/11 22h30 · Nassim (social) · avatar (Q-FRT-08 de front) : 3 colonnes dans `public_profiles`, champ `avatar` de `CurrentUser`. Ajout sans changement cassant.
  - v2.1 · 28/11 01h50 · Nassim (social) · cursus déclaré sur `/profil` (formation, niveau, promo) : `level` et `promoYear` dans `CurrentUser.affiliations`, badges plus complets (D-SOC-05). Ajout sans changement cassant.
  - v2.2 · 28/11 02h15 · Nassim (social) · `level` typé `NiveauCursus` (suggestion de Théau sur la #137), niveaux des études de santé et des DN MADE (remarque d'Edouard sur la #135). Rien ne casse : les valeurs possibles sont les mêmes, plus 13 nouvelles.
  - v3 · 28/11 05h10 · Nassim (social) · infos facultatives du profil (niveau actuel, domaines, présentation ; pas de ville), codées par front en renfort (PR #110, demande de Milyan) ; privées, hors de `public_profiles` (D-SOC-07, relecture de social). Ajout sans changement cassant : aucune interface existante ne change.
  - v3.1 · 28/11 07h50 · Nassim (social) · niveau actuel plus fin (lycée, puis liste du cursus) et 20 domaines ONISEP, 5 au plus ; codé par front en renfort (PR #195, migration `…070000` appliquée sur dev). Anciennes valeurs converties ou acceptées : rien ne casse.
  - v3.2 · 28/11 07h50 · Nassim (social) · niveau, domaines et présentation visibles des membres connectés sur `/membres/[id]`, jamais pour un mineur (D-SOC-10) : fonctions `member_infos` et `member_badges`. Ajout sans changement cassant.

### C7 · Composants et pages de social
- Fournisseur : social · Consommateur : front · Statut : implémenté (`<ReviewsSummary>` et `<ReviewsList>` dans la PR #64) · Version : 1
- **Définition** (`import { … } from "@/features/social"` ; composants serveur, à placer tels quels) :

| Composant | Propriétés | Rendu |
|---|---|---|
| `<LoginButton />` | aucune | en-tête : « Se connecter », « Finir mon profil », ou avatar + pseudo (lien vers `/profil`) |
| `<VerifiedBadge userId institutionId />` | `userId: string`, `institutionId: string` (id C1) | « Étudiant vérifié · établissement · formation · niveau », « Déclaré, non vérifié · … » ou « Candidat » ; « Exemple » si démo |
| `<SocialLink institutionId />` | `institutionId: string` | lien vers l'onglet Social, avec le nombre de questions |
| `<ReviewsSummary institutionId programId? />` | `programId?: string` (id C2) | les 4 moyennes et le nombre d'avis ; rien sous 3 avis (PR #64) |
| `<ReviewsList institutionId limit? />` | `limit?: number` (5 par défaut) | derniers avis vérifiés, et « Donner mon avis » pour un étudiant vérifié (PR #64) |

Pages de `web/src/app/(social)/` (URL tenues dans C9) :

| URL | Contenu |
|---|---|
| `/connexion?suivant=&erreur=` | connexion par e-mail + mot de passe ; lien par e-mail pour la première connexion ou le mot de passe oublié |
| `/auth/confirm` | arrivée depuis le lien de l'e-mail (`token_hash`), puis `/profil` ou `suivant` |
| `/profil?suivant=` | création du profil, pseudo, avatar et photo, vérification, mot de passe, déconnexion |
| `/social/[institutionId]?onglet=faq\|canal&formation=` | onglet Social : FAQ (par défaut, avec les questions des élèves) et Canal (D-SOC-06) |
| `/social/[institutionId]/questions/[questionId]` | une question et ses réponses, en temps réel |
| `/social/[institutionId]/avis` | donner, modifier ou supprimer son avis (PR #64) |
| `/formations/[id]` | page d'une formation : chiffres officiels, anciens, chiffres des étudiants (D-SOC-09) |
| `/membres/[id]` | profil public d'un membre et bouton « Envoyer un message privé » (D-SOC-07, D-SOC-10) |
| `/messages`, `/messages/nouveau?a=&etablissement=`, `/messages/[requestId]` | messages privés (D-SOC-02, D-SOC-08) |
| `/moderation` | file des signalements, modérateurs seulement |

- **Maquette** : pas de fausses données à part : les composants lisent la base dev, où `demo.sql` remplit l'espace du master de la démo (`uai-0353074b`).
- **Garanties** : les propriétés ci-dessus ne changent pas sans nouvelle version ; un composant sans données (Supabase non configuré, aucun avis) s'affiche vide, sans erreur ; aucun ne demande à front de lire une table de social.
- **Historique** :
  - v1 · 27/11 22h50 · Nassim (social) · composants et pages réellement en place (proposition du 27/11 16h dans `docs/equipe/social/contrats-proposition.md`, `<ChannelPreview>` abandonné : l'onglet Social est une page de social).

### C8 · Avis agrégés par établissement et par formation
- Fournisseur : social · Consommateurs : reco (affichage sur les résultats, Q-SOC-02), front (onglet École) · Statut : proposé, implémenté dans la PR #64 · Version : 1
- **Définition** (migration `*_social_reviews`, lecture publique) :

```sql
public.review_aggregates (
  institution_id text,      -- id C1
  program_id     text,      -- id C2 ; null = tout l'établissement
  review_count   integer,   -- 3 au minimum : sous 3 avis, aucune ligne
  avg_atmosphere double precision,  -- Ambiance et entraide (1 à 5, arrondi à une décimale)
  avg_teaching   double precision,  -- Pédagogie et disponibilité des profs
  avg_support    double precision,  -- Accompagnement et administration
  avg_campus     double precision,  -- Organisation et cadre de vie
  has_demo       boolean    -- au moins un avis de démo dans la moyenne : afficher « Exemple »
)
public.review_count(p_institution text) returns integer   -- nombre d'avis visibles, même sous 3
```
- **Règles** : un avis par étudiant vérifié et par établissement, modifiable et supprimable par son auteur ; avis masqués par la modération exclus ; 5 est toujours le meilleur ressenti, les moyennes peuvent donc servir telles quelles de critère de classement. Ce sont des ressentis subjectifs, à présenter comme tels (« selon N étudiants vérifiés »). Absence de ligne = pas assez d'avis, pas « mauvais établissement ».
- **Maquette** : 5 avis de démo sur le Master Mathématiques appliquées, statistique de l'Université de Rennes (`demo.sql`, à relancer après la PR #64).
- **Garanties** : jamais de moyenne sous 3 avis ; les noms de colonnes ne changent pas sans nouvelle version.
- **Historique** :
  - v1 · 27/11 22h50 · Nassim (social) · critères du 27/11 16h30 ; par rapport à la proposition, les deux niveaux sont calculés séparément, et `has_demo` et `review_count()` sont ajoutés.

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
| `/social/[institutionId]` | social | `onglet` = `faq` \| `canal` (défaut `faq` ; l'ancien `questions` ouvre les questions des élèves de la FAQ, D-SOC-06) · `formation` = C2 `programs.id` | lecture partielle sans compte (Q-SOC-03) |
| `/social/[institutionId]/questions/[questionId]` | social | — | idem |
| `/social/[institutionId]/avis` | social | — (donner ou modifier son avis, étudiant vérifié de l'établissement) | compte requis |
| `/formations/[id]` | social | `id` = C2 `programs.id` (`routes.formation`) | public |
| `/membres/[id]` | social | `id` = id de l'utilisateur (UUID, `routes.membre`) | public : pseudo, avatar, badges ; compte requis pour le niveau, les domaines, la présentation et le message privé (D-SOC-10) |
| `/messages` | social | — | compte requis, majeurs |
| `/messages/nouveau` | social | `a` = id du destinataire (UUID) · `etablissement` = C1 `institutions.id` où il est vérifié | compte requis, majeurs |
| `/messages/[requestId]` | social | — | les deux participants |
| `/moderation` | social | — | modérateurs |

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
  - v2.1 · 28/11 07h55 · Nassim (social) · lignes de social à jour : onglets `faq` et `canal` de `/social/[id]` (D-SOC-06), pages `/formations/[id]`, `/membres/[id]`, `/messages…`, `/moderation`. Ajout sans changement cassant : l'ancien `onglet=questions` marche toujours.

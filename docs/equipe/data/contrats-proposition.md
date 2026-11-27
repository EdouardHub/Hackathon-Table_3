# Data · propositions pour la réunion contrats (point 0)

*Note de travail de data (Edouard). Rien ici n'est validé : à discuter au point 0, puis data reporte ce qui est retenu dans `docs/commun/02-CONTRATS.md` avec la skill `contrat`.*
*Noms de tables et de colonnes en anglais (règle de CLAUDE.md), textes en français. Les exemples de valeurs sont fictifs.*

## Ce que data garantit pour C1, C2 et C4
- **Identifiants stables** : un `id` publié n'est jamais modifié ni réutilisé. Si deux établissements sont fusionnés, l'ancien `id` reste valide comme alias (table `institution_identifiers`, schéma `alias`) : un canal ou un lien déjà créé ne casse pas.
- **Traçabilité** : chaque ligne porte `source`, `license` et `imported_at`.
- **Démo** : toute ligne fabriquée pour la démo a `is_demo = true`.
- **Accès** : lecture publique (RLS : `select` pour `anon` et `authenticated`) ; écriture réservée au pipeline (clé service). Le schéma n'arrive que par une migration `*_data_*` relue.
- **Valeurs absentes** : `null` veut dire « inconnu », jamais zéro. Les formations hors Parcoursup n'ont pas de statistiques d'admission.

---

## C1 · Établissement (`institutions`)
Un établissement est un **lieu de formation** (université, IUT, UFR, école, lycée qui porte des BTS ou des prépas), avec un lien facultatif vers sa maison mère.

```sql
create table institutions (
  id            text primary key,        -- 'uai-0350000x' (France, UAI en minuscules) ou 'ror-0abcd1234' (ailleurs)
  name          text not null,           -- « École nationale de la statistique et de l'analyse de l'information »
  short_name    text,                    -- « ENSAI »
  country_code  char(2) not null,        -- ISO 3166-1 alpha-2 : 'FR'
  city          text,
  region        text,                    -- région française, null ailleurs
  latitude      double precision,
  longitude     double precision,
  kind          text not null,           -- university | engineering_school | business_school | iut | ufr | lycee | art_school | other
  sector        text,                    -- public | private (null si inconnu)
  website       text,
  parent_id     text references institutions(id),  -- ex. un IUT → son université
  source        text not null,           -- 'parcoursup' | 'monmaster' | 'onisep' | 'mesr' | 'ror' | 'demo'
  license       text not null,           -- 'Licence Ouverte 2.0' | 'CC0' | …
  imported_at   date not null,
  is_demo       boolean not null default false
);

create table institution_identifiers (
  institution_id text not null references institutions(id),
  scheme         text not null,          -- uai | ror | siret | wikidata | paysage | onisep | openalex | alias
  value          text not null,
  primary key (scheme, value)
);
```
- **Pour front** (Q-FRT-01) : nom, ville, pays, type, site web, source et date d'import sont tous là. Public ou privé = `sector`. Logo : pas prévu (aucune source ouverte fiable). Nombre d'étudiants : possible plus tard avec les effectifs du ministère, après J2.
- **Pour social** : `id` sert de clé aux canaux (`/canal/[etablissementId]`). Le format ne contient que des minuscules, des chiffres et des tirets, donc il passe tel quel dans une URL.
- **Pour reco** : `latitude` et `longitude` permettent le critère de distance.

## C2 · Formation (`programs`)
```sql
create table programs (
  id                 text primary key,   -- 'psup-<code formation Parcoursup>' | 'mm-<id Mon Master>' | 'onisep-<id ONISEP>'
  institution_id     text not null references institutions(id),
  name               text not null,      -- « BUT Science des données »
  degree_type        text not null,      -- bts | but | licence | licence_pro | cpge | dn_made | deust | master
                                         -- | engineering_degree | school_degree | rncp_title | other
  level_after_bac    smallint,           -- niveau atteint à la sortie : 2 (BTS), 3 (licence, BUT), 5 (master)…
  duration_years     numeric(3,1),
  admission_platform text not null,      -- parcoursup | monmaster | direct (candidature auprès de l'école)
  is_selective       boolean,
  capacity           integer,            -- places (Parcoursup / Mon Master)
  applicants         integer,            -- nombre de candidats (vœux)
  access_rate        numeric(5,2),       -- taux d'accès en %, publié par Parcoursup
  apprenticeship     boolean,            -- existe en apprentissage
  url                text,               -- fiche officielle (Parcoursup, Mon Master, ONISEP)
  description        text,               -- texte libre pour la recherche sémantique de reco
  source             text not null,
  license            text not null,
  imported_at        date not null,
  is_demo            boolean not null default false
);
```
- **Pour front** (Q-FRT-01) : intitulé = `name`, niveau = `level_after_bac`, type de diplôme = `degree_type`, durée = `duration_years`, sélectivité = `access_rate` et `is_selective`, lien vers la source = `url`.
- **Pour reco** : `description` est la matière première des embeddings. Les embeddings eux-mêmes vivent dans une table de reco (migration `*_reco_*`). Les étiquettes de la taxonomie (matières, domaines, métiers) iront dans une table `program_tags` définie par C3.
- **Formations discrètes** : les formations de l'ONISEP absentes de Parcoursup (écoles privées, art, audiovisuel…) sont incluses avec `admission_platform = 'direct'` et des statistiques à `null`.
- **À vérifier sur les fichiers téléchargés** : les noms exacts des colonnes de Parcoursup et de l'ONISEP, et la stabilité du code de formation Parcoursup d'une année à l'autre (sinon : identifiant calculé à partir de l'UAI et de l'intitulé, puis figé).

## C4 · Domaines e-mail → établissement (`institution_email_domains`)
```sql
create table institution_email_domains (
  domain              text primary key,  -- en minuscules, sans '@' : 'ensai.fr'
  institution_id      text not null references institutions(id),
  includes_subdomains boolean not null default true,  -- 'eleve.ensai.fr' correspond aussi à 'ensai.fr'
  audience            text not null default 'all',    -- students | staff | all
  source              text not null      -- 'hipolabs' | 'manual' | …
);

-- Fournie par data, appelée par social au moment de la vérification
create function institution_for_email(email text) returns text  -- id C1, ou null
-- règle : on prend la partie après '@', puis le domaine enregistré le plus long qui correspond
-- (égalité exacte, ou suffixe '.<domaine>' si includes_subdomains).
```
- Plusieurs domaines par établissement : oui, une ligne par domaine.
- Établissement sans domaine connu : aucune ligne, la fonction renvoie `null`. Social décide du repli (Q-DAT-02).
- Domaine posé sur une université : proposition, il vaut aussi pour ses composantes. La fonction renvoie l'université, et social peut accepter ses enfants (`parent_id`).
- Sources : liste Hipolabs university-domains-list (licence MIT, à vérifier) + saisie à la main pour les établissements de la démo. Pour l'ENSAI, on vérifiera le domaine exact des adresses étudiantes de l'équipe.

---

## Maquette (après validation)
Avec de vraies données plutôt que des données inventées : ~50 établissements et ~200 formations tirés de Parcoursup. On y met le pôle data/stats de la démo et quelques formations discrètes (par exemple l'audiovisuel), plus les domaines e-mail des établissements de la démo.
Chemins prévus : `supabase/seed/institutions.csv`, `supabase/seed/programs.csv`, `supabase/seed/institution_email_domains.csv`, chargés dans la base dev par `data/load.py`.

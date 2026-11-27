-- Référentiel des établissements et des formations (rôle data, T-DAT-06).
-- Contrats C1 (institutions), C2 (programs) et C4 (institution_email_domains),
-- tels que proposés dans docs/equipe/data/contrats-proposition.md et acceptés par front et social.
--
-- Accès : lecture publique (anon et authenticated) ; aucune écriture par l'API.
-- Le pipeline de data écrit avec une connexion Postgres directe (rôle postgres), qui contourne la RLS.
-- Garantie : un id publié n'est jamais modifié ni réutilisé (un id fusionné reste valide comme alias).

-- C1 · Établissement : un lieu de formation, avec un lien facultatif vers sa maison mère.
create table public.institutions (
  id            text primary key
                check (id ~ '^(uai|ror|demo)-[a-z0-9]+$'),   -- 'uai-0350000x', 'ror-0abcd1234'
  name          text not null,
  short_name    text,
  country_code  char(2) not null check (country_code ~ '^[A-Z]{2}$'),  -- ISO 3166-1 alpha-2
  city          text,
  region        text,
  latitude      double precision check (latitude between -90 and 90),
  longitude     double precision check (longitude between -180 and 180),
  kind          text not null check (kind in (
                  'university', 'engineering_school', 'business_school', 'iut', 'ufr',
                  'lycee', 'art_school', 'other')),
  sector        text check (sector in ('public', 'private')),
  website       text,
  parent_id     text references public.institutions (id),
  source        text not null,
  license       text not null,
  imported_at   date not null,
  is_demo       boolean not null default false,
  check (parent_id is distinct from id)
);

comment on table public.institutions is
  'C1 · Établissements (lieux de formation). Fournisseur : data. id stable, jamais modifié ni réutilisé.';

create index institutions_parent_id_idx on public.institutions (parent_id);

-- Identifiants externes (UAI, ROR, SIRET…) et alias des id fusionnés.
create table public.institution_identifiers (
  institution_id text not null references public.institutions (id) on delete cascade,
  scheme         text not null check (scheme in (
                   'uai', 'ror', 'siret', 'wikidata', 'paysage', 'onisep', 'openalex', 'alias')),
  value          text not null,
  primary key (scheme, value)
);

comment on table public.institution_identifiers is
  'C1 · Correspondance vers les identifiants externes ; scheme = alias pour un ancien id fusionné.';

create index institution_identifiers_institution_id_idx on public.institution_identifiers (institution_id);

-- C2 · Formation.
create table public.programs (
  id                 text primary key
                     check (id ~ '^(psup|mm|onisep|demo)-[a-z0-9_-]+$'),
  institution_id     text not null references public.institutions (id),
  name               text not null,
  degree_type        text not null check (degree_type in (
                       'bts', 'but', 'licence', 'licence_pro', 'cpge', 'dn_made', 'deust', 'master',
                       'engineering_degree', 'school_degree', 'rncp_title', 'other')),
  level_after_bac    smallint check (level_after_bac between 0 and 8),
  duration_years     numeric(3, 1) check (duration_years > 0),
  admission_platform text not null check (admission_platform in ('parcoursup', 'monmaster', 'direct')),
  is_selective       boolean,
  capacity           integer check (capacity >= 0),
  applicants         integer check (applicants >= 0),
  access_rate        numeric(5, 2) check (access_rate between 0 and 100),  -- en %
  apprenticeship     boolean,
  url                text,
  description        text,
  source             text not null,
  license            text not null,
  imported_at        date not null,
  is_demo            boolean not null default false
);

comment on table public.programs is
  'C2 · Formations. Fournisseur : data. Statistiques nulles quand la source ne les publie pas (hors Parcoursup).';

create index programs_institution_id_idx on public.programs (institution_id);

-- C4 · Domaines e-mail → établissement.
create table public.institution_email_domains (
  domain              text primary key
                      check (domain ~ '^[a-z0-9]([a-z0-9-]*[a-z0-9])?(\.[a-z0-9]([a-z0-9-]*[a-z0-9])?)+$'),
  institution_id      text not null references public.institutions (id),
  includes_subdomains boolean not null default true,
  audience            text not null default 'all' check (audience in ('students', 'staff', 'all')),
  source              text not null
);

comment on table public.institution_email_domains is
  'C4 · Domaines e-mail des établissements (en minuscules, sans @). Fournisseur : data. Lu par social.';

create index institution_email_domains_institution_id_idx on public.institution_email_domains (institution_id);

-- C4 · Établissement correspondant à une adresse e-mail, ou null.
-- Règle : domaine exact, ou sous-domaine si includes_subdomains ; le domaine enregistré le plus long l'emporte.
create function public.institution_for_email(email text)
returns text
language sql
stable
set search_path = ''
as $$
  with adresse as (
    select lower(trim(split_part(email, '@', 2))) as dom
    where position('@' in coalesce(email, '')) > 0
  )
  select d.institution_id
  from public.institution_email_domains d, adresse a
  where a.dom = d.domain
     or (d.includes_subdomains and right(a.dom, length(d.domain) + 1) = '.' || d.domain)
  order by length(d.domain) desc
  limit 1
$$;

comment on function public.institution_for_email(text) is
  'C4 · Renvoie l''id C1 de l''établissement du domaine de l''adresse (le plus long qui correspond), ou null.';

grant execute on function public.institution_for_email(text) to anon, authenticated;

-- Lecture publique, aucune écriture par l'API.
alter table public.institutions              enable row level security;
alter table public.institution_identifiers   enable row level security;
alter table public.programs                  enable row level security;
alter table public.institution_email_domains enable row level security;

create policy "lecture publique" on public.institutions              for select to anon, authenticated using (true);
create policy "lecture publique" on public.institution_identifiers   for select to anon, authenticated using (true);
create policy "lecture publique" on public.programs                  for select to anon, authenticated using (true);
create policy "lecture publique" on public.institution_email_domains for select to anon, authenticated using (true);

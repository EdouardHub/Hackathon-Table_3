-- Taxonomie C3 : étiquettes (tags) et liens formation ↔ étiquette (program_tags).
-- Définition : reco (docs/equipe/reco/contrats-proposition.md, section C3). Remplissage : data.
-- Écrite par data avec l'accord de reco, d'après sa proposition, pour débloquer le chargement (T-DAT-11).
-- Écarts avec la proposition, signalés dans la PR : colonnes source et license sur tags
-- (règle de CLAUDE.md : chaque ligne importée garde sa source et sa licence), contraintes de format.
-- Dépend de : 20261127164000_data_referentiel (programs).
--
-- Accès : lecture publique (anon et authenticated) ; aucune écriture par l'API.
-- Data charge avec une connexion Postgres directe (data/load.py), qui contourne la RLS.
-- Garantie : un id d'étiquette ne change jamais ; une étiquette retirée est marquée obsolète, pas supprimée.

create table public.tags (
  id           text primary key
               check (id ~ '^(dom|mat|met|spe)\.[a-z0-9]+(-[a-z0-9]+)*$'),  -- 'dom.sciences', 'mat.statistiques'
  level        text not null check (level in ('domain', 'subject', 'job', 'specialty')),
  label        text not null check (char_length(label) between 1 and 120),  -- affiché : « Sciences »
  parent_id    text references public.tags (id),  -- matière ou métier → son domaine ; null pour un domaine ou une spécialité
  onisep_code  text,               -- libellé ONISEP (« sciences/mathématiques ») ; null pour ce qu'ajoute reco (spe.*)
  synonyms     text[] not null default '{}',  -- aide à l'étiquetage et à l'interprétation de la phrase de projet
  is_obsolete  boolean not null default false,
  source       text not null,      -- 'onisep' | 'manual'
  license      text,               -- 'ODbL 1.0 (Onisep)' pour les étiquettes ONISEP ; null pour celles de reco
  check (parent_id is distinct from id),
  -- Le préfixe de l'id suit le niveau : dom = domain, mat = subject, met = job, spe = specialty.
  check (split_part(id, '.', 1) = case level when 'domain' then 'dom' when 'subject' then 'mat'
                                             when 'job' then 'met' when 'specialty' then 'spe' end)
);

comment on table public.tags is
  'C3 · Étiquettes (domaines, matières, métiers, spécialités). Définition : reco ; remplissage : data. id stable, jamais modifié ; une étiquette retirée passe is_obsolete.';

create index tags_parent_id_idx on public.tags (parent_id);

create table public.program_tags (
  -- « on delete cascade » : une formation retirée lors d'une reconstruction du référentiel emporte ses liens.
  program_id  text not null references public.programs (id) on delete cascade,  -- C2
  tag_id      text not null references public.tags (id),                        -- C3
  weight      real not null check (weight between 0 and 1),
  source      text not null check (source in ('onisep', 'manual') or source ~ '^llm:[a-z0-9._-]+$'),
  created_at  timestamptz not null default now(),
  primary key (program_id, tag_id)
);

comment on table public.program_tags is
  'C3 · Liens formation ↔ étiquette. source = onisep (licence ODbL 1.0, « Source : Onisep »), llm:<modèle> ou manual.';

create index program_tags_tag_id_idx on public.program_tags (tag_id);

alter table public.tags         enable row level security;
alter table public.program_tags enable row level security;

create policy "lecture publique" on public.tags         for select to anon, authenticated using (true);
create policy "lecture publique" on public.program_tags for select to anon, authenticated using (true);

-- Taxonomie C3 v1.1 : métiers ONISEP (Idéo-Métiers) et leur indexation par domaine et sous-domaine.
-- Définition : reco (docs/commun/02-CONTRATS.md, C3 v1.1). Remplissage : data (T-DAT-15).
-- Dépend de : 20261127183000_reco_taxonomie (tags).
--
-- Les métiers eux-mêmes sont des lignes de `tags` (level = 'job', id 'met.onisep-<numéro>', source 'onisep',
-- licence ODbL) : aucune colonne de `tags` ne change. Cette migration n'ajoute que les liens métier → étiquette.
-- Accès : lecture publique (anon et authenticated) ; aucune écriture par l'API.
-- Data charge avec une connexion Postgres directe (data/load.py), qui contourne la RLS.

-- Un libellé de métier ONISEP fait 126 caractères : la limite de tags.label passe de 120 à 200 (demande de data, PR #77).
alter table public.tags drop constraint tags_label_check;
alter table public.tags add constraint tags_label_check check (char_length(label) between 1 and 200);

create table public.job_tags (
  -- « on delete cascade » : un métier retiré emporte ses liens (en pratique il passe is_obsolete, C3).
  job_id  text not null references public.tags (id) on delete cascade
          check (job_id ~ '^met\.onisep-[a-z0-9-]+$'),
  tag_id  text not null references public.tags (id)
          check (tag_id ~ '^(dom|mat)\.'),
  source  text not null default 'onisep' check (source in ('onisep', 'manual') or source ~ '^llm:[a-z0-9._-]+$'),
  primary key (job_id, tag_id)
);

comment on table public.job_tags is
  'C3 v1.1 · Indexation des métiers ONISEP (tags met.onisep-*) par domaine et sous-domaine ONISEP (dom.*, mat.*). Définition : reco ; remplissage : data. Source : Onisep, ODbL 1.0.';

-- L'écran des métiers part des sous-domaines choisis : recherche par tag_id.
create index job_tags_tag_id_idx on public.job_tags (tag_id);

alter table public.job_tags enable row level security;

create policy "lecture publique" on public.job_tags for select to anon, authenticated using (true);

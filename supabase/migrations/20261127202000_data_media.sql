-- Logos et photos des établissements (rôle data) : contrat C1 v1.1, table institution_media.
-- Source : Wikidata (logo P154 ou P8972, photo P18) et fichiers de Wikimedia Commons, tous libres ou du domaine
-- public. Jamais de logo pris sur le site d'une école. Licence, auteur et mention « marque déposée » conservés.
-- Dépend de : 20261127164000_data_referentiel (institutions).
--
-- Accès : lecture publique (anon et authenticated) ; aucune écriture par l'API.
-- Data charge avec une connexion Postgres directe (data/load.py), qui contourne la RLS.

create table public.institution_media (
  institution_id       text not null references public.institutions (id) on delete cascade,
  kind                 text not null check (kind in ('logo', 'photo')),
  image_url            text not null check (image_url ~ '^https://(upload|thumb)\.wikimedia\.org/'),  -- vignette de 400 px environ
  file_page            text not null check (file_page ~ '^https://commons\.wikimedia\.org/'), -- page du fichier (licence complète)
  author               text,                 -- à afficher quand attribution_required
  license              text not null,        -- 'CC BY-SA 4.0', 'Public domain', 'CC0'…
  attribution_required boolean not null,
  trademarked          boolean not null default false,  -- logo déposé comme marque : l'afficher pour identifier, rien d'autre
  inherited_from       text references public.institutions (id),  -- composante qui reprend le logo de sa maison mère
  source               text not null,        -- 'wikidata+commons'
  primary key (institution_id, kind),
  check (not attribution_required or author is not null),
  check (inherited_from is null or (kind = 'logo' and inherited_from <> institution_id))
);

comment on table public.institution_media is
  'C1 · Logo et photo des établissements, fichiers libres de Wikimedia Commons. Fournisseur : data. Afficher author et license quand attribution_required.';

alter table public.institution_media enable row level security;

create policy "lecture publique" on public.institution_media for select to anon, authenticated using (true);

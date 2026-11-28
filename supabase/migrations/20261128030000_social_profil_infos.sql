-- Social · infos facultatives du profil (C6 v3) : niveau actuel, ville, domaines d'intérêt, présentation.
-- Codé par front en renfort de social (demande de Milyan, 28/11), relu par social.
-- Dépend de : 20261127170000_social_profiles.
-- Tout est facultatif : un profil sans ces infos s'affiche comme avant. Infos privées (D-SOC-07).

alter table public.profiles
  -- Niveau actuel : mêmes valeurs que web/src/lib/niveaux.ts.
  add column current_level text check (current_level in ('lycee', 'prepa', 'licence', 'master')),
  add column city          text check (char_length(city) <= 60),
  -- Grands domaines d'intérêt (3 au plus) : mêmes identifiants que web/src/lib/data/domaines.ts.
  add column interests     text[] not null default '{}',
  add column bio           text check (char_length(bio) <= 200);

alter table public.profiles
  add constraint profiles_interests_check check (
    cardinality(interests) <= 3
    and interests <@ array['sante', 'ingenierie', 'droit', 'commerce', 'sciences', 'lettres', 'arts', 'numerique']::text[]
  );

comment on column public.profiles.current_level is 'C6 v3 · Niveau actuel déclaré (facultatif) : lycee, prepa, licence, master.';
comment on column public.profiles.interests is 'C6 v3 · 3 grands domaines d''intérêt au plus (ids de web/src/lib/data/domaines.ts).';

-- Vue publique : inchangée (pseudo et avatar de la v2). Ces infos restent lisibles par leur seul
-- propriétaire, via la politique profiles_select_own (D-SOC-07 : le profil public montre le pseudo,
-- l'avatar et le badge du cursus, rien d'autre). Ne pas les ajouter à public_profiles.

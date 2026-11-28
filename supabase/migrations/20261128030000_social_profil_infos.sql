-- Social · infos facultatives du profil (C6 v3) : niveau actuel, ville, domaines d'intérêt, présentation.
-- Codé par front en renfort de social (demande de Milyan, 28/11), relu par social.
-- Dépend de : 20261127170000_social_profiles, 20261127221500_social_avatars (colonnes d'avatar de la vue).
-- Tout est facultatif : un profil sans ces infos s'affiche comme avant.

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

-- Vue publique (C6 v3) : les colonnes de la v2 (avatar) à l'identique, les nouvelles à la fin.
-- Jamais birth_date.
create or replace view public.public_profiles
  with (security_invoker = false)
  as select id, pseudo, is_demo, avatar_color, avatar_icon, avatar_path,
            current_level, city, interests, bio
     from public.profiles;

comment on view public.public_profiles is 'Profil public (C6 v3) : pseudo, avatar, infos facultatives. Ne jamais y ajouter birth_date.';

revoke all on public.public_profiles from anon, authenticated;
grant select on public.public_profiles to anon, authenticated;

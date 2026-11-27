-- Social · profil enrichi (C6 v2, Q-FRT-08) : avatar pour tous, photo pour les étudiants vérifiés,
-- et quelques infos facultatives (niveau actuel, ville, domaines d'intérêt, bio courte).
-- Codé par front en renfort de social, relu par social. Dépend de : 20261127170000_social_profiles,
-- 20261127180000_social_affiliations.
-- Tout est facultatif : un profil sans ces colonnes remplies s'affiche comme avant (initiale du pseudo).

alter table public.profiles
  -- Avatar dessiné : couleur + icône (null = initiale du pseudo). Mêmes clés que web/src/components/profil/avatar.tsx.
  add column avatar_color text check (avatar_color in ('bleu', 'vert', 'violet', 'orange', 'rose', 'jaune', 'turquoise', 'gris')),
  add column avatar_icon  text check (avatar_icon in ('diplome', 'livre', 'science', 'code', 'art', 'musique', 'photo', 'sport', 'nature', 'monde', 'fusee', 'coeur')),
  -- Photo : chemin dans le bucket « avatars », toujours dans le dossier de l'utilisateur.
  add column avatar_path  text,
  add constraint profiles_avatar_path_own check (avatar_path is null or avatar_path like (id::text || '/%')),
  -- Niveau actuel : mêmes valeurs que web/src/lib/niveaux.ts.
  add column current_level text check (current_level in ('lycee', 'prepa', 'licence', 'master')),
  add column city          text check (char_length(city) <= 60),
  -- Grands domaines d'intérêt (3 au plus) : mêmes identifiants que web/src/lib/data/domaines.ts.
  add column interests     text[] not null default '{}' check (
    cardinality(interests) <= 3
    and interests <@ array['sante', 'ingenierie', 'droit', 'commerce', 'sciences', 'lettres', 'arts', 'numerique']::text[]
  ),
  add column bio           text check (char_length(bio) <= 200);

comment on column public.profiles.avatar_path is 'Photo (bucket avatars, dossier <uid>/). Publiée par public_profiles seulement si l''utilisateur est vérifié.';

-- Vrai si l'utilisateur est vérifié dans au moins un établissement (photo de profil autorisée).
create function public.is_verified_student(p_user uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.affiliations a
    where a.user_id = p_user
      and a.verification_status in ('email_verified', 'sponsored', 'manual_verified')
  )
$$;

grant execute on function public.is_verified_student(uuid) to anon, authenticated;

-- Vue publique (C6 v2) : colonnes ajoutées à la fin, jamais birth_date.
-- La photo n'est publiée que pour un étudiant vérifié (pas de photo de lycéens, choix de l'équipe).
create or replace view public.public_profiles
  with (security_invoker = false)
  as select p.id,
            p.pseudo,
            p.is_demo,
            p.avatar_color,
            p.avatar_icon,
            case when public.is_verified_student(p.id) then p.avatar_path end as avatar_path,
            p.current_level,
            p.city,
            p.interests,
            p.bio
     from public.profiles p;

comment on view public.public_profiles is 'Profil public (C6 v2) : pseudo, avatar, infos facultatives. Ne jamais y ajouter birth_date.';

revoke all on public.public_profiles from anon, authenticated;
grant select on public.public_profiles to anon, authenticated;

-- Photos de profil : lecture publique ; écriture dans son propre dossier <uid>/, réservée aux vérifiés.
-- 2 Mo maximum, JPEG, PNG ou WebP.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('avatars', 'avatars', true, 2097152, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;

create policy "avatars_select_own" on storage.objects
  for select to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text);

create policy "avatars_insert_verified" on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = (select auth.uid())::text
    and public.is_verified_student((select auth.uid()))
  );

create policy "avatars_update_verified" on storage.objects
  for update to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text)
  with check (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = (select auth.uid())::text
    and public.is_verified_student((select auth.uid()))
  );

-- Supprimer sa photo reste possible même si on n'est plus vérifié.
create policy "avatars_delete_own" on storage.objects
  for delete to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text);

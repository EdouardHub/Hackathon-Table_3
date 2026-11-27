-- Social · avatars des comptes (C6 v2, Q-FRT-08 de front).
-- Pour tous : une couleur et une icône (ou l'initiale du pseudo), choisies dans les listes de
-- web/src/components/profil/avatar.tsx. Une vraie photo seulement pour les étudiants vérifiés
-- et majeurs (décision de Nassim, 27/11) : jamais de photo de lycéen ni de mineur.
-- Dépend de : 20261127170000_social_profiles, 20261127180000_social_affiliations

alter table public.profiles
  add column avatar_color text
    check (avatar_color in ('bleu', 'vert', 'violet', 'orange', 'rose', 'jaune', 'turquoise', 'gris')),
  add column avatar_icon text
    check (avatar_icon in ('diplome', 'livre', 'science', 'code', 'art', 'musique', 'photo', 'sport',
                           'nature', 'monde', 'fusee', 'coeur')),
  -- Chemin dans le bucket « avatars » : « <id du profil>/<nom>.<jpg|png|webp> ».
  add column avatar_path text
    check (avatar_path ~ '^[0-9a-f-]{36}/[A-Za-z0-9_-]{1,40}\.(jpg|png|webp)$'),
  add constraint profiles_avatar_path_own_folder
    check (avatar_path is null or split_part(avatar_path, '/', 1) = id::text);

comment on column public.profiles.avatar_color is 'Couleur de l''avatar (null = déduite du pseudo).';
comment on column public.profiles.avatar_icon is 'Icône de l''avatar (null = initiale du pseudo).';
comment on column public.profiles.avatar_path is 'Photo dans le bucket avatars ; réservée aux étudiants vérifiés et majeurs.';

-- Photo autorisée : affiliation vérifiée (n'importe quel établissement) et 18 ans révolus.
create function public.avatar_photo_allowed(p_user uuid, p_birth_date date)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select p_birth_date <= current_date - interval '18 years'
     and exists (
       select 1 from public.affiliations a
       where a.user_id = p_user
         and a.verification_status in ('email_verified', 'sponsored', 'manual_verified')
     )
$$;

-- Fonction interne : elle ne doit pas permettre de tester l'âge ou le statut d'un autre utilisateur.
revoke execute on function public.avatar_photo_allowed(uuid, date) from public, anon, authenticated;

-- Pour l'utilisateur connecté (politique de Storage, et le profil pour savoir s'il propose la photo).
create function public.my_avatar_photo_allowed()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(
    (select public.avatar_photo_allowed(p.id, p.birth_date)
     from public.profiles p where p.id = (select auth.uid())),
    false)
$$;

revoke execute on function public.my_avatar_photo_allowed() from public, anon;
grant execute on function public.my_avatar_photo_allowed() to authenticated;

-- La base refuse une photo à qui n'y a pas droit, quel que soit le chemin (API ou appli).
create function public.check_avatar_photo() returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.avatar_path is null then
    return new;
  end if;
  if tg_op = 'UPDATE' then
    if new.avatar_path is not distinct from old.avatar_path then
      return new;
    end if;
  end if;
  if not public.avatar_photo_allowed(new.id, new.birth_date) then
    raise exception 'photo_reservee' using errcode = 'P0001',
      hint = 'La photo est réservée aux étudiants vérifiés et majeurs.';
  end if;
  return new;
end;
$$;

create trigger profiles_check_avatar_photo
  before insert or update of avatar_path on public.profiles
  for each row execute function public.check_avatar_photo();

-- Vue publique : on ajoute l'avatar (colonnes en fin de vue). Toujours jamais la date de naissance.
create or replace view public.public_profiles
  with (security_invoker = false)
  as select id, pseudo, is_demo, avatar_color, avatar_icon, avatar_path from public.profiles;

-- Photos : bucket public en lecture (URL publique), 2 Mo, JPEG, PNG ou WebP.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('avatars', 'avatars', true, 2097152, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;

-- Écriture dans son propre dossier « <uid>/ » seulement, et seulement si la photo est autorisée.
-- Pas de mise à jour d'un fichier : chaque photo a un nouveau nom, l'ancienne est supprimée.
create policy "avatars_insert_own" on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = (select auth.uid())::text
    and public.my_avatar_photo_allowed()
  );

-- Lecture et suppression de ses propres fichiers (la suppression par l'API demande aussi la lecture).
create policy "avatars_select_own" on storage.objects
  for select to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text);

create policy "avatars_delete_own" on storage.objects
  for delete to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text);

-- Social · profils des utilisateurs (C6, première partie).
-- Les affiliations (établissement, formation, statut de vérification) viendront dans une
-- migration suivante, quand la table institutions de data existera.
-- Conception : docs/equipe/social/conception.md · Contrat proposé : docs/equipe/social/contrats-proposition.md

create table public.profiles (
  id          uuid primary key references auth.users (id) on delete cascade,
  pseudo      text not null check (pseudo ~ '^[A-Za-z0-9_.-]{3,30}$'),  -- même règle que web/src/features/social/lib/profil.ts
  birth_date  date not null,
  created_at  timestamptz not null default now(),
  is_demo     boolean not null default false
);

comment on table public.profiles is 'Profil public minimal. La date de naissance reste privée (RLS) ; les autres lisent public_profiles.';
comment on column public.profiles.birth_date is 'Privée : lisible par son seul propriétaire. Sert au contrôle d''âge (17 ans minimum).';
comment on column public.profiles.is_demo is 'Profil fabriqué pour la démo : affiché avec le marqueur « Démo ».';

-- Pseudo unique sans tenir compte des majuscules : « Nassim » et « nassim » sont le même pseudo.
create unique index profiles_pseudo_unique on public.profiles (lower(pseudo));

-- 17 ans minimum. Un déclencheur plutôt qu'une contrainte CHECK, parce que l'âge dépend de la date du jour.
create function public.check_profile_age() returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.birth_date > (current_date - interval '17 years') then
    raise exception 'age_minimum' using errcode = 'P0001', hint = 'Il faut avoir au moins 17 ans.';
  end if;
  return new;
end;
$$;

create trigger profiles_check_age
  before insert or update of birth_date on public.profiles
  for each row execute function public.check_profile_age();

-- Accès : chacun lit et modifie uniquement son propre profil. Personne ne peut se déclarer « démo ».
alter table public.profiles enable row level security;

create policy "profiles_select_own" on public.profiles
  for select to authenticated
  using ((select auth.uid()) = id);

create policy "profiles_insert_own" on public.profiles
  for insert to authenticated
  with check ((select auth.uid()) = id and is_demo = false);

create policy "profiles_update_own" on public.profiles
  for update to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id and is_demo = false);

-- Vue publique : le pseudo seulement, jamais la date de naissance.
-- Elle s'exécute avec les droits de son propriétaire (security_invoker = false) pour contourner la RLS
-- de profiles, mais n'expose que ces trois colonnes.
create view public.public_profiles
  with (security_invoker = false)
  as select id, pseudo, is_demo from public.profiles;

comment on view public.public_profiles is 'Pseudo public des utilisateurs (C6). Ne jamais y ajouter birth_date.';

revoke all on public.public_profiles from anon, authenticated;
grant select on public.public_profiles to anon, authenticated;

-- Social · affiliations et vérification étudiante (C6, deuxième partie).
-- Un utilisateur n'a pas de rôle global : il a des affiliations à des établissements (C1 de data),
-- chacune avec un statut de vérification. Le badge se calcule selon l'espace consulté.
-- Conception : docs/equipe/social/conception.md · Dépend de : 20261127164000_data_referentiel, 20261127170000_social_profiles

create type public.verification_status as enum
  ('declared', 'email_verified', 'sponsored', 'manual_pending', 'manual_verified');

create table public.affiliations (
  id                    uuid primary key default gen_random_uuid(),
  user_id               uuid not null references public.profiles (id) on delete cascade,
  institution_id        text not null references public.institutions (id),
  -- Formation déclarée. « on delete set null » : une formation retirée lors d'une reconstruction du
  -- référentiel par data ne doit ni bloquer son chargement ni supprimer l'affiliation (revue de data, PR #27).
  program_id            text references public.programs (id) on delete set null,
  level_label           text check (char_length(level_label) between 1 and 20),  -- déclaré : « 2A », « L3 »
  promo_year            smallint check (promo_year between 1950 and 2040),       -- déclaré
  verification_status   public.verification_status not null default 'declared',
  verified_email_domain text,        -- domaine utilisé pour la vérification, jamais l'adresse
  verified_at           timestamptz,
  sponsor_id            uuid references public.profiles (id),
  show_program          boolean not null default true,    -- réglages du badge
  show_level            boolean not null default true,
  show_promo            boolean not null default false,
  is_demo               boolean not null default false,
  created_at            timestamptz not null default now(),
  unique (user_id, institution_id)
);

comment on table public.affiliations is
  'C6 · Lien utilisateur ↔ établissement et statut de vérification. Statut modifiable seulement par les fonctions de social.';

create index affiliations_institution_id_idx on public.affiliations (institution_id);

-- Accès : chacun lit ses affiliations ; il ne peut modifier que ses champs déclarés et ses réglages de badge.
-- Le statut de vérification ne change que par verify_my_email_affiliation() (security definer).
alter table public.affiliations enable row level security;

create policy "affiliations_select_own" on public.affiliations
  for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "affiliations_update_own" on public.affiliations
  for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

revoke insert, update, delete on public.affiliations from anon, authenticated;
grant update (program_id, level_label, promo_year, show_program, show_level, show_promo)
  on public.affiliations to authenticated;

-- Vérification par e-mail : l'adresse de connexion a été prouvée par le lien magique.
-- Si son domaine correspond à un établissement (C4, institution_for_email de data), l'affiliation
-- est créée ou passée en « email_verified ». Renvoie l'id de l'établissement, ou null.
create function public.verify_my_email_affiliation()
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid         uuid := auth.uid();
  v_email       text;
  v_institution text;
begin
  if v_uid is null then
    raise exception 'non_connecte' using errcode = 'P0001';
  end if;
  if not exists (select 1 from public.profiles where id = v_uid) then
    raise exception 'profil_manquant' using errcode = 'P0001';
  end if;

  select u.email into v_email
  from auth.users u
  where u.id = v_uid and u.email_confirmed_at is not null;

  v_institution := public.institution_for_email(v_email);
  if v_institution is null then
    return null;
  end if;

  insert into public.affiliations (user_id, institution_id, verification_status, verified_email_domain, verified_at)
  values (v_uid, v_institution, 'email_verified', lower(split_part(v_email, '@', 2)), now())
  on conflict (user_id, institution_id) do update
    set verification_status   = 'email_verified',
        verified_email_domain = excluded.verified_email_domain,
        verified_at           = now();

  return v_institution;
end;
$$;

revoke execute on function public.verify_my_email_affiliation() from public, anon;
grant execute on function public.verify_my_email_affiliation() to authenticated;

-- Vérifié pour un établissement = affiliation vérifiée à cet établissement, à sa maison mère
-- (étudiant de l'université dans l'espace de son IUT) ou à l'une de ses composantes.
create function public.is_verified_for(p_user uuid, p_institution text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.affiliations a
    join public.institutions ai on ai.id = a.institution_id
    left join public.institutions cible on cible.id = p_institution
    where a.user_id = p_user
      and a.verification_status in ('email_verified', 'sponsored', 'manual_verified')
      and (a.institution_id = p_institution
           or a.institution_id = cible.parent_id
           or ai.parent_id = p_institution)
  )
$$;

grant execute on function public.is_verified_for(uuid, text) to anon, authenticated;

-- Badges de plusieurs utilisateurs dans l'espace d'un établissement, en un seul appel.
-- Ne renvoie que ce que chaque utilisateur a choisi d'afficher. Un utilisateur absent du résultat
-- est un « candidat » dans cet espace.
create function public.badges_for(p_users uuid[], p_institution text)
returns table (
  user_id          uuid,
  kind             text,       -- 'verified' | 'declared'
  institution_name text,
  program_name     text,
  level_label      text,
  promo_year       smallint,
  is_demo          boolean
)
language sql
stable
security definer
set search_path = ''
as $$
  select distinct on (a.user_id)
    a.user_id,
    case when a.verification_status in ('email_verified', 'sponsored', 'manual_verified')
         then 'verified' else 'declared' end,
    coalesce(ai.short_name, ai.name),
    case when a.show_program then p.name end,
    case when a.show_level then a.level_label end,
    case when a.show_promo then a.promo_year end,
    a.is_demo
  from public.affiliations a
  join public.institutions ai on ai.id = a.institution_id
  left join public.institutions cible on cible.id = p_institution
  left join public.programs p on p.id = a.program_id
  where a.user_id = any (p_users)
    and a.verification_status <> 'manual_pending'
    and (a.institution_id = p_institution
         or a.institution_id = cible.parent_id
         or ai.parent_id = p_institution)
  -- Une affiliation vérifiée passe avant une affiliation déclarée ; à égalité, celle de l'établissement exact.
  order by a.user_id,
           (a.verification_status in ('email_verified', 'sponsored', 'manual_verified')) desc,
           (a.institution_id = p_institution) desc
$$;

grant execute on function public.badges_for(uuid[], text) to anon, authenticated;

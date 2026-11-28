-- Social · « Où vont les anciens » (D-SOC-09, T-SOC-31, idée D1 de data).
-- Un étudiant vérifié dans son école actuelle déclare sa ou ses formations précédentes (choisies dans
-- C2, jamais en texte libre), avec l'année de sortie. On en tire, pour une formation d'origine, les
-- établissements où sont arrivés ses anciens, et pour un établissement d'arrivée, d'où viennent ses
-- étudiants. Une paire ne s'affiche qu'à partir de 3 étudiants distincts (seuil de C8) ; en dessous,
-- elle va dans « ailleurs ». L'arrivée est vérifiée (adresse de l'école), l'origine est déclarée.
-- Dépend de : 20261127180000_social_affiliations, 20261127233000_social_demo_auto.

create table public.previous_programs (
  id             uuid primary key default gen_random_uuid(),
  user_id        uuid not null references public.profiles (id) on delete cascade,
  -- Affiliation vérifiée d'arrivée : l'établissement où l'étudiant est aujourd'hui.
  affiliation_id uuid not null references public.affiliations (id) on delete cascade,
  program_id     text not null references public.programs (id) on delete cascade,  -- formation d'origine
  exit_year      smallint check (exit_year between 1990 and 2040),
  is_demo        boolean not null default false,
  created_at     timestamptz not null default now(),
  unique (affiliation_id, program_id)
);

create index previous_programs_program_idx on public.previous_programs (program_id);

comment on table public.previous_programs is
  'Formations précédentes déclarées par un étudiant vérifié (D-SOC-09). Privé : seuls les agrégats à partir de 3 étudiants sont publics.';

alter table public.previous_programs enable row level security;

create policy "previous_programs_select_own" on public.previous_programs
  for select to authenticated using (user_id = (select auth.uid()));

-- Son affiliation, vérifiée (la limite de 3 est tenue par un déclencheur : une politique ne peut pas
-- relire sa propre table).
create policy "previous_programs_insert_own" on public.previous_programs
  for insert to authenticated
  with check (
    user_id = (select auth.uid())
    and is_demo = false
    and exists (
      select 1 from public.affiliations a
      where a.id = affiliation_id and a.user_id = (select auth.uid())
        and a.verification_status in ('email_verified', 'sponsored', 'manual_verified'))
  );

-- 3 formations précédentes au plus par établissement d'arrivée.
create function public.limit_previous_programs()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if (select count(*) from public.previous_programs where affiliation_id = new.affiliation_id) >= 3 then
    raise exception 'Trois formations précédentes au plus' using errcode = 'P0001', hint = 'previous_quota';
  end if;
  return new;
end;
$$;

revoke execute on function public.limit_previous_programs() from public, anon, authenticated;

create trigger previous_programs_limit
  before insert on public.previous_programs
  for each row execute function public.limit_previous_programs();

create policy "previous_programs_delete_own" on public.previous_programs
  for delete to authenticated using (user_id = (select auth.uid()));

revoke update on public.previous_programs from anon, authenticated;

-- Contenu d'un compte de démo : marqué automatiquement, comme les questions et les réponses.
create function public.mark_demo_previous_program()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if exists (select 1 from public.profiles where id = new.user_id and is_demo) then
    update public.previous_programs set is_demo = true where id = new.id;
  end if;
  return null;
end;
$$;

revoke execute on function public.mark_demo_previous_program() from public, anon, authenticated;

create trigger previous_programs_mark_demo
  after insert on public.previous_programs
  for each row execute function public.mark_demo_previous_program();

/* ---------- Agrégats publics, à partir de 3 étudiants distincts ---------- */

-- Où sont arrivés les anciens d'une formation : un établissement par ligne (3 étudiants au moins),
-- puis une ligne « ailleurs » (institution_id nul) pour tout le reste. `demo` : au moins un compte
-- de démo dans le compte (afficher « Exemple »).
create function public.alumni_destinations(p_program text)
returns table (institution_id text, institution_name text, students integer, demo boolean)
language sql
stable
security definer
set search_path = ''
as $$
  with arrivees as (
    select a.institution_id, count(distinct pp.user_id) as n, bool_or(pp.is_demo) as d
    from public.previous_programs pp
    join public.affiliations a on a.id = pp.affiliation_id
    where pp.program_id = p_program
      and a.verification_status in ('email_verified', 'sponsored', 'manual_verified')
    group by a.institution_id
  )
  select * from (
    select r.institution_id, coalesce(i.short_name, i.name), r.n::integer, r.d
    from arrivees r join public.institutions i on i.id = r.institution_id
    where r.n >= 3
    order by r.n desc, 2
  ) assez
  union all
  select null, null, sum(n)::integer, bool_or(d) from arrivees where n < 3 having sum(n) > 0;
$$;

-- D'où viennent les étudiants vérifiés d'un établissement (et, si donnée, d'une de ses formations) :
-- une formation d'origine par ligne (3 étudiants au moins), puis « ailleurs ».
create function public.alumni_origins(p_institution text, p_program text default null)
returns table (program_id text, program_name text, institution_name text, students integer, demo boolean)
language sql
stable
security definer
set search_path = ''
as $$
  with origines as (
    select pp.program_id, count(distinct pp.user_id) as n, bool_or(pp.is_demo) as d
    from public.previous_programs pp
    join public.affiliations a on a.id = pp.affiliation_id
    where a.institution_id = p_institution
      and (p_program is null or a.program_id = p_program)
      and a.verification_status in ('email_verified', 'sponsored', 'manual_verified')
    group by pp.program_id
  )
  select * from (
    select o.program_id, p.name, coalesce(i.short_name, i.name), o.n::integer, o.d
    from origines o
    join public.programs p on p.id = o.program_id
    join public.institutions i on i.id = p.institution_id
    where o.n >= 3
    order by o.n desc, 2
  ) assez
  union all
  select null, null, null, sum(n)::integer, bool_or(d) from origines where n < 3 having sum(n) > 0;
$$;

revoke execute on function public.alumni_destinations(text) from public;
revoke execute on function public.alumni_origins(text, text) from public;
grant execute on function public.alumni_destinations(text) to anon, authenticated;
grant execute on function public.alumni_origins(text, text) to anon, authenticated;

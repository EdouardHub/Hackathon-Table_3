-- Social · avis des étudiants vérifiés (T-SOC-09, contrat C8) et suppression de ses propres contenus.
-- Chaque étudiant vérifié donne au plus un avis par établissement : son ressenti de 1 (très insatisfait)
-- à 5 (très satisfait) sur 4 critères, plus un commentaire court. Il peut le modifier ou le supprimer.
-- Conception : docs/equipe/social/conception.md · Dépend de : 20261127180000_social_affiliations (is_verified_for)

create table public.reviews (
  id              uuid primary key default gen_random_uuid(),
  user_id         uuid not null references public.profiles (id) on delete cascade,
  institution_id  text not null references public.institutions (id),
  -- Formation concernée (facultatif). « on delete set null » : une formation retirée par data ne bloque rien.
  program_id      text references public.programs (id) on delete set null,
  atmosphere      smallint not null check (atmosphere between 1 and 5),  -- Ambiance et entraide
  teaching        smallint not null check (teaching between 1 and 5),    -- Pédagogie et disponibilité des profs
  support         smallint not null check (support between 1 and 5),     -- Accompagnement et administration
  campus          smallint not null check (campus between 1 and 5),      -- Organisation et cadre de vie
  comment         text check (char_length(comment) <= 500),
  is_hidden       boolean not null default false,   -- masqué par la modération
  is_demo         boolean not null default false,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),
  unique (user_id, institution_id)
);

comment on table public.reviews is
  'Avis des étudiants vérifiés (C8). Un par étudiant et par établissement ; 5 = meilleur ressenti sur chaque critère.';

create index reviews_institution_idx on public.reviews (institution_id);

alter table public.reviews enable row level security;

create policy "reviews_select_visible" on public.reviews
  for select to anon, authenticated
  using (not is_hidden or user_id = (select auth.uid()));

-- Seul un étudiant vérifié de l'établissement (maison mère et composantes comprises) donne un avis.
create policy "reviews_insert_verified" on public.reviews
  for insert to authenticated
  with check (
    user_id = (select auth.uid())
    and is_demo = false and is_hidden = false
    and public.is_verified_for((select auth.uid()), institution_id)
  );

create policy "reviews_update_own" on public.reviews
  for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()) and public.is_verified_for((select auth.uid()), institution_id));

create policy "reviews_delete_own" on public.reviews
  for delete to authenticated
  using (user_id = (select auth.uid()));

-- On ne modifie que les notes, le commentaire et la formation (jamais l'auteur, l'établissement ni les drapeaux).
revoke update on public.reviews from anon, authenticated;
grant update (program_id, atmosphere, teaching, support, campus, comment, updated_at) on public.reviews to authenticated;
revoke delete on public.reviews from anon;

-- C8 : moyennes par établissement (program_id null) et par formation, seulement à partir de 3 avis.
-- Vue exécutée avec les droits de son propriétaire : elle ne lit que les avis visibles.
create view public.review_aggregates
  with (security_invoker = false)
  as
  -- Tout l'établissement (program_id null).
  select institution_id,
         null::text                       as program_id,
         count(*)::int                    as review_count,
         round(avg(atmosphere), 1)::float as avg_atmosphere,
         round(avg(teaching), 1)::float   as avg_teaching,
         round(avg(support), 1)::float    as avg_support,
         round(avg(campus), 1)::float     as avg_campus,
         bool_or(is_demo)                 as has_demo
  from public.reviews
  where not is_hidden
  group by institution_id
  having count(*) >= 3
  union all
  -- Par formation (seulement les avis rattachés à une formation).
  select institution_id,
         program_id,
         count(*)::int,
         round(avg(atmosphere), 1)::float,
         round(avg(teaching), 1)::float,
         round(avg(support), 1)::float,
         round(avg(campus), 1)::float,
         bool_or(is_demo)
  from public.reviews
  where not is_hidden and program_id is not null
  group by institution_id, program_id
  having count(*) >= 3;

comment on view public.review_aggregates is
  'C8 · Avis agrégés. program_id null = tout l''établissement. Aucune ligne sous 3 avis (≠ mauvais établissement).';

revoke all on public.review_aggregates from anon, authenticated;
grant select on public.review_aggregates to anon, authenticated;

-- Nombre d'avis visibles d'un établissement, même sous 3 (pour « pas encore assez d'avis : 2 sur 3 »).
create function public.review_count(p_institution text)
returns integer
language sql
stable
security definer
set search_path = ''
as $$
  select count(*)::int from public.reviews where institution_id = p_institution and not is_hidden
$$;

grant execute on function public.review_count(text) to anon, authenticated;

-- Réponses : chacun peut supprimer les siennes (demande de Nassim, 27/11).
grant delete on public.answers to authenticated;

create policy "answers_delete_own" on public.answers
  for delete to authenticated
  using (author_id = (select auth.uid()));

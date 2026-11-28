-- Social · chiffres des étudiants (D-SOC-09, T-SOC-32, idée D2 de data).
-- Quelques questions factuelles selon le type de formation (heures de travail, colles, coût réel, prix de
-- l'internat, taille des TD…), remplies dans « Mon cursus ». On répond pour sa formation actuelle
-- (affiliation vérifiée) ou pour une formation précédente déclarée : un élève de l'ENSAI raconte sa prépa,
-- dont personne ne peut être vérifié (aucun lycée n'a de domaine e-mail). Une médiane ou une répartition
-- ne s'affiche qu'à partir de 3 étudiants distincts (seuil de C8).
-- Dépend de : 20261128063000_social_anciens.

create table public.student_facts (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid not null references public.profiles (id) on delete cascade,
  program_id   text not null references public.programs (id) on delete cascade,
  fact         text not null check (fact in (
                 'heures_travail', 'colles', 'ambiance', 'internat_prix', 'part_pratique', 'alternance',
                 'taille_td', 'accompagnement_l1', 'heures_cours', 'cout_annuel', 'admission')),
  value_num    numeric check (value_num between 0 and 100000),
  value_choice text check (value_choice in (
                 'entraide', 'plutot_entraide', 'plutot_competition', 'competition',
                 'moins_25', '25_50', '50_75', 'plus_75', 'facile', 'moyen', 'difficile',
                 'bon', 'faible', 'concours', 'dossier', 'entretien', 'mixte')),
  is_demo      boolean not null default false,
  updated_at   timestamptz not null default now(),
  unique (user_id, program_id, fact),
  check ((value_num is null) <> (value_choice is null))
);

create index student_facts_program_idx on public.student_facts (program_id);

comment on table public.student_facts is
  'Réponses factuelles des étudiants vérifiés sur leur formation actuelle ou précédente (D-SOC-09). Privé : seuls les agrégats à partir de 3 étudiants sont publics.';

alter table public.student_facts enable row level security;

-- La formation doit être la sienne : celle d'une affiliation vérifiée, ou une formation précédente déclarée.
create function public.can_describe_program(p_user uuid, p_program text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
           select 1 from public.affiliations a
           where a.user_id = p_user and a.program_id = p_program
             and a.verification_status in ('email_verified', 'sponsored', 'manual_verified'))
      or exists (select 1 from public.previous_programs pp where pp.user_id = p_user and pp.program_id = p_program);
$$;

revoke execute on function public.can_describe_program(uuid, text) from public, anon;
grant execute on function public.can_describe_program(uuid, text) to authenticated;

create policy "student_facts_select_own" on public.student_facts
  for select to authenticated using (user_id = (select auth.uid()));

create policy "student_facts_insert_own" on public.student_facts
  for insert to authenticated
  with check (
    user_id = (select auth.uid()) and is_demo = false
    and public.can_describe_program((select auth.uid()), program_id)
  );

create policy "student_facts_update_own" on public.student_facts
  for update to authenticated
  using (user_id = (select auth.uid()))
  with check (
    user_id = (select auth.uid()) and is_demo = false
    and public.can_describe_program((select auth.uid()), program_id)
  );

create policy "student_facts_delete_own" on public.student_facts
  for delete to authenticated using (user_id = (select auth.uid()));

-- Contenu d'un compte de démo : marqué automatiquement.
create function public.mark_demo_student_fact()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if exists (select 1 from public.profiles where id = new.user_id and is_demo) then
    update public.student_facts set is_demo = true where id = new.id;
  end if;
  return null;
end;
$$;

revoke execute on function public.mark_demo_student_fact() from public, anon, authenticated;

create trigger student_facts_mark_demo
  after insert on public.student_facts
  for each row execute function public.mark_demo_student_fact();

-- Agrégats d'une formation, une ligne par question ayant au moins 3 étudiants distincts :
-- médiane pour un nombre, répartition { choix: nombre } pour un choix.
create function public.student_fact_stats(p_program text)
returns table (fact text, students integer, median numeric, distribution jsonb, demo boolean)
language sql
stable
security definer
set search_path = ''
as $$
  with base as (
    select f.fact, f.user_id, f.value_num, f.value_choice, f.is_demo
    from public.student_facts f
    where f.program_id = p_program and public.can_describe_program(f.user_id, f.program_id)
  ),
  totaux as (
    select b.fact, count(distinct b.user_id) as n,
           percentile_cont(0.5) within group (order by b.value_num) as med,
           bool_or(b.is_demo) as d
    from base b group by b.fact
  ),
  repartitions as (
    select x.fact, jsonb_object_agg(x.value_choice, x.c) as r
    from (select b.fact, b.value_choice, count(*) as c from base b where b.value_choice is not null group by 1, 2) x
    group by x.fact
  )
  select t.fact, t.n::integer, round(t.med::numeric, 1), r.r, t.d
  from totaux t left join repartitions r on r.fact = t.fact
  where t.n >= 3;
$$;

revoke execute on function public.student_fact_stats(text) from public;
grant execute on function public.student_fact_stats(text) to anon, authenticated;

-- Social · chiffres des étudiants (D-SOC-09, T-SOC-32, idée D2 de data).
-- Quelques questions factuelles selon le type de formation (heures de travail, colles, coût réel, frais
-- annexes, prix de l'internat, taille des TD…), remplies dans « Mon cursus ». On répond pour sa formation actuelle
-- (affiliation vérifiée) ou pour une formation précédente déclarée : un élève de l'ENSAI raconte sa prépa,
-- dont personne ne peut être vérifié (aucun lycée n'a de domaine e-mail). Une répartition ne s'affiche
-- qu'à partir de 3 étudiants distincts (seuil de C8).
-- Dépend de : 20261128063000_social_anciens.

-- Réponses en tranches fixes, jamais un nombre libre (remarque de data) : une médiane fiable, et rien qui
-- permette de reconnaître quelqu'un. Liste des tranches : is_known_student_fact.
create function public.is_known_student_fact(p_fact text, p_value text)
returns boolean
language sql
immutable
set search_path = ''
as $$
  select (p_fact, p_value) in (
    ('heures_travail', 'moins_20'), ('heures_travail', '20_30'), ('heures_travail', '30_40'),
    ('heures_travail', '40_50'), ('heures_travail', 'plus_50'),
    ('colles', '0_1'), ('colles', '2'), ('colles', '3'), ('colles', '4_plus'),
    ('ambiance', 'entraide'), ('ambiance', 'plutot_entraide'), ('ambiance', 'plutot_competition'), ('ambiance', 'competition'),
    ('internat_prix', 'moins_300'), ('internat_prix', '300_500'), ('internat_prix', '500_700'), ('internat_prix', 'plus_700'),
    ('part_pratique', 'moins_25'), ('part_pratique', '25_50'), ('part_pratique', '50_75'), ('part_pratique', 'plus_75'),
    ('alternance', 'facile'), ('alternance', 'moyen'), ('alternance', 'difficile'),
    ('taille_td', 'moins_25'), ('taille_td', '25_35'), ('taille_td', '35_45'), ('taille_td', 'plus_45'),
    ('accompagnement_l1', 'bon'), ('accompagnement_l1', 'moyen'), ('accompagnement_l1', 'faible'),
    ('heures_cours', 'moins_15'), ('heures_cours', '15_20'), ('heures_cours', '20_25'), ('heures_cours', '25_30'), ('heures_cours', 'plus_30'),
    ('cout_annuel', 'moins_1000'), ('cout_annuel', '1000_5000'), ('cout_annuel', '5000_10000'),
    ('cout_annuel', '10000_15000'), ('cout_annuel', 'plus_15000'),
    ('frais_annexes', 'moins_200'), ('frais_annexes', '200_500'), ('frais_annexes', '500_1000'), ('frais_annexes', 'plus_1000'),
    ('admission', 'concours'), ('admission', 'dossier'), ('admission', 'entretien'), ('admission', 'mixte')
  );
$$;

create table public.student_facts (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid not null references public.profiles (id) on delete cascade,
  program_id   text not null references public.programs (id) on delete cascade,
  fact         text not null,
  value        text not null,
  is_demo      boolean not null default false,
  updated_at   timestamptz not null default now(),
  unique (user_id, program_id, fact),
  check (public.is_known_student_fact(fact, value))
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

-- Agrégats d'une formation, une ligne par question ayant au moins 3 étudiants distincts : répartition
-- { tranche: nombre }. L'appli en tire la tranche médiane (tranches ordonnées) ou la plus fréquente.
create function public.student_fact_stats(p_program text)
returns table (fact text, students integer, distribution jsonb, demo boolean)
language sql
stable
security definer
set search_path = ''
as $$
  with base as (
    select f.fact, f.user_id, f.value, f.is_demo
    from public.student_facts f
    where f.program_id = p_program and public.can_describe_program(f.user_id, f.program_id)
  ),
  totaux as (
    select b.fact, count(distinct b.user_id) as n, bool_or(b.is_demo) as d from base b group by b.fact
  ),
  repartitions as (
    select x.fact, jsonb_object_agg(x.value, x.c) as r
    from (select b.fact, b.value, count(*) as c from base b group by 1, 2) x
    group by x.fact
  )
  select t.fact, t.n::integer, r.r, t.d
  from totaux t join repartitions r on r.fact = t.fact
  where t.n >= 3;
$$;

revoke execute on function public.student_fact_stats(text) from public;
grant execute on function public.student_fact_stats(text) to anon, authenticated;

/* ---------- FAQ : questions du modèle paramédical valables aussi pour le travail social (remarque de data) ---------- */

update public.faq_templates set body = v.body
from (values
  ('paramedical.1.2', 'L’institut est-il rattaché à un hôpital, à une université ou à une association, et où ont lieu les cours ?'),
  ('paramedical.1.3', 'Les étudiants ont-ils accès à un restaurant à tarif étudiant (RU, self de l’hôpital ou de l’institut) ?'),
  ('paramedical.4.3', 'Quel budget faut-il prévoir à la rentrée pour le matériel, les livres et, si besoin, les tenues professionnelles ?')
) as v(id, body)
where faq_templates.id = v.id;

-- Les questions déjà créées dans un établissement gardent une copie du texte : on la met à jour aussi.
update public.questions q set body = t.body
from public.faq_templates t
where q.template_id = t.id and t.id in ('paramedical.1.2', 'paramedical.1.3', 'paramedical.4.3');

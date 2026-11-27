-- Social · questions-réponses de l'onglet Social (T-SOC-07).
-- Tout connecté avec un profil pose une question ; seul un étudiant vérifié de l'établissement
-- (ou de sa maison mère, ou d'une composante) répond. Lecture publique : la page limite ce qu'un
-- visiteur sans compte voit (D-EQ-05).
-- Dépend de : 20261127180000_social_affiliations (is_verified_for)

create table public.questions (
  id             uuid primary key default gen_random_uuid(),
  institution_id text not null references public.institutions (id),
  -- null = question sur tout l'établissement. « on delete set null » : si data retire la formation,
  -- la question reste, rattachée à l'établissement (revue de data, PR #27).
  program_id     text references public.programs (id) on delete set null,
  author_id      uuid not null references public.profiles (id) on delete cascade,
  body           text not null check (char_length(body) between 10 and 1000),
  vote_count     integer not null default 0 check (vote_count >= 0),
  is_hidden      boolean not null default false,          -- masquée par la modération
  is_demo        boolean not null default false,
  created_at     timestamptz not null default now()
);

create index questions_institution_created_idx on public.questions (institution_id, created_at desc);

create table public.answers (
  id          uuid primary key default gen_random_uuid(),
  question_id uuid not null references public.questions (id) on delete cascade,
  author_id   uuid not null references public.profiles (id) on delete cascade,
  body        text not null check (char_length(body) between 2 and 2000),
  is_official boolean not null default true,              -- réponse d'un étudiant vérifié
  faq_theme   text check (faq_theme in ('logement', 'admission', 'cout', 'debouches', 'campus')),  -- non nul = épinglée en FAQ
  is_hidden   boolean not null default false,
  is_demo     boolean not null default false,
  created_at  timestamptz not null default now()
);

create index answers_question_created_idx on public.answers (question_id, created_at);

comment on table public.questions is 'Questions de l''onglet Social. Lecture publique, écriture par les connectés ayant un profil.';
comment on table public.answers is 'Réponses officielles, réservées aux étudiants vérifiés de l''établissement de la question.';

alter table public.questions enable row level security;
alter table public.answers enable row level security;

create policy "questions_select_visible" on public.questions
  for select to anon, authenticated
  using (not is_hidden or author_id = (select auth.uid()));

create policy "questions_insert_member" on public.questions
  for insert to authenticated
  with check (
    author_id = (select auth.uid())
    and is_demo = false and is_hidden = false and vote_count = 0
    and exists (select 1 from public.profiles where id = (select auth.uid()))
  );

create policy "answers_select_visible" on public.answers
  for select to anon, authenticated
  using (not is_hidden or author_id = (select auth.uid()));

create policy "answers_insert_verified" on public.answers
  for insert to authenticated
  with check (
    author_id = (select auth.uid())
    and is_demo = false and is_hidden = false and is_official = true and faq_theme is null
    and public.is_verified_for(
          (select auth.uid()),
          (select q.institution_id from public.questions q where q.id = question_id))
  );

-- Pas de modification ni de suppression par les utilisateurs pour l'instant (modération : P1).
revoke update, delete on public.questions, public.answers from anon, authenticated;

-- Temps réel : la page d'une question se met à jour quand une réponse arrive (scène Léa et Hugo).
alter publication supabase_realtime add table public.questions, public.answers;

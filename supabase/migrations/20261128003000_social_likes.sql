-- Social · « J'aime » sur les questions, les réponses et les avis (T-SOC-10, décision de Nassim, 28/11).
-- - Question : tout membre ayant un profil (les candidats intéressés par la formation) ; fait remonter
--   les questions les plus utiles (questions.vote_count, déjà là).
-- - Réponse et avis : seulement les étudiants vérifiés de l'établissement (ils jugent le vécu décrit).
-- - Jamais sur son propre contenu ; un seul « j'aime » par personne et par contenu ; retirable.
-- Les compteurs sont tenus par la base (déclencheur) : on ne publie pas qui aime quoi, chacun ne lit
-- que ses propres « j'aime ».
-- Aussi : la formation d'un avis doit appartenir à son établissement (remarque d'Edouard sur la PR #64).
-- Dépend de : 20261127181000_social_questions, 20261127210000_social_reviews

/* ---------- Compteurs ---------- */

alter table public.answers add column like_count integer not null default 0 check (like_count >= 0);
alter table public.reviews add column like_count integer not null default 0 check (like_count >= 0);

/* ---------- Tables ---------- */

create table public.question_votes (
  question_id uuid not null references public.questions (id) on delete cascade,
  user_id     uuid not null references public.profiles (id) on delete cascade,
  created_at  timestamptz not null default now(),
  primary key (question_id, user_id)
);

create table public.answer_likes (
  answer_id  uuid not null references public.answers (id) on delete cascade,
  user_id    uuid not null references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (answer_id, user_id)
);

create table public.review_likes (
  review_id  uuid not null references public.reviews (id) on delete cascade,
  user_id    uuid not null references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (review_id, user_id)
);

create index question_votes_user_idx on public.question_votes (user_id);
create index answer_likes_user_idx on public.answer_likes (user_id);
create index review_likes_user_idx on public.review_likes (user_id);

comment on table public.question_votes is 'J''aime sur une question : tout membre, sauf l''auteur. Compteur : questions.vote_count.';
comment on table public.answer_likes is 'J''aime sur une réponse : étudiants vérifiés de l''établissement, sauf l''auteur. Compteur : answers.like_count.';
comment on table public.review_likes is 'J''aime sur un avis : étudiants vérifiés de l''établissement, sauf l''auteur. Compteur : reviews.like_count.';

/* ---------- Règles d'accès ---------- */

alter table public.question_votes enable row level security;
alter table public.answer_likes enable row level security;
alter table public.review_likes enable row level security;

revoke all on public.question_votes, public.answer_likes, public.review_likes from anon;
revoke update on public.question_votes, public.answer_likes, public.review_likes from authenticated;
grant select, insert, delete on public.question_votes, public.answer_likes, public.review_likes to authenticated;

-- Chacun ne voit et ne retire que ses propres « j'aime ».
create policy "question_votes_select_own" on public.question_votes
  for select to authenticated using (user_id = (select auth.uid()));
create policy "question_votes_delete_own" on public.question_votes
  for delete to authenticated using (user_id = (select auth.uid()));
create policy "answer_likes_select_own" on public.answer_likes
  for select to authenticated using (user_id = (select auth.uid()));
create policy "answer_likes_delete_own" on public.answer_likes
  for delete to authenticated using (user_id = (select auth.uid()));
create policy "review_likes_select_own" on public.review_likes
  for select to authenticated using (user_id = (select auth.uid()));
create policy "review_likes_delete_own" on public.review_likes
  for delete to authenticated using (user_id = (select auth.uid()));

create policy "question_votes_insert_member" on public.question_votes
  for insert to authenticated
  with check (
    user_id = (select auth.uid())
    and exists (select 1 from public.profiles where id = (select auth.uid()))
    and exists (
      select 1 from public.questions q
      where q.id = question_id and not q.is_hidden and q.author_id <> (select auth.uid()))
  );

create policy "answer_likes_insert_verified" on public.answer_likes
  for insert to authenticated
  with check (
    user_id = (select auth.uid())
    and exists (
      select 1 from public.answers a
      join public.questions q on q.id = a.question_id
      where a.id = answer_id and not a.is_hidden and a.author_id <> (select auth.uid())
        and public.is_verified_for((select auth.uid()), q.institution_id))
  );

create policy "review_likes_insert_verified" on public.review_likes
  for insert to authenticated
  with check (
    user_id = (select auth.uid())
    and exists (
      select 1 from public.reviews r
      where r.id = review_id and not r.is_hidden and r.user_id <> (select auth.uid())
        and public.is_verified_for((select auth.uid()), r.institution_id))
  );

/* ---------- Compteurs tenus par la base ---------- */

create function public.bump_like_counter()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_table   text := tg_argv[0];   -- table du contenu aimé
  v_colonne text := tg_argv[1];   -- colonne de la table des « j'aime » qui pointe vers ce contenu
  v_compteur text := tg_argv[2];  -- colonne du compteur
  v_ligne   jsonb := case when tg_op = 'INSERT' then to_jsonb(new) else to_jsonb(old) end;
begin
  execute format('update public.%I set %I = greatest(%I + $1, 0) where id = $2', v_table, v_compteur, v_compteur)
    using (case when tg_op = 'INSERT' then 1 else -1 end), (v_ligne ->> v_colonne)::uuid;
  return null;
end;
$$;

revoke execute on function public.bump_like_counter() from public, anon, authenticated;

-- Un compteur part toujours de 0 : personne ne publie une réponse ou un avis « déjà aimé ».
-- (Les politiques d'insertion ne contrôlent pas like_count ; la modification de ces colonnes est déjà
-- interdite aux utilisateurs.)
create function public.reset_like_count()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.like_count := 0;
  return new;
end;
$$;

create trigger answers_reset_like_count
  before insert on public.answers
  for each row execute function public.reset_like_count();

create trigger reviews_reset_like_count
  before insert on public.reviews
  for each row execute function public.reset_like_count();

create trigger question_votes_count
  after insert or delete on public.question_votes
  for each row execute function public.bump_like_counter('questions', 'question_id', 'vote_count');

create trigger answer_likes_count
  after insert or delete on public.answer_likes
  for each row execute function public.bump_like_counter('answers', 'answer_id', 'like_count');

create trigger review_likes_count
  after insert or delete on public.review_likes
  for each row execute function public.bump_like_counter('reviews', 'review_id', 'like_count');

/* ---------- Avis : la formation appartient à l'établissement (remarque d'Edouard, PR #64) ---------- */

drop policy "reviews_insert_verified" on public.reviews;
drop policy "reviews_update_own" on public.reviews;

create function public.program_belongs_to(p_program text, p_institution text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select p_program is null or exists (
    select 1 from public.programs p
    join public.institutions i on i.id = p.institution_id
    where p.id = p_program
      and (p.institution_id = p_institution or i.parent_id = p_institution));
$$;

grant execute on function public.program_belongs_to(text, text) to authenticated;

create policy "reviews_insert_verified" on public.reviews
  for insert to authenticated
  with check (
    user_id = (select auth.uid())
    and is_demo = false and is_hidden = false
    and public.is_verified_for((select auth.uid()), institution_id)
    and public.program_belongs_to(program_id, institution_id)
  );

create policy "reviews_update_own" on public.reviews
  for update to authenticated
  using (user_id = (select auth.uid()))
  with check (
    user_id = (select auth.uid())
    and public.is_verified_for((select auth.uid()), institution_id)
    and public.program_belongs_to(program_id, institution_id)
  );

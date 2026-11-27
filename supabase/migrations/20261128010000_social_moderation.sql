-- Social · signalements, masquage automatique et modération (T-SOC-11), épinglage en FAQ (T-SOC-13).
-- - Tout membre ayant un profil signale une question, une réponse, un avis ou un message du Canal,
--   avec un motif. « Hors périmètre » est réservé aux étudiants vérifiés de l'établissement (conception).
-- - Masquage automatique à 3 signalements de personnes différentes, en attendant une décision.
-- - Modérateurs = l'équipe (table moderators, remplie par web/src/features/social/demo/moderateurs.sql) :
--   file des signalements, masquer, rétablir, supprimer, épingler une réponse en FAQ.
-- Dépend de : 20261127181000_social_questions, 20261127210000_social_reviews, 20261128001500_social_canal

/* ---------- Modérateurs ---------- */

create table public.moderators (
  user_id    uuid primary key references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now()
);

comment on table public.moderators is 'Modérateurs (l''équipe). Lecture et écriture réservées au tableau de bord ; is_moderator() pour l''appli.';

alter table public.moderators enable row level security;
revoke all on public.moderators from anon, authenticated;

create function public.is_moderator()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.moderators where user_id = (select auth.uid()));
$$;

revoke execute on function public.is_moderator() from public, anon;
grant execute on function public.is_moderator() to authenticated;

/* ---------- Signalements ---------- */

create table public.reports (
  id             uuid primary key default gen_random_uuid(),
  target_type    text not null check (target_type in ('question', 'answer', 'review', 'channel_message')),
  target_id      uuid not null,
  institution_id text not null references public.institutions (id),   -- renseigné par la base
  reporter_id    uuid not null references public.profiles (id) on delete cascade,
  reason         text not null check (reason in ('inappropriate', 'fake_status', 'advertising', 'out_of_scope', 'other')),
  details        text check (char_length(details) <= 300),
  status         text not null default 'open' check (status in ('open', 'dismissed', 'actioned')),
  created_at     timestamptz not null default now(),
  unique (target_type, target_id, reporter_id)
);

create index reports_open_idx on public.reports (status, created_at desc);
create index reports_target_idx on public.reports (target_type, target_id);

comment on table public.reports is
  'Signalements. Un par personne et par contenu ; masquage automatique à 3. Motifs : contenu inapproprié, faux statut, publicité, hors périmètre, autre.';

alter table public.reports enable row level security;
revoke all on public.reports from anon;
revoke update, delete on public.reports from authenticated;
grant select, insert on public.reports to authenticated;

create policy "reports_select_own_or_moderator" on public.reports
  for select to authenticated
  using (reporter_id = (select auth.uid()) or public.is_moderator());

create policy "reports_insert_member" on public.reports
  for insert to authenticated
  with check (
    reporter_id = (select auth.uid())
    and status = 'open'
    and exists (select 1 from public.profiles where id = (select auth.uid()))
  );

-- Contenu signalé : auteur et établissement, quelle que soit sa table (null s'il n'existe pas).
create function public.report_target(p_type text, p_id uuid, out author_id uuid, out institution_id text)
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  case p_type
    when 'question' then
      select q.author_id, q.institution_id into author_id, institution_id from public.questions q where q.id = p_id;
    when 'answer' then
      select a.author_id, q.institution_id into author_id, institution_id
      from public.answers a join public.questions q on q.id = a.question_id where a.id = p_id;
    when 'review' then
      select r.user_id, r.institution_id into author_id, institution_id from public.reviews r where r.id = p_id;
    when 'channel_message' then
      select m.author_id, m.institution_id into author_id, institution_id from public.channel_messages m where m.id = p_id;
    else
      null;
  end case;
end;
$$;

revoke execute on function public.report_target(text, uuid) from public, anon, authenticated;

-- Avant l'insertion : le contenu existe, ce n'est pas le sien, « hors périmètre » réservé aux vérifiés.
create function public.prepare_report()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_cible record;
begin
  select * into v_cible from public.report_target(new.target_type, new.target_id);
  if v_cible.author_id is null then
    raise exception 'Contenu introuvable' using errcode = 'P0001', hint = 'report_not_found';
  end if;
  if v_cible.author_id = new.reporter_id then
    raise exception 'On ne signale pas son propre contenu' using errcode = 'P0001', hint = 'report_own';
  end if;
  if new.reason = 'out_of_scope' and not public.is_verified_for(new.reporter_id, v_cible.institution_id) then
    raise exception '« Hors périmètre » est réservé aux étudiants vérifiés' using errcode = 'P0001', hint = 'report_out_of_scope';
  end if;
  new.institution_id := v_cible.institution_id;
  return new;
end;
$$;

revoke execute on function public.prepare_report() from public, anon, authenticated;

create trigger reports_prepare
  before insert on public.reports
  for each row execute function public.prepare_report();

-- Table de chaque type de contenu (noms fixes : pas d'injection possible dans le SQL dynamique).
create function public.content_table(p_type text)
returns text
language sql
immutable
set search_path = ''
as $$
  select case p_type
    when 'question' then 'questions'
    when 'answer' then 'answers'
    when 'review' then 'reviews'
    when 'channel_message' then 'channel_messages'
  end;
$$;

-- Après l'insertion : à 3 signalements ouverts de personnes différentes, le contenu est masqué.
create function public.auto_hide_reported()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if (select count(distinct reporter_id) from public.reports
      where target_type = new.target_type and target_id = new.target_id and status = 'open') >= 3 then
    execute format('update public.%I set is_hidden = true where id = $1', public.content_table(new.target_type))
      using new.target_id;
  end if;
  return null;
end;
$$;

revoke execute on function public.auto_hide_reported() from public, anon, authenticated;

create trigger reports_auto_hide
  after insert on public.reports
  for each row execute function public.auto_hide_reported();

/* ---------- Actions des modérateurs ---------- */

-- 'hide' : masquer ; 'restore' : rétablir (signalements classés sans suite) ; 'delete' : supprimer.
create function public.moderate(p_type text, p_id uuid, p_action text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_table text := public.content_table(p_type);
begin
  if not public.is_moderator() then
    raise exception 'Réservé aux modérateurs' using errcode = '42501';
  end if;
  if v_table is null or p_action not in ('hide', 'restore', 'delete') then
    raise exception 'Action inconnue' using errcode = '22023';
  end if;

  if p_action = 'delete' then
    execute format('delete from public.%I where id = $1', v_table) using p_id;
  else
    execute format('update public.%I set is_hidden = $2 where id = $1', v_table) using p_id, p_action = 'hide';
  end if;

  update public.reports
  set status = case when p_action = 'restore' then 'dismissed' else 'actioned' end
  where target_type = p_type and target_id = p_id and status = 'open';
end;
$$;

revoke execute on function public.moderate(text, uuid, text) from public, anon;
grant execute on function public.moderate(text, uuid, text) to authenticated;

-- File de modération : contenus ayant au moins un signalement ouvert, les plus signalés d'abord.
create function public.moderation_queue()
returns table (
  target_type      text,
  target_id        uuid,
  institution_id   text,
  institution_name text,
  question_id      uuid,       -- pour le lien : la question elle-même, ou celle de la réponse
  body             text,
  author_pseudo    text,
  is_hidden        boolean,
  report_count     bigint,
  reasons          text[],
  details          text[],
  last_report_at   timestamptz
)
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not public.is_moderator() then
    raise exception 'Réservé aux modérateurs' using errcode = '42501';
  end if;
  return query
  with ouverts as (
    select r.target_type, r.target_id, r.institution_id,
           count(*) as n, array_agg(distinct r.reason) as motifs,
           array_remove(array_agg(r.details order by r.created_at), null) as precisions,
           max(r.created_at) as dernier
    from public.reports r
    where r.status = 'open'
    group by r.target_type, r.target_id, r.institution_id
  ),
  contenus as (
    select 'question'::text as t, q.id, q.id as qid, q.body, q.author_id, q.is_hidden from public.questions q
    union all
    select 'answer', a.id, a.question_id, a.body, a.author_id, a.is_hidden from public.answers a
    union all
    select 'review', v.id, null::uuid,
           concat_ws(' · ', 'Notes ' || concat_ws('/', v.atmosphere, v.teaching, v.support, v.campus), v.comment),
           v.user_id, v.is_hidden from public.reviews v
    union all
    select 'channel_message', m.id, null::uuid, m.body, m.author_id, m.is_hidden from public.channel_messages m
  )
  select o.target_type, o.target_id, o.institution_id, i.name, c.qid, c.body, p.pseudo, c.is_hidden,
         o.n, o.motifs, o.precisions, o.dernier
  from ouverts o
  join contenus c on c.t = o.target_type and c.id = o.target_id
  join public.institutions i on i.id = o.institution_id
  left join public.profiles p on p.id = c.author_id
  order by o.n desc, o.dernier desc;
end;
$$;

revoke execute on function public.moderation_queue() from public, anon;
grant execute on function public.moderation_queue() to authenticated;

/* ---------- FAQ : épinglage d'une réponse par un modérateur (T-SOC-13) ---------- */

-- p_theme : logement, admission, cout, debouches, campus ; null pour retirer de la FAQ.
create function public.pin_faq(p_answer uuid, p_theme text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.is_moderator() then
    raise exception 'Réservé aux modérateurs' using errcode = '42501';
  end if;
  update public.answers set faq_theme = p_theme where id = p_answer;   -- le CHECK de faq_theme valide le thème
end;
$$;

revoke execute on function public.pin_faq(uuid, text) from public, anon;
grant execute on function public.pin_faq(uuid, text) to authenticated;

-- Social · ajustements après la relecture d'Edouard (PR #95, #103, #105, #109, #111).
-- 1. Masquage automatique (décision de Nassim, 28/11) : un avis ou une réponse n'est masqué qu'à
--    3 signalements d'étudiants vérifiés de l'établissement. Sinon, 3 comptes Gmail du personnel d'une
--    école suffiraient à cacher un avis négatif. Questions et messages : 3 membres, comme avant.
-- 2. Badge étudiant (#95) : le domaine étudiant de la maison mère compte aussi. Une adresse
--    `@iut-rennes.univ-rennes.fr` (composante sans domaine étudiant) ne vérifie plus l'IUT, puis
--    l'université, quand l'université a `etudiant.univ-rennes.fr`.
-- 3. Le premier message d'une demande de contact se signale (par son destinataire seulement).
-- 4. Index pour l'anti-flood du Canal ; colonnes préfixées dans les politiques des « j'aime ».
-- Dépend de : 20261127230000_social_verification_etudiants, 20261128010000_social_moderation,
--             20261128020000_social_messages

/* ---------- 1. Masquage automatique ---------- */

create or replace function public.auto_hide_reported()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_nombre bigint;
begin
  -- Une demande de contact n'a qu'un signaleur possible (son destinataire) : décision des modérateurs.
  if new.target_type = 'contact_request' then
    return null;
  end if;

  select count(distinct r.reporter_id) into v_nombre
  from public.reports r
  where r.target_type = new.target_type and r.target_id = new.target_id and r.status = 'open'
    and (new.target_type not in ('review', 'answer')
         or public.is_verified_for(r.reporter_id, r.institution_id));

  if v_nombre >= 3 then
    execute format('update public.%I set is_hidden = true where id = $1', public.content_table(new.target_type))
      using new.target_id;
  end if;
  return null;
end;
$$;

/* ---------- 2. Badge étudiant : domaine étudiant de la maison mère ---------- */

create or replace function public.verify_my_email_affiliation()
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid         uuid := auth.uid();
  v_email       text;
  v_dom         text;
  v_institution text;
  v_audience    text;
begin
  if v_uid is null then
    raise exception 'non_connecte' using errcode = 'P0001';
  end if;
  if not exists (select 1 from public.profiles where id = v_uid) then
    raise exception 'profil_manquant' using errcode = 'P0001';
  end if;

  -- Adresse prouvée par le lien de connexion.
  select u.email into v_email
  from auth.users u
  where u.id = v_uid and u.email_confirmed_at is not null;
  if v_email is null or position('@' in v_email) = 0 then
    return null;
  end if;
  v_dom := lower(trim(split_part(v_email, '@', 2)));

  -- Même correspondance que institution_for_email (C4) : domaine exact, ou sous-domaine si
  -- includes_subdomains ; le domaine le plus long l'emporte. On garde en plus son audience.
  select d.institution_id, d.audience into v_institution, v_audience
  from public.institution_email_domains d
  where v_dom = d.domain
     or (d.includes_subdomains and right(v_dom, length(d.domain) + 1) = '.' || d.domain)
  order by length(d.domain) desc
  limit 1;

  if v_institution is null or v_audience = 'staff' then
    return null;
  end if;
  -- Domaine général d'un établissement (ou de sa maison mère) dont on connaît le domaine étudiant :
  -- sans doute le personnel.
  if v_audience = 'all' and exists (
    select 1 from public.institution_email_domains s
    where s.audience = 'students'
      and s.institution_id in (v_institution,
                               (select i.parent_id from public.institutions i where i.id = v_institution))
  ) then
    return null;
  end if;

  insert into public.affiliations (user_id, institution_id, verification_status, verified_email_domain, verified_at)
  values (v_uid, v_institution, 'email_verified', v_dom, now())
  on conflict (user_id, institution_id) do update
    set verification_status   = 'email_verified',
        verified_email_domain = excluded.verified_email_domain,
        verified_at           = now();

  return v_institution;
end;
$$;

/* ---------- 3. Signaler le premier message d'une demande de contact ---------- */

alter table public.reports drop constraint reports_target_type_check;
alter table public.reports add constraint reports_target_type_check
  check (target_type in ('question', 'answer', 'review', 'channel_message', 'private_message', 'contact_request'));

create or replace function public.content_table(p_type text)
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
    when 'private_message' then 'private_messages'
    when 'contact_request' then 'contact_requests'
  end;
$$;

create or replace function public.report_target(p_type text, p_id uuid, out author_id uuid, out institution_id text)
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
    when 'private_message' then
      -- Seul un participant de la conversation peut signaler un de ses messages.
      select m.author_id, c.institution_id into author_id, institution_id
      from public.private_messages m join public.contact_requests c on c.id = m.request_id
      where m.id = p_id and (c.requester_id = (select auth.uid()) or c.recipient_id = (select auth.uid()));
    when 'contact_request' then
      -- Seul le destinataire signale une demande (son auteur est le candidat).
      select c.requester_id, c.institution_id into author_id, institution_id
      from public.contact_requests c
      where c.id = p_id and c.recipient_id = (select auth.uid());
    else
      null;
  end case;
end;
$$;

-- Une demande de contact n'a pas de colonne is_hidden : « masquer » la ferme.
create or replace function public.moderate(p_type text, p_id uuid, p_action text)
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
  elsif p_type = 'contact_request' then
    if p_action = 'hide' then
      update public.contact_requests set status = 'closed', responded_at = coalesce(responded_at, now())
      where id = p_id and status in ('pending', 'accepted');
    end if;
  else
    execute format('update public.%I set is_hidden = $2 where id = $1', v_table) using p_id, p_action = 'hide';
  end if;

  update public.reports
  set status = case when p_action = 'restore' then 'dismissed' else 'actioned' end
  where target_type = p_type and target_id = p_id and status = 'open';
end;
$$;

create or replace function public.moderation_queue()
returns table (
  target_type      text,
  target_id        uuid,
  institution_id   text,
  institution_name text,
  question_id      uuid,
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
    union all
    select 'private_message', pm.id, null::uuid, pm.body, pm.author_id, pm.is_hidden from public.private_messages pm
    union all
    select 'contact_request', c.id, null::uuid, c.message, c.requester_id, c.status = 'closed' from public.contact_requests c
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

/* ---------- 4. Index et politiques sans ambiguïté ---------- */

create index channel_messages_author_created_idx on public.channel_messages (author_id, created_at desc);

drop policy "question_votes_insert_member" on public.question_votes;
create policy "question_votes_insert_member" on public.question_votes
  for insert to authenticated
  with check (
    question_votes.user_id = (select auth.uid())
    and exists (select 1 from public.profiles where id = (select auth.uid()))
    and exists (
      select 1 from public.questions q
      where q.id = question_votes.question_id and not q.is_hidden and q.author_id <> (select auth.uid()))
  );

drop policy "answer_likes_insert_verified" on public.answer_likes;
create policy "answer_likes_insert_verified" on public.answer_likes
  for insert to authenticated
  with check (
    answer_likes.user_id = (select auth.uid())
    and exists (
      select 1 from public.answers a
      join public.questions q on q.id = a.question_id
      where a.id = answer_likes.answer_id and not a.is_hidden and a.author_id <> (select auth.uid())
        and public.is_verified_for((select auth.uid()), q.institution_id))
  );

drop policy "review_likes_insert_verified" on public.review_likes;
create policy "review_likes_insert_verified" on public.review_likes
  for insert to authenticated
  with check (
    review_likes.user_id = (select auth.uid())
    and exists (
      select 1 from public.reviews r
      where r.id = review_likes.review_id and not r.is_hidden and r.user_id <> (select auth.uid())
        and public.is_verified_for((select auth.uid()), r.institution_id))
  );

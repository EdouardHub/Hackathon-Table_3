-- Social · messages privés avec demande de contact (décision de Nassim, 28/11 ; conception : « sas et quota »).
-- - Seul un candidat (non vérifié dans l'établissement) demande le contact d'un étudiant vérifié de cet
--   établissement, jamais l'inverse. La demande porte un premier message, que l'étudiant lit avant
--   d'accepter ou de refuser (le sas).
-- - Quota : 2 demandes en attente au plus par personne. Une seule demande par paire de personnes.
-- - Personne de moins de 18 ans ne demande ni ne reçoit de contact (conception : rien de privé sous 18 ans).
-- - Une fois acceptée, la conversation n'est lisible que par ses deux participants (temps réel).
--   Chacun peut la fermer ; les messages se signalent (l'équipe ne les lit que s'ils sont signalés).
-- Dépend de : 20261127180000_social_affiliations (is_verified_for), 20261127233000_social_demo_auto,
--             20261128010000_social_moderation (reports)

/* ---------- Âge ---------- */

-- Interne : ne pas exposer (on ne sonde pas l'âge des autres).
create function public.is_adult(p_user uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles
    where id = p_user and birth_date <= current_date - interval '18 years');
$$;

revoke execute on function public.is_adult(uuid) from public, anon, authenticated;

create function public.i_am_adult()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select public.is_adult((select auth.uid()));
$$;

revoke execute on function public.i_am_adult() from public, anon;
grant execute on function public.i_am_adult() to authenticated;

/* ---------- Demandes de contact ---------- */

create table public.contact_requests (
  id             uuid primary key default gen_random_uuid(),
  requester_id   uuid not null references public.profiles (id) on delete cascade,   -- le candidat
  recipient_id   uuid not null references public.profiles (id) on delete cascade,   -- l'étudiant vérifié
  institution_id text not null references public.institutions (id),
  message        text not null check (char_length(btrim(message)) between 10 and 500),
  status         text not null default 'pending' check (status in ('pending', 'accepted', 'declined', 'closed')),
  is_demo        boolean not null default false,
  created_at     timestamptz not null default now(),
  responded_at   timestamptz,
  check (requester_id <> recipient_id),
  unique (requester_id, recipient_id)
);

create index contact_requests_recipient_idx on public.contact_requests (recipient_id, status);
create index contact_requests_requester_idx on public.contact_requests (requester_id, status);

comment on table public.contact_requests is
  'Demandes de contact privé : candidat → étudiant vérifié, majeurs seulement, 2 en attente au plus. Lisibles par les deux personnes.';

alter table public.contact_requests enable row level security;
revoke all on public.contact_requests from anon;
revoke update, delete on public.contact_requests from authenticated;
grant select, insert on public.contact_requests to authenticated;

create policy "contact_requests_select_participant" on public.contact_requests
  for select to authenticated
  using (requester_id = (select auth.uid()) or recipient_id = (select auth.uid()));

create policy "contact_requests_insert_requester" on public.contact_requests
  for insert to authenticated
  with check (
    requester_id = (select auth.uid())
    and status = 'pending' and responded_at is null and is_demo = false
  );

-- Règles de la demande, avec un message clair pour l'appli (hint).
create function public.check_contact_request()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.is_adult(new.requester_id) then
    raise exception 'Messages privés réservés aux majeurs' using errcode = 'P0001', hint = 'contact_minor_self';
  end if;
  -- Même message que pour une personne non vérifiée : on ne révèle pas l'âge du destinataire.
  if not public.is_adult(new.recipient_id) or not public.is_verified_for(new.recipient_id, new.institution_id) then
    raise exception 'Cette personne ne peut pas recevoir de demande' using errcode = 'P0001', hint = 'contact_unavailable';
  end if;
  if public.is_verified_for(new.requester_id, new.institution_id) then
    raise exception 'Tu es déjà étudiant de cet établissement' using errcode = 'P0001', hint = 'contact_already_member';
  end if;
  if (select count(*) from public.contact_requests
      where requester_id = new.requester_id and status = 'pending') >= 2 then
    raise exception 'Deux demandes en attente au plus' using errcode = 'P0001', hint = 'contact_quota';
  end if;
  return new;
end;
$$;

revoke execute on function public.check_contact_request() from public, anon, authenticated;

create trigger contact_requests_check
  before insert on public.contact_requests
  for each row execute function public.check_contact_request();

create trigger contact_requests_mark_demo
  after insert on public.contact_requests
  for each row execute function public.mark_demo_content('requester_id');

-- Le destinataire accepte ou refuse une demande en attente.
create function public.respond_contact_request(p_request uuid, p_accept boolean)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.contact_requests
  set status = case when p_accept then 'accepted' else 'declined' end, responded_at = now()
  where id = p_request and recipient_id = (select auth.uid()) and status = 'pending';
  if not found then
    raise exception 'Demande introuvable' using errcode = 'P0001', hint = 'contact_not_found';
  end if;
end;
$$;

revoke execute on function public.respond_contact_request(uuid, boolean) from public, anon;
grant execute on function public.respond_contact_request(uuid, boolean) to authenticated;

-- L'un ou l'autre ferme la conversation (ou le candidat retire sa demande en attente).
create function public.close_contact(p_request uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.contact_requests
  set status = 'closed', responded_at = coalesce(responded_at, now())
  where id = p_request and status in ('pending', 'accepted')
    and (requester_id = (select auth.uid()) or recipient_id = (select auth.uid()));
  if not found then
    raise exception 'Conversation introuvable' using errcode = 'P0001', hint = 'contact_not_found';
  end if;
end;
$$;

revoke execute on function public.close_contact(uuid) from public, anon;
grant execute on function public.close_contact(uuid) to authenticated;

/* ---------- Messages ---------- */

create table public.private_messages (
  id         uuid primary key default gen_random_uuid(),
  request_id uuid not null references public.contact_requests (id) on delete cascade,
  author_id  uuid not null references public.profiles (id) on delete cascade,
  body       text not null check (char_length(btrim(body)) between 1 and 1000),
  is_hidden  boolean not null default false,
  is_demo    boolean not null default false,
  created_at timestamptz not null default now()
);

create index private_messages_request_created_idx on public.private_messages (request_id, created_at);

comment on table public.private_messages is
  'Messages d''une conversation acceptée. Lisibles par ses deux participants seulement (et par l''équipe s''ils sont signalés).';

alter table public.private_messages enable row level security;
revoke all on public.private_messages from anon;
revoke update, delete on public.private_messages from authenticated;
grant select, insert on public.private_messages to authenticated;

create function public.is_contact_participant(p_request uuid, p_statuses text[])
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.contact_requests r
    where r.id = p_request and r.status = any (p_statuses)
      and (r.requester_id = (select auth.uid()) or r.recipient_id = (select auth.uid())));
$$;

revoke execute on function public.is_contact_participant(uuid, text[]) from public, anon;
grant execute on function public.is_contact_participant(uuid, text[]) to authenticated;

create policy "private_messages_select_participant" on public.private_messages
  for select to authenticated
  using (
    (not is_hidden or author_id = (select auth.uid()))
    and public.is_contact_participant(request_id, array['accepted', 'closed'])
  );

create policy "private_messages_insert_participant" on public.private_messages
  for insert to authenticated
  with check (
    author_id = (select auth.uid())
    and is_demo = false and is_hidden = false
    and public.is_contact_participant(request_id, array['accepted'])
  );

create trigger private_messages_mark_demo
  after insert on public.private_messages
  for each row execute function public.mark_demo_content('author_id');

alter publication supabase_realtime add table public.private_messages, public.contact_requests;

/* ---------- Signalement d'un message privé ---------- */

alter table public.reports drop constraint reports_target_type_check;
alter table public.reports add constraint reports_target_type_check
  check (target_type in ('question', 'answer', 'review', 'channel_message', 'private_message'));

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
    else
      null;
  end case;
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

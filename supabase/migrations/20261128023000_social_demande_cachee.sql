-- Social · le drapeau « demande cachée à un mineur » sort de la table lisible (remarque d'Edouard, #130).
-- `contact_requests.hidden_from_recipient` était lisible par le candidat (API `select`, temps réel) : il
-- apprenait ainsi que l'étudiant vérifié avait moins de 18 ans, ce que D-SOC-04 devait justement cacher.
-- Le drapeau vit maintenant dans `contact_requests_hidden`, illisible par l'API, lue seulement par une
-- fonction security definer. Même comportement qu'avant pour l'appli.
-- Dépend de : 20261128021000_social_ajustements

create table public.contact_requests_hidden (
  request_id uuid primary key references public.contact_requests (id) on delete cascade
);

comment on table public.contact_requests_hidden is
  'Demandes adressées à un étudiant vérifié mineur : jamais montrées au destinataire (D-SOC-04). Illisible par l''API.';

alter table public.contact_requests_hidden enable row level security;
revoke all on public.contact_requests_hidden from anon, authenticated;

insert into public.contact_requests_hidden (request_id)
select id from public.contact_requests where hidden_from_recipient;

create function public.is_hidden_from_recipient(p_request uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.contact_requests_hidden h where h.request_id = p_request);
$$;

revoke execute on function public.is_hidden_from_recipient(uuid) from public, anon, authenticated;

-- Pour la politique de lecture (exécutée avec les droits de l'utilisateur) : ne répond « cachée » qu'au
-- destinataire lui-même. Le candidat qui l'appelle sur sa propre demande obtient toujours false.
create function public.contact_request_hidden_for_me(p_request uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.contact_requests_hidden h
    join public.contact_requests c on c.id = h.request_id
    where h.request_id = p_request and c.recipient_id = (select auth.uid()));
$$;

revoke execute on function public.contact_request_hidden_for_me(uuid) from public, anon;
grant execute on function public.contact_request_hidden_for_me(uuid) to authenticated;

/* ---------- Ce qui lisait la colonne ---------- */

drop policy "contact_requests_select_participant" on public.contact_requests;

-- Avant l'insertion : les règles seulement (la ligne n'a pas encore d'id utilisable par une clé étrangère).
create or replace function public.check_contact_request()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.is_adult(new.requester_id) then
    raise exception 'Messages privés réservés aux majeurs' using errcode = 'P0001', hint = 'contact_minor_self';
  end if;
  -- Le statut « vérifié » est public : ce refus ne révèle rien.
  if not public.is_verified_for(new.recipient_id, new.institution_id) then
    raise exception 'Cette personne ne peut pas recevoir de demande' using errcode = 'P0001', hint = 'contact_unavailable';
  end if;
  if public.is_verified_for(new.requester_id, new.institution_id) then
    raise exception 'Tu es déjà étudiant de cet établissement' using errcode = 'P0001', hint = 'contact_already_member';
  end if;
  -- Les demandes cachées comptent comme les autres : sinon le quota révélerait qu'un destinataire est mineur.
  if (select count(*) from public.contact_requests
      where requester_id = new.requester_id and status = 'pending') >= 2 then
    raise exception 'Deux demandes en attente au plus' using errcode = 'P0001', hint = 'contact_quota';
  end if;
  return new;
end;
$$;

-- Après l'insertion : destinataire mineur, la demande est cachée (elle ne lui sera jamais montrée).
create function public.hide_contact_request_from_minor()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.is_adult(new.recipient_id) then
    insert into public.contact_requests_hidden (request_id) values (new.id);
  end if;
  return null;
end;
$$;

revoke execute on function public.hide_contact_request_from_minor() from public, anon, authenticated;

create trigger contact_requests_hide_from_minor
  after insert on public.contact_requests
  for each row execute function public.hide_contact_request_from_minor();

alter table public.contact_requests drop column hidden_from_recipient;

create policy "contact_requests_select_participant" on public.contact_requests
  for select to authenticated
  using (
    requester_id = (select auth.uid())
    or (recipient_id = (select auth.uid()) and not public.contact_request_hidden_for_me(id))
  );

create or replace function public.respond_contact_request(p_request uuid, p_accept boolean)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.contact_requests
  set status = case when p_accept then 'accepted' else 'declined' end, responded_at = now()
  where id = p_request and recipient_id = (select auth.uid()) and status = 'pending'
    and not public.is_hidden_from_recipient(id);
  if not found then
    raise exception 'Demande introuvable' using errcode = 'P0001', hint = 'contact_not_found';
  end if;
end;
$$;

create or replace function public.close_contact(p_request uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.contact_requests
  set status = 'closed', responded_at = coalesce(responded_at, now())
  where id = p_request and status in ('pending', 'accepted')
    and (requester_id = (select auth.uid())
         or (recipient_id = (select auth.uid()) and not public.is_hidden_from_recipient(id)));
  if not found then
    raise exception 'Conversation introuvable' using errcode = 'P0001', hint = 'contact_not_found';
  end if;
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
      -- Seul le destinataire signale une demande (son auteur est le candidat), s'il la voit.
      select c.requester_id, c.institution_id into author_id, institution_id
      from public.contact_requests c
      where c.id = p_id and c.recipient_id = (select auth.uid()) and not public.is_hidden_from_recipient(c.id);
    else
      null;
  end case;
end;
$$;

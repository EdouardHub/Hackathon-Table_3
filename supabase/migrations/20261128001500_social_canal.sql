-- Social · Canal : discussion en temps réel de l'espace d'un établissement (T-SOC-12).
-- Étudiants vérifiés et candidats écrivent ensemble ; chaque message porte le badge de son auteur,
-- calculé à l'affichage (badges_for). Réservé aux connectés ayant un profil (D-EQ-05 : pas de Canal
-- sans compte). L'auteur peut supprimer ses messages ; le masquage par la modération viendra avec
-- T-SOC-11 (colonne is_hidden déjà là).
-- Dépend de : 20261127170000_social_profiles, 20261127233000_social_demo_auto (mark_demo_content)

create table public.channel_messages (
  id             uuid primary key default gen_random_uuid(),
  institution_id text not null references public.institutions (id),
  author_id      uuid not null references public.profiles (id) on delete cascade,
  body           text not null check (char_length(btrim(body)) between 1 and 500),
  is_hidden      boolean not null default false,          -- masqué par la modération
  is_demo        boolean not null default false,
  created_at     timestamptz not null default now()
);

create index channel_messages_institution_created_idx
  on public.channel_messages (institution_id, created_at desc);

comment on table public.channel_messages is
  'Canal temps réel de l''onglet Social. Lecture et écriture par les connectés ayant un profil.';

alter table public.channel_messages enable row level security;

create policy "channel_messages_select_member" on public.channel_messages
  for select to authenticated
  using (
    (not is_hidden or author_id = (select auth.uid()))
    and exists (select 1 from public.profiles where id = (select auth.uid()))
  );

create policy "channel_messages_insert_member" on public.channel_messages
  for insert to authenticated
  with check (
    author_id = (select auth.uid())
    and is_demo = false and is_hidden = false
    and exists (select 1 from public.profiles where id = (select auth.uid()))
  );

create policy "channel_messages_delete_own" on public.channel_messages
  for delete to authenticated
  using (author_id = (select auth.uid()));

revoke all on public.channel_messages from anon;
revoke update on public.channel_messages from authenticated;
grant select, insert, delete on public.channel_messages to authenticated;

-- Anti-flood : au plus 10 messages par minute et par personne (un lycéen, un robot ou un copier-coller
-- en boucle ne noie pas le Canal).
create function public.channel_messages_rate_limit()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if (select count(*) from public.channel_messages m
      where m.author_id = new.author_id and m.created_at > now() - interval '1 minute') >= 10 then
    raise exception 'Trop de messages en une minute' using errcode = 'P0001', hint = 'channel_rate_limit';
  end if;
  return new;
end;
$$;

revoke execute on function public.channel_messages_rate_limit() from public, anon, authenticated;

create trigger channel_messages_rate_limit
  before insert on public.channel_messages
  for each row execute function public.channel_messages_rate_limit();

-- Contenu des comptes de démo marqué automatiquement (même règle que questions, réponses et avis).
create trigger channel_messages_mark_demo
  after insert on public.channel_messages
  for each row execute function public.mark_demo_content('author_id');

-- Temps réel : les messages apparaissent chez tous les connectés de l'espace (la RLS filtre l'envoi).
alter publication supabase_realtime add table public.channel_messages;

-- Social · tout ce qu'écrit un compte de démo est marqué « démo » automatiquement.
-- La démo est une vidéo tournée avec les comptes de démo (Léa, Hugo…) : la question et la réponse
-- écrites pendant le tournage doivent porter le badge « Exemple », comme le contenu pré-rempli
-- (règle de l'équipe : tout contenu fictif est marqué dans la base et dans l'interface).
-- Marquage APRÈS l'insertion : les politiques d'insertion exigent is_demo = false (personne ne se
-- déclare « démo » lui-même) ; un déclencheur BEFORE ferait donc échouer l'envoi.
-- Dépend de : 20261127181000_social_questions, 20261127210000_social_reviews

create function public.mark_demo_content()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_author uuid := (to_jsonb(new) ->> tg_argv[0])::uuid;   -- colonne de l'auteur, passée par le déclencheur
begin
  if not new.is_demo and exists (select 1 from public.profiles p where p.id = v_author and p.is_demo) then
    execute format('update %I.%I set is_demo = true where id = $1', tg_table_schema, tg_table_name)
      using new.id;
  end if;
  return null;
end;
$$;

revoke execute on function public.mark_demo_content() from public, anon, authenticated;

create trigger questions_mark_demo
  after insert on public.questions
  for each row execute function public.mark_demo_content('author_id');

create trigger answers_mark_demo
  after insert on public.answers
  for each row execute function public.mark_demo_content('author_id');

create trigger reviews_mark_demo
  after insert on public.reviews
  for each row execute function public.mark_demo_content('user_id');

-- Social · modérateurs = l'équipe (T-SOC-11). À relancer quand un membre crée son profil.
-- Usage (depuis la racine, après `set -a; . supabase/.env.local; set +a`) :
--   psql "$SUPABASE_DB_URL" -f web/src/features/social/demo/moderateurs.sql
-- Par pseudo (public), jamais par adresse e-mail. Les comptes de démo ne sont jamais modérateurs.

insert into public.moderators (user_id)
select p.id
from public.profiles p
where not p.is_demo
  and p.pseudo in ('Nassim', 'Edouard_vrn', 'milyan.vk', 'theauclt')
on conflict (user_id) do nothing;

select p.pseudo as moderateur
from public.moderators m
join public.profiles p on p.id = m.user_id
order by p.pseudo;

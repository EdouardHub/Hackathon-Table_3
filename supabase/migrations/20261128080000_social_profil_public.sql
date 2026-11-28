-- Social · profil public d'un membre (/membres/[id], D-SOC-07 et D-SOC-10, C6 v3.2).
-- Dépend de : 20261127180000_social_affiliations (badges), 20261128020000_social_messages (is_adult),
--             20261128070000_social_profil_niveaux_domaines (current_level, interests v3.1).

/* ---------- Badges d'un membre, dans tous ses établissements ---------- */

-- Mêmes informations que badges_for (publique : le badge est déjà affiché sous chaque contenu),
-- mais pour un seul membre et pour tous ses établissements. Jamais l'adresse e-mail ni le statut détaillé.
create function public.member_badges(p_user uuid)
returns table (
  institution_id   text,
  kind             text,       -- 'verified' | 'declared'
  institution_name text,
  program_name     text,
  level_label      text,
  promo_year       smallint,
  is_demo          boolean
)
language sql
stable
security definer
set search_path = ''
as $$
  select
    a.institution_id,
    case when a.verification_status in ('email_verified', 'sponsored', 'manual_verified')
         then 'verified' else 'declared' end,
    coalesce(i.short_name, i.name),
    case when a.show_program then p.name end,
    case when a.show_level then a.level_label end,
    case when a.show_promo then a.promo_year end,
    a.is_demo
  from public.affiliations a
  join public.institutions i on i.id = a.institution_id
  left join public.programs p on p.id = a.program_id
  where a.user_id = p_user
    and a.verification_status <> 'manual_pending'
  order by (a.verification_status in ('email_verified', 'sponsored', 'manual_verified')) desc, i.name
$$;

revoke execute on function public.member_badges(uuid) from public;
grant execute on function public.member_badges(uuid) to anon, authenticated;

/* ---------- Infos du profil, pour les membres connectés (D-SOC-10) ---------- */

-- Une ligne pour un membre existant, lue par un membre connecté. Pour un compte de moins de 18 ans,
-- les trois colonnes sont vides, exactement comme un profil non rempli : on ne révèle pas l'âge.
create function public.member_infos(p_user uuid)
returns table (current_level text, interests text[], bio text)
language sql
stable
security definer
set search_path = ''
as $$
  select
    case when public.is_adult(p.id) then p.current_level end,
    case when public.is_adult(p.id) then p.interests else '{}'::text[] end,
    case when public.is_adult(p.id) then p.bio end
  from public.profiles p
  where p.id = p_user
    and (select auth.uid()) is not null
$$;

revoke execute on function public.member_infos(uuid) from public, anon;
grant execute on function public.member_infos(uuid) to authenticated;

comment on function public.member_infos(uuid) is
  'C6 v3.2 · Niveau actuel, domaines et présentation d''un membre, pour les membres connectés ; vides pour un mineur (D-SOC-10).';

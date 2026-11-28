-- Social · cursus déclaré sur le profil (décision de Nassim, 28/11) : formation de son école (licence,
-- master…), niveau et promo, affichés dans son badge (Canal, réponses, avis) selon ses réglages.
-- Les colonnes existent depuis la migration des affiliations ; l'utilisateur pouvait déjà les modifier.
-- On ajoute deux garde-fous, car le badge est public :
-- - la formation appartient à l'établissement de l'affiliation ou à une de ses composantes
--   (program_belongs_to, même règle que pour les avis) ;
-- - le niveau vient d'une liste fixe : pas de texte libre dans un badge.
-- Dépend de : 20261127180000_social_affiliations, 20261128003000_social_likes (program_belongs_to)

create function public.is_known_level(p_level text)
returns boolean
language sql
immutable
set search_path = ''
as $$
  select p_level is null or p_level in (
    'L1', 'L2', 'L3', 'LP', 'M1', 'M2', 'BUT 1', 'BUT 2', 'BUT 3', 'BTS 1', 'BTS 2',
    'CPGE 1', 'CPGE 2', '1A', '2A', '3A', '4A', '5A', 'Doctorat', 'Diplômé');
$$;

comment on function public.is_known_level(text) is
  'Niveaux déclarables dans un badge (même liste que NIVEAUX_CURSUS dans web/src/features/social/lib/cursus.ts).';

drop policy "affiliations_update_own" on public.affiliations;
create policy "affiliations_update_own" on public.affiliations
  for update to authenticated
  using ((select auth.uid()) = affiliations.user_id)
  with check (
    (select auth.uid()) = affiliations.user_id
    and public.program_belongs_to(affiliations.program_id, affiliations.institution_id)
    and public.is_known_level(affiliations.level_label)
  );

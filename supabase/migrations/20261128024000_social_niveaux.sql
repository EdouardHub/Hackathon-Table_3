-- Social · niveaux déclarables : études de santé et DN MADE (remarque d'Edouard sur la #135).
-- Les étudiants en PASS, LAS, DFGSM, DFASM ou internat, et en DN MADE, n'avaient que « 1A » à « 5A ».
-- Même liste, dans le même ordre, que GROUPES_NIVEAUX (web/src/features/social/lib/niveaux.ts).
-- Ajout seulement : aucune valeur ne disparaît, les affiliations existantes restent valides.
-- Dépend de : 20261128022000_social_cursus

create or replace function public.is_known_level(p_level text)
returns boolean
language sql
immutable
set search_path = ''
as $$
  select p_level is null or p_level in (
    'L1', 'L2', 'L3', 'LP', 'M1', 'M2', 'BUT 1', 'BUT 2', 'BUT 3', 'BTS 1', 'BTS 2', 'CPGE 1',
    'CPGE 2', 'PASS', 'LAS 1', 'LAS 2', 'LAS 3', 'DFGSM 2', 'DFGSM 3', 'DFASM 1', 'DFASM 2',
    'DFASM 3', 'Internat', 'DN MADE 1', 'DN MADE 2', 'DN MADE 3', '1A', '2A', '3A', '4A', '5A',
    'Doctorat', 'Diplômé');
$$;

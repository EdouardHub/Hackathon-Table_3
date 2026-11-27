-- Contrat C2 v1.2 (rôle data) : niveau d'entrée des formations, et spécialisations après un bac + 5.
-- Question d'Edouard : un diplômé d'école d'ingénieur ou d'architecture (bac + 5, « grade de master ») qui veut se
-- spécialiser ne cherche pas un M1, mais un M2 à entrée directe, un mastère spécialisé ou un diplôme d'ingénieur
-- spécialisé. Il faut savoir à quel niveau on entre dans une formation, pas seulement à quel niveau on en sort.
-- Dépend de : 20261127164000_data_referentiel (programs).

-- Niveau minimal pour entrer, en années d'études après le bac. null = inconnu (jamais deviné).
alter table public.programs
  add column entry_level smallint check (entry_level between 0 and 8);

alter table public.programs
  add constraint programs_entry_before_exit check (entry_level is null or level_after_bac is null or entry_level < level_after_bac);

comment on column public.programs.entry_level is
  'C2 v1.2 · Niveau minimal pour entrer, en années après le bac : 0 = après le bac (Parcoursup), 2 = après deux ans (prépa, licence professionnelle), 3 = après une licence (M1 de Mon Master), 4 = après un bac + 4 (Master of Science), 5 = après un bac + 5 (mastère spécialisé, ingénieur spécialisé). null = inconnu.';

-- Trois types de diplôme en plus, pour les spécialisations après un bac + 5.
alter table public.programs drop constraint programs_degree_type_check;
alter table public.programs add constraint programs_degree_type_check check (degree_type in (
  'bts', 'but', 'licence', 'licence_pro', 'cpge', 'dn_made', 'deust', 'master',
  'engineering_degree', 'school_degree', 'rncp_title', 'other',
  'specialized_master',              -- mastère spécialisé (label de la Conférence des grandes écoles, bac + 6)
  'master_of_science',               -- Master of Science (label de la Conférence des grandes écoles)
  'specialized_engineering_degree'   -- diplôme d'ingénieur spécialisé (après un bac + 5)
));

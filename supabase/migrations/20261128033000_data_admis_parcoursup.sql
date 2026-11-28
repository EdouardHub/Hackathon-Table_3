-- Contrat C2 v1.3 (rôle data) : profil des admis des formations Parcoursup (Q-REC-13 de reco).
-- Pour comparer les prépas d'une même filière autrement que par le taux d'accès, et remplacer la règle écrite
-- des prérequis du bac par des chiffres : part des admis avec mention Très bien, et part de chaque type de bac.
-- Source : Parcoursup 2025 (`fr-esr-parcoursup`, Licence Ouverte v2.0), la même ligne que `access_rate`.
-- Les pourcentages portent sur les admis néo-bacheliers (bac de l'année), pas sur tous les admis.
-- Formations Mon Master et ONISEP : null. Ajout de colonnes seulement, rien ne change pour les lecteurs actuels.
-- Dépend de : 20261127164000_data_referentiel (programs).

alter table public.programs
  add column admitted_new_bac           integer       check (admitted_new_bac >= 0),
  add column admitted_pct_very_good     numeric(5, 2) check (admitted_pct_very_good between 0 and 100),
  add column admitted_pct_highest_honours numeric(5, 2) check (admitted_pct_highest_honours between 0 and 100),
  add column admitted_pct_general_bac   numeric(5, 2) check (admitted_pct_general_bac between 0 and 100),
  add column admitted_pct_techno_bac    numeric(5, 2) check (admitted_pct_techno_bac between 0 and 100),
  add column admitted_pct_vocational_bac numeric(5, 2) check (admitted_pct_vocational_bac between 0 and 100);

comment on column public.programs.admitted_new_bac is
  'C2 v1.3 · Parcoursup acc_neobac : admis néo-bacheliers, base des pourcentages admitted_pct_*. Moins de 10 : pourcentages fragiles.';
comment on column public.programs.admitted_pct_very_good is
  'C2 v1.3 · Parcoursup pct_tb : % des admis néo-bacheliers avec mention Très bien (sans les félicitations).';
comment on column public.programs.admitted_pct_highest_honours is
  'C2 v1.3 · Parcoursup pct_tbf : % des admis néo-bacheliers avec mention Très bien avec félicitations du jury. S''ajoute à admitted_pct_very_good.';
comment on column public.programs.admitted_pct_general_bac is
  'C2 v1.3 · Parcoursup pct_bg : % des admis néo-bacheliers titulaires d''un bac général.';
comment on column public.programs.admitted_pct_techno_bac is
  'C2 v1.3 · Parcoursup pct_bt : % des admis néo-bacheliers titulaires d''un bac technologique.';
comment on column public.programs.admitted_pct_vocational_bac is
  'C2 v1.3 · Parcoursup pct_bp : % des admis néo-bacheliers titulaires d''un bac professionnel.';

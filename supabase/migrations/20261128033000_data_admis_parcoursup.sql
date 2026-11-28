-- Contrat C2 v1.3 (rôle data) : profil des admis des formations Parcoursup (Q-REC-13 de reco), internat et
-- recrutement des prépas (proposition « résultats utiles », docs/equipe/data/proposition-resultats-utiles.md).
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
  add column admitted_pct_vocational_bac numeric(5, 2) check (admitted_pct_vocational_bac between 0 and 100),
  add column admitted_total             integer       check (admitted_total >= 0),
  add column boarding_applicants        integer       check (boarding_applicants >= 0),
  add column admitted_boarding          integer       check (admitted_boarding >= 0),
  add column admitted_pct_women         numeric(5, 2) check (admitted_pct_women between 0 and 100),
  add column admitted_pct_same_academy  numeric(5, 2) check (admitted_pct_same_academy between 0 and 100),
  add column admitted_pct_same_academy_idf numeric(5, 2) check (admitted_pct_same_academy_idf between 0 and 100),
  add column admitted_pct_same_school   numeric(5, 2) check (admitted_pct_same_school between 0 and 100),
  add column admitted_pct_scholarship   numeric(5, 2) check (admitted_pct_scholarship between 0 and 100),
  add column parcoursup_track           text          check (char_length(parcoursup_track) between 1 and 40);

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
comment on column public.programs.admitted_total is
  'C2 v1.3 · Parcoursup acc_tot : admis (tous, néo-bacheliers ou non), base de admitted_pct_women.';
comment on column public.programs.boarding_applicants is
  'C2 v1.3 · Parcoursup nb_voe_pp_internat : candidats ayant demandé l''internat. Rempli pour les prépas seulement ; 0 = aucun internat demandé (souvent : pas d''internat proposé).';
comment on column public.programs.admitted_boarding is
  'C2 v1.3 · Parcoursup acc_internat : admis en internat. Rempli pour les prépas seulement.';
comment on column public.programs.admitted_pct_women is
  'C2 v1.3 · Parcoursup pct_f : % de filles parmi tous les admis.';
comment on column public.programs.admitted_pct_same_academy is
  'C2 v1.3 · Parcoursup pct_aca_orig : % des admis néo-bacheliers venant de la même académie.';
comment on column public.programs.admitted_pct_same_academy_idf is
  'C2 v1.3 · Parcoursup pct_aca_orig_idf : idem, académies de Paris, Créteil et Versailles réunies.';
comment on column public.programs.admitted_pct_same_school is
  'C2 v1.3 · Parcoursup pct_etab_orig : % des admis néo-bacheliers venant du même lycée (BTS, prépas).';
comment on column public.programs.admitted_pct_scholarship is
  'C2 v1.3 · Parcoursup pct_bours : % de boursiers parmi les admis néo-bacheliers.';
comment on column public.programs.parcoursup_track is
  'C2 v1.3 · Parcoursup fili : filière Parcoursup (BTS, Licence, Licence_Las, PASS, CPGE, BUT, IFSI, EFTS, Ecole d''Ingénieur, Ecole de Commerce, Autre formation). Seul moyen sûr de reconnaître une L.AS (450 sur 513 ne le disent pas dans leur nom). null hors Parcoursup.';

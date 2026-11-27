-- Insertion professionnelle après le master (rôle data, T-DAT-13) : contrat C2 v1.2, table program_outcomes.
-- Format accepté par reco (Q-DAT-04 : critère « insertion » = employment_rate à 18 mois) et lu par front (Q-DAT-05).
-- Source : InserSup (fr-esr-insersup, ministère, Licence Ouverte v2.0), par établissement et mention de master.
-- Dépend de : 20261127164000_data_referentiel (programs).
--
-- Accès : lecture publique (anon et authenticated) ; aucune écriture par l'API.
-- Data charge avec une connexion Postgres directe (data/load.py), qui contourne la RLS.
-- Pas de ligne quand le ministère masque un petit effectif : aucun chiffre n'est estimé.

create table public.program_outcomes (
  -- « on delete cascade » : une formation retirée lors d'une reconstruction du référentiel emporte ses chiffres.
  program_id             text not null references public.programs (id) on delete cascade,
  months_after           smallint not null check (months_after in (6, 12, 18, 24, 30)),
  employment_rate        numeric(5, 2) not null check (employment_rate between 0 and 100),       -- % en emploi salarié en France
  stable_employment_rate numeric(5, 2) check (stable_employment_rate between 0 and 100),         -- % d'emplois stables parmi les diplômés en emploi salarié
  graduates              integer check (graduates >= 0),          -- diplômés sortis des études, base du calcul
  cohort_year            smallint check (cohort_year between 2000 and 2100),  -- promotion (année du diplôme)
  scope                  text not null check (scope in ('program', 'mention')),  -- mention = chiffre de tous les parcours
  source                 text not null,                           -- 'insersup-2026_s1'
  license                text not null,
  primary key (program_id, months_after)
);

comment on table public.program_outcomes is
  'C2 · Insertion professionnelle des diplômés (InserSup). Fournisseur : data. scope = mention : chiffre de la mention du master dans son établissement, tous parcours confondus.';

alter table public.program_outcomes enable row level security;

create policy "lecture publique" on public.program_outcomes for select to anon, authenticated using (true);

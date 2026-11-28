-- Contrat C2 v1.4 (rôle data) : colonnes des filtres de résultats demandés par front (Milyan) :
-- diplôme reconnu par l'État, coût par an, internat, classe étoilée. Proposition « résultats utiles »
-- (docs/equipe/data/proposition-resultats-utiles.md) : chaque filtre ne vaut que pour certains types de formation
-- (tableau « Filtres par type » de C2 v1.4).
-- Sources : ONISEP (ODbL, « Source : Onisep ») pour la reconnaissance, le coût et l'internat ; RNCP de
-- France Compétences (Licence Ouverte) pour un titre RNCP actif ou expiré ; Parcoursup 2025 et ministère
-- (Licence Ouverte) pour l'internat et les classes étoilées des prépas. null = inconnu, jamais deviné.
-- Ajout de colonnes seulement, rien ne change pour les lecteurs actuels.
-- Dépend de : 20261127164000_data_referentiel (programs).

alter table public.programs
  add column state_recognition text check (state_recognition in (
    'national',            -- diplôme national ou d'État (licence, BUT, BTS, master, DE…)
    'visa',                -- diplôme d'école visé par l'État
    'grade_licence',       -- diplôme conférant le grade de licence
    'grade_master',        -- diplôme conférant le grade de master
    'engineering_cti',     -- titre d'ingénieur habilité par la CTI
    'rncp',                -- titre inscrit au RNCP, actif
    'rncp_expired',        -- titre RNCP dont l'enregistrement a pris fin
    'school_certificate',  -- certificat délivré par l'école : ni diplôme d'État, ni RNCP
    'university_diploma',  -- diplôme d'université (DU), propre à l'université
    'local_course',        -- formation complémentaire d'initiative locale (FCIL)
    'private_label'        -- label privé (Conférence des grandes écoles) sans titre RNCP actif
  )),
  add column is_state_recognized boolean,
  add column tuition_per_year_eur integer check (tuition_per_year_eur >= 0),
  add column tuition_year smallint check (tuition_year between 2020 and 2035),
  add column tuition_free_apprenticeship boolean,
  add column tuition_text text check (char_length(tuition_text) <= 600),
  add column has_boarding boolean,
  add column boarding_note text check (char_length(boarding_note) <= 600),
  add column has_star_class boolean,
  add column star_classes text[];

comment on column public.programs.state_recognition is
  'C2 v1.4 · Reconnaissance du diplôme : ONISEP for_nature_du_certificat, corrigée par le RNCP (titre expiré). null = inconnu.';
comment on column public.programs.is_state_recognized is
  'C2 v1.4 · true : national, visa, grade, CTI, RNCP actif ; false : certificat d''école, RNCP expiré, DU, FCIL, label privé. Filtre « Diplôme reconnu par l''État ».';
comment on column public.programs.tuition_per_year_eur is
  'C2 v1.4 · Coût par an en euros, seulement quand l''ONISEP l''écrit (« N euros par an »), pour une formation d''un an (le total), ou 0 (gratuit). Jamais calculé. Filtre « Coût maximal par an ».';
comment on column public.programs.tuition_year is
  'C2 v1.4 · Année du coût, écrite par l''ONISEP (« … euros en 2026 »).';
comment on column public.programs.tuition_free_apprenticeship is
  'C2 v1.4 · true quand l''ONISEP écrit « gratuit en apprentissage ».';
comment on column public.programs.tuition_text is
  'C2 v1.4 · Texte du coût de l''ONISEP, tel quel, à afficher (« 19300 euros en 2026 (9650 euros par an) »).';
comment on column public.programs.has_boarding is
  'C2 v1.4 · Internat ouvert à cette formation : ONISEP ens_hebergement (avec ses restrictions : « CPGE uniquement »…) ; pour une prépa, true dès qu''un admis est interne (Parcoursup). Filtre « Avec internat ».';
comment on column public.programs.boarding_note is
  'C2 v1.4 · Texte de l''ONISEP sur l''hébergement, tel quel (« internat (homme/femme - CPGE uniquement) »).';
comment on column public.programs.has_star_class is
  'C2 v1.4 · Prépa de 1re année dont le lycée a une classe étoilée de 2e année dans la suite de la filière (MPSI → MP*, PSI*…). null hors prépa. Filtre « Avec une classe étoilée ».';
comment on column public.programs.star_classes is
  'C2 v1.4 · Ces classes étoilées, par exemple {MP*,PSI*} (ministère, effectifs 2025-2026).';

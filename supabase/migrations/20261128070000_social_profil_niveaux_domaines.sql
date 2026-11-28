-- Social · C6 v3.1 : niveau actuel plus fin et domaines ONISEP dans les infos facultatives du profil.
-- Demande de Milyan (28/11) : « il y a L1, L2, L3, M1, M2… » et « plus de domaines ». Codé par front en
-- renfort de social, à relire et appliquer par social. Dépend de : 20261128030000_social_profil_infos.
-- Infos toujours privées (D-SOC-07) : rien ne change pour public_profiles.

-- 1. Niveau actuel : les classes du lycée, puis la même liste que le cursus (is_known_level,
--    web/src/features/social/lib/niveaux.ts). Les anciennes valeurs (lycee, prepa, licence, master)
--    restent acceptées : aucun profil ne perd son niveau.
alter table public.profiles drop constraint if exists profiles_current_level_check;
alter table public.profiles
  add constraint profiles_current_level_check check (
    current_level in (
      'lycee', 'prepa', 'licence', 'master',
      'Seconde', 'Première', 'Terminale',
      'L1', 'L2', 'L3', 'LP', 'M1', 'M2',
      'BUT 1', 'BUT 2', 'BUT 3', 'BTS 1', 'BTS 2',
      'CPGE 1', 'CPGE 2',
      'PASS', 'LAS 1', 'LAS 2', 'LAS 3', 'DFGSM 2', 'DFGSM 3', 'DFASM 1', 'DFASM 2', 'DFASM 3', 'Internat',
      'DN MADE 1', 'DN MADE 2', 'DN MADE 3',
      '1A', '2A', '3A', '4A', '5A',
      'Doctorat', 'Diplômé'
    )
  );

-- 2. Domaines d'intérêt : les 20 domaines ONISEP (C3, `dom.*`), 5 au plus, à la place des 8 grands domaines.
--    Chaque ancien grand domaine devient son domaine ONISEP principal (3 au plus avant, donc 3 au plus après).
alter table public.profiles drop constraint if exists profiles_interests_check;

with correspondance (ancien, nouveau) as (
  values
    ('sante', 'dom.sante-social-sport'),
    ('ingenierie', 'dom.electricite-electronique-robotique'),
    ('droit', 'dom.economie-droit-politique'),
    ('commerce', 'dom.commerce-marketing-vente'),
    ('sciences', 'dom.sciences'),
    ('lettres', 'dom.lettres-langues-enseignement'),
    ('arts', 'dom.arts-culture-artisanat'),
    ('numerique', 'dom.informatique-internet')
)
update public.profiles p
set interests = coalesce(
  (select array_agg(distinct c.nouveau) from correspondance c where c.ancien = any (p.interests)),
  '{}'
)
where p.interests && array['sante', 'ingenierie', 'droit', 'commerce', 'sciences', 'lettres', 'arts', 'numerique']::text[];

alter table public.profiles
  add constraint profiles_interests_check check (
    cardinality(interests) <= 5
    and interests <@ array[
      'dom.agriculture-animaux', 'dom.armee-securite', 'dom.arts-culture-artisanat',
      'dom.banque-assurances-immobilier', 'dom.commerce-marketing-vente',
      'dom.construction-architecture-travaux-publics', 'dom.economie-droit-politique',
      'dom.electricite-electronique-robotique', 'dom.environnement-energies-proprete',
      'dom.gestion-des-entreprises-comptabilite', 'dom.histoire-geographie-psychologie-sociologie',
      'dom.hotellerie-restauration-tourisme', 'dom.information-communication-audiovisuel',
      'dom.informatique-internet', 'dom.lettres-langues-enseignement', 'dom.logistique-transport',
      'dom.matieres-premieres-fabrication-industries', 'dom.mecanique', 'dom.sante-social-sport', 'dom.sciences'
    ]::text[]
  );

comment on column public.profiles.current_level is
  'C6 v3.1 · Niveau actuel déclaré (facultatif) : Seconde, Première, Terminale, puis la liste du cursus (L1… Diplômé) ; anciennes valeurs lycee, prepa, licence, master acceptées.';
comment on column public.profiles.interests is
  'C6 v3.1 · 5 domaines ONISEP d''intérêt au plus (ids dom.* de la taxonomie C3).';

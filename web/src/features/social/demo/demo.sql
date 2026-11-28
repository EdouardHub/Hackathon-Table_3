-- Social · contenu de démo (T-SOC-08). Tout est marqué is_demo : badge « Démo » dans l'interface.
--
-- Scénario (décision d'équipe du 27/11) : Léa, en L3 MIASHS à Rennes 2, est candidate pour le
-- Master Mathématiques appliquées, statistique (Université de Rennes, mm-1701347rrjgm). Dans l'espace
-- de Rennes, elle est « Candidat » ; Hugo, en M1 de ce master, y est « Étudiant vérifié » et lui répond.
-- L'espace contient déjà 3 questions répondues et, si la table reviews existe (PR #64), 5 avis.
-- Le Canal de Rennes a 4 messages d'avance, et l'ENSAI 4 avis de ses élèves de démo (sections 10 et 11).
-- Section 12 : un écosystème autour de la vidéo (32 comptes de plus dans 9 établissements, avis, FAQ, anciens,
-- chiffres) et le profil de Léa.
--
-- Relançable : il supprime puis recrée les comptes de démo, avec tout ce qu'ils ont écrit (y compris
-- la question posée par Léa pendant une démo). Il ne touche à aucun autre compte.
--
-- Lancer depuis la racine du dépôt, avec supabase/.env.local (SUPABASE_DB_URL, SOCIAL_DEMO_PASSWORD) :
--   set -a; . supabase/.env.local; set +a
--   psql "$SUPABASE_DB_URL" -v mdp="$SOCIAL_DEMO_PASSWORD" -f web/src/features/social/demo/demo.sql
-- Connexion pendant la démo : lea.demo@example.com ou hugo.demo@example.com, avec ce mot de passe.
-- Les adresses sont en example.com (domaine réservé) : aucun e-mail ne part, personne de réel n'est visé.

\set ON_ERROR_STOP on
\if :{?mdp}
\else
  \echo 'Mot de passe manquant : ajoute -v mdp="$SOCIAL_DEMO_PASSWORD" (voir l''en-tête du fichier).'
  \quit
\endif

begin;

create temp table demo_comptes (
  id          uuid primary key,
  email       text not null,
  pseudo      text not null,
  naissance   date not null,
  couleur     text,
  icone       text
) on commit drop;

insert into demo_comptes values
  ('de000000-0000-4000-8000-000000000001', 'lea.demo@example.com',    'Lea.L3',     '2004-03-12', 'violet',    'livre'),
  ('de000000-0000-4000-8000-000000000002', 'hugo.demo@example.com',   'Hugo_SDSE',  '2002-09-27', 'vert',      'science'),
  ('de000000-0000-4000-8000-000000000003', 'camille.demo@example.com','Camille.M2', '2001-06-04', 'turquoise', 'code'),
  ('de000000-0000-4000-8000-000000000004', 'yanis.demo@example.com',  'Yanis_stat', '2002-01-19', 'orange',    null),
  ('de000000-0000-4000-8000-000000000005', 'ines.demo@example.com',   'Ines.data',  '2001-11-30', 'rose',      'fusee'),
  ('de000000-0000-4000-8000-000000000006', 'theo.demo@example.com',   'Theo-M1',    '2002-04-08', 'bleu',      'sport'),
  ('de000000-0000-4000-8000-000000000007', 'sarah.demo@example.com',  'Sarah.L3',   '2004-07-22', 'jaune',     null),
  ('de000000-0000-4000-8000-000000000008', 'nolan.demo@example.com',  'Nolan_eco',  '2003-02-15', 'gris',      'monde'),
  ('de000000-0000-4000-8000-000000000009', 'maeva.demo@example.com',  'Maeva.L3',   '2004-10-03', 'rose',      'musique'),
  -- Étudiants de l'ENSAI, anciens d'une MPSI de Rennes ou d'un BUT de Vannes (« Où vont les anciens », D-SOC-09).
  ('de000000-0000-4000-8000-000000000010', 'jules.demo@example.com',  'Jules.1A',   '2005-05-14', 'bleu',      'science'),
  ('de000000-0000-4000-8000-000000000011', 'clara.demo@example.com',  'Clara.2A',   '2004-08-02', 'violet',    'livre'),
  ('de000000-0000-4000-8000-000000000012', 'malo.demo@example.com',   'Malo_3A',    '2003-12-19', 'vert',      null),
  ('de000000-0000-4000-8000-000000000013', 'ambre.demo@example.com',  'Ambre.1A',   '2004-03-27', 'orange',    'code'),
  ('de000000-0000-4000-8000-000000000014', 'kylian.demo@example.com', 'Kylian_2A',  '2003-09-08', 'turquoise', 'sport'),
  ('de000000-0000-4000-8000-000000000015', 'sacha.demo@example.com',  'Sacha.1A',   '2004-11-11', 'rose',      'monde');

-- 1. Remise à zéro. La suppression du compte efface en cascade identité, profil, affiliations,
--    questions, réponses et avis de démo.
delete from auth.users where id in (select id from demo_comptes);

-- 2. Comptes avec mot de passe, adresse confirmée (même forme qu'un compte créé par Supabase Auth).
insert into auth.users (
  instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
  raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
  confirmation_token, recovery_token, email_change, email_change_token_new,
  email_change_token_current, phone_change, phone_change_token, reauthentication_token
)
select '00000000-0000-0000-0000-000000000000', id, 'authenticated', 'authenticated', email,
       extensions.crypt(:'mdp', extensions.gen_salt('bf')), now(),
       '{"provider": "email", "providers": ["email"]}',
       jsonb_build_object('sub', id::text, 'email', email, 'email_verified', true, 'phone_verified', false),
       now(), now(), '', '', '', '', '', '', '', ''
from demo_comptes;

insert into auth.identities (provider_id, user_id, identity_data, provider, last_sign_in_at, created_at, updated_at)
select id::text, id,
       jsonb_build_object('sub', id::text, 'email', email, 'email_verified', true, 'phone_verified', false),
       'email', now(), now(), now()
from demo_comptes;

-- 3. Profils de démo.
insert into public.profiles (id, pseudo, birth_date, is_demo)
select id, pseudo, naissance, true from demo_comptes;

-- Avatars (couleur + icône, jamais de photo), si la migration des avatars est appliquée.
do $$
begin
  if exists (select 1 from information_schema.columns
             where table_schema = 'public' and table_name = 'profiles' and column_name = 'avatar_color') then
    execute 'update public.profiles p set avatar_color = d.couleur, avatar_icon = d.icone
             from demo_comptes d where p.id = d.id';
  end if;
end;
$$;

-- 4. Affiliations. Léa : vérifiée à Rennes 2 (sa licence), donc « Candidat » dans l'espace du master.
--    Hugo et 4 autres : vérifiés à l'Université de Rennes, dans le master. Jules et 5 autres : vérifiés à
--    l'ENSAI (élèves ingénieurs). Sarah, Nolan, Maëva : aucune.
insert into public.affiliations
  (user_id, institution_id, program_id, level_label, verification_status, verified_email_domain, verified_at, is_demo)
values
  ('de000000-0000-4000-8000-000000000001', 'uai-0350937d', 'psup-4755',       'L3', 'email_verified', 'univ-rennes2.fr', now(), true),
  ('de000000-0000-4000-8000-000000000002', 'uai-0353074b', 'mm-1701347rrjgm', 'M1', 'email_verified', 'etudiant.univ-rennes.fr', now(), true),
  ('de000000-0000-4000-8000-000000000003', 'uai-0353074b', 'mm-1701347rrjgm', 'M2', 'email_verified', 'etudiant.univ-rennes.fr', now(), true),
  ('de000000-0000-4000-8000-000000000004', 'uai-0353074b', 'mm-1701347rrjgm', 'M1', 'email_verified', 'etudiant.univ-rennes.fr', now(), true),
  ('de000000-0000-4000-8000-000000000005', 'uai-0353074b', 'mm-1701347rrjgm', 'M2', 'email_verified', 'etudiant.univ-rennes.fr', now(), true),
  ('de000000-0000-4000-8000-000000000006', 'uai-0353074b', 'mm-1701347rrjgm', 'M1', 'email_verified', 'etudiant.univ-rennes.fr', now(), true),
  ('de000000-0000-4000-8000-000000000010', 'ror-00k206f19', 'onisep-af75513',  '1A', 'email_verified', 'eleve.ensai.fr', now(), true),
  ('de000000-0000-4000-8000-000000000011', 'ror-00k206f19', 'onisep-af75513',  '2A', 'email_verified', 'eleve.ensai.fr', now(), true),
  ('de000000-0000-4000-8000-000000000012', 'ror-00k206f19', 'onisep-af75513',  '3A', 'email_verified', 'eleve.ensai.fr', now(), true),
  ('de000000-0000-4000-8000-000000000013', 'ror-00k206f19', 'onisep-af75513',  '1A', 'email_verified', 'eleve.ensai.fr', now(), true),
  ('de000000-0000-4000-8000-000000000014', 'ror-00k206f19', 'onisep-af75513',  '2A', 'email_verified', 'eleve.ensai.fr', now(), true),
  ('de000000-0000-4000-8000-000000000015', 'ror-00k206f19', 'onisep-af75513',  '1A', 'email_verified', 'eleve.ensai.fr', now(), true);

-- 5. Trois questions de candidats sur le master, déjà répondues par des étudiants vérifiés.
with q as (
  insert into public.questions (institution_id, program_id, author_id, body, is_demo, created_at)
  values
    ('uai-0353074b', 'mm-1701347rrjgm', 'de000000-0000-4000-8000-000000000007',
     'Bonjour ! Je suis en L3 de maths. Est-ce qu''il y a beaucoup de programmation dès le M1, ou on peut se mettre à niveau en cours d''année ?',
     true, now() - interval '3 days 4 hours'),
    ('uai-0353074b', 'mm-1701347rrjgm', 'de000000-0000-4000-8000-000000000008',
     'Le master est-il possible en alternance ? Si oui, dès le M1 ou seulement en M2 ?',
     true, now() - interval '2 days 6 hours'),
    ('uai-0353074b', 'mm-1701347rrjgm', 'de000000-0000-4000-8000-000000000009',
     'Trouver un logement à Rennes pour la rentrée, c''est compliqué ? Vous avez des conseils ?',
     true, now() - interval '1 day 3 hours')
  returning id, author_id, created_at
)
insert into public.answers (question_id, author_id, body, is_official, is_demo, created_at)
select q.id, r.auteur::uuid, r.texte, true, true, q.created_at + r.delai::interval
from q
join (values
  ('de000000-0000-4000-8000-000000000007', 'de000000-0000-4000-8000-000000000002', '2 hours',
   'Salut ! Il y a du R et du Python dès le premier semestre, mais les premières séances reprennent les bases. Si tu as déjà un peu codé en licence, ça passe. Le plus dur, c''est le rythme des projets, pas le code.'),
  ('de000000-0000-4000-8000-000000000008', 'de000000-0000-4000-8000-000000000003', '5 hours',
   'Dans ma promo, l''alternance commence en M2. Le M1 se fait en formation initiale avec un stage en fin d''année. Commence à chercher ton entreprise dès l''hiver du M1, ça part vite.'),
  ('de000000-0000-4000-8000-000000000009', 'de000000-0000-4000-8000-000000000002', '40 minutes',
   'Fais ta demande de logement au Crous dès le printemps. Sinon, beaucoup d''entre nous sont en colocation, et le métro dessert bien les campus. Évite d''attendre août, c''est là que tout se complique.')
) as r(auteur_question, auteur, delai, texte) on r.auteur_question::uuid = q.author_id;

-- 6. Cinq avis d'étudiants vérifiés, variés (le ressenti n'est pas toujours bon), si la table existe.
do $$
begin
  if to_regclass('public.reviews') is not null then
    insert into public.reviews
      (user_id, institution_id, program_id, atmosphere, teaching, support, campus, comment, is_demo, created_at, updated_at)
    values
      ('de000000-0000-4000-8000-000000000002', 'uai-0353074b', 'mm-1701347rrjgm', 5, 4, 3, 4,
       'Promo soudée, on s''entraide beaucoup sur les projets. Quelques cours très théoriques, mais les profs répondent vite aux mails.',
       true, now() - interval '9 days', now() - interval '9 days'),
      ('de000000-0000-4000-8000-000000000003', 'uai-0353074b', 'mm-1701347rrjgm', 4, 5, 4, 3,
       'Très bon niveau en statistique et en apprentissage automatique. Les démarches pour l''alternance sont lentes, il faut relancer.',
       true, now() - interval '7 days', now() - interval '7 days'),
      ('de000000-0000-4000-8000-000000000004', 'uai-0353074b', 'mm-1701347rrjgm', 4, 3, 2, 4,
       'Bonne ambiance. L''emploi du temps change souvent et l''information arrive tard : on s''organise avec le groupe de la promo.',
       true, now() - interval '6 days', now() - interval '6 days'),
      ('de000000-0000-4000-8000-000000000005', 'uai-0353074b', 'mm-1701347rrjgm', 5, 4, 4, 4,
       'Les projets sur des données réelles m''ont aidée à trouver mon alternance. Grosse charge de travail au premier semestre.',
       true, now() - interval '4 days', now() - interval '4 days'),
      ('de000000-0000-4000-8000-000000000006', 'uai-0353074b', 'mm-1701347rrjgm', 3, 4, 3, 3,
       'Venant d''une licence d''économie, le rattrapage en maths a été dur. Les profs proposent des séances de soutien, ça aide.',
       true, now() - interval '2 days', now() - interval '2 days');
    raise notice 'Avis de démo : %', (select count(*) from public.reviews where is_demo and institution_id = 'uai-0353074b');
  else
    raise notice 'Avis de démo : table reviews absente (PR #64). Relancer ce script après sa fusion.';
  end if;
end;
$$;

-- 7. FAQ par modèles (D-SOC-06) : réponses des étudiants vérifiés de démo, si la migration est appliquée.
--    Les questions de modèle n'ont pas d'auteur : elles restent d'une remise à zéro à l'autre, seules
--    leurs réponses de démo partent avec les comptes.
do $$
begin
  if to_regclass('public.faq_templates') is not null then
    create temp table demo_faq (template_id text, auteur uuid, delai interval, texte text) on commit drop;
    insert into demo_faq values
      ('tronc_universite.1.1', 'de000000-0000-4000-8000-000000000002', '6 days',
       'J''ai une chambre Crous à Beaulieu pour environ 300 € par mois, aide au logement déduite. En colocation privée, compte plutôt 400 à 450 € près du métro.'),
      ('tronc_universite.1.1', 'de000000-0000-4000-8000-000000000005', '5 days',
       'Je suis en colocation à Villejean, 420 € charges comprises. Le plus simple : chercher dès juin, les annonces de juillet partent en une journée.'),
      ('tronc_universite.1.2', 'de000000-0000-4000-8000-000000000004', '4 days',
       'Depuis la gare, le métro b met une quinzaine de minutes jusqu''au campus de Beaulieu, avec un passage toutes les 2 à 4 minutes aux heures de pointe.'),
      ('tronc_universite.2.1', 'de000000-0000-4000-8000-000000000006', '3 days',
       'Il y a un RU sur le campus, autour de 3,30 € le repas. Entre midi et 12 h 30, compte 15 minutes d''attente ; après 13 h, presque rien.'),
      ('master.1.1', 'de000000-0000-4000-8000-000000000002', '5 days',
       'Dans ma promo de M1, environ la moitié vient d''une licence de maths ou de MIASHS, un quart d''une licence d''économie, et le reste d''écoles ou de l''étranger.'),
      ('master.1.1', 'de000000-0000-4000-8000-000000000003', '4 days',
       'Pareil en M2 : beaucoup de MIASHS et de maths appliquées. Quelques-uns viennent d''un BUT Science des données, après une L3.'),
      ('master.2.2', 'de000000-0000-4000-8000-000000000003', '3 days',
       'L''alternance commence en M2 : deux semaines à la fac, deux semaines en entreprise. Le M1 se fait en formation initiale.'),
      ('master.3.1', 'de000000-0000-4000-8000-000000000005', '2 days',
       'Stage de 2 à 4 mois en fin de M1 (avril à juillet), puis stage de 6 mois en M2 si tu n''es pas en alternance.'),
      ('master.4.1', 'de000000-0000-4000-8000-000000000003', '1 day',
       'Les M2 de l''an dernier sont surtout data scientist ou chargé d''études statistiques, dans la banque, l''assurance et la santé. Deux sont partis en thèse.');

    insert into public.questions (institution_id, template_id, author_id, body)
    select distinct 'uai-0353074b', t.id, null::uuid, t.body
    from demo_faq d join public.faq_templates t on t.id = d.template_id
    on conflict (institution_id, template_id) where template_id is not null do nothing;

    insert into public.answers (question_id, author_id, body, is_official, is_demo, created_at)
    select q.id, d.auteur, d.texte, true, true, now() - d.delai
    from demo_faq d
    join public.questions q on q.institution_id = 'uai-0353074b' and q.template_id = d.template_id;
    raise notice 'Réponses de démo dans la FAQ : %', (select count(*) from demo_faq);
  else
    raise notice 'FAQ par modèles absente (migration *_social_faq_modeles). Relancer ce script après sa fusion.';
  end if;
end;
$$;

-- 8. « Où vont les anciens » (D-SOC-09) : formations précédentes des étudiants de démo, si la migration
--    est appliquée. La licence MIASHS de Rennes 2 (celle de Léa) envoie 3 anciens au master de Rennes ;
--    la MPSI du lycée Chateaubriand et le BUT Science des données de Vannes envoient chacun 3 anciens
--    à l'ENSAI (et le BUT, 2 au master de Rennes, regroupés dans « ailleurs »).
do $$
begin
  if to_regclass('public.previous_programs') is not null then
    insert into public.previous_programs (user_id, affiliation_id, program_id, exit_year, is_demo)
    select a.user_id, a.id, v.formation, v.sortie, true
    from (values
      ('de000000-0000-4000-8000-000000000002'::uuid, 'psup-4755', 2025),
      ('de000000-0000-4000-8000-000000000004'::uuid, 'psup-4755', 2025),
      ('de000000-0000-4000-8000-000000000006'::uuid, 'psup-4755', 2025),
      ('de000000-0000-4000-8000-000000000003'::uuid, 'psup-6468', 2023),
      ('de000000-0000-4000-8000-000000000005'::uuid, 'psup-6468', 2023),
      ('de000000-0000-4000-8000-000000000010'::uuid, 'psup-4671', 2025),
      ('de000000-0000-4000-8000-000000000011'::uuid, 'psup-4671', 2024),
      ('de000000-0000-4000-8000-000000000012'::uuid, 'psup-4671', 2023),
      ('de000000-0000-4000-8000-000000000013'::uuid, 'psup-6468', 2025),
      ('de000000-0000-4000-8000-000000000014'::uuid, 'psup-6468', 2024),
      ('de000000-0000-4000-8000-000000000015'::uuid, 'psup-6468', 2025)
    ) as v(compte, formation, sortie)
    join public.affiliations a on a.user_id = v.compte;
    raise notice 'Formations précédentes de démo : %', (select count(*) from public.previous_programs where is_demo);
  else
    raise notice 'Formations précédentes absentes (migration *_social_anciens). Relancer ce script après sa fusion.';
  end if;
end;
$$;

-- 9. Chiffres des étudiants (D-SOC-09) : réponses de démo sur la formation actuelle ou précédente, si la
--    migration est appliquée. Médiane affichée à partir de 3 étudiants.
do $$
begin
  if to_regclass('public.student_facts') is not null then
    insert into public.student_facts (user_id, program_id, fact, value, is_demo)
    select v.compte, v.formation, v.question, v.tranche, true
    from (values
      -- MPSI du lycée Chateaubriand, racontée par ses anciens arrivés à l'ENSAI.
      ('de000000-0000-4000-8000-000000000010'::uuid, 'psup-4671', 'heures_travail', '30_40'),
      ('de000000-0000-4000-8000-000000000011'::uuid, 'psup-4671', 'heures_travail', '30_40'),
      ('de000000-0000-4000-8000-000000000012'::uuid, 'psup-4671', 'heures_travail', '40_50'),
      ('de000000-0000-4000-8000-000000000010'::uuid, 'psup-4671', 'colles', '2'),
      ('de000000-0000-4000-8000-000000000011'::uuid, 'psup-4671', 'colles', '3'),
      ('de000000-0000-4000-8000-000000000012'::uuid, 'psup-4671', 'colles', '2'),
      ('de000000-0000-4000-8000-000000000010'::uuid, 'psup-4671', 'ambiance', 'plutot_entraide'),
      ('de000000-0000-4000-8000-000000000011'::uuid, 'psup-4671', 'ambiance', 'entraide'),
      ('de000000-0000-4000-8000-000000000012'::uuid, 'psup-4671', 'ambiance', 'plutot_entraide'),
      ('de000000-0000-4000-8000-000000000010'::uuid, 'psup-4671', 'internat_prix', '300_500'),
      ('de000000-0000-4000-8000-000000000011'::uuid, 'psup-4671', 'internat_prix', '300_500'),
      ('de000000-0000-4000-8000-000000000012'::uuid, 'psup-4671', 'internat_prix', '500_700'),
      -- BUT Science des données de Vannes, raconté par ses anciens.
      ('de000000-0000-4000-8000-000000000013'::uuid, 'psup-6468', 'part_pratique', '50_75'),
      ('de000000-0000-4000-8000-000000000014'::uuid, 'psup-6468', 'part_pratique', '50_75'),
      ('de000000-0000-4000-8000-000000000015'::uuid, 'psup-6468', 'part_pratique', '25_50'),
      ('de000000-0000-4000-8000-000000000013'::uuid, 'psup-6468', 'alternance', 'moyen'),
      ('de000000-0000-4000-8000-000000000014'::uuid, 'psup-6468', 'alternance', 'facile'),
      ('de000000-0000-4000-8000-000000000015'::uuid, 'psup-6468', 'alternance', 'moyen'),
      -- Licence MIASHS de Rennes 2, racontée par ses anciens arrivés au master de Rennes.
      ('de000000-0000-4000-8000-000000000002'::uuid, 'psup-4755', 'taille_td', '35_45'),
      ('de000000-0000-4000-8000-000000000004'::uuid, 'psup-4755', 'taille_td', '35_45'),
      ('de000000-0000-4000-8000-000000000006'::uuid, 'psup-4755', 'taille_td', '25_35'),
      ('de000000-0000-4000-8000-000000000002'::uuid, 'psup-4755', 'accompagnement_l1', 'moyen'),
      ('de000000-0000-4000-8000-000000000004'::uuid, 'psup-4755', 'accompagnement_l1', 'bon'),
      ('de000000-0000-4000-8000-000000000006'::uuid, 'psup-4755', 'accompagnement_l1', 'moyen'),
      -- Master de Rennes, raconté par ses étudiants.
      ('de000000-0000-4000-8000-000000000002'::uuid, 'mm-1701347rrjgm', 'heures_cours', '20_25'),
      ('de000000-0000-4000-8000-000000000003'::uuid, 'mm-1701347rrjgm', 'heures_cours', '15_20'),
      ('de000000-0000-4000-8000-000000000004'::uuid, 'mm-1701347rrjgm', 'heures_cours', '20_25'),
      ('de000000-0000-4000-8000-000000000003'::uuid, 'mm-1701347rrjgm', 'alternance', 'moyen'),
      ('de000000-0000-4000-8000-000000000005'::uuid, 'mm-1701347rrjgm', 'alternance', 'moyen'),
      ('de000000-0000-4000-8000-000000000006'::uuid, 'mm-1701347rrjgm', 'alternance', 'difficile'),
      -- Diplôme d'ingénieur de l'ENSAI, raconté par ses élèves.
      ('de000000-0000-4000-8000-000000000010'::uuid, 'onisep-af75513', 'admission', 'concours'),
      ('de000000-0000-4000-8000-000000000011'::uuid, 'onisep-af75513', 'admission', 'concours'),
      ('de000000-0000-4000-8000-000000000013'::uuid, 'onisep-af75513', 'admission', 'dossier'),
      ('de000000-0000-4000-8000-000000000010'::uuid, 'onisep-af75513', 'heures_cours', '25_30'),
      ('de000000-0000-4000-8000-000000000012'::uuid, 'onisep-af75513', 'heures_cours', '25_30'),
      ('de000000-0000-4000-8000-000000000014'::uuid, 'onisep-af75513', 'heures_cours', 'plus_30')
    ) as v(compte, formation, question, tranche);
    raise notice 'Chiffres de démo : %', (select count(*) from public.student_facts where is_demo);
  else
    raise notice 'Chiffres des étudiants absents (migration *_social_chiffres). Relancer ce script après sa fusion.';
  end if;
end;
$$;

-- 10. Canal de l'Université de Rennes : quelques messages d'avance, pour que le Canal ne soit pas vide quand
--     Léa y écrit pendant la vidéo. Questions de candidats, réponses d'étudiants vérifiés, sans date ni
--     chiffre inventés (ajout de data, accord de social, 28/11).
do $$
begin
  if to_regclass('public.channel_messages') is not null then
    insert into public.channel_messages (institution_id, author_id, body, is_demo, created_at)
    values
      ('uai-0353074b', 'de000000-0000-4000-8000-000000000007',
       'Bonjour ! Je candidate au master de science des données. Vous avez préparé votre dossier comment ?',
       true, now() - interval '1 day 6 hours'),
      ('uai-0353074b', 'de000000-0000-4000-8000-000000000003',
       'Salut Sarah ! Relevés de notes de licence, lettre de motivation et CV. Dans la lettre, parle de tes projets en stats ou en code, même petits : c''est ce que j''aurais aimé savoir.',
       true, now() - interval '1 day 5 hours'),
      ('uai-0353074b', 'de000000-0000-4000-8000-000000000008',
       'Il y a des étudiants qui viennent d''une licence d''éco ici ?',
       true, now() - interval '20 hours'),
      ('uai-0353074b', 'de000000-0000-4000-8000-000000000004',
       'Oui, quelques-uns dans ma promo. Les premières semaines de maths sont denses, mais on s''entraide et il y a du soutien. N''hésite pas à poser tes questions ici.',
       true, now() - interval '19 hours');
    raise notice 'Messages de démo dans le Canal de Rennes : %',
      (select count(*) from public.channel_messages where is_demo and institution_id = 'uai-0353074b');
  else
    raise notice 'Canal absent (migration *_social_canal). Relancer ce script après sa fusion.';
  end if;
end;
$$;

-- 11. Quatre avis d'élèves de démo sur le diplôme d'ingénieur de l'ENSAI, variés, pour qu'une 2e formation
--     ait au moins 3 avis (classement de l'accueil, Q-FRT-12). Ajout de data, accord de social, 28/11.
do $$
begin
  if to_regclass('public.reviews') is not null then
    insert into public.reviews
      (user_id, institution_id, program_id, atmosphere, teaching, support, campus, comment, is_demo, created_at, updated_at)
    values
      ('de000000-0000-4000-8000-000000000010', 'ror-00k206f19', 'onisep-af75513', 5, 4, 4, 4,
       'Après la prépa, il faut un peu de temps pour changer de rythme, mais les projets en groupe aident à s''intégrer. Promo à taille humaine.',
       true, now() - interval '8 days', now() - interval '8 days'),
      ('de000000-0000-4000-8000-000000000011', 'ror-00k206f19', 'onisep-af75513', 4, 5, 4, 3,
       'Très bon niveau en statistique et en informatique. Le campus est hors de Rennes : prévois le bus ou le vélo.',
       true, now() - interval '6 days', now() - interval '6 days'),
      ('de000000-0000-4000-8000-000000000012', 'ror-00k206f19', 'onisep-af75513', 4, 4, 3, 4,
       'Beaucoup de projets sur des données réelles, utiles pour les stages. Le suivi des stages pourrait être plus rapide.',
       true, now() - interval '5 days', now() - interval '5 days'),
      ('de000000-0000-4000-8000-000000000014', 'ror-00k206f19', 'onisep-af75513', 3, 4, 4, 3,
       'Venant d''un BUT, le début en maths a été dur, mais les profs proposent du soutien. La vie associative est très présente.',
       true, now() - interval '3 days', now() - interval '3 days');
    raise notice 'Avis de démo sur l''ENSAI : %',
      (select count(*) from public.reviews where is_demo and institution_id = 'ror-00k206f19');
  end if;
end;
$$;

-- 12. Écosystème de démo (ajout de data, accord de social, 28/11) : pour que ce que la vidéo montre ait de la
--     vie autour. 32 étudiants vérifiés de démo de plus, chacun avec un avis, dans 9 établissements : le master
--     de Rennes, les masters en tête des résultats de Léa (UPEC, Grenoble Alpes, Bordeaux, Toulouse - Jean
--     Jaurès), la licence MIASHS de Rennes 2, l'INSA Rennes, le BUT Science des données de Vannes et l'ENSAE.
--     Plus : réponses dans la FAQ (et l'ENSAI), questions d'élèves, messages du Canal, anciens, chiffres, et
--     le profil de Léa. Tout est marqué is_demo. Aucun chiffre officiel inventé : les réponses racontent un
--     vécu, les chiffres officiels restent ceux de la page. Relançable avec le reste du script.
create temp table demo_eco (
  id         uuid primary key,
  email      text not null,
  pseudo     text not null,
  naissance  date not null,
  couleur    text,
  icone      text,
  etab       text not null,
  formation  text not null,
  niveau     text not null,
  domaine    text not null
) on commit drop;

insert into demo_eco values
  -- Master de Rennes (Science des données), 7 de plus : 12 avis en tout.
  ('de000000-0000-4000-8000-000000000016', 'lucas.demo@example.com',    'Lucas.M1',     '2002-05-03', 'bleu',      'code',    'uai-0353074b',  'mm-1701347rrjgm', 'M1',  'etudiant.univ-rennes.fr'),
  ('de000000-0000-4000-8000-000000000017', 'manon.demo@example.com',    'Manon_stat',   '2001-02-17', 'violet',    'livre',   'uai-0353074b',  'mm-1701347rrjgm', 'M2',  'etudiant.univ-rennes.fr'),
  ('de000000-0000-4000-8000-000000000018', 'enzo.demo@example.com',     'Enzo.data',    '2002-08-29', 'vert',      'fusee',   'uai-0353074b',  'mm-1701347rrjgm', 'M1',  'etudiant.univ-rennes.fr'),
  ('de000000-0000-4000-8000-000000000019', 'chloe.demo@example.com',    'Chloe.M2',     '2001-10-11', 'rose',      'nature',  'uai-0353074b',  'mm-1701347rrjgm', 'M2',  'etudiant.univ-rennes.fr'),
  ('de000000-0000-4000-8000-000000000020', 'mathis.demo@example.com',   'Mathis_R',     '2002-12-01', 'orange',    'sport',   'uai-0353074b',  'mm-1701347rrjgm', 'M1',  'etudiant.univ-rennes.fr'),
  ('de000000-0000-4000-8000-000000000021', 'lina.demo@example.com',     'Lina.sdse',    '2001-07-24', 'turquoise', 'science', 'uai-0353074b',  'mm-1701347rrjgm', 'M2',  'etudiant.univ-rennes.fr'),
  ('de000000-0000-4000-8000-000000000022', 'noah.demo@example.com',     'Noah.M1',      '2003-01-14', 'gris',      'monde',   'uai-0353074b',  'mm-1701347rrjgm', 'M1',  'etudiant.univ-rennes.fr'),
  -- Masters en tête des résultats de Léa.
  ('de000000-0000-4000-8000-000000000023', 'sofia.demo@example.com',    'Sofia.M1',     '2002-04-09', 'rose',      'livre',   'uai-0941111x',  'mm-2000019wb1ak', 'M1',  'etu.u-pec.fr'),
  ('de000000-0000-4000-8000-000000000024', 'rayan.demo@example.com',    'Rayan_MASS',   '2001-09-30', 'bleu',      'code',    'uai-0941111x',  'mm-2000019wb1ak', 'M2',  'etu.u-pec.fr'),
  ('de000000-0000-4000-8000-000000000025', 'julie.demo@example.com',    'Julie.M2',     '2001-03-22', 'jaune',     'diplome', 'uai-0941111x',  'mm-2000019wb1ak', 'M2',  'etu.u-pec.fr'),
  ('de000000-0000-4000-8000-000000000026', 'adam.demo@example.com',     'Adam.eco',     '2002-11-05', 'vert',      'monde',   'uai-0941111x',  'mm-2000019wb1ak', 'M1',  'etu.u-pec.fr'),
  ('de000000-0000-4000-8000-000000000027', 'zoe.demo@example.com',      'Zoe.miashs',   '2002-06-18', 'turquoise', 'nature',  'uai-0383546y',  'mm-1601750hslqn', 'M1',  'etu.univ-grenoble-alpes.fr'),
  ('de000000-0000-4000-8000-000000000028', 'tom.demo@example.com',      'Tom.M1',       '2002-02-02', 'orange',    'sport',   'uai-0383546y',  'mm-1601750hslqn', 'M1',  'etu.univ-grenoble-alpes.fr'),
  ('de000000-0000-4000-8000-000000000029', 'eva.demo@example.com',      'Eva.M2',       '2001-12-12', 'violet',    'musique', 'uai-0383546y',  'mm-1601750hslqn', 'M2',  'etu.univ-grenoble-alpes.fr'),
  ('de000000-0000-4000-8000-000000000030', 'louis.demo@example.com',    'Louis.RO',     '2001-05-27', 'bleu',      'science', 'uai-0333298f',  'mm-1602453xcrqe', 'M2',  'etu.u-bordeaux.fr'),
  ('de000000-0000-4000-8000-000000000031', 'jade.demo@example.com',     'Jade_M1',      '2002-09-08', 'rose',      'fusee',   'uai-0333298f',  'mm-1602453xcrqe', 'M1',  'etu.u-bordeaux.fr'),
  ('de000000-0000-4000-8000-000000000032', 'nathan.demo@example.com',   'Nathan.opti',  '2002-03-16', 'gris',      'code',    'uai-0333298f',  'mm-1602453xcrqe', 'M1',  'etu.u-bordeaux.fr'),
  ('de000000-0000-4000-8000-000000000033', 'alice.demo@example.com',    'Alice.tlse',   '2001-08-04', 'violet',    'photo',   'uai-0311383k',  'mm-1603013fawdq', 'M2',  'etu.univ-tlse2.fr'),
  ('de000000-0000-4000-8000-000000000034', 'yasmine.demo@example.com',  'Yasmine.M1',   '2002-10-21', 'jaune',     'livre',   'uai-0311383k',  'mm-1603013fawdq', 'M1',  'etu.univ-tlse2.fr'),
  ('de000000-0000-4000-8000-000000000035', 'paul.demo@example.com',     'Paul_miashs',  '2002-01-28', 'vert',      'sport',   'uai-0311383k',  'mm-1603013fawdq', 'M1',  'etu.univ-tlse2.fr'),
  -- Licence MIASHS de Rennes 2 (celle de Léa).
  ('de000000-0000-4000-8000-000000000036', 'emma.demo@example.com',     'Emma.L2',      '2005-04-13', 'rose',      'musique', 'uai-0350937d',  'psup-4755',       'L2',  'etudiant.univ-rennes2.fr'),
  ('de000000-0000-4000-8000-000000000037', 'ilyes.demo@example.com',    'Ilyes.L3',     '2004-06-07', 'bleu',      'code',    'uai-0350937d',  'psup-4755',       'L3',  'etudiant.univ-rennes2.fr'),
  ('de000000-0000-4000-8000-000000000038', 'romane.demo@example.com',   'Romane.L2',    '2005-09-25', 'turquoise', 'livre',   'uai-0350937d',  'psup-4755',       'L2',  'etudiant.univ-rennes2.fr'),
  -- INSA Rennes, anciens de la MPSI du lycée Chateaubriand.
  ('de000000-0000-4000-8000-000000000039', 'gabin.demo@example.com',    'Gabin.3A',     '2004-02-19', 'orange',    'science', 'uai-0350097r',  'psup-60',         '3A',  'insa-rennes.fr'),
  ('de000000-0000-4000-8000-000000000040', 'anais.demo@example.com',    'Anais.4A',     '2003-05-30', 'violet',    'nature',  'uai-0350097r',  'psup-60',         '4A',  'insa-rennes.fr'),
  ('de000000-0000-4000-8000-000000000041', 'victor.demo@example.com',   'Victor.3A',    '2004-11-02', 'gris',      'fusee',   'uai-0350097r',  'psup-60',         '3A',  'insa-rennes.fr'),
  -- BUT Science des données de Vannes.
  ('de000000-0000-4000-8000-000000000042', 'mael.demo@example.com',     'Mael.BUT2',    '2005-07-11', 'vert',      'code',    'uai-0560861g',  'psup-6468',       'BUT 2', 'iutvannes.fr'),
  ('de000000-0000-4000-8000-000000000043', 'clemence.demo@example.com', 'Clemence_SD',  '2004-12-20', 'rose',      'science', 'uai-0560861g',  'psup-6468',       'BUT 3', 'iutvannes.fr'),
  ('de000000-0000-4000-8000-000000000044', 'axel.demo@example.com',     'Axel.BUT1',    '2006-03-03', 'bleu',      'sport',   'uai-0560861g',  'psup-6468',       'BUT 1', 'iutvannes.fr'),
  -- ENSAE Paris.
  ('de000000-0000-4000-8000-000000000045', 'oceane.demo@example.com',   'Oceane.2A',    '2003-08-15', 'turquoise', 'diplome', 'ror-01fz7mn40', 'onisep-af56254',  '2A',  'ensae.fr'),
  ('de000000-0000-4000-8000-000000000046', 'baptiste.demo@example.com', 'Baptiste.1A',  '2004-04-26', 'orange',    'monde',   'ror-01fz7mn40', 'onisep-af56254',  '1A',  'ensae.fr'),
  ('de000000-0000-4000-8000-000000000047', 'margaux.demo@example.com',  'Margaux.3A',   '2002-11-09', 'jaune',     'livre',   'ror-01fz7mn40', 'onisep-af56254',  '3A',  'ensae.fr');

-- Comptes, profils et affiliations (comme les sections 1 à 4).
delete from auth.users where id in (select id from demo_eco);

insert into auth.users (
  instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
  raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
  confirmation_token, recovery_token, email_change, email_change_token_new,
  email_change_token_current, phone_change, phone_change_token, reauthentication_token
)
select '00000000-0000-0000-0000-000000000000', id, 'authenticated', 'authenticated', email,
       extensions.crypt(:'mdp', extensions.gen_salt('bf')), now(),
       '{"provider": "email", "providers": ["email"]}',
       jsonb_build_object('sub', id::text, 'email', email, 'email_verified', true, 'phone_verified', false),
       now(), now(), '', '', '', '', '', '', '', ''
from demo_eco;

insert into auth.identities (provider_id, user_id, identity_data, provider, last_sign_in_at, created_at, updated_at)
select id::text, id,
       jsonb_build_object('sub', id::text, 'email', email, 'email_verified', true, 'phone_verified', false),
       'email', now(), now(), now()
from demo_eco;

insert into public.profiles (id, pseudo, birth_date, is_demo, avatar_color, avatar_icon)
select id, pseudo, naissance, true, couleur, icone from demo_eco;

insert into public.affiliations
  (user_id, institution_id, program_id, level_label, verification_status, verified_email_domain, verified_at, is_demo)
select id, etab, formation, niveau, 'email_verified', domaine, now(), true from demo_eco;

-- Profil de Léa (C6 v3) : niveau, domaines et présentation, cohérents avec ses réponses au questionnaire.
update public.profiles
   set current_level = 'L3',
       interests = array['dom.sciences', 'dom.informatique-internet', 'dom.economie-droit-politique'],
       bio = 'En L3 MIASHS à Rennes 2. Je cherche un master en science des données, si possible en Bretagne.'
 where id = 'de000000-0000-4000-8000-000000000001';

-- Avis : un par étudiant de démo, notes variées (ambiance, enseignement, accompagnement, campus).
insert into public.reviews
  (user_id, institution_id, program_id, atmosphere, teaching, support, campus, comment, is_demo, created_at, updated_at)
select v.compte, a.institution_id, a.program_id, v.ambiance, v.enseignement, v.accompagnement, v.campus, v.texte, true,
       now() - v.il_y_a::interval, now() - v.il_y_a::interval
from (values
  ('de000000-0000-4000-8000-000000000016'::uuid, 4, 4, 3, 4, '12 days', 'Bon équilibre entre théorie et projets. Le premier semestre est chargé, mais on comprend vite à quoi servent les cours.'),
  ('de000000-0000-4000-8000-000000000017'::uuid, 5, 4, 4, 4, '20 days', 'Une promo petite et soudée. Les intervenants d’entreprise en M2 donnent une vraie idée des métiers.'),
  ('de000000-0000-4000-8000-000000000018'::uuid, 4, 3, 3, 4, '15 days', 'Certains cours de M1 reprennent des bases déjà vues en licence. Les projets en Python et en R rattrapent largement.'),
  ('de000000-0000-4000-8000-000000000019'::uuid, 4, 5, 4, 3, '25 days', 'Très bons cours d’apprentissage statistique. Les salles du bâtiment de maths sont un peu vieillissantes.'),
  ('de000000-0000-4000-8000-000000000020'::uuid, 5, 4, 4, 4, '9 days',  'Arrivé d’un BUT, j’avais peur du niveau en maths : les enseignants prennent le temps et la promo s’entraide.'),
  ('de000000-0000-4000-8000-000000000021'::uuid, 4, 4, 2, 4, '30 days', 'Le contenu est solide. En revanche, la recherche d’alternance repose surtout sur nous : il faut s’y prendre tôt.'),
  ('de000000-0000-4000-8000-000000000022'::uuid, 3, 4, 3, 4, '5 days',  'Rythme soutenu, peu de temps libre au premier semestre. Les profs sont disponibles quand on les sollicite.'),
  ('de000000-0000-4000-8000-000000000023'::uuid, 4, 4, 4, 3, '14 days', 'Formation très appliquée, beaucoup de logiciels statistiques. Les locaux sont corrects sans plus.'),
  ('de000000-0000-4000-8000-000000000024'::uuid, 4, 4, 5, 3, '22 days', 'L’alternance est bien accompagnée, l’équipe pédagogique relaie beaucoup d’offres. Le trajet depuis Paris est long.'),
  ('de000000-0000-4000-8000-000000000025'::uuid, 5, 4, 4, 3, '18 days', 'Promo très diverse : économie, maths, MIASHS. On apprend autant des autres que des cours.'),
  ('de000000-0000-4000-8000-000000000026'::uuid, 3, 3, 3, 3, '6 days',  'Quelques cours trop théoriques en M1, et l’emploi du temps change souvent. Le M2 a l’air plus concret.'),
  ('de000000-0000-4000-8000-000000000027'::uuid, 5, 4, 4, 5, '16 days', 'Le campus au pied des montagnes, c’est un vrai plus. Les cours mêlent bien sciences sociales et statistique.'),
  ('de000000-0000-4000-8000-000000000028'::uuid, 4, 4, 3, 5, '11 days', 'Bonne ambiance et beaucoup de projets en groupe. Il faut être autonome pour chercher son stage.'),
  ('de000000-0000-4000-8000-000000000029'::uuid, 4, 5, 4, 4, '27 days', 'Des enseignants passionnés, surtout sur l’analyse de données d’enquêtes. Le mémoire est très formateur.'),
  ('de000000-0000-4000-8000-000000000030'::uuid, 4, 5, 4, 4, '21 days', 'Le niveau en optimisation est exigeant mais excellent. Plusieurs de ma promo continuent en thèse.'),
  ('de000000-0000-4000-8000-000000000031'::uuid, 4, 4, 3, 4, '8 days',  'Gros saut de niveau entre la licence et le M1. On est bien entourés, mais il faut s’accrocher.'),
  ('de000000-0000-4000-8000-000000000032'::uuid, 3, 4, 3, 4, '13 days', 'Cours solides, peu d’ouverture vers l’entreprise en M1. Le stage de fin d’année aide à faire le lien.'),
  ('de000000-0000-4000-8000-000000000033'::uuid, 5, 4, 4, 3, '19 days', 'Une formation qui forme vraiment au traitement de données en sciences humaines. Le campus est grand et animé.'),
  ('de000000-0000-4000-8000-000000000034'::uuid, 4, 4, 4, 3, '10 days', 'Petits effectifs, on connaît tous les enseignants. Les bâtiments sont parfois mal chauffés l’hiver.'),
  ('de000000-0000-4000-8000-000000000035'::uuid, 4, 3, 4, 4, '7 days',  'Les cours de programmation pourraient être plus avancés. Très bon accompagnement pour le stage.'),
  ('de000000-0000-4000-8000-000000000036'::uuid, 4, 4, 3, 4, '17 days', 'Licence exigeante en maths dès la L1, mais les TD en petits groupes aident. Le tutorat vaut le coup.'),
  ('de000000-0000-4000-8000-000000000037'::uuid, 4, 4, 4, 4, '23 days', 'La L3 ouvre bien vers les masters de data : on fait du R, du Python et des stats appliquées à de vraies enquêtes.'),
  ('de000000-0000-4000-8000-000000000038'::uuid, 5, 3, 3, 4, '4 days',  'Promo sympa et entraide sur le groupe de la licence. Certains CM en amphi sont difficiles à suivre.'),
  ('de000000-0000-4000-8000-000000000039'::uuid, 5, 4, 4, 5, '26 days', 'Après la prépa, l’INSA laisse respirer : vie associative énorme et campus agréable. Les projets sont concrets.'),
  ('de000000-0000-4000-8000-000000000040'::uuid, 4, 4, 4, 5, '12 days', 'Formation solide et beaucoup de liens avec les entreprises. Le rythme reste soutenu en 4A.'),
  ('de000000-0000-4000-8000-000000000041'::uuid, 4, 3, 3, 5, '3 days',  'Intégration facile pour les arrivants de prépa. Quelques cours redondants avec la MPSI au début.'),
  ('de000000-0000-4000-8000-000000000042'::uuid, 5, 4, 5, 4, '15 days', 'Beaucoup de pratique et des enseignants très présents. Les SAÉ sur des données réelles, c’est motivant.'),
  ('de000000-0000-4000-8000-000000000043'::uuid, 4, 4, 4, 4, '28 days', 'L’alternance en 3e année m’a beaucoup appris. L’IUT aide à trouver une entreprise.'),
  ('de000000-0000-4000-8000-000000000044'::uuid, 4, 3, 4, 4, '2 days',  'Le premier semestre est dense en maths pour qui sort d’un bac général sans maths expertes. Ambiance top.'),
  ('de000000-0000-4000-8000-000000000045'::uuid, 4, 5, 4, 3, '24 days', 'Un niveau en statistique et en économie très élevé. Le campus de Palaiseau est encore un peu isolé.'),
  ('de000000-0000-4000-8000-000000000046'::uuid, 4, 4, 3, 3, '6 days',  'La 1A est intense, surtout en probabilités. Les associations aident à souffler.'),
  ('de000000-0000-4000-8000-000000000047'::uuid, 5, 5, 4, 3, '31 days', 'Des débouchés très variés, de la finance à la recherche. Les stages de 2A et 3A ouvrent beaucoup de portes.'),
  -- ENSAI : les deux élèves de démo qui n'avaient pas encore donné d'avis.
  ('de000000-0000-4000-8000-000000000013'::uuid, 4, 4, 4, 3, '9 days',  'Arrivée sur dossier après un BUT, j’ai été bien accueillie. Les cours d’informatique vont vite au début.'),
  ('de000000-0000-4000-8000-000000000015'::uuid, 5, 4, 4, 3, '4 days',  'Petite école, ambiance familiale et beaucoup d’entraide entre promos. Le campus est loin du centre de Rennes.')
) as v(compte, ambiance, enseignement, accompagnement, campus, il_y_a, texte)
join public.affiliations a on a.user_id = v.compte;

-- FAQ par modèles : réponses des étudiants de démo, sur les modèles du genre d'établissement et du type de
-- formation (comme la section 7).
create temp table demo_eco_faq (etab text, template_id text, auteur uuid, delai interval, texte text) on commit drop;
insert into demo_eco_faq values
  -- Université de Rennes
  ('uai-0353074b', 'tronc_universite.1.3', 'de000000-0000-4000-8000-000000000017', '10 days', 'Les cours du master ont lieu sur le campus de Beaulieu, un peu à l’écart du centre. La vie étudiante se passe surtout en ville, à quelques stations de métro.'),
  ('uai-0353074b', 'tronc_universite.2.2', 'de000000-0000-4000-8000-000000000019', '9 days',  'En période de partiels, il faut arriver tôt à la BU de Beaulieu. Les salles de travail du bâtiment de maths sont une bonne alternative.'),
  ('uai-0353074b', 'tronc_universite.2.3', 'de000000-0000-4000-8000-000000000020', '8 days',  'Il y a une association des étudiants du master qui organise des afterworks avec les anciens, très utile pour le réseau.'),
  ('uai-0353074b', 'tronc_universite.2.5', 'de000000-0000-4000-8000-000000000021', '7 days',  'Le service de santé étudiante répond vite. J’ai eu un rendez-vous avec une psychologue en moins de deux semaines pendant les partiels.'),
  ('uai-0353074b', 'master.1.2', 'de000000-0000-4000-8000-000000000017', '12 days', 'Les notes de L3 en maths et en stats comptent beaucoup. Une lettre qui montre un projet clair (data, statistique publique, santé…) fait la différence.'),
  ('uai-0353074b', 'master.1.2', 'de000000-0000-4000-8000-000000000020', '11 days', 'Venant d’un BUT, j’ai mis en avant mes projets et mon stage. Ça a compté autant que les notes.'),
  ('uai-0353074b', 'master.1.3', 'de000000-0000-4000-8000-000000000018', '10 days', 'Avoir déjà codé en R ou en Python aide beaucoup. Côté maths, revoir l’algèbre linéaire et les probabilités avant la rentrée.'),
  ('uai-0353074b', 'master.1.4', 'de000000-0000-4000-8000-000000000016', '9 days',  'On est une petite vingtaine en M1, un peu moins en M2. Tout le monde se connaît vite.'),
  ('uai-0353074b', 'master.2.1', 'de000000-0000-4000-8000-000000000022', '6 days',  'Beaucoup de projets de groupe, souvent sur des données réelles. Les cours magistraux restent importants en M1.'),
  ('uai-0353074b', 'master.2.3', 'de000000-0000-4000-8000-000000000022', '5 days',  'Un job de quelques heures le week-end, oui. En semaine, c’est difficile au premier semestre.'),
  ('uai-0353074b', 'master.2.4', 'de000000-0000-4000-8000-000000000016', '4 days',  'Il y a une salle réservée aux étudiants du master, avec des ordinateurs. Elle est très utilisée avant les rendus.'),
  ('uai-0353074b', 'master.3.2', 'de000000-0000-4000-8000-000000000021', '6 days',  'Oui, les enseignants transfèrent beaucoup d’offres de stage et d’alternance, et les anciens publient sur le groupe LinkedIn du master.'),
  ('uai-0353074b', 'master.3.4', 'de000000-0000-4000-8000-000000000019', '5 days',  'Le master prépare surtout à l’emploi, mais un ou deux étudiants par promo partent en thèse, souvent avec un labo de Rennes.'),
  ('uai-0353074b', 'master.4.2', 'de000000-0000-4000-8000-000000000017', '3 days',  'Oui, surtout en M2 : des data scientists de banques, d’assurances et d’instituts publics viennent donner des cours.'),
  ('uai-0353074b', 'master.4.3', 'de000000-0000-4000-8000-000000000018', '2 days',  'Un semestre d’échange est possible en M1, mais peu le font. La césure entre M1 et M2 est accordée si on a un projet.'),
  -- Université Paris-Est Créteil
  ('uai-0941111x', 'tronc_universite.1.2', 'de000000-0000-4000-8000-000000000026', '9 days',  'Le métro 8 dessert les campus de Créteil. Depuis Paris, compte une bonne demi-heure.'),
  ('uai-0941111x', 'tronc_universite.2.1', 'de000000-0000-4000-8000-000000000023', '8 days',  'La plupart mangent au RU ou à la cafétéria. Il y a aussi des commerces autour du campus.'),
  ('uai-0941111x', 'master.1.1', 'de000000-0000-4000-8000-000000000025', '12 days', 'Surtout des licences d’économie et de MASS, quelques MIASHS et des étudiants étrangers.'),
  ('uai-0941111x', 'master.1.2', 'de000000-0000-4000-8000-000000000023', '10 days', 'Les notes en statistique et en économétrie, et une lettre qui explique pourquoi l’économie appliquée.'),
  ('uai-0941111x', 'master.2.2', 'de000000-0000-4000-8000-000000000024', '7 days',  'L’alternance est possible et très répandue dans ma promo. L’équipe relaie beaucoup d’offres d’entreprises.'),
  ('uai-0941111x', 'master.3.1', 'de000000-0000-4000-8000-000000000025', '6 days',  'Stage en fin de M1 et stage long en M2 pour ceux qui ne sont pas en alternance.'),
  ('uai-0941111x', 'master.4.1', 'de000000-0000-4000-8000-000000000024', '3 days',  'Chargé d’études statistiques, data analyst, économiste dans des banques, des cabinets de conseil et des administrations.'),
  -- Université Grenoble Alpes
  ('uai-0383546y', 'tronc_universite.1.1', 'de000000-0000-4000-8000-000000000028', '9 days',  'Les résidences CROUS du domaine universitaire sont pratiques. Sinon, beaucoup vivent en colocation vers le centre.'),
  ('uai-0383546y', 'tronc_universite.1.3', 'de000000-0000-4000-8000-000000000027', '8 days',  'Le campus est à Saint-Martin-d’Hères, relié au centre par le tram. Il est grand et très vert.'),
  ('uai-0383546y', 'master.1.1', 'de000000-0000-4000-8000-000000000029', '11 days', 'Beaucoup de licences MIASHS, quelques licences de sociologie ou de psychologie avec une bonne base en stats.'),
  ('uai-0383546y', 'master.2.2', 'de000000-0000-4000-8000-000000000029', '6 days',  'Dans ma promo, l’alternance concerne surtout le M2. Le M1 est en formation initiale.'),
  ('uai-0383546y', 'master.4.1', 'de000000-0000-4000-8000-000000000027', '4 days',  'Chargés d’études dans des instituts de sondage, des collectivités et des associations, et quelques data analysts.'),
  -- Université de Bordeaux
  ('uai-0333298f', 'tronc_universite.1.3', 'de000000-0000-4000-8000-000000000032', '8 days',  'Le campus de Talence est un peu excentré, mais le tram le relie bien au centre de Bordeaux.'),
  ('uai-0333298f', 'master.1.1', 'de000000-0000-4000-8000-000000000030', '12 days', 'Surtout des licences de maths, quelques MIASHS et des écoles d’ingénieurs en double cursus.'),
  ('uai-0333298f', 'master.1.3', 'de000000-0000-4000-8000-000000000031', '9 days',  'Il faut être à l’aise en algèbre linéaire et en analyse. Un peu de Python aide pour les projets d’optimisation.'),
  ('uai-0333298f', 'master.3.1', 'de000000-0000-4000-8000-000000000032', '6 days',  'Stage de quelques mois en fin de M1, et stage de fin d’études de six mois en M2.'),
  ('uai-0333298f', 'master.3.4', 'de000000-0000-4000-8000-000000000030', '3 days',  'Oui, le master prépare bien à la recherche. Dans ma promo, plusieurs continuent en thèse.'),
  -- Université Toulouse - Jean Jaurès
  ('uai-0311383k', 'tronc_universite.1.2', 'de000000-0000-4000-8000-000000000035', '7 days',  'Le métro arrive directement au campus du Mirail, depuis le centre c’est rapide.'),
  ('uai-0311383k', 'master.1.1', 'de000000-0000-4000-8000-000000000033', '10 days', 'Surtout des licences MIASHS, et quelques étudiants de sciences sociales passionnés de stats.'),
  ('uai-0311383k', 'master.2.1', 'de000000-0000-4000-8000-000000000034', '6 days',  'Moitié cours, moitié projets. Les projets portent souvent sur de vraies données d’enquêtes.'),
  ('uai-0311383k', 'master.4.1', 'de000000-0000-4000-8000-000000000033', '3 days',  'Chargés d’études, data analysts, et quelques postes dans la statistique publique.'),
  -- Université Rennes 2 (licence MIASHS)
  ('uai-0350937d', 'tronc_universite.2.2', 'de000000-0000-4000-8000-000000000038', '8 days',  'La BU centrale est pleine en période d’examens : il faut arriver tôt. Les salles en libre accès dépannent.'),
  ('uai-0350937d', 'licence.1.1', 'de000000-0000-4000-8000-000000000036', '10 days', 'Une vingtaine d’heures par semaine en L2, avec beaucoup de TD. Les CM se font en amphi.'),
  ('uai-0350937d', 'licence.1.3', 'de000000-0000-4000-8000-000000000037', '9 days',  'Il faut compter du travail personnel tous les soirs en maths, surtout avant les contrôles.'),
  ('uai-0350937d', 'licence.2.1', 'de000000-0000-4000-8000-000000000038', '7 days',  'Surtout du contrôle continu, avec des partiels en fin de semestre dans certaines matières.'),
  ('uai-0350937d', 'licence.2.4', 'de000000-0000-4000-8000-000000000036', '6 days',  'Oui, des étudiants de L3 et de master font du tutorat en maths. Ça m’a sauvée en L1.'),
  ('uai-0350937d', 'licence.3.4', 'de000000-0000-4000-8000-000000000037', '4 days',  'Beaucoup partent en master de data, de statistique ou de MIASHS, à Rennes ou ailleurs en France.'),
  -- INSA Rennes
  ('uai-0350097r', 'tronc_ecole.1.1', 'de000000-0000-4000-8000-000000000040', '9 days',  'Les résidences de l’INSA sont sur le campus, c’est très pratique. Sinon, colocation près du métro.'),
  ('uai-0350097r', 'tronc_ecole.2.2', 'de000000-0000-4000-8000-000000000039', '8 days',  'Le BDE, le BDS et énormément de clubs : musique, robotique, théâtre. Difficile de s’ennuyer.'),
  ('uai-0350097r', 'ingenieur.1.1', 'de000000-0000-4000-8000-000000000041', '10 days', 'Beaucoup sont entrés après le bac. Ceux qui viennent de prépa, comme moi, arrivent en 3e année.'),
  ('uai-0350097r', 'ingenieur.1.2', 'de000000-0000-4000-8000-000000000039', '7 days',  'Cours de 8 h à 18 h la plupart des jours, avec une demi-journée plus légère dans la semaine.'),
  ('uai-0350097r', 'ingenieur.2.3', 'de000000-0000-4000-8000-000000000040', '5 days',  'Un stage chaque année à partir de la 3e année, et un stage de fin d’études de plusieurs mois en 5e année.'),
  ('uai-0350097r', 'ingenieur.3.1', 'de000000-0000-4000-8000-000000000040', '3 days',  'Une mobilité à l’étranger fait partie du cursus, en échange ou en stage.'),
  -- IUT de Vannes (BUT Science des données)
  ('uai-0560861g', 'but.1.1', 'de000000-0000-4000-8000-000000000042', '9 days',  'Environ 30 heures par semaine, avec beaucoup de TP sur ordinateur.'),
  ('uai-0560861g', 'but.1.2', 'de000000-0000-4000-8000-000000000044', '7 days',  'Les SAÉ sont des projets en groupe sur des données réelles. Un ordinateur portable personnel est conseillé.'),
  ('uai-0560861g', 'but.2.1', 'de000000-0000-4000-8000-000000000043', '8 days',  'L’alternance est possible à partir de la 2e année. Je suis en alternance en 3e année.'),
  ('uai-0560861g', 'but.2.2', 'de000000-0000-4000-8000-000000000043', '6 days',  'Des stages en 2e et en 3e année, de quelques semaines à plusieurs mois.'),
  ('uai-0560861g', 'but.3.3', 'de000000-0000-4000-8000-000000000042', '3 days',  'Dans ma promo, beaucoup continuent en master ou en école d’ingénieurs, d’autres travaillent directement.'),
  -- ENSAE Paris
  ('ror-01fz7mn40', 'tronc_ecole.1.2', 'de000000-0000-4000-8000-000000000046', '8 days',  'Depuis le RER B, il faut prendre un bus pour monter sur le plateau de Saclay. Prévois une bonne marge le matin.'),
  ('ror-01fz7mn40', 'tronc_ecole.2.2', 'de000000-0000-4000-8000-000000000045', '7 days',  'Le BDE et le forum entreprises sont très actifs, et la Junior-Entreprise fait de vraies missions de statistique.'),
  ('ror-01fz7mn40', 'ingenieur.1.1', 'de000000-0000-4000-8000-000000000047', '10 days', 'La plupart sont entrés par concours après une prépa, quelques-uns sur dossier après une licence ou un master.'),
  ('ror-01fz7mn40', 'ingenieur.1.2', 'de000000-0000-4000-8000-000000000046', '6 days',  'Des journées bien remplies en 1A, avec beaucoup de TD de probabilités et d’économie.'),
  ('ror-01fz7mn40', 'ingenieur.3.4', 'de000000-0000-4000-8000-000000000047', '3 days',  'Banque, assurance, conseil, statistique publique et recherche : les débouchés sont très variés.'),
  -- ENSAI (par ses élèves de démo existants)
  ('ror-00k206f19', 'tronc_ecole.1.1', 'de000000-0000-4000-8000-000000000011', '10 days', 'Il y a des résidences sur le campus de Ker Lann, à côté de l’école. Beaucoup vivent aussi à Rennes et viennent en bus.'),
  ('ror-00k206f19', 'tronc_ecole.1.2', 'de000000-0000-4000-8000-000000000015', '9 days',  'Depuis Rennes, des bus desservent Ker Lann. Le vélo est possible mais la route est longue.'),
  ('ror-00k206f19', 'tronc_ecole.1.3', 'de000000-0000-4000-8000-000000000012', '8 days',  'Oui, le campus est en dehors de Rennes. La vie étudiante se passe beaucoup à l’école et entre écoles du campus.'),
  ('ror-00k206f19', 'tronc_ecole.2.2', 'de000000-0000-4000-8000-000000000014', '7 days',  'Le BDE, le BDS et la Junior-Entreprise sont très actifs. Le week-end d’intégration est un bon moment pour rencontrer les 2A.'),
  ('ror-00k206f19', 'ingenieur.1.1', 'de000000-0000-4000-8000-000000000010', '11 days', 'La majorité arrive par concours après une prépa, une partie sur dossier après une licence ou un BUT.'),
  ('ror-00k206f19', 'ingenieur.2.3', 'de000000-0000-4000-8000-000000000012', '6 days',  'Stage d’application en fin de 2A, puis stage de fin d’études en 3A.'),
  ('ror-00k206f19', 'ingenieur.3.1', 'de000000-0000-4000-8000-000000000011', '5 days',  'Une expérience à l’étranger est fortement encouragée, en échange ou en stage.'),
  ('ror-00k206f19', 'ingenieur.3.4', 'de000000-0000-4000-8000-000000000012', '2 days',  'Data science, statistique publique, banque, assurance et santé : les 3A trouvent vite.');

insert into public.questions (institution_id, template_id, author_id, body)
select distinct d.etab, t.id, null::uuid, t.body
from demo_eco_faq d join public.faq_templates t on t.id = d.template_id
on conflict (institution_id, template_id) where template_id is not null do nothing;

insert into public.answers (question_id, author_id, body, is_official, is_demo, created_at)
select q.id, d.auteur, d.texte, true, true, now() - d.delai
from demo_eco_faq d
join public.questions q on q.institution_id = d.etab and q.template_id = d.template_id;

-- Questions d'élèves (onglet « Questions des élèves »), répondues par des étudiants vérifiés.
with q as (
  insert into public.questions (institution_id, program_id, author_id, body, is_demo, created_at)
  values
    ('uai-0941111x', 'mm-2000019wb1ak', 'de000000-0000-4000-8000-000000000001',
     'Bonjour ! Je suis en L3 MIASHS. Le master accepte-t-il des profils comme le mien, ou faut-il une licence d’économie ?',
     true, now() - interval '4 days 2 hours'),
    ('uai-0383546y', 'mm-1601750hslqn', 'de000000-0000-4000-8000-000000000007',
     'Est-ce qu’on fait beaucoup de programmation, en R ou en Python, dans ce master ?',
     true, now() - interval '3 days 5 hours'),
    ('uai-0333298f', 'mm-1602453xcrqe', 'de000000-0000-4000-8000-000000000008',
     'Le parcours est-il accessible avec une licence d’économie, ou faut-il une licence de maths ?',
     true, now() - interval '2 days 8 hours')
  returning id, institution_id, created_at
)
insert into public.answers (question_id, author_id, body, is_official, is_demo, created_at)
select q.id, r.auteur::uuid, r.texte, true, true, q.created_at + r.delai::interval
from q
join (values
  ('uai-0941111x', 'de000000-0000-4000-8000-000000000025', '3 hours',
   'Oui ! Il y a plusieurs MIASHS dans ma promo. Montre dans ta lettre que l’économie t’intéresse, et revois un peu de macroéconomie.'),
  ('uai-0383546y', 'de000000-0000-4000-8000-000000000027', '5 hours',
   'Pas mal de R, un peu de Python, et beaucoup de logiciels d’analyse de données. On part de zéro pour certains outils.'),
  ('uai-0333298f', 'de000000-0000-4000-8000-000000000030', '1 hour',
   'C’est rare : le niveau en maths demandé est élevé. Avec une licence d’éco très quantitative, ça peut passer, mais prévois de travailler l’été avant.')
) as r(etab, auteur, delai, texte) on r.etab = q.institution_id;

-- Canal : quelques messages dans d'autres établissements.
insert into public.channel_messages (institution_id, author_id, body, is_demo, created_at)
values
  ('uai-0941111x',  'de000000-0000-4000-8000-000000000024', 'Pour les futurs M1 : n’attendez pas la rentrée pour chercher une alternance, les entreprises recrutent dès le printemps.', true, now() - interval '2 days 3 hours'),
  ('uai-0941111x',  'de000000-0000-4000-8000-000000000009', 'Merci pour le conseil ! Vous avez cherché comment, plutôt par LinkedIn ou par les offres du master ?', true, now() - interval '2 days 1 hour'),
  ('uai-0941111x',  'de000000-0000-4000-8000-000000000025', 'Les deux. Les offres relayées par l’équipe sont souvent les plus adaptées au master.', true, now() - interval '1 day 22 hours'),
  ('ror-00k206f19', 'de000000-0000-4000-8000-000000000011', 'Bienvenue aux futurs 1A ! Posez vos questions ici, on répond entre deux cours.', true, now() - interval '3 days'),
  ('ror-00k206f19', 'de000000-0000-4000-8000-000000000007', 'Merci ! Est-ce qu’on peut entrer à l’ENSAI après une licence, sans prépa ?', true, now() - interval '2 days 20 hours'),
  ('ror-00k206f19', 'de000000-0000-4000-8000-000000000013', 'Oui, sur dossier. Je suis entrée après un BUT, plusieurs de ma promo viennent de licence.', true, now() - interval '2 days 18 hours');

-- « Où vont les anciens » : formations précédentes. Le master de Rennes reçoit surtout la licence MIASHS de
-- Rennes 2 et le BUT de Vannes ; la MPSI du lycée Chateaubriand envoie aussi 3 élèves à l'INSA Rennes.
insert into public.previous_programs (user_id, affiliation_id, program_id, exit_year, is_demo)
select a.user_id, a.id, v.formation, v.sortie, true
from (values
  ('de000000-0000-4000-8000-000000000016'::uuid, 'psup-4755',  2025),
  ('de000000-0000-4000-8000-000000000021'::uuid, 'psup-4755',  2024),
  ('de000000-0000-4000-8000-000000000020'::uuid, 'psup-6468',  2025),
  ('de000000-0000-4000-8000-000000000019'::uuid, 'psup-6468',  2024),
  ('de000000-0000-4000-8000-000000000018'::uuid, 'psup-19164', 2025),
  ('de000000-0000-4000-8000-000000000022'::uuid, 'psup-19164', 2025),
  ('de000000-0000-4000-8000-000000000017'::uuid, 'psup-4723',  2024),
  ('de000000-0000-4000-8000-000000000039'::uuid, 'psup-4671',  2024),
  ('de000000-0000-4000-8000-000000000040'::uuid, 'psup-4671',  2023),
  ('de000000-0000-4000-8000-000000000041'::uuid, 'psup-4671',  2024),
  ('de000000-0000-4000-8000-000000000047'::uuid, 'psup-4671',  2023)
) as v(compte, formation, sortie)
join public.affiliations a on a.user_id = v.compte;

-- Chiffres des étudiants (médiane affichée à partir de 3 réponses), selon le type de la formation.
insert into public.student_facts (user_id, program_id, fact, value, is_demo)
select v.compte, v.formation, v.question, v.tranche, true
from (values
  -- Master de Rennes
  ('de000000-0000-4000-8000-000000000016'::uuid, 'mm-1701347rrjgm', 'heures_cours', '20_25'),
  ('de000000-0000-4000-8000-000000000017'::uuid, 'mm-1701347rrjgm', 'heures_cours', '15_20'),
  ('de000000-0000-4000-8000-000000000018'::uuid, 'mm-1701347rrjgm', 'heures_cours', '20_25'),
  ('de000000-0000-4000-8000-000000000016'::uuid, 'mm-1701347rrjgm', 'cout_annuel', 'moins_1000'),
  ('de000000-0000-4000-8000-000000000017'::uuid, 'mm-1701347rrjgm', 'cout_annuel', 'moins_1000'),
  ('de000000-0000-4000-8000-000000000019'::uuid, 'mm-1701347rrjgm', 'cout_annuel', 'moins_1000'),
  ('de000000-0000-4000-8000-000000000021'::uuid, 'mm-1701347rrjgm', 'alternance', 'difficile'),
  ('de000000-0000-4000-8000-000000000019'::uuid, 'mm-1701347rrjgm', 'alternance', 'moyen'),
  -- Master de l'UPEC
  ('de000000-0000-4000-8000-000000000023'::uuid, 'mm-2000019wb1ak', 'heures_cours', '20_25'),
  ('de000000-0000-4000-8000-000000000024'::uuid, 'mm-2000019wb1ak', 'heures_cours', '15_20'),
  ('de000000-0000-4000-8000-000000000025'::uuid, 'mm-2000019wb1ak', 'heures_cours', '15_20'),
  ('de000000-0000-4000-8000-000000000023'::uuid, 'mm-2000019wb1ak', 'alternance', 'moyen'),
  ('de000000-0000-4000-8000-000000000024'::uuid, 'mm-2000019wb1ak', 'alternance', 'facile'),
  ('de000000-0000-4000-8000-000000000025'::uuid, 'mm-2000019wb1ak', 'alternance', 'facile'),
  ('de000000-0000-4000-8000-000000000024'::uuid, 'mm-2000019wb1ak', 'cout_annuel', 'moins_1000'),
  ('de000000-0000-4000-8000-000000000025'::uuid, 'mm-2000019wb1ak', 'cout_annuel', 'moins_1000'),
  ('de000000-0000-4000-8000-000000000026'::uuid, 'mm-2000019wb1ak', 'cout_annuel', 'moins_1000'),
  -- Master de Grenoble Alpes
  ('de000000-0000-4000-8000-000000000027'::uuid, 'mm-1601750hslqn', 'heures_cours', '20_25'),
  ('de000000-0000-4000-8000-000000000028'::uuid, 'mm-1601750hslqn', 'heures_cours', '20_25'),
  ('de000000-0000-4000-8000-000000000029'::uuid, 'mm-1601750hslqn', 'heures_cours', '15_20'),
  ('de000000-0000-4000-8000-000000000027'::uuid, 'mm-1601750hslqn', 'alternance', 'moyen'),
  ('de000000-0000-4000-8000-000000000028'::uuid, 'mm-1601750hslqn', 'alternance', 'difficile'),
  ('de000000-0000-4000-8000-000000000029'::uuid, 'mm-1601750hslqn', 'alternance', 'moyen'),
  -- Master de Bordeaux
  ('de000000-0000-4000-8000-000000000030'::uuid, 'mm-1602453xcrqe', 'heures_cours', '20_25'),
  ('de000000-0000-4000-8000-000000000031'::uuid, 'mm-1602453xcrqe', 'heures_cours', '25_30'),
  ('de000000-0000-4000-8000-000000000032'::uuid, 'mm-1602453xcrqe', 'heures_cours', '20_25'),
  -- Master de Toulouse - Jean Jaurès
  ('de000000-0000-4000-8000-000000000033'::uuid, 'mm-1603013fawdq', 'heures_cours', '15_20'),
  ('de000000-0000-4000-8000-000000000034'::uuid, 'mm-1603013fawdq', 'heures_cours', '20_25'),
  ('de000000-0000-4000-8000-000000000035'::uuid, 'mm-1603013fawdq', 'heures_cours', '20_25'),
  -- Licence MIASHS de Rennes 2, racontée par ses étudiants actuels
  ('de000000-0000-4000-8000-000000000036'::uuid, 'psup-4755', 'heures_cours', '20_25'),
  ('de000000-0000-4000-8000-000000000037'::uuid, 'psup-4755', 'heures_cours', '20_25'),
  ('de000000-0000-4000-8000-000000000038'::uuid, 'psup-4755', 'heures_cours', '15_20'),
  ('de000000-0000-4000-8000-000000000036'::uuid, 'psup-4755', 'taille_td', '25_35'),
  ('de000000-0000-4000-8000-000000000037'::uuid, 'psup-4755', 'accompagnement_l1', 'bon'),
  -- INSA Rennes
  ('de000000-0000-4000-8000-000000000039'::uuid, 'psup-60', 'cout_annuel', 'moins_1000'),
  ('de000000-0000-4000-8000-000000000040'::uuid, 'psup-60', 'cout_annuel', 'moins_1000'),
  ('de000000-0000-4000-8000-000000000041'::uuid, 'psup-60', 'cout_annuel', 'moins_1000'),
  ('de000000-0000-4000-8000-000000000039'::uuid, 'psup-60', 'heures_cours', '25_30'),
  ('de000000-0000-4000-8000-000000000040'::uuid, 'psup-60', 'heures_cours', 'plus_30'),
  ('de000000-0000-4000-8000-000000000041'::uuid, 'psup-60', 'heures_cours', '25_30'),
  -- MPSI du lycée Chateaubriand, racontée par ses anciens arrivés à l'INSA Rennes
  ('de000000-0000-4000-8000-000000000039'::uuid, 'psup-4671', 'heures_travail', '40_50'),
  ('de000000-0000-4000-8000-000000000040'::uuid, 'psup-4671', 'heures_travail', '30_40'),
  ('de000000-0000-4000-8000-000000000041'::uuid, 'psup-4671', 'heures_travail', '30_40'),
  ('de000000-0000-4000-8000-000000000039'::uuid, 'psup-4671', 'colles', '2'),
  ('de000000-0000-4000-8000-000000000040'::uuid, 'psup-4671', 'colles', '3'),
  ('de000000-0000-4000-8000-000000000041'::uuid, 'psup-4671', 'colles', '2'),
  ('de000000-0000-4000-8000-000000000039'::uuid, 'psup-4671', 'ambiance', 'entraide'),
  ('de000000-0000-4000-8000-000000000040'::uuid, 'psup-4671', 'ambiance', 'plutot_entraide'),
  ('de000000-0000-4000-8000-000000000041'::uuid, 'psup-4671', 'ambiance', 'plutot_competition'),
  -- BUT Science des données de Vannes, raconté par ses étudiants actuels
  ('de000000-0000-4000-8000-000000000042'::uuid, 'psup-6468', 'heures_cours', '25_30'),
  ('de000000-0000-4000-8000-000000000043'::uuid, 'psup-6468', 'heures_cours', '25_30'),
  ('de000000-0000-4000-8000-000000000044'::uuid, 'psup-6468', 'heures_cours', 'plus_30'),
  -- ENSAE Paris
  ('de000000-0000-4000-8000-000000000045'::uuid, 'onisep-af56254', 'admission', 'concours'),
  ('de000000-0000-4000-8000-000000000046'::uuid, 'onisep-af56254', 'admission', 'concours'),
  ('de000000-0000-4000-8000-000000000047'::uuid, 'onisep-af56254', 'admission', 'concours'),
  ('de000000-0000-4000-8000-000000000045'::uuid, 'onisep-af56254', 'heures_cours', '25_30'),
  ('de000000-0000-4000-8000-000000000046'::uuid, 'onisep-af56254', 'heures_cours', 'plus_30'),
  ('de000000-0000-4000-8000-000000000047'::uuid, 'onisep-af56254', 'heures_cours', '25_30')
) as v(compte, formation, question, tranche);

-- Bilan.
select (select count(*) from public.profiles where id in (select id from demo_comptes)) as comptes,
       (select count(*) from public.questions where author_id in (select id from demo_comptes)) as questions,
       (select count(*) from public.answers where author_id in (select id from demo_comptes)) as reponses;

commit;

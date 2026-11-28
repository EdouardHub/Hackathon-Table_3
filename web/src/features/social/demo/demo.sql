-- Social · contenu de démo (T-SOC-08). Tout est marqué is_demo : badge « Démo » dans l'interface.
--
-- Scénario (décision d'équipe du 27/11) : Léa, en L3 MIASHS à Rennes 2, est candidate pour le
-- Master Mathématiques appliquées, statistique (Université de Rennes, mm-1701347rrjgm). Dans l'espace
-- de Rennes, elle est « Candidat » ; Hugo, en M1 de ce master, y est « Étudiant vérifié » et lui répond.
-- L'espace contient déjà 3 questions répondues et, si la table reviews existe (PR #64), 5 avis.
-- Le Canal de Rennes a 4 messages d'avance, et l'ENSAI 4 avis de ses élèves de démo (sections 10 et 11).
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

-- Bilan.
select (select count(*) from public.profiles where id in (select id from demo_comptes)) as comptes,
       (select count(*) from public.questions where author_id in (select id from demo_comptes)) as questions,
       (select count(*) from public.answers where author_id in (select id from demo_comptes)) as reponses;

commit;

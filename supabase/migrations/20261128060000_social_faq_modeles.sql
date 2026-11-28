-- Social · FAQ par modèles (D-SOC-06, T-SOC-27).
-- Chaque fiche a des questions préécrites selon les formations de l'établissement (tronc commun par genre
-- d'établissement, puis un modèle par type de formation : docs/equipe/social/faq-modeles.md). Seuls les
-- étudiants vérifiés de l'établissement y répondent, une réponse chacun. La question d'un modèle n'existe
-- dans questions qu'à partir de la première réponse (ensure_faq_question) : réponses, « j'aime » des
-- réponses, signalements, masquage, suppression, marquage démo et temps réel sont ceux des réponses.
-- Fin de l'épinglage en FAQ par un modérateur (pin_faq, answers.faq_theme).
-- Dépend de : 20261127181000_social_questions, 20261128010000_social_moderation.

create table public.faq_templates (
  id              text primary key,                       -- « licence.2.3 » : modèle, famille, rang
  scope           text not null check (scope in (
                    'tronc_universite', 'tronc_ecole', 'tronc_lycee',
                    'cpge', 'bts', 'but', 'licence', 'sante', 'master', 'ingenieur',
                    'commerce', 'iep', 'art', 'paramedical', 'autres')),
  family          text not null,                          -- famille affichée (« Logement et accès »)
  family_position smallint not null,
  position        smallint not null,
  is_key          boolean not null default false,         -- question clé de la famille, affichée en premier
  body            text not null check (char_length(body) between 10 and 1000),
  -- Chiffres de la base affichés sous la question : capacity, access_rate, apprenticeship, employment.
  official_facts  text[] not null default '{}'
    check (official_facts <@ array['capacity', 'access_rate', 'apprenticeship', 'employment']::text[]),
  unique (scope, family_position, position)
);

comment on table public.faq_templates is 'Questions préécrites de la FAQ (D-SOC-06), source : docs/equipe/social/faq-modeles.md.';

alter table public.faq_templates enable row level security;
create policy "faq_templates_select_all" on public.faq_templates for select to anon, authenticated using (true);
revoke insert, update, delete on public.faq_templates from anon, authenticated;

/* ---------- Questions de modèle ---------- */

alter table public.questions
  add column template_id    text references public.faq_templates (id) on delete cascade,
  add column last_answer_at timestamptz;          -- tenue par la base : sert au temps réel de la FAQ

-- Une question de modèle n'a pas d'auteur ; une question d'élève en a toujours un.
alter table public.questions alter column author_id drop not null;
alter table public.questions
  add constraint questions_author_or_template check ((author_id is null) = (template_id is not null));

create unique index questions_institution_template_idx
  on public.questions (institution_id, template_id) where template_id is not null;

comment on column public.questions.template_id is 'Modèle de FAQ (D-SOC-06) ; null = question libre d''un élève.';

-- Un élève ne crée jamais lui-même une question de modèle.
drop policy "questions_insert_member" on public.questions;
create policy "questions_insert_member" on public.questions
  for insert to authenticated
  with check (
    author_id = (select auth.uid())
    and template_id is null
    and is_demo = false and is_hidden = false and vote_count = 0
    and exists (select 1 from public.profiles where id = (select auth.uid()))
  );

-- Crée (une seule fois) la question d'un modèle dans un établissement et renvoie son id.
-- Réservé à un étudiant vérifié de l'établissement : c'est lui qui va y répondre.
create function public.ensure_faq_question(p_template text, p_institution text)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_id uuid;
begin
  if (select auth.uid()) is null or not public.is_verified_for((select auth.uid()), p_institution) then
    raise exception 'Réservé aux étudiants vérifiés de l''établissement' using errcode = 'P0001', hint = 'faq_not_verified';
  end if;
  insert into public.questions (institution_id, template_id, author_id, body)
  select p_institution, t.id, null, t.body from public.faq_templates t where t.id = p_template
  on conflict (institution_id, template_id) where template_id is not null do nothing;
  select id into v_id from public.questions where institution_id = p_institution and template_id = p_template;
  if v_id is null then
    raise exception 'Modèle inconnu' using errcode = 'P0001', hint = 'faq_unknown_template';
  end if;
  return v_id;
end;
$$;

revoke execute on function public.ensure_faq_question(text, text) from public, anon;
grant execute on function public.ensure_faq_question(text, text) to authenticated;

-- Une réponse par étudiant sous une question de modèle (il peut la supprimer et en écrire une autre).
create function public.one_answer_per_faq_question()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if exists (select 1 from public.questions q where q.id = new.question_id and q.template_id is not null)
     and exists (select 1 from public.answers a where a.question_id = new.question_id and a.author_id = new.author_id) then
    raise exception 'Tu as déjà répondu à cette question' using errcode = 'P0001', hint = 'faq_already_answered';
  end if;
  return new;
end;
$$;

revoke execute on function public.one_answer_per_faq_question() from public, anon, authenticated;

create trigger answers_one_per_faq_question
  before insert on public.answers
  for each row execute function public.one_answer_per_faq_question();

-- Chaque réponse touche sa question : la FAQ se recharge en direct par le filtre institution_id=eq.…
-- (les réponses n'ont pas de colonne institution_id).
create function public.touch_question_on_answer()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.questions set last_answer_at = now()
  where id = coalesce(new.question_id, old.question_id);
  return null;
end;
$$;

revoke execute on function public.touch_question_on_answer() from public, anon, authenticated;

create trigger answers_touch_question
  after insert or delete on public.answers
  for each row execute function public.touch_question_on_answer();

/* ---------- Fin de l'épinglage en FAQ (D-SOC-06) ---------- */

drop function public.pin_faq(uuid, text);

drop policy "answers_insert_verified" on public.answers;
alter table public.answers drop column faq_theme;
create policy "answers_insert_verified" on public.answers
  for insert to authenticated
  with check (
    author_id = (select auth.uid())
    and is_demo = false and is_hidden = false and is_official = true
    and public.is_verified_for(
          (select auth.uid()),
          (select q.institution_id from public.questions q where q.id = question_id))
  );

/* ---------- Contenu : 187 questions (docs/equipe/social/faq-modeles.md, 28/11 5h50) ---------- */

insert into public.faq_templates (id, scope, family, family_position, position, is_key, body, official_facts) values
  ('tronc_universite.1.1', 'tronc_universite', 'Logement et accès', 1, 1, true, 'Quelles résidences CROUS ou quels quartiers sont les plus pratiques pour se loger près du campus, et quel loyer mensuel faut-il prévoir ?', '{}'),
  ('tronc_universite.1.2', 'tronc_universite', 'Logement et accès', 1, 2, false, 'Comment rejoint-on le campus depuis la gare ou le centre-ville (lignes de tram ou de bus, fréquence, temps de trajet réel) ?', '{}'),
  ('tronc_universite.1.3', 'tronc_universite', 'Logement et accès', 1, 3, false, 'Le campus est-il excentré ou en centre-ville, et la vie étudiante se passe-t-elle sur place ?', '{}'),
  ('tronc_universite.1.4', 'tronc_universite', 'Logement et accès', 1, 4, false, 'Est-il facile de se garer sur le campus, en voiture ou à vélo ?', '{}'),
  ('tronc_universite.2.1', 'tronc_universite', 'Vie sur place', 2, 1, true, 'Où mangent la plupart des étudiants le midi (RU, cafétéria, commerces), à quel prix et avec combien d’attente ?', '{}'),
  ('tronc_universite.2.2', 'tronc_universite', 'Vie sur place', 2, 2, false, 'Trouve-t-on facilement une place à la BU en période de révisions, et quels sont ses horaires le soir et le week-end ?', '{}'),
  ('tronc_universite.2.3', 'tronc_universite', 'Vie sur place', 2, 3, false, 'Quelles associations animent la vie étudiante (BDE, corpos, associations de filière), et organisent-elles un parrainage ?', '{}'),
  ('tronc_universite.2.4', 'tronc_universite', 'Vie sur place', 2, 4, false, 'Quelles activités sportives (SUAPS) et quels jobs étudiants sur le campus (tutorat, bibliothèque) sont faciles d’accès ?', '{}'),
  ('tronc_universite.2.5', 'tronc_universite', 'Vie sur place', 2, 5, false, 'Le service de santé étudiante et le soutien psychologique sont-ils faciles d’accès ?', '{}'),
  ('tronc_ecole.1.1', 'tronc_ecole', 'Logement et accès', 1, 1, true, 'Quelles résidences sont les plus proches de l’école (CROUS, résidences privées, logements sur le campus), et quel loyer mensuel faut-il prévoir ?', '{}'),
  ('tronc_ecole.1.2', 'tronc_ecole', 'Logement et accès', 1, 2, false, 'Comment rejoint-on l’école depuis la gare ou le centre-ville (lignes, fréquence, temps de trajet réel) ?', '{}'),
  ('tronc_ecole.1.3', 'tronc_ecole', 'Logement et accès', 1, 3, false, 'Le campus est-il excentré (vie étudiante sur place) ou en centre-ville ?', '{}'),
  ('tronc_ecole.1.4', 'tronc_ecole', 'Logement et accès', 1, 4, false, 'Est-il facile de se garer à l’école, en voiture ou à vélo ?', '{}'),
  ('tronc_ecole.2.1', 'tronc_ecole', 'Vie sur place', 2, 1, true, 'Où déjeunent la plupart des étudiants le midi (RU, cafétéria de l’école, commerces), et à quel prix ?', '{}'),
  ('tronc_ecole.2.2', 'tronc_ecole', 'Vie sur place', 2, 2, false, 'Quelles associations sont les plus actives (BDE, BDS, BDA, Junior-Entreprise, clubs), et comment les rejoint-on ?', '{}'),
  ('tronc_ecole.2.3', 'tronc_ecole', 'Vie sur place', 2, 3, false, 'Combien coûte la cotisation BDE, et qu’inclut-elle vraiment (week-end d’intégration, réductions, événements) ?', '{}'),
  ('tronc_ecole.2.4', 'tronc_ecole', 'Vie sur place', 2, 4, false, 'Quelles installations sportives sont accessibles sur le campus ou par l’école ?', '{}'),
  ('tronc_ecole.2.5', 'tronc_ecole', 'Vie sur place', 2, 5, false, 'Existe-t-il des jobs rémunérés sur le campus (tutorat, accueil, missions de la Junior-Entreprise) ?', '{}'),
  ('tronc_lycee.1.1', 'tronc_lycee', 'Logement et accès', 1, 1, true, 'Quelles solutions de logement existent tout près du lycée pour les externes (foyers, résidences), et à quel loyer ?', '{}'),
  ('tronc_lycee.1.2', 'tronc_lycee', 'Logement et accès', 1, 2, false, 'Comment rejoint-on le lycée en transports en commun, et combien de temps faut-il depuis les logements proches ?', '{}'),
  ('tronc_lycee.1.3', 'tronc_lycee', 'Logement et accès', 1, 3, false, 'Peut-on se garer près du lycée, en voiture ou à vélo ?', '{}'),
  ('tronc_lycee.2.1', 'tronc_lycee', 'Vie sur place', 2, 1, true, 'Les étudiants ont-ils accès à la cantine du lycée, et à quel tarif ?', '{}'),
  ('tronc_lycee.2.2', 'tronc_lycee', 'Vie sur place', 2, 2, false, 'Jusqu’à quelle heure les salles de travail ou le CDI restent-ils ouverts le soir ?', '{}'),
  ('tronc_lycee.2.3', 'tronc_lycee', 'Vie sur place', 2, 3, false, 'Des créneaux de sport sont-ils gardés dans l’emploi du temps, et les installations sont-elles sur place ?', '{}'),
  ('tronc_lycee.2.4', 'tronc_lycee', 'Vie sur place', 2, 4, false, 'Quels événements d’intégration ou de cohésion sont organisés dans l’année ?', '{}'),
  ('cpge.1.1', 'cpge', 'Internat', 1, 1, true, 'Combien de places en internat sont disponibles, quels sont les critères d’attribution, et l’internat ferme-t-il le week-end ?', '{}'),
  ('cpge.1.2', 'cpge', 'Internat', 1, 2, false, 'Comment fonctionne le statut d’interne-externé (repas du matin, du midi et du soir au lycée), et quel est son tarif ?', '{}'),
  ('cpge.1.3', 'cpge', 'Internat', 1, 3, false, 'Peut-on travailler le soir à l’internat (salles d’étude, horaires de silence) ?', '{}'),
  ('cpge.2.1', 'cpge', 'Rythme, DS et khôlles', 2, 1, true, 'À quoi ressemble une semaine type (heures de début et de fin des cours) ?', '{}'),
  ('cpge.2.2', 'cpge', 'Rythme, DS et khôlles', 2, 2, false, 'Quand ont lieu les devoirs surveillés (samedi matin ou en semaine), et combien de temps durent-ils ?', '{}'),
  ('cpge.2.3', 'cpge', 'Rythme, DS et khôlles', 2, 3, false, 'Combien de khôlles par semaine, et sur quels créneaux ?', '{}'),
  ('cpge.2.4', 'cpge', 'Rythme, DS et khôlles', 2, 4, false, 'Arrive-t-on à garder du temps pour dormir, faire du sport ou rentrer chez soi le week-end ?', '{}'),
  ('cpge.3.1', 'cpge', 'Encadrement, passage et réorientation', 3, 1, true, 'Combien êtes-vous par classe en première et en deuxième année ?', '{capacity}'),
  ('cpge.3.2', 'cpge', 'Encadrement, passage et réorientation', 3, 2, false, 'Comment se décide le passage en deuxième année, et l’accès aux classes étoilées quand il y en a ?', '{}'),
  ('cpge.3.3', 'cpge', 'Encadrement, passage et réorientation', 3, 3, false, 'Comment l’équipe encadre-t-elle les TIPE ou les travaux personnels ?', '{}'),
  ('cpge.3.4', 'cpge', 'Encadrement, passage et réorientation', 3, 4, false, 'Comment marchent les équivalences ECTS avec l’université partenaire si l’on se réoriente après la première année ?', '{}'),
  ('cpge.4.1', 'cpge', 'Concours et préparation', 4, 1, true, 'Quelles banques de concours et quelles écoles visent et intègrent la plupart des élèves ?', '{}'),
  ('cpge.4.2', 'cpge', 'Concours et préparation', 4, 2, false, 'Comment sont organisés les concours blancs et l’entraînement aux oraux ?', '{}'),
  ('cpge.4.3', 'cpge', 'Concours et préparation', 4, 3, false, 'Dans ta classe, beaucoup d’élèves ont-ils cubé (5/2), et comment le lycée l’accepte-t-il ?', '{}'),
  ('cpge.5.1', 'cpge', 'Coût', 5, 1, true, 'Quels frais faut-il prévoir par an (scolarité, demi-pension, inscription obligatoire à l’université) ?', '{}'),
  ('bts.1.1', 'bts', 'Rythme et encadrement', 1, 1, true, 'À quoi ressemble l’emploi du temps d’une semaine, et combien êtes-vous par classe ?', '{capacity}'),
  ('bts.1.2', 'bts', 'Rythme et encadrement', 1, 2, false, 'La formation a-t-elle lieu dans un lycée public, un lycée privé sous contrat ou un CFA ?', '{}'),
  ('bts.1.3', 'bts', 'Rythme et encadrement', 1, 3, false, 'Comment l’assiduité est-elle suivie (appel à chaque heure, ENT) ?', '{}'),
  ('bts.1.4', 'bts', 'Rythme et encadrement', 1, 4, false, 'Comment se répartissent les matières générales (culture générale, langues, économie-droit) et les enseignements professionnels ?', '{}'),
  ('bts.1.5', 'bts', 'Rythme et encadrement', 1, 5, false, 'Combien de travail personnel (devoirs, contrôles) faut-il chaque semaine ?', '{}'),
  ('bts.2.1', 'bts', 'Stages, alternance et matériel', 2, 1, true, 'Combien de temps durent les stages en 1re et en 2e année, et à quelles périodes ?', '{}'),
  ('bts.2.2', 'bts', 'Stages, alternance et matériel', 2, 2, false, 'Le BTS peut-il se faire en apprentissage (en 2e année ou sur les deux ans), et avec quel rythme lycée-entreprise ?', '{apprenticeship}'),
  ('bts.2.3', 'bts', 'Stages, alternance et matériel', 2, 3, false, 'L’équipe aide-t-elle à trouver une entreprise (fichier d’anciens maîtres de stage) ?', '{}'),
  ('bts.2.4', 'bts', 'Stages, alternance et matériel', 2, 4, false, 'Quel matériel, logiciel ou tenue faut-il acheter à la rentrée, et pour quel budget ?', '{}'),
  ('bts.3.1', 'bts', 'Examens et après le BTS', 3, 1, true, 'Quelle part de l’examen se passe en contrôle en cours de formation (CCF), et quelle part en épreuves finales ?', '{}'),
  ('bts.3.2', 'bts', 'Examens et après le BTS', 3, 2, false, 'Quels sont les frais de scolarité par an, surtout si l’établissement est privé ?', '{}'),
  ('bts.3.3', 'bts', 'Examens et après le BTS', 3, 3, false, 'Vers quelles poursuites d’études partent les diplômés de ta section (licence pro, BUT, bachelor, prépa ATS) ?', '{}'),
  ('bts.3.4', 'bts', 'Examens et après le BTS', 3, 4, false, 'Trouve-t-on facilement du travail dans la région juste après le BTS ?', '{}'),
  ('but.1.1', 'but', 'Pédagogie, SAÉ et rythme', 1, 1, true, 'Combien d’heures de cours par semaine, et quelle part de TP ?', '{}'),
  ('but.1.2', 'but', 'Pédagogie, SAÉ et rythme', 1, 2, false, 'Comment s’organisent les SAÉ, et faut-il un ordinateur portable personnel dès la rentrée ?', '{}'),
  ('but.1.3', 'but', 'Pédagogie, SAÉ et rythme', 1, 3, false, 'L’évaluation se fait-elle entièrement en contrôle continu, et comment sont validées les compétences ?', '{}'),
  ('but.1.4', 'but', 'Pédagogie, SAÉ et rythme', 1, 4, false, 'L’appel est-il fait à chaque cours, et quelles sont les règles sur les absences ?', '{}'),
  ('but.1.5', 'but', 'Pédagogie, SAÉ et rythme', 1, 5, false, 'De quels équipements dispose le département (ateliers, salles informatiques, matériel technique) ?', '{}'),
  ('but.2.1', 'but', 'Alternance et stages', 2, 1, true, 'À partir de quelle année le BUT se fait-il en alternance (2e ou 3e), et avec quel rythme IUT-entreprise ?', '{apprenticeship}'),
  ('but.2.2', 'but', 'Alternance et stages', 2, 2, false, 'Combien de temps durent les stages obligatoires sur les trois ans ?', '{}'),
  ('but.2.3', 'but', 'Alternance et stages', 2, 3, false, 'L’IUT a-t-il des entreprises partenaires ou des forums pour trouver un stage ou une alternance ?', '{}'),
  ('but.2.4', 'but', 'Alternance et stages', 2, 4, false, 'Quelle gratification ou quel salaire touchent les étudiants en stage et en apprentissage ?', '{}'),
  ('but.3.1', 'but', 'Spécialisation et poursuite d’études', 3, 1, true, 'Quand et comment choisit-on son parcours en 2e année, et les places par parcours sont-elles limitées ?', '{}'),
  ('but.3.2', 'but', 'Spécialisation et poursuite d’études', 3, 2, false, 'Peut-on partir un semestre à l’étranger, ou faire son stage à l’international ?', '{}'),
  ('but.3.3', 'but', 'Spécialisation et poursuite d’études', 3, 3, false, 'Dans ta promo, combien travaillent directement après le BUT, et combien continuent en master ou en école ?', '{}'),
  ('licence.1.1', 'licence', 'Organisation des cours et autonomie', 1, 1, true, 'Combien d’heures de cours par semaine, et comment se répartissent cours magistraux et TD ?', '{}'),
  ('licence.1.2', 'licence', 'Organisation des cours et autonomie', 1, 2, false, 'L’appel est-il fait en TD et en TP, et comment justifie-t-on une absence ?', '{}'),
  ('licence.1.3', 'licence', 'Organisation des cours et autonomie', 1, 3, false, 'Combien de travail personnel par semaine faut-il vraiment pour suivre ?', '{}'),
  ('licence.1.4', 'licence', 'Organisation des cours et autonomie', 1, 4, false, 'Les supports des cours magistraux sont-ils en ligne sur l’ENT, ou faut-il tout prendre en notes ?', '{}'),
  ('licence.2.1', 'licence', 'Examens et validation', 2, 1, true, 'Les évaluations se font-elles en contrôle continu intégral, ou par des partiels en fin de semestre ?', '{}'),
  ('licence.2.2', 'licence', 'Examens et validation', 2, 2, false, 'Comment marchent la compensation entre matières et entre semestres, et la session de rattrapage ?', '{}'),
  ('licence.2.3', 'licence', 'Examens et validation', 2, 3, false, 'En L1, beaucoup d’étudiants de ta promo ont-ils décroché ou se sont-ils réorientés, et qu’est-ce qui a aidé ceux qui ont tenu ?', '{}'),
  ('licence.2.4', 'licence', 'Examens et validation', 2, 4, false, 'Existe-t-il un tutorat par des étudiants de L2, de L3 ou de master pour aider en première année ?', '{}'),
  ('licence.3.1', 'licence', 'Parcours et poursuite d’études', 3, 1, true, 'Comment choisit-on ses options ou sa mineure en L1, et est-il facile de changer de mention en cours de route ?', '{}'),
  ('licence.3.2', 'licence', 'Parcours et poursuite d’études', 3, 2, false, 'La licence propose-t-elle une option accès santé (L.AS), et comment concilier sa charge de travail avec la majeure ?', '{}'),
  ('licence.3.3', 'licence', 'Parcours et poursuite d’études', 3, 3, false, 'Un stage est-il prévu en L2 ou en L3, et la fac aide-t-elle à trouver une convention ?', '{}'),
  ('licence.3.4', 'licence', 'Parcours et poursuite d’études', 3, 4, false, 'Vers quels masters ou quelles autres poursuites d’études partent la plupart des étudiants après la L3 ?', '{}'),
  ('licence.4.1', 'licence', 'Budget', 4, 1, true, 'Quels frais faut-il prévoir à la rentrée en plus de la CVEC et des droits nationaux (polycopiés, matériel) ?', '{}'),
  ('licence.4.2', 'licence', 'Budget', 4, 2, false, 'Peut-on avoir un job étudiant à côté avec cet emploi du temps ?', '{}'),
  ('sante.1.1', 'sante', 'Organisation des cours et mineures', 1, 1, true, 'Les cours magistraux se suivent-ils en amphi, ou surtout en vidéo depuis chez soi ?', '{}'),
  ('sante.1.2', 'sante', 'Organisation des cours et mineures', 1, 2, false, 'Comment se répartit la semaine entre la santé et la mineure (PASS), ou la licence majeure (L.AS) ?', '{}'),
  ('sante.1.3', 'sante', 'Organisation des cours et mineures', 1, 3, false, 'Quelle charge de travail demande vraiment la mineure choisie ?', '{}'),
  ('sante.1.4', 'sante', 'Organisation des cours et mineures', 1, 4, false, 'Quelles différences concrètes entre PASS et L.AS dans cette université, pour l’organisation et pour l’accès en 2e année ?', '{}'),
  ('sante.1.5', 'sante', 'Organisation des cours et mineures', 1, 5, false, 'À quelle distance se trouve le pôle santé du campus où ont lieu les cours de la mineure ?', '{}'),
  ('sante.2.1', 'sante', 'Examens, sélection et tutorat', 2, 1, true, 'Comment fonctionne le tutorat de la faculté (examens blancs, polycopiés, parrainage), et est-il gratuit ?', '{}'),
  ('sante.2.2', 'sante', 'Examens, sélection et tutorat', 2, 2, false, 'Quel est le format des épreuves écrites (QCM, questions rédactionnelles, points négatifs) ?', '{}'),
  ('sante.2.3', 'sante', 'Examens, sélection et tutorat', 2, 3, false, 'Quel poids ont les écrits par rapport aux oraux pour entrer en 2e année (médecine, maïeutique, odontologie, pharmacie, kiné) ?', '{}'),
  ('sante.2.4', 'sante', 'Examens, sélection et tutorat', 2, 4, false, 'Que se passe-t-il si l’on valide l’année sans être admis en santé (passage en L2, rattrapages) ?', '{}'),
  ('sante.3.1', 'sante', 'Budget et quotidien', 3, 1, true, 'Dans ta promo, beaucoup d’étudiants ont-ils pris une prépa privée en plus du tutorat ? Était-ce utile, et à quel prix ?', '{}'),
  ('sante.3.2', 'sante', 'Budget et quotidien', 3, 2, false, 'Quel budget faut-il prévoir pour imprimer les cours et les annales ?', '{}'),
  ('sante.3.3', 'sante', 'Budget et quotidien', 3, 3, false, 'Faut-il réserver sa place à la BU santé, et quels sont ses horaires en période de révisions ?', '{}'),
  ('sante.3.4', 'sante', 'Budget et quotidien', 3, 4, false, 'Peut-on garder une activité sportive chaque semaine avec cet emploi du temps ?', '{}'),
  ('master.1.1', 'master', 'Sélection et prérequis', 1, 1, true, 'De quelles licences ou de quels parcours vient la plupart de ta promo ?', '{}'),
  ('master.1.2', 'master', 'Sélection et prérequis', 1, 2, false, 'Qu’est-ce qui pèse le plus dans le dossier (notes, lettre de motivation, stages, entretien) ?', '{}'),
  ('master.1.3', 'master', 'Sélection et prérequis', 1, 3, false, 'Quelles compétences techniques ou de langue vaut-il mieux maîtriser avant d’entrer en M1 ?', '{}'),
  ('master.1.4', 'master', 'Sélection et prérequis', 1, 4, false, 'Combien êtes-vous en cours en M1, puis en M2 ?', '{capacity,access_rate}'),
  ('master.2.1', 'master', 'Rythme, cours et alternance', 2, 1, true, 'Comment se répartissent cours théoriques, séminaires et projets de groupe dans la semaine ?', '{}'),
  ('master.2.2', 'master', 'Rythme, cours et alternance', 2, 2, false, 'Le master est-il ouvert à l’alternance dès le M1 ou seulement en M2, et avec quel rythme fac-entreprise ?', '{apprenticeship}'),
  ('master.2.3', 'master', 'Rythme, cours et alternance', 2, 3, false, 'L’emploi du temps en formation initiale permet-il d’avoir un job étudiant ?', '{}'),
  ('master.2.4', 'master', 'Rythme, cours et alternance', 2, 4, false, 'Les étudiants de master ont-ils des salles de travail réservées ?', '{}'),
  ('master.3.1', 'master', 'Stages, mémoire et recherche', 3, 1, true, 'Combien de temps durent les stages de M1 et de M2, et à quelle période de l’année ?', '{}'),
  ('master.3.2', 'master', 'Stages, mémoire et recherche', 3, 2, false, 'Le réseau des anciens ou les enseignants diffusent-ils des offres de stage ou d’alternance ?', '{}'),
  ('master.3.3', 'master', 'Stages, mémoire et recherche', 3, 3, false, 'Quel format a le mémoire (recherche appliquée, rapport de stage), et comment choisit-on son directeur ?', '{}'),
  ('master.3.4', 'master', 'Stages, mémoire et recherche', 3, 4, false, 'Le master prépare-t-il au doctorat, et dans ta promo, beaucoup continuent-ils en thèse ?', '{}'),
  ('master.4.1', 'master', 'Insertion et ouverture', 4, 1, true, 'Sur quels postes et dans quels secteurs les diplômés de ta promo ont-ils trouvé du travail ?', '{employment}'),
  ('master.4.2', 'master', 'Insertion et ouverture', 4, 2, false, 'Des professionnels extérieurs interviennent-ils régulièrement dans les cours ?', '{}'),
  ('master.4.3', 'master', 'Insertion et ouverture', 4, 3, false, 'Peut-on faire un semestre d’échange à l’étranger, ou une année de césure entre le M1 et le M2 ?', '{}'),
  ('ingenieur.1.1', 'ingenieur', 'Admission et rythme', 1, 1, true, 'Par quelles voies la plupart de ta promo est-elle entrée (concours après prépa, prépa intégrée, admission sur titre après L2, L3 ou BUT) ?', '{}'),
  ('ingenieur.1.2', 'ingenieur', 'Admission et rythme', 1, 2, false, 'À quoi ressemble une semaine type (heures de début et de fin, demi-journée libre pour le sport ou les associations, cours le samedi) ?', '{}'),
  ('ingenieur.1.3', 'ingenieur', 'Admission et rythme', 1, 3, false, 'L’appel est-il fait en cours magistral et en TD ou TP, ou la présence est-elle libre ?', '{}'),
  ('ingenieur.1.4', 'ingenieur', 'Admission et rythme', 1, 4, false, 'Quel niveau de langue (TOEIC, TOEFL, IELTS) faut-il atteindre pour obtenir le diplôme ?', '{}'),
  ('ingenieur.2.1', 'ingenieur', 'Coût et financement', 2, 1, true, 'Combien coûte vraiment une année (frais de scolarité hors CVEC, frais de rentrée : BDE, matériel, voyages) ?', '{}'),
  ('ingenieur.2.2', 'ingenieur', 'Coût et financement', 2, 2, false, 'L’école propose-t-elle l’apprentissage ou le contrat de professionnalisation, et à partir de quelle année ?', '{apprenticeship}'),
  ('ingenieur.2.3', 'ingenieur', 'Coût et financement', 2, 3, false, 'Combien de temps durent les stages obligatoires chaque année (1A, 2A, 3A), et quelle gratification touchent les étudiants ?', '{}'),
  ('ingenieur.2.4', 'ingenieur', 'Coût et financement', 2, 4, false, 'L’école a-t-elle des aides financières internes (bourses, exonérations) ?', '{}'),
  ('ingenieur.3.1', 'ingenieur', 'Ouverture et débouchés', 3, 1, true, 'Une mobilité à l’étranger (semestre d’échange ou stage) est-elle obligatoire, et quelles destinations sont les plus accessibles ?', '{}'),
  ('ingenieur.3.2', 'ingenieur', 'Ouverture et débouchés', 3, 2, false, 'L’année de césure est-elle facilement accordée entre la 2e et la 3e année ?', '{}'),
  ('ingenieur.3.3', 'ingenieur', 'Ouverture et débouchés', 3, 3, false, 'Quels doubles diplômes sont accessibles (école de commerce, université, autre école d’ingénieurs, à l’étranger) ?', '{}'),
  ('ingenieur.3.4', 'ingenieur', 'Ouverture et débouchés', 3, 4, false, 'Dans ta promo, vers quels secteurs et quels employeurs partent les diplômés (grands groupes, conseil, startups, laboratoires) ?', '{}'),
  ('commerce.1.1', 'commerce', 'Coût et financement', 1, 1, true, 'Combien coûtent précisément les frais de scolarité chaque année, et quels frais s’ajoutent (séminaires, cotisations) ?', '{}'),
  ('commerce.1.2', 'commerce', 'Coût et financement', 1, 2, false, 'À partir de quelle année peut-on passer en alternance (frais payés par l’entreprise) ?', '{}'),
  ('commerce.1.3', 'commerce', 'Coût et financement', 1, 3, false, 'Quelles bourses internes, exonérations ou prêts partenaires l’école propose-t-elle aux boursiers ?', '{}'),
  ('commerce.1.4', 'commerce', 'Coût et financement', 1, 4, false, 'Peut-on financer une partie de ses études par des missions de la Junior-Entreprise ?', '{}'),
  ('commerce.2.1', 'commerce', 'Rythme et pédagogie', 2, 1, true, 'Combien d’heures de cours par semaine, et quels créneaux restent libres pour les associations ?', '{}'),
  ('commerce.2.2', 'commerce', 'Rythme et pédagogie', 2, 2, false, 'Quelle part des cours est en anglais dès la première année ?', '{}'),
  ('commerce.2.3', 'commerce', 'Rythme et pédagogie', 2, 3, false, 'Comment marchent les évaluations (contrôle continu, travaux de groupe, partiels) et la gestion des absences ?', '{}'),
  ('commerce.3.1', 'commerce', 'International et stages', 3, 1, true, 'Combien de temps à l’étranger est obligatoire pour obtenir le diplôme (échange, campus à l’étranger, stage) ?', '{}'),
  ('commerce.3.2', 'commerce', 'International et stages', 3, 2, false, 'Comment sont attribuées les universités partenaires (moyenne, TOEFL ou IELTS, entretien) ?', '{}'),
  ('commerce.3.3', 'commerce', 'International et stages', 3, 3, false, 'Combien durent les stages chaque année, et l’année de césure est-elle courante ?', '{}'),
  ('commerce.3.4', 'commerce', 'International et stages', 3, 4, false, 'Quels doubles diplômes sont accessibles (ingénieur, droit, sciences politiques, université étrangère) ?', '{}'),
  ('commerce.4.1', 'commerce', 'Vie associative et réseau', 4, 1, true, 'Comment entre-t-on dans les associations (entretiens, campagnes BDE ou BDS) ?', '{}'),
  ('commerce.4.2', 'commerce', 'Vie associative et réseau', 4, 2, false, 'Quel budget faut-il prévoir par an pour les événements étudiants (WEI, ski, galas) ?', '{}'),
  ('commerce.4.3', 'commerce', 'Vie associative et réseau', 4, 3, false, 'Comment le Career Center aide-t-il à trouver ses stages ?', '{}'),
  ('commerce.4.4', 'commerce', 'Vie associative et réseau', 4, 4, false, 'Dans ta promo, vers quels métiers et quels secteurs partent les diplômés (audit, finance, marketing, conseil, entrepreneuriat) ?', '{}'),
  ('iep.1.1', 'iep', 'Admission et frais', 1, 1, true, 'Par quelles voies êtes-vous entrés (concours commun, concours propre, admission en master), et combien êtes-vous dans la promo ?', '{}'),
  ('iep.1.2', 'iep', 'Admission et frais', 1, 2, false, 'Comment fonctionnent les droits d’inscription calculés selon les revenus du foyer ?', '{}'),
  ('iep.2.1', 'iep', 'Organisation des études', 2, 1, true, 'Comment se répartissent cours magistraux et conférences de méthode dans la semaine ?', '{}'),
  ('iep.2.2', 'iep', 'Organisation des études', 2, 2, false, 'Quelle charge de travail demandent les conférences de méthode (exposés, fiches de lecture, galops d’essai) ?', '{}'),
  ('iep.2.3', 'iep', 'Organisation des études', 2, 3, false, 'Quelles langues sont enseignées (LV1, LV2, langues rares), et quel niveau est attendu ?', '{}'),
  ('iep.2.4', 'iep', 'Organisation des études', 2, 4, false, 'Le premier cycle reste-t-il pluridisciplinaire pendant deux ans, ou peut-on se spécialiser dès la 2e année ?', '{}'),
  ('iep.3.1', 'iep', '3e année à l’étranger et masters', 3, 1, true, 'Comment s’organise la 3e année obligatoire à l’étranger (année en université partenaire, ou année mixte stage et études) ?', '{}'),
  ('iep.3.2', 'iep', '3e année à l’étranger et masters', 3, 2, false, 'Sur quels critères sont attribués les vœux d’universités partenaires ?', '{}'),
  ('iep.3.3', 'iep', '3e année à l’étranger et masters', 3, 3, false, 'Quelles spécialisations de master l’école propose-t-elle en 4e et 5e année ?', '{}'),
  ('iep.3.4', 'iep', '3e année à l’étranger et masters', 3, 4, false, 'Quels doubles diplômes ou partenariats existent (autres IEP, journalisme, droit, commerce) ?', '{}'),
  ('iep.4.1', 'iep', 'Vie associative et débouchés', 4, 1, true, 'Quelles associations structurent la vie de l’école (éloquence, simulation de l’ONU, médias étudiants, sport) ?', '{}'),
  ('iep.4.2', 'iep', 'Vie associative et débouchés', 4, 2, false, 'L’école prépare-t-elle aux concours de la haute fonction publique (INSP, magistrature) ?', '{}'),
  ('iep.4.3', 'iep', 'Vie associative et débouchés', 4, 3, false, 'Quel accompagnement existe pour trouver ses stages de 3e et de 5e année ?', '{}'),
  ('iep.4.4', 'iep', 'Vie associative et débouchés', 4, 4, false, 'Dans ta promo, vers quels secteurs partent les diplômés (public, conseil, relations internationales, privé) ?', '{}'),
  ('art.1.1', 'art', 'Ateliers et équipements', 1, 1, true, 'À quelles heures peut-on accéder aux ateliers et aux salles de maquettes (tard le soir, le week-end) ?', '{}'),
  ('art.1.2', 'art', 'Ateliers et équipements', 1, 2, false, 'Quels équipements sont à disposition (imprimantes 3D, découpe laser, ateliers bois et métal, studios photo) ?', '{}'),
  ('art.1.3', 'art', 'Ateliers et équipements', 1, 3, false, 'Vaut-il mieux habiter tout près de l’école pour transporter maquettes et cartons à dessin ?', '{}'),
  ('art.2.1', 'art', 'Rythme, projets et jurys', 2, 1, true, 'Combien de travail personnel faut-il en dehors des ateliers, surtout avant les rendus ?', '{}'),
  ('art.2.2', 'art', 'Rythme, projets et jurys', 2, 2, false, 'Comment se répartissent cours théoriques et heures d’atelier ou de projet ?', '{}'),
  ('art.2.3', 'art', 'Rythme, projets et jurys', 2, 3, false, 'À quelle fréquence ont lieu les rendus et les soutenances devant un jury ?', '{}'),
  ('art.2.4', 'art', 'Rythme, projets et jurys', 2, 4, false, 'Les enseignants sont-ils disponibles pour les corrections de projets ?', '{}'),
  ('art.3.1', 'art', 'Budget et matériel', 3, 1, true, 'Quel budget faut-il vraiment prévoir pour les fournitures, les matériaux de maquette et les impressions grand format ?', '{}'),
  ('art.3.2', 'art', 'Budget et matériel', 3, 2, false, 'Quels sont les frais d’inscription par an ?', '{}'),
  ('art.3.3', 'art', 'Budget et matériel', 3, 3, false, 'L’école propose-t-elle des aides ou des achats groupés pour le matériel ?', '{}'),
  ('art.3.4', 'art', 'Budget et matériel', 3, 4, false, 'Peut-on travailler à l’école (moniteur d’atelier, bibliothèque, médiation) ?', '{}'),
  ('art.4.1', 'art', 'Stages, mobilité et débouchés', 4, 1, true, 'Comment l’école aide-t-elle à constituer son portfolio et à trouver son premier poste ou sa première agence ?', '{}'),
  ('art.4.2', 'art', 'Stages, mobilité et débouchés', 4, 2, false, 'Quels stages obligatoires jalonnent le cursus (chantier, première pratique en agence ou en studio), et pour quelle durée ?', '{}'),
  ('art.4.3', 'art', 'Stages, mobilité et débouchés', 4, 3, false, 'Quelles destinations d’échange sont accessibles, et en quelle année ?', '{}'),
  ('art.4.4', 'art', 'Stages, mobilité et débouchés', 4, 4, false, 'Existe-t-il des doubles cursus (architecte-ingénieur) ou des passerelles vers d’autres écoles ?', '{}'),
  ('paramedical.1.1', 'paramedical', 'Institut et mobilité', 1, 1, true, 'Faut-il le permis et une voiture pour aller sur les lieux de stage de la région ?', '{}'),
  ('paramedical.1.2', 'paramedical', 'Institut et mobilité', 1, 2, false, 'L’institut est-il rattaché à un hôpital ou installé sur un campus universitaire ?', '{}'),
  ('paramedical.1.3', 'paramedical', 'Institut et mobilité', 1, 3, false, 'Les étudiants ont-ils accès au self de l’hôpital à tarif étudiant ?', '{}'),
  ('paramedical.2.1', 'paramedical', 'Cours et stages', 2, 1, true, 'Quel est le rythme entre semaines de cours et semaines de stage sur l’année ?', '{}'),
  ('paramedical.2.2', 'paramedical', 'Cours et stages', 2, 2, false, 'Les stages sont-ils attribués par l’institut, ou peut-on choisir son secteur ?', '{}'),
  ('paramedical.2.3', 'paramedical', 'Cours et stages', 2, 3, false, 'Quels sont les horaires en stage (matin, après-midi, nuits, week-ends), et les tuteurs encadrent-ils vraiment ?', '{}'),
  ('paramedical.2.4', 'paramedical', 'Cours et stages', 2, 4, false, 'Comment se passent l’analyse de pratique et le suivi au retour de stage ?', '{}'),
  ('paramedical.3.1', 'paramedical', 'Évaluations et charge de travail', 3, 1, true, 'Combien de travail personnel faut-il le soir, en période de cours et pendant les stages ?', '{}'),
  ('paramedical.3.2', 'paramedical', 'Évaluations et charge de travail', 3, 2, false, 'Combien d’heures de cours par semaine, et la présence est-elle obligatoire partout ?', '{}'),
  ('paramedical.3.3', 'paramedical', 'Évaluations et charge de travail', 3, 3, false, 'Comment se passent les évaluations (partiels, simulations, validation des compétences en stage) ?', '{}'),
  ('paramedical.3.4', 'paramedical', 'Évaluations et charge de travail', 3, 4, false, 'Comment marchent les rattrapages d’une unité ou d’une compétence non validée ?', '{}'),
  ('paramedical.4.1', 'paramedical', 'Coût, indemnités et après le diplôme', 4, 1, true, 'Quels sont les frais de scolarité, et quelles aides existent (bourse sanitaire et sociale de la Région, contrat d’engagement) ?', '{}'),
  ('paramedical.4.2', 'paramedical', 'Coût, indemnités et après le diplôme', 4, 2, false, 'Combien touche-t-on en stage, et les frais kilométriques sont-ils remboursés ?', '{}'),
  ('paramedical.4.3', 'paramedical', 'Coût, indemnités et après le diplôme', 4, 3, false, 'Quel budget faut-il prévoir à la rentrée pour les tenues et le matériel ?', '{}'),
  ('paramedical.4.4', 'paramedical', 'Coût, indemnités et après le diplôme', 4, 4, false, 'Quelles spécialisations ou poursuites d’études sont possibles après le diplôme d’État ?', '{}'),
  ('autres.1.1', 'autres', 'Admission et rythme', 1, 1, true, 'Comment as-tu été admis (dossier, entretien, concours), et qu’est-ce qui a compté ?', '{}'),
  ('autres.1.2', 'autres', 'Admission et rythme', 1, 2, false, 'À quoi ressemble une semaine type, et combien de travail personnel faut-il ?', '{}'),
  ('autres.1.3', 'autres', 'Admission et rythme', 1, 3, false, 'L’appel est-il fait, et la présence est-elle obligatoire ?', '{}'),
  ('autres.2.1', 'autres', 'Coût et financement', 2, 1, true, 'Combien coûte vraiment une année (frais de scolarité, frais annexes, matériel) ?', '{}'),
  ('autres.2.2', 'autres', 'Coût et financement', 2, 2, false, 'La formation se fait-elle en alternance, et avec quel rythme ?', '{apprenticeship}'),
  ('autres.2.3', 'autres', 'Coût et financement', 2, 3, false, 'Combien durent les stages, et quelle gratification touchent les étudiants ?', '{}'),
  ('autres.3.1', 'autres', 'Après la formation', 3, 1, true, 'Dans ta promo, que font les diplômés juste après (emploi, poursuite d’études) ?', '{}'),
  ('autres.3.2', 'autres', 'Après la formation', 3, 2, false, 'Le diplôme est-il reconnu par l’État (diplôme national, titre RNCP, visa), et cela a-t-il compté pour la suite ?', '{}'),
  ('autres.3.3', 'autres', 'Après la formation', 3, 3, false, 'L’équipe aide-t-elle à trouver un stage ou un emploi ?', '{}');

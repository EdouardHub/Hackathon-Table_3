# Rôle : social (comptes, vérification, espace social, modération)

- **Responsable** : Nassim (@NassimTahri) · **Préfixe** : SOC
- **Dossiers possédés** : `web/src/features/social/`, `web/src/app/(social)/`, `web/src/app/api/social/`, migrations `supabase/migrations/*_social_*` (y compris les politiques RLS)
- **Autre responsabilité** : animateur des points d'équipe, tient `docs/commun/03-PLANNING.md`
- **Renfort désigné** : front (@Milyanvk)
- **Dernière mise à jour** : 28/11 01h, heure réelle de la machine (session 3, en cours). *Les horaires des entrées antérieures au 27/11 21h45 avaient environ 2 h d'avance.*

*Seul le responsable modifie ce fichier. Les autres le lisent ; leurs questions vont dans leur propre fichier, adressées `→ social`.*

## Mission
Construire la partie sociale qui fait la valeur ajoutée de l'application : des échanges et des retours d'étudiants **vérifiés**, indépendants des établissements, et sûrs pour des lycéens.

## Périmètre
**Je fais** : comptes (Supabase Auth), profils et affiliations, vérification du statut étudiant, avis structurés, onglet Social (FAQ, Questions-Réponses, Canal), signalement et modération, règles d'accès (RLS), âge minimum et RGPD, interface de la partie sociale, contenu de démo marqué comme tel.
**Je ne fais pas** : le référentiel des établissements (data), la recommandation (reco), les pages communes et le design (front). La page établissement est à front ; j'y fournis des composants.

Conception détaillée : [social/conception.md](social/conception.md) · Propositions de contrats : [social/contrats-proposition.md](social/contrats-proposition.md)

## Je fournis
| Contrat | À qui | Pour quand | Statut |
|---|---|---|---|
| C6 Utilisateur, profil, statut vérifié (`getCurrentUser`, `getBadge`), v2 avatar | front, reco | J1 | v1 implémentée ; v2 (avatar) : PR #91 ; contrat écrit dans 02-CONTRATS : PR #98, relecture de front |
| C7 Composants et pages (`<LoginButton>`, `<VerifiedBadge>`, `<SocialLink>`, `<ReviewsSummary>`, `<ReviewsList>`, `/social/[institutionId]`) | front | J1 | implémenté (avis : PR #64) ; contrat : PR #98 |
| C8 Avis agrégés (`review_aggregates`, `review_count()`) | reco, front | J2 | implémenté dans la PR #64 ; contrat : PR #98, relecture de reco |

## J'ai besoin de
| De qui | Quoi | Pour quand | Statut |
|---|---|---|---|
| data | C1 et C2 : identifiants stables des établissements et des formations, `parent_id` | point 0 | proposé par data, me convient |
| data | C4 : `institution_for_email(email)` et domaines de la démo, dont celui des adresses ENSAI de l'équipe | J1 | proposé par data, me convient |
| front | Onglets École, Formations et Social sur la fiche établissement (Q-SOC-01) | point 0 | fait par front (PR #16) |
| front | Remplacer le lien « Se connecter » de `SiteHeader` par `<LoginButton />` (Q-SOC-04) | J1 | fait par front (27/11 20h30) |
| équipe | Accès sans connexion (Q-SOC-03) | point 0 | décidé (D-EQ-05) |
| data | Q-SOC-08 : retirer 4 domaines qui ne sont pas des établissements ; ajouter les domaines étudiants (`audience = 'students'`) | J2 | fait par data (PR #100, 27/11 23h49) |
| front | Q-SOC-07 : `<ReviewsSummary>` et `<ReviewsList>` sur l'onglet École, page `/social/[institutionId]/avis` dans C9 | J2 | fait par front (PR #106) |
| data | Relecture des migrations des PR #103, #105, #109, #111 (CODEOWNERS) | J3 | fait (Edouard, 28/11 00h45), 2 points à trancher (T-SOC-22) |

## État
**Fait** : cadrage du rôle ; conception de l'espace social ; propositions C6, C7 et C8 ; branche `social/connexion-profil` : migration `profiles` (RLS, 17 ans minimum, vue `public_profiles`), pages `/connexion` et `/profil`, route `/auth/confirm`, `getCurrentUser` et `<LoginButton>` exportés. Lint, typage et build (Webpack) passent en local.
Branche `social/verification-qr` (empilée sur la précédente) : migration `affiliations` (vérification automatique par le domaine de l'adresse de connexion, maison mère et composantes comprises), fonctions `is_verified_for` et `badges_for` ; migration `questions` + `answers` (RLS : tout membre pose, seul un vérifié répond ; temps réel) ; pages `/social/[institutionId]` et `/social/[institutionId]/questions/[questionId]` (réponses en direct, lecture limitée sans compte) ; `<VerifiedBadge>`, `<SocialLink>`, `getBadge` exportés. Les 3 migrations ont été essayées sur la base dev dans une transaction annulée : 20 scénarios sur 20 passent (âge, pseudo, vérification, droit de réponse, confidentialité).
PR #20 et #27 fusionnées ; les 3 migrations social sont **appliquées sur la base dev** (27/11 19h).
Session 2 (27/11 20h-23h) : e-mails débloqués (SMTP Brevo, liens `token_hash`, voir E-mails) ; **contenu de démo sur la base dev** (PR #92 fusionnée, `web/src/features/social/demo/demo.sql`) ; avatars (PR #91), badge réservé aux adresses étudiantes (PR #95), contenu des comptes de démo marqué automatiquement (PR #97), contrats C6 à C8 écrits (PR #98).
Session 3 (27/11 23h50 → 28/11) : PR #64, #91, #97 et #95 fusionnées, leurs 4 migrations **appliquées sur dev** et `demo.sql` relancé (5 avis de démo, moyennes de Rennes affichées). Toute la partie sociale demandée par Nassim est codée, en 4 PR empilées.
**En cours** : rien d'entamé. #103, #105, #109, #111 et #98 fusionnées (28/11 00h40-00h58), migrations appliquées sur dev. Reste : trancher les 2 points d'Edouard (T-SOC-22), ses remarques non bloquantes (T-SOC-23), tester à la main (T-SOC-24).
**Après chaque fusion** (depuis la racine, `set -a; . supabase/.env.local; set +a`) : `npx supabase db push --db-url "$SUPABASE_DB_URL" --dry-run`, puis avec `--yes`, **tout de suite** (les pages lisent les nouvelles colonnes dès que le code est sur `main`). Modérateurs : `psql "$SUPABASE_DB_URL" -f web/src/features/social/demo/moderateurs.sql`, puis vérifier la liste affichée (choix par pseudo : sur une base neuve, un inconnu qui prendrait un de nos pseudos deviendrait modérateur).
**État de la base dev** (28/11 01h) : toutes les migrations social appliquées (`profiles`, `affiliations`, `questions`, `reviews`, avatars, badge étudiant, marquage démo, Canal, likes, modération, messages). Modérateurs : Edouard_vrn, milyan.vk, Nassim, theauclt. **Contenu de démo chargé** : 9 comptes `*.demo@example.com` (Léa `Lea.L3` candidate, vérifiée à Rennes 2 ; Hugo `Hugo_SDSE` vérifié M1 à l'Université de Rennes ; 4 autres vérifiés ; 3 candidats), 3 questions répondues et 5 avis sur `uai-0353074b`, avatars. Mot de passe des comptes de démo : `SOCIAL_DEMO_PASSWORD` dans `supabase/.env.local` (Mac de Nassim, ignoré par Git). Comptes réels : Nassim, Edouard, Milyan, Théau.
**E-mails** : SMTP Brevo branché sur Supabase (27/11 21h), expéditeur « What'Sup » `whatsup.corporate@gmail.com`, limite relevée. Les liens des e-mails mènent directement à `/auth/confirm` avec un `token_hash` : la messagerie ENSAI clique chaque lien à la réception, ce qui consommait les anciens liens. Réglages, modèles et diagnostic : [social/emails.md](social/emails.md). Testé de bout en bout (Edouard, 21h39).
**À ne pas oublier** : le lien d'un e-mail s'ouvre sur l'ordinateur qui fait tourner l'appli (il pointe vers `localhost:3000`), dans n'importe quel navigateur. Les adresses étudiantes de l'ENSAI sont en `@eleve.ensai.fr` (déjà reconnues par `institution_for_email`, testé le 27/11). Lancer l'appli avec `npm run dev` (Turbopack) : Webpack ne génère pas les styles Tailwind dans ce projet. Après un changement de branche ou un `npm ci`, supprimer `web/.next` avant de relancer.
**Bloqué** : —

## Prochaines tâches
P0, avant J1 (ven. 18 h) :
- [x] T-SOC-01 · Lancer `demarrage` (entretien de cadrage)
- [ ] T-SOC-02 · Animer le point 0 (réunion contrats) dès que les 4 sont prêts (passage au local reporté dans 03-PLANNING le 27/11 à 16h)
- [x] T-SOC-03 · Après le point 0 : reporter C6, C7 et C8 dans 02-CONTRATS avec la skill `contrat` · Fait sans point 0, d'après ce qui est en place : PR #98 (relecture front et reco), D-SOC-01
- [x] T-SOC-04a · Migration `profiles` + RLS + contrôle d'âge (17 ans minimum), vue `public_profiles`
- [x] T-SOC-04b · Migration `affiliations` + vérification automatique à la création du profil
- [x] T-SOC-05 · Connexion par lien magique (`/connexion`, `/auth/confirm`), profil (`/profil`), `getCurrentUser`, `<LoginButton>` dans la vitrine (à tester de bout en bout une fois la migration appliquée)
- [x] T-SOC-05b · Connexion par mot de passe (demande de Nassim après le test réel) : un lien par e-mail à la première connexion (crée le compte, prouve l'adresse, vérifie l'étudiant), mot de passe choisi à la création du profil, puis connexion e-mail + mot de passe ; le lien sert aussi de « mot de passe oublié ». Section « Mot de passe » sur `/profil` pour les comptes créés sans.
- [x] T-SOC-06 · Vérification par domaine via `institution_for_email`, et `getBadge` / `<VerifiedBadge>`
- [x] T-SOC-07 · Q&R : migration `questions` + `answers`, page `/social/[institutionId]`, réponse officielle réservée aux vérifiés, `<SocialLink>`, réponses en temps réel (scène Léa et Hugo)
- [x] T-SOC-08 · Contenu de démo (`is_demo`) · **Fait** (PR #92, chargé sur dev ; les 5 avis et les avatars arrivent en relançant `demo.sql` après #64 et #91) : **la démo porte sur la recherche d'un master** (décision d'équipe, 27/11 18h30). Léa, en licence, est *candidate* pour un master ; Hugo, en M1 de ce master, est *vérifié* dans l'établissement. **Master retenu (proposé par data)** : `mm-1701347rrjgm`, Master mathématiques appliquées, statistique · Science des données (Université de Rennes, `uai-0353074b`, domaine `univ-rennes.fr`, taux d'accès 15,45 %). **Hugo est un compte de démo** (`is_demo`), vérifié à Rennes. 3 questions répondues tout de suite ; 5 avis quand la table `reviews` existera (T-SOC-09). Attention au badge : `short_name = 'UNIVRENNES'` (signalé à data dans la relecture de la PR #34). Bonne illustration des rôles relatifs : Léa est étudiante de sa licence mais candidate pour le master.
- [x] T-SOC-08b · Migrations social appliquées sur la base dev (27/11 19h)
- [ ] T-SOC-08c · Tester le parcours complet avec un vrai e-mail (connexion, profil, vérification, question, réponse en direct)

P1, avant J2 (sam. 0 h) :
- [x] T-SOC-09 · Avis : migration `reviews` (un avis par vérifié et par établissement, modifiable et supprimable), vue `review_aggregates` (C8, à partir de 3 avis) et `review_count`, page `/social/[institutionId]/avis`, `<ReviewsSummary>` et `<ReviewsList>` dans la vitrine (même rendu que la maquette de front)
- [x] T-SOC-09b · Suppression de ses propres réponses et de son avis (demande de Nassim) ; la suppression par un modérateur viendra avec T-SOC-11
- [x] T-SOC-08d · Après Brevo : envoyer un lien de test, puis laisser Milyan se connecter normalement (plus besoin de lien fabriqué ni de clé secrète) · Fait le 27/11 21h40 : Edouard connecté et vérifié ; Milyan doit redemander un lien
- [ ] T-SOC-12a · Répondre à Q-FRT-05 (verrous de l'accueil) et Q-FRT-08 (avatars, C6 v2) : réponses validées par Nassim le 27/11 20h, rédigées dans le message d'équipe du 27/11 23h (à poster dans le chat) ; à cocher quand Milyan les a notées
- [x] T-SOC-16 · Avatars (Q-FRT-08, C6 v2) : couleur + icône pour tous, photo pour les étudiants vérifiés majeurs (bucket `avatars`, 2 Mo), choix sur `/profil`, affichage dans `<LoginButton />`, les questions, les réponses et les avis
- [x] T-SOC-17 · Badge réservé aux adresses étudiantes là où on les connaît (D-SOC-01) : si un établissement a un domaine `audience = 'students'`, seul celui-ci vérifie · PR #95 (9/9) ; sans effet tant que data n'a pas répondu à Q-SOC-08
- [x] T-SOC-18 · Contenu écrit par un compte de démo marqué automatiquement (la démo est une vidéo tournée avec Léa et Hugo) · PR #97 (5/5)
- [x] T-SOC-19 · Après les fusions : migrations appliquées sur dev, `demo.sql` relancé, page des avis vérifiée (28/11 00h) ; test à la main (donner un avis, avatar, photo) à faire par Nassim
- [ ] T-SOC-20 · Vidéo de démo (J4, sam. ~14h, à partir de `main`) : relancer `demo.sql` juste avant ; Léa à gauche (navigateur), Hugo à droite (fenêtre privée) sur `/social/uai-0353074b` ; Léa pose sa question (idée : « Est-ce que le M1 est accessible avec une licence MIASHS ? »), Hugo répond, la réponse s'affiche en direct avec le badge
- [x] T-SOC-10 · « J'aime » : questions par tout membre (tri « Les plus aimées »), réponses et avis par les vérifiés de l'établissement · PR #105 (19/19), fusionnée
- [x] T-SOC-11 · Signalements avec motifs (dont « hors périmètre »), masquage automatique après 3 signalements, table `moderators`, page `/moderation` · PR #109 (21/21), fusionnée

P2, avant J3 (sam. 11 h) :
- [x] T-SOC-12 · Canal temps réel (Supabase Realtime) avec badges · PR #103 (17/17), fusionnée
- [x] T-SOC-13 · FAQ par épinglage des réponses, classée par thème · PR #109, fusionnée
- [ ] T-SOC-14 · Filtre par formation dans l'onglet Social
- [ ] T-SOC-15 · Parrainage et demande de vérification manuelle

- [x] T-SOC-21 · Messages privés (D-SOC-02) : candidat majeur → étudiant vérifié, sas d'acceptation, 2 demandes en attente, rien sous 18 ans · PR #111 (27/27), fusionnée
- [x] T-SOC-22 · Les 2 points d'Edouard, tranchés par Nassim : masquage automatique d'un avis ou d'une réponse par 3 étudiants vérifiés seulement (D-SOC-03) ; demande silencieuse à un étudiant vérifié mineur, dans le quota (D-SOC-04) · PR #130 (27/27)
- [x] T-SOC-23 · Remarques non bloquantes d'Edouard : temps réel des `UPDATE` (badge « Exemple », compteurs, demande acceptée) ; index `channel_messages (author_id, created_at)` ; colonnes préfixées dans les politiques des « j'aime » ; premier message d'une demande signalable par son destinataire ; domaine étudiant de la maison mère pour le badge, seulement sous un domaine général de la maison mère (#95 et correction d'Edouard sur la #130 : `@iut-rennes.univ-rennes.fr` ne vérifie plus, `@insa-rennes.fr` vérifie toujours) ; `demo.sql` en `etudiant.univ-rennes.fr` · PR des ajustements (19/19)
- [ ] T-SOC-24 · Test à la main sur dev : Canal à deux navigateurs, « j'aime », 3 signalements puis `/moderation`, FAQ, Léa → Hugo en privé
- [ ] T-SOC-25 · Cursus déclaré sur `/profil` (décision de Nassim, 28/11) : formation de son école (ou d'une composante), niveau (liste fixe) et promo, affichés dans le badge (Canal, réponses, avis) selon ses réglages, promo affichée par défaut ; `CurrentUser.affiliations` reçoit `level` et `promoYear` (C6 v2.1) · codé, PR en relecture (9/9)

## Choix techniques locaux
- **Affiliations plutôt que rôles** : le statut « vérifié » dépend de l'établissement consulté ; « candidat » = non affilié à cet espace.
- **Vérification** : `declared` → `email_verified` (domaine C4, composantes comprises via `parent_id`) → `sponsored` (P2) → `manual_pending` / `manual_verified` (P2, sans envoi de fichier). Seul le domaine est stocké, jamais l'adresse.
- **Un seul espace Social par établissement**, chaque contenu étant rattaché à une formation (ou à tout l'établissement), avec un filtre.
- **Onglet Social** : FAQ (réponses épinglées, 5 thèmes, aucun LLM), Questions-Réponses (votes, réponse officielle réservée aux vérifiés), Canal temps réel.
- **Avis** : le ressenti de l'élève sur 4 critères notés de 1 à 5 (Ambiance et entraide ; Pédagogie et disponibilité des profs ; Accompagnement et administration ; Organisation et cadre de vie), plus un commentaire court ; 5 = meilleur ressenti pour chaque critère ; un avis par vérifié et par établissement ; pas de moyenne sous 3 avis.
- **Non vérifié** (dont les lycéens) : il peut lire, poser des questions, voter et écrire dans le Canal, mais pas répondre officiellement ni donner d'avis.
- **Identité** : pseudonyme ; badge réglable (établissement toujours affiché, formation et niveau oui par défaut, promo non par défaut).
- **Âge** : date de naissance privée, 17 ans minimum, rien de privé sous 18 ans.
- **Modération** : motifs de signalement, masquage automatique à 3 signalements, modérateurs = l'équipe, via le tableau de bord Supabase jusqu'à P2.
- **Contenu de démo** : `is_demo = true` et marqueur « Exemple » partout. Tout ce qu'écrit un compte de démo est marqué par un déclencheur AFTER INSERT (les politiques d'insertion exigent `is_demo = false`, un BEFORE ferait échouer l'envoi).
- **Photo de profil** : réservée aux étudiants vérifiés **et majeurs** ; contrôlée par la base (déclencheur sur `avatar_path`) et par Storage (politique du bucket `avatars`). Envoi direct du navigateur vers Storage (les Server Actions sont limitées à 1 Mo).
- **Badge et personnel** : les domaines de C4 viennent des sites web ; si un établissement a un domaine `audience = 'students'`, seul celui-ci donne le badge (PR #95).

## Questions de cadrage (traitées par `demarrage`)
- [x] Vérification : e-mail universitaire seulement, ou un autre moyen ? · Réponse : e-mail, sinon statut déclaré ; parrainage ; vérification manuelle pour les rares cas sans parrain.
- [x] Que peut faire un non-vérifié ? · Réponse : un lycéen est considéré comme de confiance ; il accède à l'espace et pose des questions, mais ne répond pas.
- [x] Forme des échanges ? · Réponse : onglet École avec les avis (4 critères) ; onglet Social avec FAQ, Questions-Réponses et Canal (voir conception).
- [x] Messages privés ? · Réponse : dans un second temps ; le candidat initie, avec un sas et un quota.
- [x] Mineurs ? · Réponse : âge stocké, 17 ans minimum, restrictions sous 18 ans.
- [x] Modération ? · Réponse : valeurs par défaut retenues (motifs, masquage à 3 signalements, modérateurs = l'équipe).
- [x] Un canal par établissement ou par formation ? · Réponse : un espace par établissement, contenu rattaché à la formation.
- [x] Identité affichée ? · Réponse : pseudonyme, badge réglable.

## Questions aux autres
- [x] Q-SOC-01 → front · 27/11 16h · Fiche établissement : peux-tu prévoir trois onglets, École (présentation et `<ReviewsSummary>` + `<ReviewsList>`), Formations (menus déroulants par niveau pour les universités, C2) et Social (via `<SocialLink>` vers `/social/[institutionId]`), à la place du seul bouton « Parler aux étudiants » ? · Besoin pour : point 0 · Réponse : oui, fiche à 3 onglets livrée par front (PR #16, 27/11 17h), avis en maquette en attendant <ReviewsSummary>
- [x] Q-SOC-02 → reco · 27/11 16h · C8 (`review_aggregates` : 4 moyennes, nombre d'avis, rien sous 3 avis) te sert-il de critère de classement ? Les 4 moyennes (`avg_atmosphere`, `avg_teaching`, `avg_support`, `avg_campus`) sont des ressentis de 1 à 5, où 5 est toujours le meilleur · Besoin pour : J2 · Réponse : C8 affiché sur les résultats, pas utilisé dans le score pour J2, car les avis de démo sont fictifs (de reco, 27/11 16h15)
- [x] Q-SOC-03 → tous · 27/11 16h · Accès sans connexion : présentation de l'école, formations, avis (synthèse) et quelques Q&R lisibles ; il faut un compte pour lire la suite, pour le Canal, poser une question, voter, donner un avis. Ça vous va (notamment pour la page `/resultats` de reco, qui reste publique) ? · Besoin pour : point 0 · Réponse : décision d'équipe D-EQ-05 (27/11 17h) : ma proposition, plus `/resultats` réservé aux comptes
- [x] Q-SOC-04 → front · 27/11 17h30 · `<LoginButton />` est prêt dans `@/features/social` (composant serveur) : peux-tu l'utiliser dans `SiteHeader` à la place du lien « Se connecter », et faire pointer la modale « J'ai déjà un compte » vers `/connexion?suivant=<page actuelle>` ? · Besoin pour : J1 · Réponse : fait par front, « J'ai déjà un compte » mène à `/connexion?suivant=<page en cours>` (27/11 20h30)
- [x] Q-SOC-05 → data · 27/11 18h30 · Les composantes (IUT, UFR…) n'ont pas de `parent_id` : un étudiant vérifié par l'adresse de son université ne sera donc pas « vérifié » dans l'espace de sa composante. La démo portant sur un master, l'important est que l'établissement du master de la démo soit celui du domaine e-mail (ou relié par `parent_id`). Peux-tu le vérifier pour cet établissement, et renseigner `parent_id` des composantes si tu as le temps ? · Besoin pour : J2 · Réponse : réglé, 190/197 IUT et 457/471 UFR rattachés à leur université (de data, 27/11 17h45)
- [x] Q-SOC-06 → front · 27/11 19h45 · Turbopack n'arrivait pas à télécharger les polices Google (IPv6 défaillant : police de secours et compilations bloquées) · Réponse : déjà réglé par front, polices en `next/font/local` (PR #46)
- [x] Q-SOC-08 → data · 27/11 22h · Vérification par domaine : retirer `bit.ly`, `carcassonne-agglo.fr`, `chateauroux-metropole.fr`, `terre.defense.gouv.fr` ; ajouter les domaines étudiants (`audience = 'students'`) · Réponse : fait (PR #100, 27/11 23h49) : 4 domaines retirés, 89 domaines étudiants pour 85 établissements, trouvés par le DNS (enregistrements MX), dont `eleve.ensai.fr` et `etudiant.univ-rennes.fr`
- [x] Q-SOC-07 → front · 27/11 21h30 · Mettre `<ReviewsSummary>` et `<ReviewsList>` à la place de `AvisMaquette` sur l'onglet École, ajouter `/social/[institutionId]/avis` à C9 · Réponse : fait par front (PR #106, 28/11)
- [ ] Q-SOC-09 → front · 28/11 01h55 · Cursus déclaré (D-SOC-05 ; code PR #135, contrat C6 v2.1 PR #137) : un étudiant vérifié indique sur `/profil` sa formation, son niveau et sa promo. Ses badges deviennent « Étudiant vérifié · Université Rennes · Master … · M1 · Promo 2027 », et `CurrentUser.affiliations[]` expose `programId`, `level` et `promoYear`. Peux-tu (1) relire la #137, (2) vérifier que ces badges plus longs passent dans tes mises en page (onglet École avec `<ReviewsList>`, mobile), et (3) afficher un rappel « Complète ton cursus » vers `/profil` pour un étudiant vérifié qui n'a pas encore de formation (`affiliations.some((a) => a.status === "email_verified" && !a.programId)`) ? Proposition de social pour l'endroit : un bandeau discret sur l'accueil connecté ; à toi de choisir selon ta maquette · Besoin pour : J3 (sam. 11h)

## Journal
*(Le plus récent en haut.)*
- 28/11 01h45 · Cursus déclaré (T-SOC-25) : formation, niveau et promo sur `/profil`, garde-fous en base (formation de son établissement, niveau en liste fixe), migration essayée sur dev dans une transaction annulée (9/9). C6 v2.1 proposée (PR #137) ; requête à front (Q-SOC-09).
- 28/11 01h15 · Ajustements après la relecture d'Edouard (D-SOC-03 sur le masquage, maison mère pour le badge, demande de contact signalable, temps réel des mises à jour, index, politiques préfixées) : migration essayée sur dev dans une transaction annulée, 19/19. Reste le point sur l'âge (T-SOC-22).
- 28/11 01h · Edouard a approuvé #103, #105, #109, #111 ; Théau et Milyan ont approuvé #98. Fusion des cinq (rebasées sur `main`, #98 deux fois à cause de #93 et #77), les 4 migrations appliquées sur dev une par une, modérateurs chargés (Théau = `theauclt`). D-SOC-02 ajoutée dans la #111 (messages privés dans l'appli, annule la réponse « pas de messages privés » donnée à Q-FRT-05). Pages social rendues sans erreur sur `main`.
- 28/11 00h30 · Session 3. Fusion de #64, #91, #97, #95 ; leurs migrations appliquées sur dev, démo relancée. Nassim veut toute la partie sociale avant la fin : Canal (#103), « j'aime » (#105 : questions par tout membre, réponses et avis par les vérifiés), signalements, modération et FAQ (#109), messages privés avec demandes (#111). Chaque migration essayée sur dev dans une transaction annulée (17, 19, 21 et 27 scénarios, tous passés). Remarque d'Edouard sur la #64 (formation d'un avis dans son établissement) reprise dans la #105. Q-SOC-07 (front, #106) et Q-SOC-08 (data, #100) réglées.
- 27/11 23h05 · Fin de session 2. Contenu de démo chargé sur dev (PR #92 fusionnée). PR en relecture : #64 → #91 → #97 (pile), #95, #98. La démo sera une **vidéo** (pas de direct) : d'où T-SOC-18 (marquage automatique) et T-SOC-20. Message d'équipe rédigé (ce que chacun dit à son Claude) : Edouard relit les migrations et traite Q-SOC-08 dans son pipeline ; Milyan note Q-FRT-05/08, corrige le texte d'aide de l'avatar (« vérifiés majeurs »), intègre les avis après #64 et relit #98 ; Théau relit C8.
- 27/11 22h30 · Avatars (T-SOC-16, Q-FRT-08) : migration essayée sur la base dev dans une transaction annulée (23/24 ; le 24e, la suppression directe d'un fichier en SQL, est interdit par Supabase, qui passe par l'API Storage). Relecture de la vérification par domaine : mécanisme correct (adresse prouvée, correspondance stricte), mais liste tirée des sites web : personnel vérifié comme les étudiants et 4 domaines qui ne sont pas des établissements → Q-SOC-08 à data, T-SOC-17. Décisions de Nassim : photo réservée aux vérifiés majeurs ; badge réservé aux adresses étudiantes là où on les connaît.
- 27/11 21h45 (heure réelle) · **E-mails débloqués.** SMTP Brevo branché sur Supabase (expéditeur « What'Sup »). Cause des liens inutilisables trouvée dans le rapport d'envois de Brevo : la messagerie ENSAI clique chaque lien 4 à 14 s après la livraison, ce qui consommait les liens `{{ .ConfirmationURL }}` avant l'humain (comptes confirmés sans profil). Modèles « Confirm signup » et « Magic Link » passés en lien direct `{{ .RedirectTo }}&token_hash={{ .TokenHash }}&type=email`, que le filtre ne peut pas joindre ; plus besoin non plus d'ouvrir le lien dans le navigateur qui l'a demandé. Edouard connecté et vérifié ENSAI. Accord donné à front sur la PR #68 (sous-onglets Social). Réponses à Q-FRT-05 et Q-FRT-08 validées (propositions ci-dessous).
- 27/11 21h45 · Fin de session. Questions de front en attente de la décision de Nassim : **Q-FRT-05** (proposition : d'accord pour flouter le canal et les questions au-delà de 3 ; connexion et inscription sur `/connexion`, déjà fait ; pas de « messages privés » ni d'« ambassadeurs » montrés comme disponibles, puisqu'ils sont pour le pitch et que « étudiants vérifiés » colle mieux à notre argument d'indépendance ; le contenu de démo sera fourni en base, pas dans `lib/mock`) ; **Q-FRT-08** (proposition : d'accord pour les avatars couleur + icône pour tous et photo réservée aux vérifiés, photo facultative pour préserver l'anonymat du pseudo ; front le code en renfort, migration `*_social_avatars` relue par Nassim).
- 27/11 21h30 · Avis (T-SOC-09) et suppression de ses propres réponses et avis. Migration essayée sur la base dev dans une transaction annulée (18/18). Q-SOC-07 posée à front (intégrer les composants d'avis). Connexion par mot de passe fusionnée (#58).
- 27/11 20h40 · Limite d'envoi d'e-mails de Supabase atteinte (`over_email_send_rate_limit`) : il faut un SMTP perso (Brevo) et une limite plus haute ; la connexion par mot de passe (PR #58) réduit les envois à un seul par compte. Q-SOC-04 réglée par front.
- 27/11 20h30 · Test réel réussi (lien reçu, profil créé, vérifié ENSAI par `@eleve.ensai.fr`). Ajout de la connexion par mot de passe, le lien par e-mail ne servant plus qu'à la première connexion et au mot de passe oublié.
- 27/11 19h45 · Test réel : le lien de connexion arrive bien par e-mail et ouvre la session. L'enregistrement du profil tournait en boucle à cause de Turbopack, qui n'arrive pas à télécharger les polices Google (IPv6 défaillant), et non du code social. Front l'avait déjà réglé en parallèle (polices en `next/font/local`, PR #46). Texte d'aide de la date de naissance clarifié.
- 27/11 19h15 · PR #27 fusionnée après la correction demandée par data (`on delete set null`) ; migrations `affiliations` et `questions` appliquées sur dev. PR #34 (C1, C2, C4 v1) relue et approuvée. Démo : master `mm-1701347rrjgm` (Rennes), Hugo compte de démo. Appli lancée en local pour le test réel.
- 27/11 18h40 · PR #24 (C9) relue et approuvée ; paramètre de `/connexion` donné à front : `suivant` (chemin interne). Démo : recherche d'un master (T-SOC-08 et Q-SOC-05 mis à jour). Adresses ENSAI `@eleve.ensai.fr` : déjà reconnues.
- 27/11 18h30 · Code : affiliations et vérification automatique par domaine, badges contextuels, Q&R avec réponses en temps réel. Migrations essayées sur la base dev dans une transaction annulée (20/20). Connexion à la base vérifiée (`supabase/.env.local`), Redirect URLs Supabase vérifiées. Q-SOC-05 posée à data (`parent_id` des IUT).
- 27/11 17h30 · Code : migration `profiles`, connexion par lien magique, création du profil (pseudo, date de naissance, 17 ans minimum), `getCurrentUser`, `<LoginButton>`. Node installé sur le Mac de Nassim. Réponses reçues à Q-SOC-01 (front) et Q-SOC-02 (reco) ; Q-SOC-04 posée à front.
- 27/11 16h30 · Nouveaux critères d'avis, plus subjectifs : Ambiance et entraide, Pédagogie et disponibilité des profs, Accompagnement et administration, Organisation et cadre de vie (C8 mis à jour).
- 27/11 16h · 03-PLANNING : jalons en local sans Vercel (D-FRT-02), questions d'équipe sur le LLM et Vercel tranchées.
- 27/11 16h · Cadrage du rôle avec Nassim : conception de l'espace social, propositions C6, C7 et C8, alignées sur les propositions C1, C2 et C4 de data et sur les conventions de `web/`. Réponses proposées à Q-DAT-02 (oui aux deux) et à Q-FRT-04 (`/social/[institutionId]`, `getCurrentUser`).
- 27/11 12h · Mise en place du dépôt : CLAUDE.md, docs communes, fichiers de rôle, skills et hooks.

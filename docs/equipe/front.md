# Rôle : front (interface et intégration)

- **Responsable** : Milyan (@Milyanvk) · **Préfixe** : FRT
- **Dossiers possédés** : `web/` sauf les dossiers de reco et de social (voir CLAUDE.md), `.github/workflows/`, `README.md`
- **Autre responsabilité** : garde `main` (intégration, gel du code, vidéo du pitch)
- **Renfort de** : social
- **Dernière mise à jour** : 28/11 5h (fin de session 2 : plan de recadrage dans l'État, à lire en premier)

*Seul le responsable modifie ce fichier. Les autres le lisent ; leurs questions vont dans leur propre fichier, adressées `→ front`.*

## Mission
Faire l'application : le squelette, le design, les pages qui assemblent les briques des autres, et un produit qui marche pour n'importe quel élève, établissement ou formation du catalogue (produit d'abord, D-FRT-07). La vidéo du pitch est tournée sur ce produit, sans code écrit pour elle. Garder `main` toujours déployable.

## Périmètre
**Je fais** : squelette Next.js dans `web/`, clients Supabase, système de design, layout et navigation, pages communes (accueil, fiche établissement, puis recherche et comparateur après J2), CI (lint, typage, build), README, scénario et enregistrement de la vidéo de démo avec l'équipe, gel du code.
**Je ne fais pas** : la logique de reco, de social ou de data. J'intègre les composants qu'ils exposent.

## Je fournis
| Quoi | À qui | Pour quand | Statut |
|---|---|---|---|
| Squelette `web/` déployé, conventions de code | tous | J0 (le plus tôt possible : tout le monde en dépend) | fait (conventions dans `web/README.md`) ; pas de déploiement (D-FRT-02) |
| `web/src/components/ui/` (shadcn/ui), `web/src/lib/supabase/`, layout | tous | J0 | fait |
| Champs affichés sur la fiche établissement | data | point 0 | fait : couverts par C1/C2 v1, fiche branchée sur la base réelle |
| Place de la reco dans le parcours de démo | reco | point 0 | fait : accueil → `/orientation?niveau=` → `/resultats` → fiche (`?formation=`) |
| Système de design, emplacement du canal | tous | J0 | fait : `web/DESIGN.md` (couleurs, polices, menus, logo), onglet Social de la fiche |
| Pages qui accueillent les composants des autres | reco, social | J1 | fait : accueil, recherche, fiche (slots prêts pour les composants de social) |
| C9 · Pages, URL et paramètres (`web/src/lib/routes.ts`) | tous | J1 | v1 validée et fusionnée ; v2 (implémenté, `formation`, `bac`, `tri`, page des avis) en relecture : PR #39 (conflit réglé le 28/11 0h50, relecture de Nassim demandée) ; `/messages` et `/moderation` à ajouter après la #111 |
| Libellés des types de diplôme (C2 v1.2, Q-DAT-06) | data | avant le chargement de la #94 | fait (#104) : 3 spécialisations, type inconnu → « Autre diplôme » |
| Logo What'Sup (`components/marque/logo.tsx`, `public/marque/`) | tous | pitch | fait (D-FRT-06) |

## J'ai besoin de
| De qui | Quoi | Pour quand | Statut |
|---|---|---|---|
| data | C1, C2 (+ logos, photos, insertion) | J0 | reçu : C1 v1.1, C2 v1.1 implémentés, France entière + ONISEP + Mon Master, `institution_media` chargée (1 209 logos et photos, vérifiés sur la fiche) ; C2 v1.2 (#93 approuvée, données #94 à charger) |
| reco | C5, URL de la page résultats, vitrine `features/reco/index.ts` | J1 | reçu : `/orientation`, `/resultats` en place, liens vers la fiche avec `formation` (#55) |
| social | C6, C7, C8 | J1 | reçus et branchés : `<LoginButton />` (avatar, #91), `<SocialLink>`, `<ReviewsSummary>` + `<ReviewsList>` sur l'onglet École (#106) ; contrats écrits dans la #98 (approuvée par front) |

## État
**Fait** :
- squelette `web/` (Next 16, shadcn, Supabase), CI, `DESIGN.md`, polices locales, logo What'Sup (D-FRT-06), nom What'Sup (D-EQ-06) ;
- accueil « recherche d'abord » (domaines réels C3 ; stories, questions et parcours encore fictifs, marqués « Exemple ») ;
- `/recherche` sur la base réelle (pertinence pondérée D-FRT-05, tri, niveau actuel, intitulés harmonisés `lib/data/intitules.ts`) ; recherche en langage courant (« j'aime filmer » : mots d'intention ignorés, synonymes affichés, `lib/data/synonymes.ts`, #88) ;
- fiche `/etablissements/[id]` : en-tête (logo ou monogramme), onglet École (spécificités, photo, chiffres, **vrais avis vérifiés** #106), onglet Formations (par niveau, `?bac=`, `?formation=`, insertion des masters, spécialisations après un bac + 5 #104), onglet Social ; images hors Commons sans optimisation au lieu de planter (#88) ;
- bouton « Retour » sur toutes les pages sauf l'accueil (#89) ; règle commune des menus et des titres ; page de connexion refaite (#81) ;
- sous-onglets FAQ / Questions / Canal de social en onglets soulignés (#68, fusionnée le 28/11 0h50) ;
- produit d'abord (D-FRT-07) : `00-VISION.md` et le scénario de la vidéo (annexe) mis à jour.
- **niveau « Où en es-tu ? »** sur l'accueil et la recherche, « Tous les niveaux » par défaut, libellés d'état (Au lycée, En prépa, En licence, En master) (#136) ; « N autres formations à d'autres niveaux · Tout voir » dans la recherche (#151) ;
- **filtre par domaine fiable** (#144) : étiquettes ONISEP lues par intervalle sur `tag_id` (index), 8 pages à la fois avec 2 nouvelles tentatives, cache de 30 s si les domaines manquent, secours par mots-clés (`MOTS_CLES_DOMAINE`) ; vrais nombres par domaine sur l'accueil ;
- **tri « Plus sélectives / accessibles » aussi pour les établissements** (#153), avec le taux qui justifie le rang sur la carte ;
- **« Trouver une formation » avec une étoile** (signale la recommandation par LLM) sur tous les boutons vers le questionnaire ; haut de l'accueil centré, frise retirée (#164, choix de Milyan) ;
- formations proches `<SimilarFormations>` sur la fiche (#122) ; libellés des spécialisations C2 v1.2 (#104) ; vrais avis (#106) ; rappel « Compléter mon cursus » sur l'accueil pour un étudiant vérifié sans formation (#155, Q-SOC-09) ;
- skills perso installées (dans `~/.claude/skills`, pas dans le dépôt) : `impeccable` et `ui-ux-pro-max` ; critique impeccable du 28/11 : 23/40 (archive locale `web/.impeccable/`, ignorée par Git) ; maquettes PNG dans `docs/equipe/front/schemas/` (accueil, bouton de la reco, questionnaire).
**En cours** : rien d'entamé dans le code. PR ouvertes de front : #110 (profil en tableau de bord, relecture de Nassim), #138 (adresse étudiante à la connexion, relecture de Nassim), #118 (vision « produit d'abord », relecture), #39 (C9 v2, relecture de Nassim).
**Bloqué** : rien.

### Plan de recadrage (demande de Milyan, 28/11 5h) · à lire avant toute tâche
**Constat** : on s'est éparpillé ; à l'usage, ce n'est pas intuitif pour un étudiant. L'appli doit d'abord servir à ce pour quoi elle a été créée :
1. **la recommandation** (questionnaire « Trouver une formation » ✨ : `/orientation` puis `/resultats`, rôle reco) ;
2. **des classements non biaisés**, faits avec la recommandation et les **avis d'étudiants vérifiés** (aucune école ne paie pour être en haut) ;
3. **la partie sociale** : questions aux étudiants vérifiés, Canal, messages.
Tout le reste (stories, contenus « Exemple », gadgets) passe après ou disparaît.

**Ordre de travail proposé pour la prochaine session** (le faire valider par Milyan pendant `debut`) :
1. **Bugs vus par Milyan, connecté avec son compte ENSAI** :
   - a. l'accueil garde floutées les « questions qu'on n'ose pas poser » et le bouton « Échanger » des parcours, même connecté. Cause : `components/accueil/question-card.tsx` et `path-card.tsx` utilisent `LockedOverlay` / `useAuthModal` sans connaître la session (l'accueil est un composant client « visiteur »). Correctif : lire `getCurrentUser()` dans `app/page.tsx`, passer `connecte` à `<Accueil>`, ne plus flouter pour un membre, faire mener « Échanger » à `/messages` (compte majeur, Q-FRT-05 modifiée) ; mieux, remplacer ces contenus « Exemple » par de vraies questions de la base (social) ;
   - b. **le cursus (formation, niveau, promo) ne s'enregistre pas sur `/profil`** : code de social (`enregistrerCursus` dans `features/social/actions.ts`, `components/cursus-panel.tsx`). Les colonnes existent sur dev et `program_belongs_to` accepte une formation vide. Demander à Milyan le message affiché, puis à Nassim (migration `20261128022000_social_cursus.sql` appliquée ? politique `affiliations_update_own` ?).
2. **Profil sans défilement** (exigence de Milyan) : faire fusionner la **#110** par Nassim (carte à gauche, onglets Profil public · Mon cursus · Photo et avatar · Compte ; migration `20261128030000_social_profil_infos.sql`, `db push --dry-run` d'abord), puis tester connecté. Tant qu'elle n'est pas fusionnée, `/profil` reste la page linéaire de social.
3. **Questionnaire « Trouver une formation »** : appliquer la présentation **3 « Profil qui se remplit »** (choix de Milyan, `docs/equipe/front/schemas/questionnaire-3.png`) : à gauche le profil qui se construit au fil des réponses, à droite la question. Front code, **Théau relit** (fichiers de reco : `features/reco/components/orientation-wizard.tsx`, `orientation-steps.tsx`, `choice-group.tsx` ; ne pas toucher aux questions ni à la logique de `questionnaire.ts`).
4. **Accueil recentré sur les 3 piliers** : action principale « Trouver une formation » ✨ et la recherche ; montrer un vrai classement (reco + avis) et de vraies questions d'étudiants plutôt que des contenus fictifs ; retirer ou réduire ce qui reste en « Exemple ». Proposer d'abord des **PNG** (préférence durable de Milyan). Pas de frise (retirée à sa demande).
5. Ensuite seulement : suggestions de la barre de l'accueil sur le vrai catalogue (aujourd'hui 73 exemples inventés dans `lib/mock/accueil.ts`), h2 manquant dans la recherche (titres des cartes en h3 juste après le h1), nouvelle critique `/impeccable critique` pour comparer au 23/40.

**Pour reprendre** :
1. Q-FRT-10 répondue par Théau : avec `?niveau=licence`, reco proposera « Où en es-tu ? » limité à bac + 1, + 2, + 3 (L1/L2 → post-bac, L3 → master) ; rien à faire côté front.
2. La #111 de social (messages) est fusionnée : ajouter `/messages` et `/moderation` à `web/src/lib/routes.ts` et à C9 (#39) (T-FRT-21).
3. Piège : après un changement de branche ou de nom d'export, supprimer `web/.next` avant de relancer `npm run dev` (sinon « Lazy element type… undefined » ou styles figés) ; ne pas lancer `npm run build` pendant `npm run dev`.
4. Piège : le hook de garde bloque toute commande qui contient un envoi Git tant qu'on est sur `main`, même si la commande change de branche avant ; créer la branche dans une commande à part.
5. Une migration de social doit être horodatée après les dernières appliquées sur dev, sinon `db push` refuse (hors ordre).

## Prochaines tâches
- [x] T-FRT-01 · Lancer `demarrage` (entretien de cadrage)
- [x] T-FRT-02 · Squelette Next.js dans `web/` (`create-next-app` : TypeScript, Tailwind, ESLint, App Router, `src/`, alias `@/*`, npm), `npx shadcn init`, dossiers `app/(reco)/`, `app/(social)/`, fichiers vitrines vides `features/reco/index.ts` et `features/social/index.ts`, `web/.env.example`, pousser
- [x] T-FRT-03 · CI GitHub Actions (lint, `tsc --noEmit`, build), puis demander à Edouard de la rendre obligatoire sur `main`
- [x] T-FRT-04 · ~~Connecter Vercel~~ abandonné : pas de déploiement, démo en local (D-FRT-02)
- [x] T-FRT-05 · Fiche établissement `/etablissements/[id]` à 3 onglets (Q-SOC-01) : École (en bref, composantes, avis en maquette C8), Formations (groupées par diplôme, C2), Social (lien vers `/social/[id]`) ; lit Supabase si les tables de data existent, sinon la maquette (mêmes identifiants que la maquette de reco)
- [ ] T-FRT-06 · Scénario de la vidéo (annexe, D-FRT-07) : v2 écrite le 28/11 1h (Rennes, Léa et Hugo, avis, Canal en direct, « j'aime », message privé si #111) ; reste : qui joue Hugo, répétition à J3, tournage à J4
- [ ] T-FRT-07 · Sélecteur de langue (après J2)
- [x] T-FRT-08 · Page `/recherche` : filtres niveau et domaine, vues Formations et Établissements, état vide ; Supabase si les tables existent, sinon la maquette (domaines fictifs en attendant C3)
- [x] T-FRT-09 · Accueil visiteur « recherche d'abord » : niveaux, recherche avec suggestions, stories, domaines, questions, parcours, modale de compte (données fictives dans `web/src/lib/mock/accueil.ts`)
- [x] T-FRT-10 · `web/DESIGN.md` (système de design commun)
- [x] T-FRT-11 · Pages d'erreur globales (404, erreur inattendue) et README à jour (lancement local, pages)
- [x] T-FRT-12 · Brancher `<LoginButton />` et `getCurrentUser()` de social dans l'en-tête (dès qu'ils sont dans `@/features/social`)
- [x] T-FRT-13 · `<SocialLink>` branché sur la fiche ; `<ReviewsSummary>` et `<ReviewsList>` à la place de `AvisMaquette` (#106, maquette supprimée)
- [x] T-FRT-14 · Fiche et recherche vérifiées sur la base réelle (4 123 établissements, 14 252 formations) : la recherche lit tout le catalogue par pages de 1 000 (limite de Supabase) avec un cache de 10 min, et ne garde que les meilleurs résultats
- [ ] T-FRT-15 · Passe de finition de toute l'application avant J3, sur tout le catalogue et pas seulement le parcours de la vidéo (cas vides, sans compte, téléphone, accessibilité avec la skill web-design-guidelines, textes)
- [x] T-FRT-16 · Recherche : pertinence pondérée et tri visible (D-FRT-05), intitulés harmonisés
- [x] T-FRT-17 · Logo What'Sup partout (D-FRT-06) ; propositions dans `docs/equipe/front/schemas/`
- [ ] T-FRT-18 · Accueil : remplacer les stories, questions et parcours fictifs par du contenu de social, ou les garder marqués « Exemple » (stories : « on verra plus tard », décision de Milyan ; « message privé » des parcours : Nassim s'en charge, 28/11)
- [x] T-FRT-19 · Recherche en langage courant, fiche robuste aux images (#88), bouton « Retour » (#89), libellés des spécialisations C2 v1.2 (#104)
- [x] T-FRT-20 · Aspect du bouton : « Trouver une formation » avec une étoile (#164). Historique : bouton « Chercher une formation » (vers la reco) : propositions en PNG dans `docs/equipe/front/schemas/` (#119) ; Milyan garde le fond (le bouton mène toujours au questionnaire « se laisser guider »), seul l'aspect change
- [ ] T-FRT-21 · Après la #111 : en-tête vérifié (icône « Messages »), `/messages` et `/moderation` dans `routes.ts` et C9, et dans un menu si utile
- [x] T-FRT-23 · Formations proches sur la fiche : `<SimilarFormations>` de reco à la fin de l'onglet Formations quand une formation est mise en avant (C5 v1.3, #107 approuvée, #122)
- [ ] T-FRT-24 · Recadrage (voir « Plan de recadrage » dans l'État) : bugs de l'accueil connecté, questionnaire présentation 3, accueil centré sur reco + classements + social
- [ ] T-FRT-22 · Profil en tableau de bord + infos facultatives (PR #110, renfort de social) : tester connecté après la migration

## Choix techniques locaux
| Choix | Décision | Raison |
|---|---|---|
| Composants | shadcn/ui sur Tailwind, dans `web/src/components/ui/` | Rendu propre tout de suite, composants copiés dans le dépôt donc modifiables, même look pour les 4 rôles |
| Identité visuelle | Sobre et rassurant, neutres inspirés de la fiche Meta (design-md) ; une seule couleur forte : bleu ENSAI foncé `#1f72b8` pour le contraste AA, `#2d87cc` officiel en décor seulement ; boutons en pilule ; détails dans `web/DESIGN.md` ; ton simple ; titres en Bricolage Grotesque, texte en Atkinson Hyperlegible Next ; nom « What'Sup » (D-EQ-06) | Colle à l'argument « avis indépendants et vérifiés » ; police très lisible pour un public international |
| Écran | Ordinateur d'abord, mise en page adaptable au téléphone | La démo est une vidéo sur grand écran ; le mobile est peaufiné en dernier |
| Accueil | « Recherche d'abord » (D-FRT-03) : barre de recherche dominante, niveau Lycée/Prépa/Licence/Master qui adapte toute la page, lien « Je ne sais pas quoi chercher » vers `/orientation?niveau=` | Brief de Milyan du 27/11 16h |
| Parcours | Accueil (front) → Questionnaire `/orientation` (reco) → Résultats (page reco) → Fiche établissement (front) → bouton « Parler aux étudiants » → page canal (social) | Canal sur une page séparée : chacun garde sa page, frontière simple entre front et social |
| Langue | Français d'abord ; menu de choix de langue prévu après J2 | Le jury est francophone, mais le projet vise les étudiants du monde entier : garder les textes de l'interface regroupés pour faciliter la traduction |
| CI | lint + typage (`tsc --noEmit`) + build sur chaque PR | `main` reste déployable : une PR qui casse le site est refusée avant la fusion |
| Paquets | npm (un seul `package-lock.json`) | Déjà installé chez tous |
| Déploiement | Aucun : l'application tourne en local, la vidéo de démo est enregistrée en local (D-FRT-02) | Décidé par Milyan le 27/11 ; la clé LLM du SSP Cloud est personnelle (Q-REC-01) |
| Composants des autres rôles | Un fichier vitrine par rôle : `@/features/reco` et `@/features/social` ; front n'importe que depuis là | Reco et social réorganisent leur dossier sans casser les pages de front |
| Supabase | Clients navigateur et serveur via `@supabase/ssr` dans `web/src/lib/supabase/` | Méthode recommandée pour Next.js App Router |
| Cache Components | Désactivé (D-FRT-01) | Sinon `cookies()` hors `<Suspense>` casse la build : piège pour l'auth Supabase |
| Textes de l'interface | Regroupés dans `web/src/lib/textes/fr.ts`, lus via `t` | Prépare le sélecteur de langue (T-FRT-07) |
| Pitch | ~3 min, vidéo pré-enregistrée de l'application, commentée en direct | Aucun risque technique devant le jury ; le parcours doit être enregistrable proprement à J4 |

## Questions de cadrage (traitées par `demarrage`, noter la réponse puis cocher)
- [x] Bibliothèque de composants : shadcn/ui, autre chose ? · Réponse : shadcn/ui
- [x] Identité visuelle : nom du projet, couleurs, ton ; mobile d'abord ? · Réponse : sobre et rassurant, une couleur forte ; ordinateur d'abord, adaptable ; nom = question d'équipe
- [x] Pages du parcours de démo, et dans quel ordre ? · Réponse : Accueil → Résultats (reco) → Fiche établissement → page canal séparée (social) ; recherche et comparateur après J2
- [x] Langue de l'interface : français seul, ou français et anglais dès le départ ? · Réponse : français d'abord, sélecteur de langue plus tard
- [x] Vérifications obligatoires de la CI : lint, typage, build ? · Réponse : les trois
- [x] Convention pour que reco et social exposent leurs composants (chemins d'import, propriétés) ? · Réponse : un fichier vitrine `features/<rôle>/index.ts` par rôle
- [x] Pitch : slides, démo en direct, vidéo de secours ? · Réponse : ~3 min sur une vidéo pré-enregistrée de l'app, commentée en direct

## Questions aux autres
*(Format : `- [ ] Q-FRT-01 → data · 27/11 14h · question · Besoin pour : J0`)*
- [x] Q-FRT-01 → data · 27/11 14h · Les champs de la fiche établissement proposés dans `docs/equipe/front/contrats-proposition.md` (section data) te conviennent-ils, et à quelle heure l'échantillon C1/C2 sera-t-il disponible ? · Besoin pour : J0 · Réponse partielle (27/11 15h, fichier de data) : champs couverts par C1/C2 ; heure de l'échantillon encore inconnue · Réponse : échantillon puis France entière livrés (27/11)
- [x] Q-FRT-02 → data · 27/11 14h · Edouard, peux-tu installer l'application Vercel sur le dépôt (tu en es le propriétaire) ? Sur quel compte Vercel vit le projet ? Le dépôt est-il public ou privé ? · Besoin pour : J0 · Sans objet (27/11 15h) : pas de déploiement, D-FRT-02
- [x] Q-FRT-03 → reco · 27/11 14h · Quelle URL pour la page résultats, et comment l'accueil lui passe le texte de l'élève ? Proposition : `/resultats?q=<texte>`, et chaque résultat renvoie vers `/etablissements/[id]` · Besoin pour : point 0 · Réponse (Q-REC-06) : l'accueil mène au questionnaire `/orientation?projet=…`, puis `/resultats?profil=<encodé>`, chaque résultat renvoie vers `/etablissements/[id]`
- [x] Q-FRT-04 → social · 27/11 14h · Quelle URL pour la page canal (proposition : `/canal/[etablissementId]`) ? Quelle fonction pour lire l'utilisateur connecté (C6), pour le bouton « Se connecter » de l'en-tête ? · Besoin pour : point 0 · Réponse (Nassim, 27/11 16h10) : URL `/social/[institutionId]`, avec 3 sous-onglets FAQ, Q&R et Canal (au lieu de `/canal/…`) ; pour l'en-tête, `getCurrentUser()` et `<LoginButton />` exportés par `@/features/social`, prévus pour J1
- [x] Q-FRT-05 → social · 27/11 16h · L'accueil verrouille pour les visiteurs sans compte : canaux, messages privés, contact des ambassadeurs (visibles mais floutés, modale « Crée ton compte pour continuer »). D'accord ? Quelles URL pour la connexion et l'inscription (proposition : `/connexion`, et l'inscription enchaîne sur le questionnaire) ? Plus tard, pourras-tu fournir stories, questions de canaux et parcours d'ambassadeurs au format de `web/src/lib/mock/accueil.ts` ? · Besoin pour : J1 · Réponse : règle d'accès actée (D-EQ-05) ; connexion `/connexion?suivant=` (C9) ; contenu de l'accueil encore fictif (T-FRT-18) · Réponse complète de Nassim (journal de social, 27/11 21h45, notée le 28/11) : d'accord pour flouter le canal et les questions au-delà de 3 ; connexion et inscription sur `/connexion` (fait) ; ne pas présenter « messages privés » ni « ambassadeurs » comme disponibles (« étudiants vérifiés » colle mieux à l'indépendance ; Nassim corrige lui-même l'accueil) ; contenu de démo fourni en base, pas dans `lib/mock` · **Réponse modifiée par Nassim (28/11 0h45)** : sur l'accueil, les messages privés peuvent mener à la vraie page `/messages` pour un compte majeur (au lieu d'un contenu fictif), et une icône « Messages » apparaît dans l'en-tête à côté du pseudo (#111) ; Nassim s'en charge
- [x] Q-FRT-06 → reco · 27/11 16h · L'accueil devient « recherche d'abord » : le questionnaire s'ouvre par `/orientation?niveau=lycee|prepa|licence|master` (au lieu de `?projet=`). Peux-tu lire `niveau` pour pré-choisir le parcours (lycee/prepa/licence → post-bac, master → master) ? · Besoin pour : J1 · Réponse (reco, 27/11 16h15) : oui, fait ; lycee/prepa/licence → parcours post-bac, master → parcours master, `?projet=` reste accepté
- [x] Q-FRT-07 → tous · 27/11 16h · Règle d'accès proposée : sans compte, on explore, on cherche et on voit le résumé d'une formation ; avec compte seulement, le détail complet, les canaux, les messages privés et le contact des ambassadeurs. On valide au prochain point ? · Besoin pour : point de 18h · Réponse (équipe, 27/11 17h) : oui, et `/resultats` réservé aux comptes comme le souhaite reco (D-EQ-05)
- [x] Q-FRT-08 → social · 27/11 19h45 · Avatar des comptes (demande de Milyan) : avatar à choisir pour tous (couleur + icône ou initiale, composants `Avatar` et `AvatarPicker` prêts dans `web/src/components/profil/`), et vraie photo seulement pour les étudiants vérifiés. Proposition pour C6 v2 : colonnes `avatar_color`, `avatar_icon`, `avatar_path` dans `profiles` (exposées par `public_profiles`) ; bucket Storage `avatars` en lecture publique, écriture dans son propre dossier `<uid>/` réservée aux affiliations vérifiées, 2 Mo, JPEG/PNG/WebP ; photo signalable (T-SOC-11). D'accord, et front le code-t-il en renfort par-dessus ta PR #58, ou tu le fais ? · Besoin pour : J2 · Réponse (Milyan, 27/11 20h) : Nassim s'en charge lui-même · Réponse de Nassim (notée le 28/11) : fait par social dans la #91 (C6 v2), avatar couleur + icône pour tous, photo réservée aux étudiants vérifiés **et majeurs**, contrôlée par la base et par Storage ; ma #90 (doublon) fermée, les infos en plus viennent dans la #110
- [x] Q-FRT-10 → reco · 28/11 2h · Le niveau « Je suis en » de l'accueil (Lycée, Prépa, Licence, Master, et désormais « Tous » par défaut) est passé à `/orientation?niveau=`. Aujourd'hui `licence` mène au parcours post-bac, alors que la recherche, pour un étudiant en licence, montre les masters, licences pro et écoles d'ingénieur. Un étudiant en licence doit-il arriver sur le parcours master (proposition de front, la réorientation restant possible par « Je suis dans une autre situation ») ? Sans `niveau` (choix « Tous »), le questionnaire commence par « Où en es-tu ? » : c'est bien ça ? · Besoin pour : J3 · Réponse de Théau (28/11) : « Licence » couvre deux cas ; avec `?niveau=licence`, reco proposera « Où en es-tu ? » limité à bac + 1, + 2, + 3 (L1/L2 → post-bac, L3 → master), dans `questionnaire.ts` ; sans niveau, le questionnaire commence par « Où en es-tu ? » avec tous les niveaux
- [ ] Q-FRT-09 → social · 28/11 1h · Produit d'abord (D-FRT-07) : peux-tu ajuster `03-PLANNING.md` (critères de J2 à J4 : l'application marche sur tout le catalogue et dans les cas vides ; la vidéo est tournée sur ce produit, scénario en annexe) ? · Besoin pour : point de 9h

## Journal
*(Le plus récent en haut. Format : `- 27/11 16h · ce qui a été fait ou décidé`)*
- 28/11 5h · Recadrage demandé par Milyan (plan dans l'État) : l'appli sert d'abord la recommandation, les classements non biaisés (reco + avis) et le social. Frise retirée, accueil recentré, « Trouver une formation » ✨ (#164). #107 (C5 v1.3 et v1.4) et #137 (C6 v2.1) approuvées. Bugs relevés par Milyan : accueil flouté même connecté, cursus qui ne s'enregistre pas. Questionnaire : présentation 3 retenue, à coder (Théau relit).
- 28/11 4h · Tri des établissements (#153), rappel « Compléter mon cursus » (#155), #110 rebasée sur le cursus de social (onglet « Mon cursus », migration renommée 030000), badges longs vérifiés (3 lignes sur mobile, suggestion envoyée à Nassim).
- 28/11 2h30 · Critique impeccable (23/40, 2 sous-agents) ; P0 domaines (#144), « N autres formations » (#151), frise (#149, retirée ensuite), niveau « Où en es-tu ? » (#136), adresse étudiante à la connexion (#138, à relire).
- 28/11 1h30 · #107 de reco (C5 v1.3) approuvée et `<SimilarFormations>` branché sur l'onglet Formations (#122, 6 formations proches vérifiées sur le BUT Science des données). Spécialisations de data chargées : « mastère spécialisé » (313), « MSc », « ingénieur spécialisé » s'affichent sans erreur (serveur redémarré pour vider le cache de 10 min) ; doublons repérés (ex. ingénieur spécialisé du soudage, deux fois à Yutz), à signaler à data. Conflit de la #39 réglé une 2e fois (ligne C9 du tableau, après la #77). Scénario v3 : Léa en master (profil de reco.md), curseurs réels (pas de « proche de chez moi »), formations proches, `/messages`. Réponse à Q-FRT-05 modifiée par Nassim notée.
- 28/11 1h · Produit d'abord (D-FRT-07, choix de Milyan) : `00-VISION.md` (le parcours ne prime plus sur le reste, critères de réussite sur tout le catalogue), scénario de la vidéo passé en annexe et mis à jour (Rennes, Léa et Hugo, Canal en direct, « j'aime », message privé si #111), Q-FRT-09 à Nassim pour le planning. #68 fusionnée (CI relancée sur `main` à jour, approuvée par Nassim) ; conflit de la #39 réglé ; réponses de Nassim à Q-FRT-05 et Q-FRT-08 notées. Bouton « Chercher une formation » : Milyan veut des propositions en PNG (T-FRT-20).
- 28/11 0h40 · Point d'équipe publié en commentaire sur la #110 (avancées du profil, bandeau « Aperçu » tant que la migration n'est pas appliquée, ce que chaque rôle peut adapter).
- 28/11 0h30 · PR #110 : profil en tableau de bord (carte à gauche, onglets Profil public / Photo et avatar / Compte), 4 infos facultatives (niveau, ville, domaines, bio ; migration C6 v3 qui garde les colonnes d'avatar de la #91), `AvatarPanel` de social réutilisé. #90 fermée (doublon de la #91).
- 28/11 0h20 · #104 (libellés des spécialisations C2 v1.2, type inconnu → « Autre diplôme ») et #106 (vrais avis sur l'onglet École, maquette supprimée, `routes.avisEtablissement`) fusionnées ; #93 et #98 approuvées ; data prévenu sur la #94.
- 27/11 22h10 · Bouton « Retour » (#89) ; recherche en langage courant et fiche robuste aux images (#88) ; serveur de dev à relancer après #79 (config d'images périmée) ; #64 relue et approuvée.
- 27/11 21h30 · Fin de session 1 : tout est fusionné sur `main` ; État et « Pour reprendre » à jour. Deux heures du journal et celle de D-FRT-06 corrigées (elles étaient dans le futur).
- 27/11 21h25 · Logo B choisi par Milyan (D-FRT-06) : en-tête, icône d'onglet (`app/icon.svg`, l'icône Next.js retirée), icône iPhone, fichiers pour les slides dans `web/public/marque/`, règles dans `DESIGN.md`.
- 27/11 21h15 · Page de connexion refaite (PR #81, fusionnée sur décision de Milyan, Nassim prévenu). 6 propositions de logo en PNG dans `docs/equipe/front/schemas/` (A à F + planche), choix à faire par l'équipe.
- 27/11 21h20 · Logos et photos des établissements (C1 v1.1, `institution_media`) : logo dans l'en-tête de la fiche (monogramme en repli), photo dans « Spécificités » avec crédit « auteur · licence » lié à Commons, domaines Wikimedia autorisés pour `next/image`. Affichés dès que data charge la table (PR #72).
- 27/11 21h · Nom « What'Sup » partout (D-EQ-06). Intitulés harmonisés à l'affichage (`lib/data/intitules.ts` : majuscule, doublons et catégories Parcoursup retirés, option en précision). « Créer un compte » retiré (redondant avec la première connexion de /connexion), fenêtre de compte à un seul bouton. PR #71 et #72 de data (logos, photos) approuvées.
- 27/11 20h45 · « Créer un compte » dans l'en-tête (visiteur non connecté) et bouton principal « Créer mon compte » dans la fenêtre de compte, vers `/connexion?mode=inscription&suivant=…` (`routes.inscription`) ; social doit lire `mode=inscription` (petite PR proposée). Avis : `<ReviewsSummary>`/`<ReviewsList>` à brancher dès la fusion de la PR #64 de social (Q-SOC-07).
- 27/11 20h30 · Recherche : classement par pertinence pondérée et tri visible (D-FRT-05), « Niveau actuel ». « ENS » en prépa : l'ENS de Lyon en tête. À signaler à data : l'ENS Paris, Paris-Saclay et Rennes manquent.
- 27/11 20h15 · Règle commune des menus (choix de Milyan) : onglets soulignés pour les sections, pastilles à bordure pour les filtres (`components/navigation/onglets.tsx`), appliquée à la fiche et à la recherche ; titres gras partout par la règle globale de `globals.css` (corrige connexion, profil, onglet Social). Insertion des masters au format de data (C2 v1.1) : « en emploi salarié en France », « dont X % en emploi stable », « tous parcours de la mention ». Avatar laissé à social (Nassim s'en charge).
- 27/11 19h50 · Avatar : composants `Avatar` (photo, ou icône/initiale sur 8 couleurs AA) et `AvatarPicker` (champs `avatar_color`, `avatar_icon`) ; choix de Milyan : avatar pour tous, photo pour les vérifiés seulement, front code en renfort avec l'accord de social (Q-FRT-08). Connexion bloquée par la limite d'e-mails de Supabase : SMTP perso à configurer par social et data.
- 27/11 19h45 · Accueil et recherche sur la taxonomie C3 réelle : les 20 domaines ONISEP regroupés en 8 grands domaines (`web/src/lib/data/domaines.ts`), nombres réels par domaine et par niveau sur l'accueil (chargés sans bloquer l'affichage), filtre par domaine réel dans la recherche, attribution « Source : Onisep (ODbL) ».
- 27/11 19h30 · Réponses données : Q-SOC-04 (fenêtre « Crée ton compte » : « J'ai déjà un compte » → `/connexion?suivant=<page en cours>`, « Chercher une formation » → connexion puis questionnaire) ; Q-REC-07 (oui, reco garde `features/reco/textes.ts`, convention notée dans DESIGN.md et le README de web) ; Q-DAT-05 (oui : insertion à 18 mois sur la carte des masters, lue dans `program_outcomes` dès que la table existe, mention « discipline » selon `scope`, source InserSup).
- 27/11 19h15 · Fiche établissement refaite d'après `docs/equipe/front/schemas/schema-hackathon.pdf` : en-tête commun (monogramme), onglet École (Spécificités, chiffres en cartes, composantes, avis), onglet Formations trié par niveau de sortie puis par diplôme, filtres `?bac=`, formation cliquée mise en évidence (`?formation=` + ancre). `FicheEnteteParId` exporté pour la page Social.
- 27/11 18h55 · Polices passées en `next/font/local` (fichiers woff2 et licences OFL dans `web/src/app/fonts`) : plus d'accès à Google Fonts, qui bloquait `npm run dev` (Turbopack) chez social.
- 27/11 18h30 · `<LoginButton />` dans l'en-tête et `<SocialLink>` sur la fiche (C7), après la fusion des PR #20 et #27 de social ; tables de social présentes sur dev.
- 27/11 18h · Attribution des sources sur la fiche et la recherche (« Source : Onisep (licence ODbL 1.0) », Parcoursup et ministère en Licence Ouverte, ROR en CC0), demandée par data. Les id fusionnés par data (alias C1, ex. ENSAI `uai-0352480f` → `ror-00k206f19`) redirigent vers la fiche actuelle. PR #20 et #27 de social relues (OK) ; branche `front/integration-social` prête (`<LoginButton />`, `<SocialLink>`).
- 27/11 17h45 · Base réelle branchée (clés dans `.env.local`) : la recherche ne voyait que 1 000 lignes (limite de Supabase), corrigé par une lecture paginée en cache ; « ENSAI », « BTS audiovisuel », « Licence de psycho à Lyon » donnent des résultats justes. Pas de trace écrite de la réunion contrats (02-CONTRATS inchangé, T-SOC-02 et T-DAT-04 non cochés).
- 27/11 17h10 · Pages d'erreur globales, README à jour, scénario de démo v1 (`docs/equipe/front/scenario-demo.md`).
- 27/11 17h · Contrat C9 « Pages, URL et paramètres » proposé (D-FRT-04) ; règle d'accès actée, `/resultats` réservé aux comptes (D-EQ-05) ; PR #18 de data relue et approuvée.
- 27/11 16h40 · Page `/recherche` (T-FRT-08) : `src/lib/data/recherche.ts` (catalogue Supabase ou maquette, mots-clés sans accents, niveau → diplômes visés), filtres en liens, vues Formations/Établissements. Fiche établissement (PR #16) fusionnée.
- 27/11 16h25 · Fiche établissement (T-FRT-05) : `src/lib/data/` (types C1/C2, lecture Supabase avec repli sur la maquette `src/lib/mock/etablissements.ts`), avis en maquette C8 (`AvisMaquette`, à remplacer par `<ReviewsSummary>`/`<ReviewsList>` de social). Accueil : 1re réponse lisible sans compte (Q-SOC-03). PR #10 (accueil) fusionnée.
- 27/11 16h10 · Réponse de social à Q-FRT-04 notée : `/social/[institutionId]` (FAQ, Q&R, Canal), `getCurrentUser()` et `<LoginButton />` à J1. `routes.social()` ajouté ; l'en-tête garde un lien « Se connecter » provisoire jusqu'à `<LoginButton />`.
- 27/11 16h · Accueil « recherche d'abord » (D-FRT-03) sur données fictives : SearchHero, LevelChips, StoriesBar, StoryViewer, DomainGrid, QuestionCard, PathCard, LockedOverlay, AuthModal ; `web/DESIGN.md` ; relu avec web-design-guidelines. Skills perso de Milyan : web-design-guidelines, design-md-library (taste-skill écartée : faite pour des sites vitrines statiques).
- 27/11 16h · PR #4 (squelette) fusionnée. CI `.github/workflows/ci.yml` : lint, `npm run typecheck` (`next typegen` puis `tsc`), build, sur chaque PR et sur `main`. À faire ensuite : demander à Edouard de rendre la vérification « lint, typage, build » obligatoire.
- 27/11 15h30 · Réponses à reco : Q-REC-06 oui (l'accueil mène à `/orientation`, la phrase facultative pré-remplit `?projet=`), Q-REC-02 oui (`LLM_BASE_URL`, `LLM_API_KEY`, `LLM_MODEL` dans `web/.env.example`), Q-REC-01 : démo en local. Vercel abandonné (D-FRT-02). Couleur `--primary` = #2d87cc (bleu ENSAI).
- 27/11 15h · Squelette `web/` : Next 16.4, shadcn (base-nova), clients Supabase (`@supabase/ssr`, `src/proxy.ts`), thème bleu ENSAI, accueil avec formulaire vers `/resultats?q=` et exemples (dont « j'aime filmer », pour Q-DAT-03), vitrines `features/reco` et `features/social`, D-FRT-01 (Cache Components désactivé). Réponse à Q-DAT-03 donnée : oui, en profil secondaire de la vidéo si J2 passe.
- 27/11 14h · Démarrage fait : cadrage terminé (shadcn/ui, CI lint + typage + build, npm, canal sur une page séparée, pitch en vidéo commentée), proposition de contrats dans `docs/equipe/front/contrats-proposition.md`, 4 questions posées.
- 27/11 12h · Fichier pré-rempli par Nassim lors de la mise en place du dépôt.

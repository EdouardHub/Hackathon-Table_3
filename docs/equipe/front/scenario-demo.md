# Annexe · scénario de la vidéo du pitch (T-FRT-06)

*Note de front (Milyan). Version 3 du 28/11 1h30 : Léa en master (décision d’équipe), curseurs réels de reco.*

> **Produit d'abord (D-FRT-07).** Ce scénario ne dicte pas ce qu'on construit : on tourne la vidéo sur l'application telle qu'elle est sur `main`, qui doit marcher pour n'importe quel établissement. Aucun code n'est écrit pour la seule vidéo. Si une étape ne marche pas le jour du tournage, on la coupe au lieu de la truquer.

Format : une vidéo d'environ 3 min, enregistrée en local à partir de `main` après le gel du code (sam. 14h), muette et commentée en direct devant le jury.

## Ce qu'on utilise (déjà en base, contenu marqué « Exemple »)
- **Établissement** : Université de Rennes, master Mathématiques appliquées, statistique, parcours Science des données (`uai-0353074b`, formation `mm-1701347rrjgm`).
- **Comptes** (`web/src/features/social/demo/demo.sql`, relançable par social) : **Léa**, candidate (majeure, en L3 MIASHS), et **Hugo**, étudiant vérifié de l'Université de Rennes. Les connecter avant le tournage.
- **Profil de Léa au questionnaire** (`docs/equipe/reco.md`, ligne « Profil de démo de Léa ») : `/orientation?niveau=master` ; niveau « Bac + 3 » ; formation actuelle « Licence MIASHS, 3e année » ; domaines Sciences et Économie, droit, politique ; sous-domaines Mathématiques, Informatique (généralités), Sciences économiques ; métier « Data et IA » ; orientation professionnelle ; format indifférent ; phrase « Je veux un master en science des données et statistique. ». Le master de Rennes sort 6e (à remesurer après Q-REC-11 de reco) : aucun réglage du moteur pour la vidéo.
- **Avis** : 5 avis de démo sur Rennes, donc les moyennes s'affichent (« Selon 5 étudiants vérifiés »).

## Déroulé
| Temps | Écran et action | Commentaire en direct (à adapter) | Rôle |
|---|---|---|---|
| 0:00–0:20 | **Accueil** : barre de recherche, domaines, questions. | « Choisir ses études aujourd'hui, c'est lire des plaquettes écrites par les écoles. What'Sup fait l'inverse : des infos officielles, et des étudiants vérifiés qui répondent. » | front |
| 0:20–0:50 | **Questionnaire** (reco), parcours master : Léa, en L3 MIASHS, répond avec le profil ci-dessus et sa phrase de projet. | « Léa finit sa licence et ne sait pas quel master viser. Elle répond avec ses mots. » | reco |
| 0:50–1:15 | **Résultats** : masters réels classés, explication et source sous chacun ; Léa bouge un curseur (sélectivité, insertion, public/privé, alternance ou durée : il n'y a pas de critère « proche de chez moi ») et l'ordre change. | « Le modèle explique, mais n'invente rien : chaque chiffre vient d'une source publique. » | reco, data |
| 1:15–1:40 | **Fiche de Rennes** : onglet École (logo, chiffres, avis sur 4 critères), puis onglet Formations, le master mis en évidence, insertion à 18 mois et « Formations proches dans d'autres établissements » (reco). | « Les avis viennent uniquement d'étudiants vérifiés par l'adresse e-mail de leur école. » | front, social |
| 1:40–2:20 | **Onglet Social** : le Canal en direct ; Léa pose sa question, Hugo répond dans une 2e fenêtre, la réponse apparaît chez Léa avec le badge vérifié ; Léa met un « j'aime ». | « Léa parle à quelqu'un qui y est, et elle sait qu'il y est vraiment. » | social |
| 2:20–2:40 | **Message privé** : Léa (majeure) écrit à Hugo depuis `/messages` (icône « Messages » de l'en-tête), demande de contact acceptée par Hugo. Seulement si la PR #111 de social est sur `main`. | « Et si elle veut en savoir plus, elle lui écrit, avec son accord. » | social |
| 2:40–2:55 | **Recherche** « j'aime filmer » : écoles de cinéma et d'audiovisuel, y compris hors Parcoursup. | « Même les filières discrètes sont là. » | data, front |
| 2:55–3:00 | Retour à l'accueil. | « Des infos officielles, des étudiants vérifiés, aucune école qui paie pour être en haut. » | — |

## Tournage
- `main` à jour, `rm -rf web/.next`, puis `npm run build && npm start` (pas `npm run dev`).
- Navigateur en 1440×900, zoom 110 %, sans extension ; fenêtre privée pour Léa, fenêtre normale pour Hugo.
- Textes à taper prêts dans un fichier. Une prise par étape, puis montage, avec 1 à 2 s de pause à chaque changement d'écran.
- Qui joue Hugo : à décider au point d'équipe.

## Si une étape ne marche pas
On la coupe, on ne la simule pas : le temps réel (montrer une question déjà répondue), le curseur qui change l'ordre (garder les explications et les sources), le message privé (on en parle à l'oral).

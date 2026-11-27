# Annexe · scénario de la vidéo du pitch (T-FRT-06)

*Note de front (Milyan). Version 2 du 28/11 1h.*

> **Produit d'abord (D-FRT-07).** Ce scénario ne dicte pas ce qu'on construit : on tourne la vidéo sur l'application telle qu'elle est sur `main`, qui doit marcher pour n'importe quel établissement. Aucun code n'est écrit pour la seule vidéo. Si une étape ne marche pas le jour du tournage, on la coupe au lieu de la truquer.

Format : une vidéo d'environ 3 min, enregistrée en local à partir de `main` après le gel du code (sam. 14h), muette et commentée en direct devant le jury.

## Ce qu'on utilise (déjà en base, contenu marqué « Exemple »)
- **Établissement** : Université de Rennes, master Mathématiques appliquées, statistique, parcours Science des données (`uai-0353074b`, formation `mm-1701347rrjgm`).
- **Comptes** (`web/src/features/social/demo/demo.sql`, relançable par social) : **Léa**, candidate, et **Hugo**, étudiant vérifié de l'Université de Rennes. Les connecter avant le tournage.
- **Avis** : 5 avis de démo sur Rennes, donc les moyennes s'affichent (« Selon 5 étudiants vérifiés »).

## Déroulé
| Temps | Écran et action | Commentaire en direct (à adapter) | Rôle |
|---|---|---|---|
| 0:00–0:20 | **Accueil** : barre de recherche, domaines, questions. | « Choisir ses études aujourd'hui, c'est lire des plaquettes écrites par les écoles. What'Sup fait l'inverse : des infos officielles, et des étudiants vérifiés qui répondent. » | front |
| 0:20–0:50 | **Questionnaire** (reco) : réponses rapides, phrase de projet « J'aime les maths et je voudrais travailler dans la data ». | « Léa ne sait pas quoi chercher. Elle répond avec ses mots. » | reco |
| 0:50–1:15 | **Résultats** : formations réelles classées, explication et source sous chacune ; un critère qu'on bouge change l'ordre. | « Le modèle explique, mais n'invente rien : chaque chiffre vient d'une source publique. » | reco, data |
| 1:15–1:40 | **Fiche de Rennes** : onglet École (logo, chiffres, avis sur 4 critères), puis onglet Formations, le master mis en évidence. | « Les avis viennent uniquement d'étudiants vérifiés par l'adresse e-mail de leur école. » | front, social |
| 1:40–2:20 | **Onglet Social** : le Canal en direct ; Léa pose sa question, Hugo répond dans une 2e fenêtre, la réponse apparaît chez Léa avec le badge vérifié ; Léa met un « j'aime ». | « Léa parle à quelqu'un qui y est, et elle sait qu'il y est vraiment. » | social |
| 2:20–2:40 | **Message privé** : Léa écrit à Hugo (demande de contact acceptée par Hugo). Seulement si la PR #111 de social est sur `main`. | « Et si elle veut en savoir plus, elle lui écrit, avec son accord. » | social |
| 2:40–2:55 | **Recherche** « j'aime filmer » : écoles de cinéma et d'audiovisuel, y compris hors Parcoursup. | « Même les filières discrètes sont là. » | data, front |
| 2:55–3:00 | Retour à l'accueil. | « Des infos officielles, des étudiants vérifiés, aucune école qui paie pour être en haut. » | — |

## Tournage
- `main` à jour, `rm -rf web/.next`, puis `npm run build && npm start` (pas `npm run dev`).
- Navigateur en 1440×900, zoom 110 %, sans extension ; fenêtre privée pour Léa, fenêtre normale pour Hugo.
- Textes à taper prêts dans un fichier. Une prise par étape, puis montage, avec 1 à 2 s de pause à chaque changement d'écran.
- Qui joue Hugo : à décider au point d'équipe.

## Si une étape ne marche pas
On la coupe, on ne la simule pas : le temps réel (montrer une question déjà répondue), le critère qui change l'ordre (garder les explications et les sources), le message privé (on en parle à l'oral).

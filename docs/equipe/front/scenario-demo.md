# Scénario de la vidéo de démo (T-FRT-06)

*Note de front (Milyan). Version 1 du 27/11 17h, à valider au point de 18h. Format décidé au démarrage : une vidéo d'environ 3 min de l'application, enregistrée en local à partir de `main` à J4 (sam. 14h), muette et commentée en direct devant le jury.*

## L'histoire
**Léa**, en terminale, aime les maths mais ne connaît pas les formations. On la suit du premier clic jusqu'à la réponse d'un étudiant vérifié. C'est le parcours de `00-VISION.md`, en partant de l'accueil « recherche d'abord ».

## Déroulé
| Temps | Écran et action | Commentaire en direct (à adapter) | Rôle |
|---|---|---|---|
| 0:00–0:20 | **Accueil**. On montre la barre de recherche et son exemple animé, les stories, les questions. | « Choisir ses études aujourd'hui, c'est lire des plaquettes écrites par les écoles elles-mêmes. VVSUP fait l'inverse : des infos officielles, et des étudiants vérifiés qui répondent. » | front |
| 0:20–0:50 | **Questionnaire** : niveau Lycée, clic sur « Je ne sais pas quoi chercher », réponses rapides, phrase de projet : « J'aime les maths et je voudrais travailler dans la data ». | « Léa ne sait pas quoi chercher. Elle répond à quelques questions, avec ses mots. » | reco |
| 0:50–1:20 | **Résultats** : formations réelles classées, explication et source sous chacune ; Léa augmente le critère « proche de chez moi » et l'ordre change. | « Le modèle explique pourquoi chaque formation lui correspond, mais il n'invente rien : chaque chiffre vient d'une source publique, affichée. » | reco, data |
| 1:20–1:50 | **Fiche établissement** de la 1re formation : onglet École (avis sur 4 critères, « selon N étudiants vérifiés »), puis onglet Formations. | « Les avis viennent uniquement d'étudiants vérifiés par l'adresse e-mail de leur école. Pas de note inventée, pas d'avis acheté. » | front, social |
| 1:50–2:30 | **Onglet Social** : Léa pose sa question (« La 1re année, c'est beaucoup de stats ? »). À droite de l'écran, une 2e fenêtre : Hugo, étudiant vérifié, répond ; la réponse apparaît en direct chez Léa, avec le badge « Étudiant vérifié · IUT · 2e année ». | « Voilà ce qu'aucun site d'orientation ne fait : Léa parle directement à quelqu'un qui y est, et elle sait qu'il y est vraiment. » | social |
| 2:30–2:50 | **Profil secondaire** : retour à l'accueil, on tape « j'aime filmer » ; la recherche trouve un BTS audiovisuel et une école de cinéma hors Parcoursup. | « Même les filières discrètes sont là, y compris hors Parcoursup. » | data, front |
| 2:50–3:00 | Retour à l'accueil. | « Des infos officielles, des étudiants vérifiés, et aucune école qui paie pour être en haut de la liste. » | — |

## Ce que chaque rôle prépare dans la base « demo » (avant J4)
| Rôle | À préparer |
|---|---|
| data | L'établissement de Léa (avec ses vraies formations data et stats), un BTS audiovisuel et une école de cinéma hors Parcoursup ; sources et licences remplies |
| reco | Le profil de Léa en cache (T-REC-12), qui donne en 1re position l'établissement de la fiche ; le critère « proche de chez moi » qui fait vraiment bouger l'ordre |
| social | 2 comptes : Léa (candidate) et Hugo (vérifié sur l'établissement de la fiche) ; 5 avis et 3 questions déjà répondues sur cet établissement, tous `is_demo = true` |
| front | Accueil, recherche et fiche sur ces données ; vérifier que chaque contenu fictif reste marqué « Exemple » ou « Démo » |

## Tournage (Milyan, avec un membre de l'équipe pour la 2e fenêtre)
- Base « demo » propre ; `npm run build && npm start` depuis `main` (pas `npm run dev`, plus lent et avec l'indicateur de développement).
- Navigateur en 1440×900, zoom 110 %, sans extension visible ; fenêtre privée pour Léa, fenêtre normale pour Hugo.
- Textes à taper prêts dans un fichier ; pas de faute de frappe à l'écran.
- Une prise par étape, puis montage ; on garde 1 à 2 secondes de pause à chaque changement d'écran pour laisser parler.
- Répétition à blanc à J3 (sam. 11h), enregistrement à J4 (sam. 14h), pitch répété deux fois avec la vidéo.

## Risques et plan B
| Risque | Plan B |
|---|---|
| Le temps réel du canal n'est pas prêt (social) | Montrer une question déjà répondue dans les questions-réponses ; dire « en direct » seulement si c'est vrai |
| Le critère qui change le classement n'est pas prêt (reco) | Couper l'étape 3, garder les explications et les sources |
| Données réelles incomplètes (data) | Rester sur 1 établissement et ses formations, sans chiffres manquants à l'écran |

## À décider au point de 18h
1. Le nom à prononcer et à afficher (« VVSUP » est provisoire).
2. Qui joue Hugo dans la 2e fenêtre au tournage.
3. L'établissement de la démo, celui de la fiche : un établissement réel de l'échantillon de data, à choisir avec data et reco.

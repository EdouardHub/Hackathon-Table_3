# 00 · Vision du projet

*Fichier commun : modifié par PR avec une relecture. Gardien : Milyan (front).*
*Nom du projet : à trouver (question d'équipe ouverte, voir [03-PLANNING.md](03-PLANNING.md)).*

## Pitch en trois phrases
Choisir ses études, c'est aujourd'hui lire des sites qui cherchent à vendre leur établissement. Notre application rassemble au même endroit les informations sur les formations et met les futurs étudiants en relation directe avec des étudiants actuels vérifiés. Un élève décrit ce qu'il aime et ce qu'il vise, il reçoit des formations réelles qui y correspondent, puis il pose ses questions à ceux qui y sont déjà.

## Valeur ajoutée
- **Des retours indépendants et vérifiés** : ils viennent d'étudiants dont on a vérifié l'appartenance à l'établissement, et pas de l'établissement lui-même. On parle d'avis « indépendants et vérifiés », pas « objectifs ».
- **Centralisation** : toutes les informations sur la poursuite d'études au même endroit.
- **Orientation par objectif** : on part de ce que l'élève aime (une matière, un débouché) et on arrive à des formations précises.

Concurrent repéré : Unibuddy met en relation futurs étudiants et ambassadeurs, mais ses clients sont les établissements. Notre angle est l'indépendance vis-à-vis des établissements.

## Utilisateurs
- **Futurs étudiants** : lycéens, étudiants en réorientation, candidats en master. Beaucoup sont mineurs.
- **Étudiants actuels** : ils répondent aux questions et partagent leur expérience, avec un badge « vérifié ».

## Fonctionnalités
1. **Réseau social** : un canal par établissement, où les futurs étudiants discutent avec les étudiants actuels. → rôle social
2. **Profils** : chacun indique son établissement et peut partager des informations dessus. → rôle social
3. **Centralisation** : fiches d'établissements et de formations, recherche, comparateur. → rôles data et front
4. **Recommandation par LLM** : à partir du projet de l'élève. → rôle reco
5. **Classements personnalisés** : selon les critères que choisit l'utilisateur. → rôle reco

## Parcours de démo (ce que voit le jury)
1. Un lycéen décrit son projet en texte libre (« J'aime les maths et je voudrais travailler dans la data »).
2. Il reçoit une liste de formations réelles, classées, avec une explication pour chacune.
3. Il ajuste ses critères (distance, sélectivité, etc.) et le classement se met à jour.
4. Il ouvre la fiche d'un établissement : informations centralisées et canal des étudiants.
5. Il pose une question dans le canal. Un étudiant vérifié lui répond (badge visible).

Chaque rôle doit pouvoir dire quelle étape il fait fonctionner. Ce parcours prime sur tout le reste : une fonctionnalité qui n'y apparaît pas passe après.

## Périmètre du hackathon
| Inclus | Exclu (on en parle dans le pitch seulement) |
|---|---|
| Liste mondiale des établissements (nom, pays, site) | Formations détaillées hors de France |
| Formations détaillées pour la France | Application mobile native |
| Recommandation et classement sur les données françaises | Modération à grande échelle |
| Comptes, vérification par e-mail universitaire, canaux | Partenariats, monétisation |
| Quelques canaux de démonstration bien remplis (contenu marqué « démo ») | |

## Difficultés connues
- **Données** : aucune base ouverte et mondiale ne recense les formations avec leurs matières. → [docs/equipe/data.md](../equipe/data.md)
- **Démarrage à froid** : sans utilisateurs, le réseau n'a pas d'intérêt. La recommandation et la centralisation doivent apporter de la valeur même sans eux.
- **Fiabilité** : vérification du statut étudiant, faux avis, modération. → [docs/equipe/social.md](../equipe/social.md)
- **Mineurs et RGPD** : des lycéens en contact avec des inconnus. → [docs/equipe/social.md](../equipe/social.md)

## Critères de réussite pour la démo
- Le parcours de démo fonctionne de bout en bout sur l'application déployée, sans retouche à la main.
- Les formations proposées existent toutes réellement, avec leur source.
- Le jury comprend en 30 secondes pourquoi les avis sont plus fiables qu'ailleurs.

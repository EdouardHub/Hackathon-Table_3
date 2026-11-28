# Vidéo de démo (1:26)

*Note de data (Edouard), v3 du 28/11 14h. La vidéo est faite : `~/Desktop/WhatSup-demo-video.mp4` sur le Mac d'Edouard, 1920 × 1080, muette. Edouard la commente en direct ; son texte, plan par plan, est dans [pitch.md](pitch.md).*

## Comment elle a été faite
- **Filmée automatiquement** sur le vrai site, avec le compte de démo de Léa (et celui d'Hugo pour le Canal). Le navigateur est Chrome, piloté par Playwright ; les scripts sont dans [video/](video/).
- **Version de production locale** : `next build`, puis `next start -p 3100`. Elle inclut la correction du temps réel de la #219 : sans elle, le Canal ne se met pas à jour en direct.
- **Affichage** : page agrandie à 150 % pour des images nettes en 1080p, curseur visible, onde à chaque clic. Les chargements sont coupés au montage.

## Les 5 plans
| Plan | Vidéo | Ce qu'on voit |
|---|---|---|
| V0 · Accueil | 0:00–0:11 | « Et après ? », la recherche, puis « Notre classement, puis le tien personnalisé » (formations les mieux notées par leurs étudiants vérifiés, « Exemple ») ; clic sur « Trouver une formation » de « Ton classement à toi ». |
| V1 · Questionnaire | 0:11–0:36 | Début au ralenti (le curseur s'arrête sur chaque bouton, le choix reste affiché) : « Bac+3 », « Licence MIASHS, 3e année ». Domaines accélérés (Sciences ; Économie, droit, politique). Sous-domaines, métier, orientation et préférences coupés : on arrive à la phrase de projet, le profil à gauche montre les réponses. |
| V2 · Résultats | 0:36–0:48 | La 1re carte (explication, chiffres sourcés, ressenti des étudiants), puis le master de Rennes, 3e, « Ressenti de 12 étudiants vérifiés » ; clic sur son titre. |
| V3 · Page du master, puis l'espace social | 0:48–1:07 | « Les chiffres officiels », « D'où viennent ses étudiants » (licence MIASHS de Rennes 2, BUT de Vannes), « Avis des étudiants » ; puis « Voir la fiche de l'établissement », l'onglet « Social », et « Canal ». |
| V4 · Canal en direct | 1:07–1:26 | Léa à gauche, Hugo à droite : la question de Léa part, la réponse d'Hugo arrive chez Léa avec son badge d'étudiant vérifié. |

**Remarque pour reco.** Si Léa coche ses sous-domaines (Mathématiques, Informatique, Sciences économiques), le classement change : un master d'informatique de Strasbourg passe en tête (59 %), et le master de Rennes sort de la liste visible. Dans la vidéo, Léa passe cette question. Aucun réglage du moteur n'a été fait pour la vidéo.

## Refaire un plan
1. Lancer une version de production depuis une copie de `web/` : `npm run build`, puis `npx next start -p 3100`.
2. Mettre le mot de passe des comptes de démo dans un fichier privé, hors du dépôt (`chmod 600`). Le chemin par défaut est `mdp-provisoire.txt`, à côté du dossier des prises.
3. Supprimer **seulement** les deux messages de Léa et d'Hugo laissés dans le Canal de Rennes par la prise précédente, par leur texte exact : le plan 3 arrive dans le Canal avant que Léa écrive.
4. `node video/filmer.js <dossier des prises> v0,v1,v2,v3,v4`. On peut ne refilmer que certains plans, par exemple `v2,v4`.
5. `uv run --with imageio-ffmpeg python video/montage.py <dossier des prises> <vidéo.mp4>`. `FACTEUR` y règle l'accélération de chaque plan.

Il faut Playwright 1.52 et Chrome installé.

## Après le tournage
- Le message de Léa et la réponse d'Hugo restent dans le Canal de Rennes. Ce sont des comptes de démo, marqués « Exemple ».
- Léa et Hugo ont un mot de passe provisoire (choix d'Edouard, Nassim prévenu). La relance de `demo.sql` par Nassim lui rend le sien.

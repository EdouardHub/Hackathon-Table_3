# Plan de tournage de la vidéo (1:30 au plus)

*Note de data (Edouard), 28/11 11h15, pour l'équipe vidéo (Milyan, Nassim, Théau). C'est une proposition, qui reprend le scénario v3 de front ([scenario-demo.md](../front/scenario-demo.md)) en le mettant à jour : vidéo de 1:30 dans un pitch de 3 min, et ce que `main` affiche aujourd'hui. Le commentaire d'Edouard, plan par plan, est dans [pitch.md](pitch.md). La vidéo est muette : Edouard parle par-dessus, en direct.*

## Avant de tourner (13h30–14h)
1. **Contenu de démo.** Fusionner d'abord la #204, qui ajoute à `demo.sql` le Canal de Rennes et les avis de l'ENSAI. Nassim relance ensuite `demo.sql`. Sinon la relance efface ces ajouts.
2. **Application.** `main` à jour, puis dans `web/` : `rm -rf .next && npm run build && npm start`. Pas `npm run dev` : les pages sont plus rapides et l'indicateur de Next n'apparaît pas.
3. **Deux fenêtres** de 1440 × 900, zoom 110 %, sans extension :
   - **fenêtre A**, normale : Léa, `lea.demo@example.com` ;
   - **fenêtre B**, privée : Hugo, `hugo.demo@example.com`.

   Connexion sur `/connexion` avec le mot de passe des comptes de démo (`SOCIAL_DEMO_PASSWORD`, demandé à Nassim). Les deux fenêtres restent connectées pendant tout le tournage.
4. **Répétition hors caméra.** Faire une fois le questionnaire de Léa en entier, pour vérifier que sa phrase sort bien du cache de reco et repérer à quelle place arrive le master de Rennes (6e à 11h).
5. **Textes à coller**, prêts dans un fichier, pour ne pas taper pendant la prise :
   - phrase de projet de Léa : `Je veux un master en science des données et statistique.`
   - message de Léa dans le Canal : `Bonjour ! Le M1 est-il accessible avec une licence MIASHS ?`
   - réponse d'Hugo : `Oui ! Dans ma promo, environ la moitié vient d'une licence de maths ou de MIASHS. Parle de tes projets en stats dans ta lettre.`
6. **Enregistrer** avec `Cmd + Maj + 5`, « Enregistrer la partie sélectionnée », une prise par plan. Monter dans iMovie ou CapCut : coupes, accélération ×2 à ×4 des passages longs, 1 s de pause à chaque changement d'écran.

## Les 5 plans
Durées cibles. Le total ne dépasse pas 1:30.

### V1 · Questionnaire de Léa (0:00–0:18, 18 s)
Fenêtre A, Léa connectée. Ouvrir `localhost:3000/orientation?niveau=master`.

| Écran | Clic |
|---|---|
| « Où en es-tu ? » | « Bac+3 (licence, BUT…), je vise un master », puis « Suivant » |
| « Quelle formation suis-tu en ce moment ? » | taper `Licence MIASHS, 3e année` ; si la liste propose la licence MIASHS de l'Université Rennes 2, la choisir ; « Suivant » |
| « Dans quels domaines as-tu étudié ? » | Sciences ; Économie, droit, politique ; « Suivant » |
| « Que veux-tu approfondir ? » | Mathématiques ; Informatique (généralités) ; Sciences économiques ; « Suivant » |
| « Quels métiers t'intéressent ? » | Data et intelligence artificielle (ou le métier data le plus proche) ; « Suivant » |
| « Après tes études, tu vises plutôt… » | « Un métier rapidement » ; « Suivant » |
| « Tes préférences pour la formation » | ne rien changer ; « Suivant » |
| « Ton projet en une ou deux phrases » | coller la phrase de Léa ; « Voir mes formations » |

**Montage** : garder lisibles le premier écran, la formation actuelle et la phrase de projet (environ 4 s chacun) ; accélérer les autres à ×4.

### V2 · Résultats (0:18–0:35, 17 s)
Page « Des formations pour toi ».
- Garder 4 s en haut de la liste : une carte entière, avec son explication et ses chiffres sourcés.
- Faire défiler jusqu'à la carte du master « Mathématiques appliquées, statistique - Science des Données, Statistique et Econométrie » de l'Université de Rennes (accéléré au montage).
- Cliquer sur le **titre** de la carte : il ouvre la page de la formation. Si c'est une carte de filière, ouvrir « Voir les N établissements, rangés par ville », puis la ligne de Rennes.

### V3 · Page du master (0:35–0:50, 15 s)
Page `/formations/mm-1701347rrjgm`.
- 5 s sur « Les chiffres officiels » : Places 20, Candidats 563, taux d'accès, 72 % en emploi 18 mois après.
- Défiler lentement : « Avant cette formation » (licence MIASHS de Rennes 2, BUT de Vannes, ailleurs, marqué « Exemple »), puis les avis (« Selon 12 étudiants vérifiés »).
- Pas besoin de filmer le passage vers le Canal : on coupe.

### V4 · Le Canal en direct (0:50–1:15, 25 s)
Les deux fenêtres sur `localhost:3000/social/uai-0353074b?onglet=canal`, **côte à côte** à l'écran : Léa à gauche, Hugo à droite. On y voit déjà 4 messages marqués « Exemple ».
1. Léa colle son message dans « Ton message », puis « Envoyer ». Le message apparaît aussi chez Hugo.
2. Hugo colle sa réponse, puis « Envoyer ».
3. Garder 3 s sur la fenêtre de Léa : la réponse d'Hugo arrive en direct, avec son badge d'étudiant vérifié (M1).

**Montage** : couper le temps où Hugo colle son texte. Si le direct ne marche pas le jour du tournage, filmer une réponse déjà là, sans la truquer : Edouard dit alors « Hugo lui a répondu ».

### V5 · Passage lycéen : une prépa (1:15–1:30, 15 s)
Fenêtre A, ouvrir `localhost:3000/formations/psup-4671` (MPSI du lycée Chateaubriand, Rennes).
- 6 s sur « Les chiffres officiels » : Internat Oui, Classes étoilées en 2e année MP*, PSI*.
- 4 s sur le profil des admis (Parcoursup 2025).
- 5 s sur la section des anciens : ENSAI 3 étudiants, INSA Rennes 3 étudiants, marqués « Exemple ».

L'école de cinéma (reconnaissance du diplôme, coût par an) n'est pas filmée : Edouard en parle sur la slide 3.

## Après le tournage
- Le message de Léa et la réponse d'Hugo restent dans le Canal : ce sont des comptes de démo, déjà marqués « Exemple ».
- Exporter la vidéo en 1080p, sans son, et l'envoyer à Edouard avant 16h pour qu'il répète avec elle.

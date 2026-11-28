# Pitch de 3 minutes : texte et déroulé (T-DAT-30)

*Note de data (Edouard), v3 du 28/11 13h30 (vidéo faite : accueil au début, plus de prépa). Edouard est seul au pitch : il parle en direct, avec des slides puis sur la vidéo muette. Les autres tournent et montent la vidéo. Le plan de tournage, clic par clic, est dans [tournage.md](tournage.md).*

## Principe
- **3 minutes en trois parties** : parler (0:45, slides 1 et 2), vidéo commentée en direct (**1:27**), parler (0:48, slides 3 et 4).
- **La vidéo se monte sur ce texte.** Chaque plan dure le temps de son commentaire ; les chargements sont coupés ou accélérés.
- **Une voix.** Pas de passage de parole. Les autres membres répondent aux questions du jury sur leur partie.
- **Le fil : Léa**, en L3 MIASHS, qui cherche un master, après 12 s sur l'accueil et son classement. Tout le contenu social de la vidéo est fait de comptes d'exemple, marqués « Exemple » dans l'appli : on le dit à l'oral.
- **On ne nomme aucune école pour la critiquer.** Les faits sont affichés tels que les sources les écrivent.
- 324 mots, soit 3 min à 110 mots par minute : de la marge pour respirer et laisser parler l'image. On répète au moins deux fois avec la vidéo et les slides.

## Partie 1 · parler (0:00–0:45)
| Temps | À l'écran | Ce que dit Edouard |
|---|---|---|
| 0:00–0:20 | **Slide 1** : logo et « Choisir ses études avec ceux qui y sont déjà. » | « Choisir ses études, aujourd'hui, c'est lire ce que les écoles disent d'elles-mêmes : leurs plaquettes, leurs salons, leurs ambassadeurs. Ce sont elles qui parlent, et elles parlent d'elles. » |
| 0:20–0:45 | **Slide 2** : « 1 332 » en grand. | « Un exemple : en France, 1 332 formations du supérieur ne délivrent qu'un certificat de l'école, ni diplôme reconnu par l'État, ni titre RNCP. C'est public, mais il faut aller le chercher. What'Sup fait l'inverse : les chiffres officiels de chaque formation, et des étudiants vérifiés qui répondent. Je vous montre avec Léa. » |

## Partie 2 · vidéo commentée (0:45–2:12, soit 1:27)
La vidéo est faite (`~/Desktop/WhatSup-demo-video.mp4` sur le Mac d'Edouard, 1:27, muette) : voir [tournage.md](tournage.md).

| Temps (pitch · vidéo) | Ce que montre la vidéo | Ce que dit Edouard |
|---|---|---|
| 0:45–0:57 · V0 0:00–0:12 | Accueil : « Et après ? », la recherche, puis « Notre classement, puis le tien personnalisé » ; clic sur « Trouver une formation ». | « Voici What'Sup. Dès l'accueil, un classement fait par les étudiants, pas par les écoles. Léa, elle, veut le sien. » |
| 0:57–1:22 · V1 0:12–0:37 | Questionnaire de Léa, à vitesse normale : niveau, licence MIASHS, domaines, métier, phrase de projet. | « Léa finit une licence MIASHS à Rennes et cherche un master. Elle répond à quelques questions : son niveau, sa licence, ce qu'elle a étudié, le métier qu'elle vise. Puis elle décrit son projet avec ses mots. » |
| 1:22–1:37 · V2 0:37–0:52 | Résultats : la 1re carte, son explication et ses sources ; le master de Rennes, 3e, « Ressenti de 12 étudiants vérifiés ». | « Elle reçoit des masters réels. Le modèle de langage explique chaque résultat, mais il n'invente rien : chaque chiffre vient d'une source publique. Et aucune formation n'est mieux classée parce qu'elle est sélective. » |
| 1:37–1:50 · V3 0:52–1:05 | Page du master : chiffres officiels, d'où viennent ses étudiants, avis. | « Sur la page du master : 20 places pour 563 candidats, 72 % des diplômés en emploi, selon le ministère. Et ce que seuls les étudiants savent : leurs avis, et d'où ils venaient. » |
| 1:50–2:12 · V4 1:05–1:27 | Canal en direct, deux fenêtres : Léa écrit, Hugo répond, la réponse arrive avec le badge. | « Léa a une question précise. Elle l'écrit dans le Canal de l'université. Hugo est en M1 : il s'est inscrit avec son adresse e-mail étudiante, c'est ce qui lui donne le badge vérifié. Il répond, et Léa voit la réponse arriver en direct. » |

## Les chiffres cités et leur source
| Chiffre | Source | Où le vérifier |
|---|---|---|
| 1 332 formations avec un seul certificat d'école | ONISEP (nature du certificat), corrigée par le RNCP de France Compétences | `programs.state_recognition = 'school_certificate'` (C2 v1.4) |
| 30 871 formations, 5 870 établissements | Parcoursup 2025, Mon Master 2026, ONISEP, liste du ministère | `programs`, `institutions` |
| 20 places, 563 candidats | Mon Master 2026 | `programs` du master `mm-1701347rrjgm` |
| 72 % en emploi à 18 mois | InserSup (ministère), chiffre de la mention dans l'établissement | `program_outcomes` |
| Avis, anciens, badge, Canal | comptes de démo de social, marqués « Exemple » | `demo.sql` |

Chiffres relevés sur dev le 28/11 à 9h40. Ils ne bougent plus après le gel de la base (13h30, [base-demo.md](base-demo.md)).

## Questions probables du jury
Deux phrases par réponse, à dire par Edouard ou par le membre concerné.

- **Comment savez-vous qu'un étudiant est vraiment étudiant ?** Il s'inscrit avec l'adresse e-mail de son école : 974 domaines sont reliés à leur établissement, et le badge est réservé aux adresses étudiantes. Limite connue : les lycées (prépas, BTS) n'ont pas de domaine. Leur vérification manuelle est prévue, mais coupée pour le hackathon.
- **Des lycéens, souvent mineurs, parlent à des inconnus ?** Il faut avoir 17 ans au moins. Aucun message privé n'est possible sous 18 ans, dans un sens comme dans l'autre. Tout se signale : trois signalements d'étudiants vérifiés masquent un avis, puis la modération tranche.
- **Le modèle de langage peut-il inventer une formation ?** Non : il interprète la phrase de l'élève et explique, mais il choisit uniquement parmi les formations de la base. Sans lui, la recommandation marche quand même, avec des explications plus simples.
- **Quelle différence avec Unibuddy ?** Unibuddy met aussi en relation futurs étudiants et ambassadeurs, mais ses clients sont les établissements. Ici, l'établissement ne paie pas et ne choisit pas qui répond.
- **Et le modèle économique ?** *(à valider par l'équipe)* Pas tranché pendant le hackathon. Une règle tient déjà : aucun revenu ne doit acheter une place dans les résultats.
- **Les données sont-elles à jour ?** Elles viennent de Parcoursup 2025, Mon Master 2026, l'ONISEP et le ministère, sous licence ouverte, et chaque ligne garde sa source. Le chargement se relance en deux commandes quand une source publie sa nouvelle année.
- **Et à l'étranger ?** La France est détaillée formation par formation. Une liste mondiale des établissements est prévue après le hackathon, mais sans leurs formations : aucune base ouverte ne les recense.
- **Sans utilisateurs, à quoi sert l'application ?** Les données officielles et la recommandation servent dès le premier élève. Les étudiants vérifiés enrichissent ensuite chaque page.

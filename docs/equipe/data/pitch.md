# Pitch de 3 minutes : texte et plans de la vidéo (T-DAT-30)

*Note de data (Edouard), v1 du 28/11 10h. Edouard est seul au pitch : il parle en direct sur la vidéo muette. Les autres tournent et montent la vidéo (scénario de front : [scenario-demo.md](../front/scenario-demo.md)).*

## Principe
- **La vidéo se monte sur ce texte.** Chaque plan dure le temps de son texte ; les chargements sont coupés.
- **Une voix, en direct.** Pas de passage de parole. Les autres membres répondent aux questions du jury sur leur partie.
- **Le fil : Léa**, en L3 MIASHS, qui cherche un master, plus un passage lycéen de 35 s. Le contenu de démo existe déjà pour elle (Hugo, avis, FAQ), toujours marqué « Exemple ».
- **On ne nomme aucune école pour la critiquer.** Les faits sont affichés tels que les sources les écrivent.
- 372 mots, soit 3 min à 125 mots par minute : de la marge pour respirer. On répète avec la vidéo au moins deux fois.

## Les 6 plans
| Temps | Ce que montre la vidéo | Ce que dit Edouard |
|---|---|---|
| 0:00–0:25 | **Accueil** : barre de recherche, domaines, classement. | « Choisir ses études, aujourd'hui, c'est lire ce que les écoles disent d'elles-mêmes. Un exemple : en France, 1 332 formations du supérieur ne délivrent qu'un certificat de l'école, ni diplôme reconnu par l'État, ni titre RNCP. L'information est publique, mais il faut aller la chercher. What'Sup rassemble les données officielles, et donne la parole aux étudiants vérifiés. » |
| 0:25–1:00 | **Questionnaire puis résultats** : Léa (déjà connectée) répond au parcours master et tape sa phrase ; les résultats s'affichent ; défilement coupé jusqu'au master de Rennes. | « Voici Léa. Elle finit une licence MIASHS et cherche un master. Elle répond à quelques questions et décrit son projet avec ses mots. Le modèle de langage lit sa phrase et explique chaque résultat, mais il n'invente rien : chaque formation et chaque chiffre viennent de la base, avec leur source. Et une formation n'est jamais mieux classée parce qu'elle est sélective : le taux d'accès est affiché comme un fait. » |
| 1:00–1:30 | **Page du master de Rennes** (`/formations/mm-1701347rrjgm`) : chiffres officiels, avis, « Où vont les anciens ». | « Sur la page de la formation : 20 places pour 563 candidats, et 72 % des diplômés en emploi dix-huit mois après, selon le ministère. À côté, ce que seuls les étudiants savent : les avis de cinq étudiants vérifiés, et d'où ils venaient avant ce master. Pour la démonstration, ces étudiants sont des comptes d'exemple, marqués comme tels. » |
| 1:30–2:05 | **Espace social de l'Université de Rennes** : Léa pose sa question, Hugo répond dans une 2e fenêtre, la réponse arrive chez Léa avec le badge. | « Léa a une question précise : le M1 est-il accessible avec une licence MIASHS ? Elle la pose dans l'espace de l'université. Hugo est en M1 à Rennes. Il s'est inscrit avec son adresse e-mail étudiante, et c'est elle qui prouve qu'il y est : il a le badge vérifié. Il répond, et Léa voit la réponse arriver en direct. L'établissement ne choisit pas qui répond, et personne ne peut se faire passer pour un étudiant. » |
| 2:05–2:40 | **Passage lycéen** : page de la MPSI du lycée Chateaubriand (`/formations/psup-4671`) : internat, classes étoilées, « Où vont les anciens ». Puis 5 s d'une école de cinéma hors Parcoursup : reconnaissance et coût par an. | « Et cela marche pour tout le catalogue : 30 871 formations. Pour un lycéen qui vise une prépa, la page montre ce qui compte pour une prépa : l'internat, les classes étoilées de deuxième année, et où partent les anciens. Pour une école de cinéma privée : si le diplôme est reconnu par l'État, et ce qu'elle coûte par an. » |
| 2:40–3:00 | **Retour à l'accueil**, logo. | « Des données publiques, Parcoursup, Mon Master, l'ONISEP, le ministère, chacune avec sa source. Des étudiants vérifiés. Et aucune école ne paie pour être en haut de la liste. What'Sup : choisir ses études avec ceux qui y sont déjà. » |

## Les chiffres cités et leur source
| Chiffre | Source | Où le vérifier |
|---|---|---|
| 1 332 formations avec un seul certificat d'école | ONISEP (nature du certificat), corrigée par le RNCP de France Compétences | `programs.state_recognition = 'school_certificate'` (C2 v1.4) |
| 30 871 formations, 5 870 établissements | Parcoursup 2025, Mon Master 2026, ONISEP, liste du ministère | `programs`, `institutions` |
| 20 places, 563 candidats | Mon Master 2026 | `programs` du master `mm-1701347rrjgm` |
| 72 % en emploi à 18 mois | InserSup (ministère), chiffre de la mention dans l'établissement | `program_outcomes` |
| Internat, MP*, PSI* | Parcoursup 2025 (admis internes), effectifs des prépas 2025-2026 du ministère | `programs` de `psup-4671` (C2 v1.3 et v1.4) |
| Avis, anciens, badge | comptes de démo de social, marqués « Exemple » | `demo.sql` |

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

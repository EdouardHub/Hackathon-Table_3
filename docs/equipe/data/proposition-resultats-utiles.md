# Proposition · Des résultats qui intéressent

*Rédigé par data (Edouard) le 28/11 vers 5h, pour reco (Théau), front (Milyan) et social (Nassim). C'est une proposition : chacun décide pour son dossier. Les sources détaillées sont dans [sources-par-type.md](sources-par-type.md).*

## 1. Le constat
Edouard a testé la reco : « je veux être pilote, faire une prépa (classique ou intégrée) ». Les 3 premiers résultats sont **les MPSI, MP2I et PCSI de Louis-le-Grand**.

| Louis-le-Grand | Taux d'accès | Admis avec Très bien ou mieux |
|---|---|---|
| MPSI | 4 % | 90 % |
| PCSI | 7 % | 95 % |
| MP2I | 5 % | 96 % |

Pour comparer : sur les 297 MPSI, PCSI et MP2I de France, la prépa du milieu a 36 % de taux d'accès et 40 % d'admis avec Très bien ou mieux.

Deux problèmes :
- un résultat que presque personne ne peut atteindre ;
- la même école trois fois.

**Pourquoi, dans le code** (`web/src/features/reco/`) :
- **La sélectivité est une prime.** `selectivityScore = 1 − taux d'accès` (`engine/subscores.ts:94-100`, « décision du 27/11 »), avec le poids 2 contre 3 pour l'adéquation (`scoring.ts:7-14`). Pour un lycéen, elle fait 40 % du score.
- **Les candidats sont lus du plus sélectif au moins sélectif.** `.order("access_rate", { ascending: true })` (`engine/supabase-repository.ts:147-153`). Pour les prépas, seules les 400 plus sélectives sur 1 055 sont lues (`engine/recommend.ts:26, 127`).
- **Toutes les MPSI de France ont la même adéquation.** Elle ne dépend que du nom de la filière (`engine/pathways.ts:216-217`), donc c'est la sélectivité qui choisit le lycée. `groupByProgramName` garde la plus sélective en tête (`engine/grouping.ts:29-46`).
- **Les curseurs « Ce qui compte pour toi » changent peu de chose** (`components/weight-sliders.tsx`, `components/reco-results-view.tsx`) :
  - pour un lycéen qui répond « Peu importe » au format, seuls 2 curseurs s'affichent (Adéquation, Sélectivité) ;
  - ils ne font que réordonner les 50 résultats déjà choisis : aucune nouvelle formation n'apparaît ;
  - seul le rapport entre curseurs compte (tout à 5 = tout à 1) ;
  - « Alternance » ne fait rien en post-bac, faute de valeur `false` hors Mon Master ;
  - aucune mesure de leur effet (`docs/equipe/reco/evaluation.md`).

## 2. Le principe
- **On ne juge pas l'élève.** On ne classe et on ne filtre jamais d'après des notes qu'il déclarerait : on ne connaît pas son lycée, on se tromperait, et ce n'est pas notre rôle.
- **On lui donne les faits qui décident vraiment**, et ils ne sont pas les mêmes pour une prépa, un BTS ou une école d'art. Chaque fait vient de la base avec sa source et son année (règle du CLAUDE.md : le LLM n'invente aucun chiffre).
- **Ce que les données publiques ne disent pas, les étudiants vérifiés le disent.** C'est notre valeur ajoutée (00-VISION : des retours indépendants des établissements).

## 3. Idée A · Une carte par filière, pas de prime à la sélectivité (reco)
- La reco propose des **filières** : « Prépa MPSI », « BUT Science des données », « Licence MIASHS ». Une carte chacune, jamais la même école trois fois.
- Dans une carte, l'élève **compare les établissements** par leurs faits (idée B) et ses filtres (idée C). Il n'y a pas de « meilleur » lycée par défaut. Ordre proposé : la ville ou l'académie de l'élève d'abord s'il l'a donnée, sinon l'ordre alphabétique ou une carte de France.
- La sélectivité **ne compte plus dans le score**. Elle reste **affichée comme un fait** : taux d'accès, et profil des admis avec C2 v1.3, qui le dit bien mieux (« 90 % des admis avaient Très bien ou mieux »).
- Lecture des candidats sans tri par sélectivité, et toutes les prépas (1 055) plutôt que les 400 plus sélectives.

## 4. Idée B · Une fiche par type de formation (la clé)
Pour chaque type, les 4 à 6 faits qui décident. Statut : ✅ dans la base · 🟡 données ouvertes trouvées, à charger par data · 🟣 à recueillir auprès des étudiants vérifiés (idée D).

| Type | Faits de la fiche |
|---|---|
| **Prépa** | 🟡 internat (internes admis, conditions) · 🟡 classes de 2e année, dont **étoilées** (MP*, PC*…) avec effectifs · 🟡 recrutement (même académie, boursiers) · ✅ places · 🟡 profil des admis (v1.3) · 🟣 **où vont les anciens** (écoles intégrées) · 🟣 charge de travail, colles, ambiance |
| **École d'ingénieurs post-bac** | 🟡 habilitation CTI · 🟡 coût · 🟡 insertion et salaire médian (par école) · ✅ taux d'accès · 🟣 vie de campus |
| **BUT** | ✅ parcours · 🟡 alternance (formations en apprentissage à ajouter) · 🟡 poursuite d'études et insertion (par université, repli national) · 🟡 part de bacs technologiques · 🟣 où vont les diplômés · 🟣 part de projets |
| **BTS** | 🟡 poursuite d'études et emploi à 6 mois (InserJeunes, par lycée) · 🟡 internat du lycée · 🟡 alternance · 🟡 part de bacs pro · 🟣 facilité à trouver une alternance |
| **Licence** | 🟡 poursuite d'études et insertion (par université et mention) · ✅ taux d'accès · 🟣 où vont les diplômés (quel master) · 🟣 taille des TD, accompagnement en L1 |
| **École privée, d'art, de cinéma, de commerce** | 🟡 **reconnaissance du diplôme**, avec une alerte « certificat d'école, non reconnu par l'État » (1 332 formations) ou « titre RNCP expiré » · 🟡 coût total et par an, gratuit en apprentissage · 🟡 insertion des diplômes visés · 🟡 portes ouvertes à venir · 🟣 mode d'admission, frais annexes |
| **Santé** | ✅ places, taux d'accès · 🟡 coût (kiné : de 0 € à plus de 23 000 €) · 🟣 réussite en PASS ou LAS par université |

Chaque fait garde sa **portée**, comme `scope` dans `program_outcomes` : la formation, l'école, l'université ou la France. La fiche dit « chiffre de l'université » ou « chiffre national » quand c'est le cas.

**Format de données proposé (à valider avec la skill `contrat`)** : plutôt qu'une colonne par fait, deux tables génériques.

```sql
program_facts(program_id, fact, value_num, value_text, year, scope, source, license)
institution_facts(institution_id, fact, value_num, value_text, year, scope, source, license)
-- fact parmi un registre tenu dans C2 : boarding_admitted, star_tracks, tuition_total_eur,
-- certification, rncp_status, further_study_rate, employment_rate_12m, open_days…
```

Pourquoi :
- un nouveau fait n'exige plus de migration ;
- chaque ligne garde sa source et sa licence ;
- front affiche une fiche par type à partir du registre.

À trancher par reco et front. L'autre option est quelques colonnes de plus dans `programs`, comme C2 v1.3.

## 5. Idée C · Des filtres à la place des curseurs (front et reco)
Un filtre **retire vraiment** des formations ; un curseur les réordonne à peine. Les filtres proposés s'appuient sur des faits de l'idée B, et dépendent du type :
- tous : public seulement · en alternance · près de chez moi (ville ou académie, pas de note) · portes ouvertes à venir ;
- prépa : avec internat · avec une classe étoilée ;
- écoles hors Parcoursup : diplôme reconnu par l'État · coût maximal par an.

Les curseurs disparaissent, ou restent repliés pour les curieux (choix de reco et front).

## 6. Idée D · Ce que savent les étudiants vérifiés (social)
Tout repose sur ce que social a déjà construit :
- la vérification par l'adresse de l'école (C4, C6) ;
- le cursus déclaré qui pointe vers une vraie formation (`affiliations.program_id`, `program_belongs_to`, C6 v2.1) ;
- le seuil de 3 avis de C8 ;
- la modération et le marquage `is_demo`.

### D1 · « Où vont les anciens » : le plus fort
- **Quoi** : un étudiant **vérifié dans son école actuelle** déclare sa ou ses formations précédentes (sa prépa, son BUT, sa licence), choisies dans notre base et jamais en texte libre, avec l'année de sortie.
- **Ce qu'on affiche**, sur la fiche de la formation d'origine : « Selon 12 anciens vérifiés : 4 sont à l'ENSAI, 3 à Centrale Nantes, 5 ailleurs ». Et dans l'autre sens, sur la fiche de l'école : « D'où viennent ses étudiants vérifiés : prépa MP (8), BUT Science des données (3)… ».
- **Pourquoi c'est fort** :
  - il remplace les résultats aux concours, introuvables en données ouvertes ;
  - il vaut aussi pour les BUT, les licences et les BTS (où vont les diplômés, quel master), où il n'existe rien non plus ;
  - c'est exactement la promesse d'indépendance.
- **Règles** :
  - l'**arrivée est vérifiée** par l'e-mail de l'école ; l'origine est déclarée ;
  - une déclaration par compte et par formation d'origine ;
  - une paire origine → arrivée ne s'affiche qu'à partir de **3 étudiants distincts**, sinon elle va dans « ailleurs » : on ne reconnaît personne, et on ne montre rien sur la foi d'un seul ;
  - texte : « selon N étudiants vérifiés », **jamais un taux officiel** ni un classement de prépas ;
  - signalement et modération, comme pour les avis ;
  - contenu de démo marqué « Exemple ».
- **Démarrage** : la question « D'où viens-tu ? » est posée juste après la vérification, en une étape facultative. Pour la démo, quelques parcours de démo marqués (anciens de prépa et de BUT arrivés à l'ENSAI et au master de Rennes).

### D2 · La fiche pratique, par type
Quelques questions **factuelles** (pas des notes sur 5), posées aux étudiants vérifiés de la formation, différentes selon le type :
- prépa : heures de travail par semaine · colles par semaine · plutôt entraide ou compétition · internat (prix par mois, ouvert le week-end) · passage en classe étoilée ;
- BUT et BTS : part de projets et de travaux pratiques · alternance facile à trouver ou non ;
- licence : taille des TD · accompagnement en L1 ;
- école privée : coût réel avec les frais annexes · mode d'admission (concours, dossier, entretien, frais de dossier).

On affiche une médiane ou une répartition à partir de **3 réponses**, avec « selon N étudiants vérifiés ». Ça complète les avis notés de C8 (ambiance, pédagogie…), sans les remplacer.

### D3 · « Cette information est fausse »
Un bouton sur chaque fait de la fiche. Le signalement va à la modération, puis data corrige (source `manual`, comme les corrections d'étiquettes). Les données publiques ont des erreurs : l'ONISEP range La Fémis en « diplôme national », et des dates de portes ouvertes sont passées. Les étudiants les voient en premier.

### Contrat
Un nouveau contrat fourni par social :
- tables ;
- RLS ;
- vues agrégées avec le seuil de 3.

Reco et front le consomment. Data relit et fournit la liste des formations d'origine (C2).

## 7. Qui fait quoi, et quand
**Avant le gel des fonctionnalités (J3, 11h)**, un lot réaliste pour la démo :

| Qui | Quoi |
|---|---|
| reco | A : sélectivité hors du score ; lecture sans tri par sélectivité ; une carte par filière |
| data | les faits prépa : internat, recrutement (PR #161 étendue) ; classes de 2e année et étoilées (prêtes, à charger après validation) |
| front | la fiche prépa sur la carte et sur la page de l'établissement ; 2 ou 3 filtres (internat, classe étoilée, public) |
| social | D1 en démo : quelques parcours « Exemple » arrivés à l'ENSAI et à Rennes |

**Après J3, ou dans le pitch comme « la suite »** :
- les autres fiches (écoles privées : reconnaissance et coût, très parlant pour la filière discrète de la démo ; BUT et licence : InserSup ; BTS : InserJeunes) ;
- les 11 536 formations en apprentissage ;
- D1 en vrai, D2, D3.

**Pour le pitch**, une phrase : « On ne te dit pas quelle prépa est la meilleure : on te montre lesquelles ont un internat, une classe étoilée, et où sont allés leurs anciens, selon des étudiants vérifiés. »

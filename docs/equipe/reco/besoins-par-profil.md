# Ce que chaque élève attend vraiment de la reco

*Analyse de reco, 28/11 nuit, après l'anomalie signalée par Théau : « je fais maths, physique, NSI, je veux devenir ingénieur en aéronautique en passant par une prépa, et l'appli ne me propose aucune CPGE ».*

## 1. L'anomalie, et pourquoi elle arrivait

Le moteur répondait à la question « quelles formations parlent de mon sujet ? ». L'élève, lui, demandait « quel chemin me mène à mon objectif ? ». Quatre défauts s'additionnaient :

1. **La voie n'existait pas.** Le LLM lisait « prépa puis école d'ingénieur » comme des sujets (industrie, mécanique) et jamais comme une voie. Le mot « prépa » disparaissait.
2. **Une CPGE est un tremplin, pas un sujet.** « CPGE - MPSI » ne contient aucun mot du projet, alors qu'une prépa intégrée ou un CMI « aéronautique » en contient. À sujet égal, la CPGE perdait toujours. C'est pour la même raison que l'évaluation notait « Prépa MPSI ou MP2I : absent » depuis le début pour les profils data et applis.
3. **Des formations inaccessibles étaient proposées.** Sur 50 résultats, 19 étaient des diplômes d'ingénieur post-prépa (ISAE-SUPAERO, Mines d'Albi…). Ils recrutent à bac + 2, mais leur niveau d'entrée n'était pas renseigné.
4. **Rien n'aidait à choisir entre prépas.**

### Corrigé cette nuit (T-REC-27)
- **Voie** dans le profil post-bac (C5 v1.4, facultative), sur six valeurs : prépa, école d'ingénieurs post-bac, BUT, BTS, licence, école d'art. Elle vient de trois sources : une nouvelle question du questionnaire, le LLM (liste fermée, JSON imposé) et, en repli, les mots de la phrase de projet.
- **Une prépa est jugée sur sa destination** : scientifique → écoles d'ingénieurs, BCPST → agro-véto, ECG → commerce, lettres → ENS et IEP. On regarde la part du profil qui mène à cette famille. La carte le dit : « Prépa scientifique : elle prépare aux concours des écoles d'ingénieurs. C'est la voie que tu as indiquée. Filière conseillée avec tes spécialités. »
- **Spécialités conseillées par filière** : MP2I avec maths et NSI, PCSI avec maths et physique-chimie, PTSI avec maths et physique-chimie ou SI, BCPST avec SVT. Une filière qui conseille d'autres spécialités reste proposée, mais un peu plus bas, avec une phrase qui le dit.
- **Prépas réservées aux bacs technologiques** (TSI, ECT, TB, TPC) : marquées « moins accessible » pour un bac général. Avant, on les croyait ouvertes à tous.
- **Accessibilité** : un lycéen ne voit plus les écoles qui recrutent à bac + 2. Le niveau d'entrée vient de `entry_level`, sinon il est déduit de la sortie moins la durée.
- **Évaluation** : 22 → 24 attendus sur 47 dans le top 10 sur les 10 profils d'origine. Le nouveau profil « terminale aéronautique, prépa » fait 5 sur 5 (MPSI, MP2I, PCSI et PTSI en tête). Total : 29 sur 52 (56 %).

## 2. Ce que chaque profil veut savoir

| Profil | Sa vraie question | Ce que l'appli fait aujourd'hui | Ce qui manque |
|---|---|---|---|
| Terminale qui vise une prépa | **Quelle prépa pour moi, et laquelle mène le mieux aux écoles que je vise ?** | Bonne filière (destination, spécialités) ; chaque filière regroupe ses lycées, du plus sélectif au moins sélectif, avec leur taux d'accès | Le niveau réel de chaque prépa et ses résultats aux concours (voir 3) |
| Terminale sans idée de voie | Quelles voies existent pour mon objectif, et en quoi elles diffèrent | Mélange de voies (prépa plausible à 70 % d'adéquation au plus, BUT, licence…) | Une vue « par voie » : 2 ou 3 formations par voie, avec durée, coût et taux de réussite |
| Lycéen pro ou techno | Ce qui m'est vraiment ouvert | Prérequis du bac (T-REC-22) | Taux d'admis par type de bac (dans Parcoursup : voir 3) |
| Étudiant en licence (bac + 3) | **Quel master cohérent avec ma licence et mon projet, et lequel insère le mieux ?** | Formation actuelle lue par le LLM, insertion InserSup, sélectivité | Les **licences conseillées** par chaque master, pour garantir la cohérence (voir 3) |
| BTS ou BUT (bac + 2) | Poursuivre (licence pro, L3, école en admission parallèle) ou travailler | Formations jusqu'à l'entrée bac + 2 | Le taux de poursuite d'études après un BTS ou un BUT, et les admissions parallèles par école |
| Bac + 5 | Se spécialiser (mastère, MSc) | Périmètre bac + 5 (T-REC-26, Q-DAT-08) | Insertion des mastères spécialisés (pas de source ouverte connue) |

## 3. Les données qui répondraient, vérifiées cette nuit

| Besoin | Source | Licence | État |
|---|---|---|---|
| Niveau d'une prépa | Parcoursup (`fr-esr-parcoursup`) : `pct_tb` et `pct_tbf` (part des admis avec mention Très bien, ou Très bien avec félicitations), `acc_neobac`, `pct_bours` | Licence Ouverte 2.0 | **Disponible, pas chargé** (question à data) |
| Admis par type de bac | Parcoursup : `pct_bg`, `pct_bt`, `pct_bp` (part de bacs généraux, technologiques, professionnels parmi les admis) | Licence Ouverte 2.0 | **Disponible, pas chargé** : remplacerait la règle écrite des prérequis par un chiffre |
| Classes étoilées (MP*, PC*…) d'un lycée | ONISEP : data relie déjà une MPSI aux classes de 2e année du même lycée | ODbL | À exposer par data |
| Résultats aux concours par prépa (intégrés par école) | Statistiques des banques de concours (SCEI…) | **Licence non vérifiée** | Ne pas utiliser sans licence claire : c'est pourtant la donnée qui répond à « quelle prépa mène le mieux à l'ISAE ». À instruire |
| Cohérence licence → master | « Trouver mon master » (`…mentions-de-master`, champ `for_lic_cons` : licences conseillées) | Licence Ouverte 2.0 | **Disponible, pas chargé** (campagne 2021 ; data utilise déjà ce jeu pour l'orthographe) |
| Origine des admis en master | Mon Master : admis venant de L3, de LP, de BUT 3 (`n_accept_lg3_total`…) | Licence Ouverte 2.0 | Disponible : dirait si un master prend vraiment des L3 |
| Entrée des écoles post-prépa | C2 `entry_level` | — | 200 diplômes d'ingénieur à `null` : à mettre à 2 (question à data) ; reco le déduit en attendant |

## 4. Prochaines étapes proposées (dans l'ordre)

1. **Data** charge `entry_level = 2` pour les écoles post-prépa, et `pct_tb`, `pct_tbf`, `pct_bg`, `pct_bt`, `pct_bp` de Parcoursup (questions Q-REC-12 et Q-REC-13).
2. **Reco** affiche sur chaque prépa « X % des admis avaient une mention Très bien » et la part de bacs généraux, technologiques et professionnels. Le chiffre de Parcoursup remplace alors la règle écrite des prérequis, et sert à comparer les prépas d'une même filière (« la meilleure prépa pour moi »), pas seulement les plus sélectives.
3. **Data** charge les licences conseillées (Q-REC-14). **Reco** fait remonter les masters qui conseillent la licence de l'étudiant et le dit sur la carte (« Ce master conseille ta licence »).
4. **Reco** ajoute une section « Après ta prépa : les écoles visées » : les écoles post-prépa du domaine (ISAE-SUPAERO, ENAC…), en destination et non en formation à choisir maintenant.
5. **Équipe** : instruire la licence des statistiques de concours par prépa. Sans licence claire, on ne les affiche pas.
6. **Reco** ajoute une vue « par voie » quand l'élève n'en a dit aucune : 2 ou 3 formations par voie, pour comparer prépa, BUT et licence au lieu d'une liste unique.

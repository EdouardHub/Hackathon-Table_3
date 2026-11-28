# Ce que chaque élève attend de la partie sociale

*Social · 28/11 4h. Complète [reco/besoins-par-profil.md](../reco/besoins-par-profil.md) : la reco répond à « quelle formation pour moi ? » ; la partie sociale répond à « comment c'est, vraiment, d'y étudier ? », ce que les établissements ne publient pas. Sert à ordonner les tâches de J3 et au pitch.*

## Ce que chaque profil veut savoir
| Profil | Sa vraie question | Où l'appli lui répond | Ce qui manque |
|---|---|---|---|
| Terminale vers une licence | **Vais-je tenir le rythme en autonomie, et où vais-je vivre ?** | FAQ : tronc commun Université (CROUS, RU, BU), Licence (heures, appel, partiels, décrochage en L1, tutorat) ; avis (pédagogie, accompagnement) | Un étudiant vérifié dans chaque licence : sans lui, la FAQ reste « en attente » |
| Terminale vers une prépa | **Quelle charge de travail, quelle ambiance, et l'internat ?** | FAQ : tronc commun Lycée (internat, cantine, CDI), Prépa (khôlles, DS, cubes, concours intégrés) ; avis (ambiance et entraide) ; reco (filière, taux d'accès) | Vérifier un élève de prépa : aucun lycée n'a de domaine dans C4 (voir plus bas) |
| Terminale vers PASS ou L.AS | **Le tutorat suffit-il, faut-il une prépa privée, et que se passe-t-il si j'échoue ?** | FAQ PASS et L.AS (tutorat, format des épreuves, poids des oraux, passage en L2) | Reconnaître PASS et L.AS par l'intitulé, à faire relire par data |
| Lycéen vers un BUT ou un BTS | **Alternance, stages, matériel : combien ça coûte et ça rapporte ?** | FAQ BUT ou BTS (rythme d'alternance, gratification, matériel), avec l'apprentissage officiel affiché à côté | Les BTS en lycée : même limite de vérification que les prépas |
| L3 vers un master (Léa) | **Ma licence passe-t-elle, qu'est-ce qui compte dans le dossier, et on trouve du travail ?** | FAQ Master (licences d'origine de la promo, poids du dossier, stages, postes), avec places, taux d'accès et taux d'emploi officiels ; message privé à un M1 (Hugo) ; Canal | Rien de bloquant : c'est le cas le mieux couvert |
| BUT ou BTS vers une école d'ingénieurs | **Les admis sur titre s'en sortent-ils ?** | FAQ Ingénieur (★ voies d'admission de la promo) ; message privé à un étudiant de l'école | Le badge ne dit pas par quelle voie l'étudiant est entré : il faut le lui demander en privé |
| Étudiant qui se réoriente | **Puis-je changer sans perdre mon année ?** | FAQ Licence (changer de mention), Prépa (équivalences ECTS) ; Questions des élèves | Rien de propre à ce profil |
| Lycéen de 17 ans | **Qu'est-ce que je peux lire et demander ?** | Il lit et pose des questions comme tout le monde ; messages privés réservés aux majeurs (D-SOC-02) ; rien de privé sous 18 ans | Rien : c'est la règle voulue |
| Visiteur sans compte | **Est-ce que ça vaut la peine de créer un compte ?** | Fiche, synthèse des avis, une réponse lisible par question (D-EQ-05, même règle dans la FAQ) | Rien |
| Étudiant vérifié (celui qui aide) | **Où suis-je utile en 2 minutes ?** | Questions préécrites (aucune à inventer) ; bloc « À toi de répondre » : questions d'élèves sans réponse les plus aimées | Aucune alerte quand une question arrive (après le hackathon) |

## Cas qui doivent marcher partout (D-FRT-07)
- **Établissement sans formation connue** : seul le tronc commun s'affiche, puis Questions des élèves.
- **Établissement sans étudiant vérifié** (la grande majorité) : toutes les questions sont « en attente », mais la page reste utile. Les chiffres officiels s'affichent sous les questions qui en ont, et un encart dit « Tu es étudiant ici ? Connecte-toi avec ton adresse de l'établissement pour répondre ».
- **Université avec 190 formations** : un onglet par type, pas par formation ; le badge de chaque réponse dit de quelle formation vient l'étudiant.
- **Téléphone** : jusqu'à 8 onglets dans la FAQ d'une grande université, en défilement horizontal (`<OngletsSoulignes>`).

## Limite principale à dire au jury
La vérification se fait par l'adresse e-mail, donc seulement là où C4 connaît un domaine. Base dev, 28/11 4h, établissements qui ont au moins un domaine :

| Genre | Avec domaine | Total |
|---|---|---|
| Université | 78 | 119 |
| UFR | 257 | 480 |
| IUT | 68 | 197 |
| École d'ingénieurs | 178 | 334 |
| École d'art | 185 | 323 |
| École de commerce | 77 | 242 |
| Autre | 42 | 1 693 |
| **Lycée** (prépas, BTS) | **0** | **2 502** |

885 établissements sur 5 890 peuvent donc recevoir des réponses vérifiées, mais ce sont ceux de presque tous les étudiants d'université et d'école. **Aucun élève de prépa ou de BTS en lycée ne peut être vérifié** : il faudra le parrainage ou la vérification manuelle (T-SOC-15, coupée pour le hackathon). D'ici là, leurs FAQ montrent les questions et les chiffres officiels, sans réponse vérifiée, et leurs questions d'élèves restent ouvertes.

## Ce que ça change pour l'ordre des tâches
1. FAQ par modèles et Questions des élèves (T-SOC-27) : c'est ce qui sert à tous les profils.
2. Profil public et message privé (T-SOC-28) : le cas Léa → Hugo, et l'admis sur titre.
3. Quota de 2 demandes par semaine (T-SOC-29), puis le test à la main (T-SOC-24).

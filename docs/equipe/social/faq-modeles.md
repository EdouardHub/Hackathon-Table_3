# Modèles de questions de la FAQ (D-SOC-06)

*Social · 28/11 4h. Liste proposée par l'équipe (Nassim), retouchée par social ; les retouches sont listées à la fin, avec la version d'origine. Ce fichier est la source du contenu chargé en base (table `faq_templates`).*

## Principe
- Chaque fiche établissement a une FAQ remplie d'office de questions préécrites, choisies selon les formations qu'elle propose. **Aucune réponse n'est inventée** : une question reste « en attente » tant qu'aucun étudiant vérifié de l'établissement n'y a répondu.
- **Qui répond** : les étudiants vérifiés de l'établissement (y compris d'une composante, via `parent_id`). Plusieurs réponses par question, **une par étudiant** (modifiable, supprimable). Chaque réponse montre la date et le badge du cursus (formation, niveau, promo), ce qui situe la réponse quand l'établissement a beaucoup de formations.
- **Ordre fixe** : les questions préécrites ne s'aiment pas. Dans chaque famille, la question clé (★) vient en premier, puis les questions qui ont une réponse, puis les autres, repliées sous « En attente d'un étudiant ». Les réponses d'une même question sont triées par « j'aime » (des vérifiés de l'établissement, règle T-SOC-10).
- **Chiffre officiel** : quand la base connaît le chiffre (C2 : `capacity`, `access_rate`, `apprenticeship` ; `program_outcomes.employment_rate` des masters), il s'affiche sous la question, avec sa source. L'étudiant raconte son vécu, la base donne le chiffre.
- Les questions libres des élèves vont dans le dernier onglet, « Questions des élèves » (tri par « j'aime », bloc « À toi de répondre » pour un vérifié). Il remplace l'ancien onglet Questions-Réponses ; l'épinglage en FAQ par un modérateur disparaît.

## Les onglets d'une fiche
1. **Tronc commun**, deux onglets, choisis selon le genre d'établissement (`institutions.kind`, C1) :
   - université : `university`, `ufr`, `iut` ;
   - lycée : `lycee` ;
   - école : tout le reste (`engineering_school`, `business_school`, `art_school`, `other`).
2. **Un onglet par type de formation présent** dans l'établissement, dans l'ordre : Prépa, BTS, BUT, Licence, PASS et L.AS, Master, Ingénieur, Commerce, Sciences Po, Art et architecture, Paramédical et social, Autres formations.
3. **Questions des élèves**.

Onglet ouvert par défaut : celui du type de la formation d'où vient l'élève (`?formation=`), sinon le premier du tronc commun. L'URL garde l'onglet (`?faq=`).

### Type d'une formation (premier critère qui s'applique)
| Type | Règle (C1, C2) |
|---|---|
| PASS et L.AS | `parcoursup_track` = `PASS` ou `Licence_Las` (C2 v1.3, PR #161 de data) ; en attendant son chargement, `degree_type` = `licence` ou `other` (les PASS sont en `other`) et intitulé qui contient « accès spécifique santé », « PASS » ou « L.AS » (seules 63 L.AS sur 513 le disent dans leur nom) |
| Paramédical et social | `parcoursup_track` = `IFSI` (soins infirmiers) ou `EFTS` (travail social : éducateur, assistant de service social) ; hors Parcoursup, seulement pour `degree_type` = `school_degree`, `other` ou `rncp_title` (jamais un BTS), intitulé qui contient « kinésithérap », « orthophon », « ergothérap », « psychomotric », « manipulateur », « orthoptie », « audioprothés » ou « pédicur » |
| Sciences Po | établissement dont le nom contient « Sciences Po » ou « études politiques » |
| Art et architecture | `degree_type = 'dn_made'`, ou `kind = 'art_school'`, ou **école d'architecture** (nom de l'établissement qui contient « école nationale supérieure d'architecture » ou « école d'architecture »). Jamais sur l'intitulé de la formation : il attrape des BTS (« Architectures en métal ») |
| Ingénieur | `degree_type` dans `engineering_degree`, `specialized_engineering_degree` |
| Commerce | `kind = 'business_school'` (sauf `cpge` et `bts`) |
| Prépa, BTS, BUT | `degree_type` = `cpge`, `bts`, `but` |
| Licence | `degree_type` = `licence` ou `licence_pro` |
| Master | `degree_type` = `master`, `master_of_science` ou `specialized_master` (hors écoles de commerce, déjà en Commerce) |
| Autres formations | tout le reste : `deust`, `school_degree`, `rncp_title`, `other` |

*Règles relues par data (Edouard, 28/11 5h) : `parcoursup_track` plutôt que l'intitulé pour les L.AS, l'IFSI et le travail social ; l'architecture limitée aux écoles d'architecture.*

---

## Tronc commun · Université
### Logement et accès
- ★ Quelles résidences CROUS ou quels quartiers sont les plus pratiques pour se loger près du campus, et quel loyer mensuel faut-il prévoir ?
- Comment rejoint-on le campus depuis la gare ou le centre-ville (lignes de tram ou de bus, fréquence, temps de trajet réel) ?
- Le campus est-il excentré ou en centre-ville, et la vie étudiante se passe-t-elle sur place ?
- Est-il facile de se garer sur le campus, en voiture ou à vélo ?

### Vie sur place
- ★ Où mangent la plupart des étudiants le midi (RU, cafétéria, commerces), à quel prix et avec combien d'attente ?
- Trouve-t-on facilement une place à la BU en période de révisions, et quels sont ses horaires le soir et le week-end ?
- Quelles associations animent la vie étudiante (BDE, corpos, associations de filière), et organisent-elles un parrainage ?
- Quelles activités sportives (SUAPS) et quels jobs étudiants sur le campus (tutorat, bibliothèque) sont faciles d'accès ?
- Le service de santé étudiante et le soutien psychologique sont-ils faciles d'accès ?

## Tronc commun · École
### Logement et accès
- ★ Quelles résidences sont les plus proches de l'école (CROUS, résidences privées, logements sur le campus), et quel loyer mensuel faut-il prévoir ?
- Comment rejoint-on l'école depuis la gare ou le centre-ville (lignes, fréquence, temps de trajet réel) ?
- Le campus est-il excentré (vie étudiante sur place) ou en centre-ville ?
- Est-il facile de se garer à l'école, en voiture ou à vélo ?

### Vie sur place
- ★ Où déjeunent la plupart des étudiants le midi (RU, cafétéria de l'école, commerces), et à quel prix ?
- Quelles associations sont les plus actives (BDE, BDS, BDA, Junior-Entreprise, clubs), et comment les rejoint-on ?
- Combien coûte la cotisation BDE, et qu'inclut-elle vraiment (week-end d'intégration, réductions, événements) ?
- Quelles installations sportives sont accessibles sur le campus ou par l'école ?
- Existe-t-il des jobs rémunérés sur le campus (tutorat, accueil, missions de la Junior-Entreprise) ?

## Tronc commun · Lycée
### Logement et accès
- ★ Quelles solutions de logement existent tout près du lycée pour les externes (foyers, résidences), et à quel loyer ?
- Comment rejoint-on le lycée en transports en commun, et combien de temps faut-il depuis les logements proches ?
- Peut-on se garer près du lycée, en voiture ou à vélo ?

### Vie sur place
- ★ Les étudiants ont-ils accès à la cantine du lycée, et à quel tarif ?
- Jusqu'à quelle heure les salles de travail ou le CDI restent-ils ouverts le soir ?
- Des créneaux de sport sont-ils gardés dans l'emploi du temps, et les installations sont-elles sur place ?
- Quels événements d'intégration ou de cohésion sont organisés dans l'année ?

---

## Prépa (CPGE)
### Internat
- ★ Combien de places en internat sont disponibles, quels sont les critères d'attribution, et l'internat ferme-t-il le week-end ?
- Comment fonctionne le statut d'interne-externé (repas du matin, du midi et du soir au lycée), et quel est son tarif ?
- Peut-on travailler le soir à l'internat (salles d'étude, horaires de silence) ?

### Rythme, DS et khôlles
- ★ À quoi ressemble une semaine type (heures de début et de fin des cours) ?
- Quand ont lieu les devoirs surveillés (samedi matin ou en semaine), et combien de temps durent-ils ?
- Combien de khôlles par semaine, et sur quels créneaux ?
- Arrive-t-on à garder du temps pour dormir, faire du sport ou rentrer chez soi le week-end ?

### Encadrement, passage et réorientation
- ★ Combien êtes-vous par classe en première et en deuxième année ? · *chiffre officiel : places (Parcoursup)*
- Comment se décide le passage en deuxième année, et l'accès aux classes étoilées quand il y en a ?
- Comment l'équipe encadre-t-elle les TIPE ou les travaux personnels ?
- Comment marchent les équivalences ECTS avec l'université partenaire si l'on se réoriente après la première année ?

### Concours et préparation
- ★ Quelles banques de concours et quelles écoles visent et intègrent la plupart des élèves ?
- Comment sont organisés les concours blancs et l'entraînement aux oraux ?
- Dans ta classe, beaucoup d'élèves ont-ils cubé (5/2), et comment le lycée l'accepte-t-il ?

### Coût
- ★ Quels frais faut-il prévoir par an (scolarité, demi-pension, inscription obligatoire à l'université) ?

## BTS
### Rythme et encadrement
- ★ À quoi ressemble l'emploi du temps d'une semaine, et combien êtes-vous par classe ? · *chiffre officiel : places (Parcoursup)*
- La formation a-t-elle lieu dans un lycée public, un lycée privé sous contrat ou un CFA ?
- Comment l'assiduité est-elle suivie (appel à chaque heure, ENT) ?
- Comment se répartissent les matières générales (culture générale, langues, économie-droit) et les enseignements professionnels ?
- Combien de travail personnel (devoirs, contrôles) faut-il chaque semaine ?

### Stages, alternance et matériel
- ★ Combien de temps durent les stages en 1re et en 2e année, et à quelles périodes ?
- Le BTS peut-il se faire en apprentissage (en 2e année ou sur les deux ans), et avec quel rythme lycée-entreprise ? · *chiffre officiel : apprentissage*
- L'équipe aide-t-elle à trouver une entreprise (fichier d'anciens maîtres de stage) ?
- Quel matériel, logiciel ou tenue faut-il acheter à la rentrée, et pour quel budget ?

### Examens et après le BTS
- ★ Quelle part de l'examen se passe en contrôle en cours de formation (CCF), et quelle part en épreuves finales ?
- Quels sont les frais de scolarité par an, surtout si l'établissement est privé ?
- Vers quelles poursuites d'études partent les diplômés de ta section (licence pro, BUT, bachelor, prépa ATS) ?
- Trouve-t-on facilement du travail dans la région juste après le BTS ?

## BUT
### Pédagogie, SAÉ et rythme
- ★ Combien d'heures de cours par semaine, et quelle part de TP ?
- Comment s'organisent les SAÉ, et faut-il un ordinateur portable personnel dès la rentrée ?
- L'évaluation se fait-elle entièrement en contrôle continu, et comment sont validées les compétences ?
- L'appel est-il fait à chaque cours, et quelles sont les règles sur les absences ?
- De quels équipements dispose le département (ateliers, salles informatiques, matériel technique) ?

### Alternance et stages
- ★ À partir de quelle année le BUT se fait-il en alternance (2e ou 3e), et avec quel rythme IUT-entreprise ? · *chiffre officiel : apprentissage*
- Combien de temps durent les stages obligatoires sur les trois ans ?
- L'IUT a-t-il des entreprises partenaires ou des forums pour trouver un stage ou une alternance ?
- Quelle gratification ou quel salaire touchent les étudiants en stage et en apprentissage ?

### Spécialisation et poursuite d'études
- ★ Quand et comment choisit-on son parcours en 2e année, et les places par parcours sont-elles limitées ?
- Peut-on partir un semestre à l'étranger, ou faire son stage à l'international ?
- Dans ta promo, combien travaillent directement après le BUT, et combien continuent en master ou en école ?

## Licence
### Organisation des cours et autonomie
- ★ Combien d'heures de cours par semaine, et comment se répartissent cours magistraux et TD ?
- L'appel est-il fait en TD et en TP, et comment justifie-t-on une absence ?
- Combien de travail personnel par semaine faut-il vraiment pour suivre ?
- Les supports des cours magistraux sont-ils en ligne sur l'ENT, ou faut-il tout prendre en notes ?

### Examens et validation
- ★ Les évaluations se font-elles en contrôle continu intégral, ou par des partiels en fin de semestre ?
- Comment marchent la compensation entre matières et entre semestres, et la session de rattrapage ?
- En L1, beaucoup d'étudiants de ta promo ont-ils décroché ou se sont-ils réorientés, et qu'est-ce qui a aidé ceux qui ont tenu ?
- Existe-t-il un tutorat par des étudiants de L2, de L3 ou de master pour aider en première année ?

### Parcours et poursuite d'études
- ★ Comment choisit-on ses options ou sa mineure en L1, et est-il facile de changer de mention en cours de route ?
- La licence propose-t-elle une option accès santé (L.AS), et comment concilier sa charge de travail avec la majeure ?
- Un stage est-il prévu en L2 ou en L3, et la fac aide-t-elle à trouver une convention ?
- Vers quels masters ou quelles autres poursuites d'études partent la plupart des étudiants après la L3 ?

### Budget
- ★ Quels frais faut-il prévoir à la rentrée en plus de la CVEC et des droits nationaux (polycopiés, matériel) ?
- Peut-on avoir un job étudiant à côté avec cet emploi du temps ?

## PASS et L.AS
### Organisation des cours et mineures
- ★ Les cours magistraux se suivent-ils en amphi, ou surtout en vidéo depuis chez soi ?
- Comment se répartit la semaine entre la santé et la mineure (PASS), ou la licence majeure (L.AS) ?
- Quelle charge de travail demande vraiment la mineure choisie ?
- Quelles différences concrètes entre PASS et L.AS dans cette université, pour l'organisation et pour l'accès en 2e année ?
- À quelle distance se trouve le pôle santé du campus où ont lieu les cours de la mineure ?

### Examens, sélection et tutorat
- ★ Comment fonctionne le tutorat de la faculté (examens blancs, polycopiés, parrainage), et est-il gratuit ?
- Quel est le format des épreuves écrites (QCM, questions rédactionnelles, points négatifs) ?
- Quel poids ont les écrits par rapport aux oraux pour entrer en 2e année (médecine, maïeutique, odontologie, pharmacie, kiné) ?
- Que se passe-t-il si l'on valide l'année sans être admis en santé (passage en L2, rattrapages) ?

### Budget et quotidien
- ★ Dans ta promo, beaucoup d'étudiants ont-ils pris une prépa privée en plus du tutorat ? Était-ce utile, et à quel prix ?
- Quel budget faut-il prévoir pour imprimer les cours et les annales ?
- Faut-il réserver sa place à la BU santé, et quels sont ses horaires en période de révisions ?
- Peut-on garder une activité sportive chaque semaine avec cet emploi du temps ?

## Master
### Sélection et prérequis
- ★ De quelles licences ou de quels parcours vient la plupart de ta promo ?
- Qu'est-ce qui pèse le plus dans le dossier (notes, lettre de motivation, stages, entretien) ?
- Quelles compétences techniques ou de langue vaut-il mieux maîtriser avant d'entrer en M1 ?
- Combien êtes-vous en cours en M1, puis en M2 ? · *chiffre officiel : places et taux d'accès (Mon Master)*

### Rythme, cours et alternance
- ★ Comment se répartissent cours théoriques, séminaires et projets de groupe dans la semaine ?
- Le master est-il ouvert à l'alternance dès le M1 ou seulement en M2, et avec quel rythme fac-entreprise ? · *chiffre officiel : apprentissage*
- L'emploi du temps en formation initiale permet-il d'avoir un job étudiant ?
- Les étudiants de master ont-ils des salles de travail réservées ?

### Stages, mémoire et recherche
- ★ Combien de temps durent les stages de M1 et de M2, et à quelle période de l'année ?
- Le réseau des anciens ou les enseignants diffusent-ils des offres de stage ou d'alternance ?
- Quel format a le mémoire (recherche appliquée, rapport de stage), et comment choisit-on son directeur ?
- Le master prépare-t-il au doctorat, et dans ta promo, beaucoup continuent-ils en thèse ?

### Insertion et ouverture
- ★ Sur quels postes et dans quels secteurs les diplômés de ta promo ont-ils trouvé du travail ? · *chiffre officiel : taux d'emploi à 18 mois (InserSup)*
- Des professionnels extérieurs interviennent-ils régulièrement dans les cours ?
- Peut-on faire un semestre d'échange à l'étranger, ou une année de césure entre le M1 et le M2 ?

## Ingénieur
### Admission et rythme
- ★ Par quelles voies la plupart de ta promo est-elle entrée (concours après prépa, prépa intégrée, admission sur titre après L2, L3 ou BUT) ?
- À quoi ressemble une semaine type (heures de début et de fin, demi-journée libre pour le sport ou les associations, cours le samedi) ?
- L'appel est-il fait en cours magistral et en TD ou TP, ou la présence est-elle libre ?
- Quel niveau de langue (TOEIC, TOEFL, IELTS) faut-il atteindre pour obtenir le diplôme ?

### Coût et financement
- ★ Combien coûte vraiment une année (frais de scolarité hors CVEC, frais de rentrée : BDE, matériel, voyages) ?
- L'école propose-t-elle l'apprentissage ou le contrat de professionnalisation, et à partir de quelle année ? · *chiffre officiel : apprentissage*
- Combien de temps durent les stages obligatoires chaque année (1A, 2A, 3A), et quelle gratification touchent les étudiants ?
- L'école a-t-elle des aides financières internes (bourses, exonérations) ?

### Ouverture et débouchés
- ★ Une mobilité à l'étranger (semestre d'échange ou stage) est-elle obligatoire, et quelles destinations sont les plus accessibles ?
- L'année de césure est-elle facilement accordée entre la 2e et la 3e année ?
- Quels doubles diplômes sont accessibles (école de commerce, université, autre école d'ingénieurs, à l'étranger) ?
- Dans ta promo, vers quels secteurs et quels employeurs partent les diplômés (grands groupes, conseil, startups, laboratoires) ?

## Commerce
### Coût et financement
- ★ Combien coûtent précisément les frais de scolarité chaque année, et quels frais s'ajoutent (séminaires, cotisations) ?
- À partir de quelle année peut-on passer en alternance (frais payés par l'entreprise) ?
- Quelles bourses internes, exonérations ou prêts partenaires l'école propose-t-elle aux boursiers ?
- Peut-on financer une partie de ses études par des missions de la Junior-Entreprise ?

### Rythme et pédagogie
- ★ Combien d'heures de cours par semaine, et quels créneaux restent libres pour les associations ?
- Quelle part des cours est en anglais dès la première année ?
- Comment marchent les évaluations (contrôle continu, travaux de groupe, partiels) et la gestion des absences ?

### International et stages
- ★ Combien de temps à l'étranger est obligatoire pour obtenir le diplôme (échange, campus à l'étranger, stage) ?
- Comment sont attribuées les universités partenaires (moyenne, TOEFL ou IELTS, entretien) ?
- Combien durent les stages chaque année, et l'année de césure est-elle courante ?
- Quels doubles diplômes sont accessibles (ingénieur, droit, sciences politiques, université étrangère) ?

### Vie associative et réseau
- ★ Comment entre-t-on dans les associations (entretiens, campagnes BDE ou BDS) ?
- Quel budget faut-il prévoir par an pour les événements étudiants (WEI, ski, galas) ?
- Comment le Career Center aide-t-il à trouver ses stages ?
- Dans ta promo, vers quels métiers et quels secteurs partent les diplômés (audit, finance, marketing, conseil, entrepreneuriat) ?

## Sciences Po
### Admission et frais
- ★ Par quelles voies êtes-vous entrés (concours commun, concours propre, admission en master), et combien êtes-vous dans la promo ?
- Comment fonctionnent les droits d'inscription calculés selon les revenus du foyer ?

### Organisation des études
- ★ Comment se répartissent cours magistraux et conférences de méthode dans la semaine ?
- Quelle charge de travail demandent les conférences de méthode (exposés, fiches de lecture, galops d'essai) ?
- Quelles langues sont enseignées (LV1, LV2, langues rares), et quel niveau est attendu ?
- Le premier cycle reste-t-il pluridisciplinaire pendant deux ans, ou peut-on se spécialiser dès la 2e année ?

### 3e année à l'étranger et masters
- ★ Comment s'organise la 3e année obligatoire à l'étranger (année en université partenaire, ou année mixte stage et études) ?
- Sur quels critères sont attribués les vœux d'universités partenaires ?
- Quelles spécialisations de master l'école propose-t-elle en 4e et 5e année ?
- Quels doubles diplômes ou partenariats existent (autres IEP, journalisme, droit, commerce) ?

### Vie associative et débouchés
- ★ Quelles associations structurent la vie de l'école (éloquence, simulation de l'ONU, médias étudiants, sport) ?
- L'école prépare-t-elle aux concours de la haute fonction publique (INSP, magistrature) ?
- Quel accompagnement existe pour trouver ses stages de 3e et de 5e année ?
- Dans ta promo, vers quels secteurs partent les diplômés (public, conseil, relations internationales, privé) ?

## Art et architecture
### Ateliers et équipements
- ★ À quelles heures peut-on accéder aux ateliers et aux salles de maquettes (tard le soir, le week-end) ?
- Quels équipements sont à disposition (imprimantes 3D, découpe laser, ateliers bois et métal, studios photo) ?
- Vaut-il mieux habiter tout près de l'école pour transporter maquettes et cartons à dessin ?

### Rythme, projets et jurys
- ★ Combien de travail personnel faut-il en dehors des ateliers, surtout avant les rendus ?
- Comment se répartissent cours théoriques et heures d'atelier ou de projet ?
- À quelle fréquence ont lieu les rendus et les soutenances devant un jury ?
- Les enseignants sont-ils disponibles pour les corrections de projets ?

### Budget et matériel
- ★ Quel budget faut-il vraiment prévoir pour les fournitures, les matériaux de maquette et les impressions grand format ?
- Quels sont les frais d'inscription par an ?
- L'école propose-t-elle des aides ou des achats groupés pour le matériel ?
- Peut-on travailler à l'école (moniteur d'atelier, bibliothèque, médiation) ?

### Stages, mobilité et débouchés
- ★ Comment l'école aide-t-elle à constituer son portfolio et à trouver son premier poste ou sa première agence ?
- Quels stages obligatoires jalonnent le cursus (chantier, première pratique en agence ou en studio), et pour quelle durée ?
- Quelles destinations d'échange sont accessibles, et en quelle année ?
- Existe-t-il des doubles cursus (architecte-ingénieur) ou des passerelles vers d'autres écoles ?

## Paramédical et social
### Institut et mobilité
- ★ Faut-il le permis et une voiture pour aller sur les lieux de stage de la région ?
- L'institut est-il rattaché à un hôpital, à une université ou à une association, et où ont lieu les cours ?
- Les étudiants ont-ils accès à un restaurant à tarif étudiant (RU, self de l'hôpital ou de l'institut) ?

### Cours et stages
- ★ Quel est le rythme entre semaines de cours et semaines de stage sur l'année ?
- Les stages sont-ils attribués par l'institut, ou peut-on choisir son secteur ?
- Quels sont les horaires en stage (matin, après-midi, nuits, week-ends), et les tuteurs encadrent-ils vraiment ?
- Comment se passent l'analyse de pratique et le suivi au retour de stage ?

### Évaluations et charge de travail
- ★ Combien de travail personnel faut-il le soir, en période de cours et pendant les stages ?
- Combien d'heures de cours par semaine, et la présence est-elle obligatoire partout ?
- Comment se passent les évaluations (partiels, simulations, validation des compétences en stage) ?
- Comment marchent les rattrapages d'une unité ou d'une compétence non validée ?

### Coût, indemnités et après le diplôme
- ★ Quels sont les frais de scolarité, et quelles aides existent (bourse sanitaire et sociale de la Région, contrat d'engagement) ?
- Combien touche-t-on en stage, et les frais kilométriques sont-ils remboursés ?
- Quel budget faut-il prévoir à la rentrée pour le matériel, les livres et, si besoin, les tenues professionnelles ?
- Quelles spécialisations ou poursuites d'études sont possibles après le diplôme d'État ?

## Autres formations
*(Nouveau modèle : DEUST, bachelors, titres RNCP et formations sans type précis. Les licences pro vont avec les licences, les MSc et mastères spécialisés avec les masters.)*
### Admission et rythme
- ★ Comment as-tu été admis (dossier, entretien, concours), et qu'est-ce qui a compté ?
- À quoi ressemble une semaine type, et combien de travail personnel faut-il ?
- L'appel est-il fait, et la présence est-elle obligatoire ?

### Coût et financement
- ★ Combien coûte vraiment une année (frais de scolarité, frais annexes, matériel) ?
- La formation se fait-elle en alternance, et avec quel rythme ? · *chiffre officiel : apprentissage*
- Combien durent les stages, et quelle gratification touchent les étudiants ?

### Après la formation
- ★ Dans ta promo, que font les diplômés juste après (emploi, poursuite d'études) ?
- Le diplôme est-il reconnu par l'État (diplôme national, titre RNCP, visa), et cela a-t-il compté pour la suite ?
- L'équipe aide-t-elle à trouver un stage ou un emploi ?

---

## Retouches par rapport à la liste d'origine
**1. Questions de vie quotidienne regroupées dans le tronc commun** (décision de Nassim, 28/11 4h) : logement, accès, restauration, BU, associations, sport, jobs sur le campus. Elles sortent de chaque modèle par type pour ne pas se répéter dans une université qui a 190 formations. Sont concernées les familles d'origine « Logements et accès », « Vie de campus » (ingénieurs), « Logement, campus et accès », « Vie étudiante et budget » (licence, en partie), « Internat, logement et restauration » (prépas), « Campus IUT et accès », « Campus santé et conditions de travail » (en partie), « Établissement, accès et cadre » (BTS, en partie), « Admission, frais et campus » (IEP, en partie), « Ateliers, locaux et accès » (art, en partie), « Institut, accès et mobilité » (paramédical, en partie). L'internat reste aussi dans l'onglet Prépa (demande de Nassim), où il compte le plus. Restent dans leur modèle les questions propres à la formation : équipements du département (BUT), distance entre le pôle santé et le campus de la mineure, BU santé (PASS), self de l'hôpital (paramédical), habiter près de l'école avec des maquettes (art).

**2. Chiffres officiels tournés vers le vécu** (validé par Nassim, 28/11 5h40). Un étudiant n'a pas de chiffre fiable ; quand la base l'a, il est affiché à côté.
| Modèle | Avant | Après |
|---|---|---|
| Licence | Quel est le taux de passage constaté entre la L1 et la L2 dans cette licence ? | En L1, beaucoup d'étudiants de ta promo ont-ils décroché ou se sont-ils réorientés, et qu'est-ce qui a aidé ceux qui ont tenu ? |
| Master | Quel est l'effectif exact de la promotion en M1 puis en M2 ? | Combien êtes-vous en cours en M1, puis en M2 ? (+ places et taux d'accès de Mon Master) |
| Master | Le master prépare-t-il aussi à la poursuite en doctorat et quelle part de la promo emprunte cette voie ? | … et dans ta promo, beaucoup continuent-ils en thèse ? |
| Master | Dans quels secteurs et sur quels intitulés de postes précis s'insèrent les diplômés à la sortie ? | Sur quels postes et dans quels secteurs les diplômés de ta promo ont-ils trouvé du travail ? (+ taux d'emploi InserSup) |
| Prépa | Quel est l'effectif moyen d'une classe en première et en deuxième année ? | Combien êtes-vous par classe… ? (+ places Parcoursup) |
| Prépa | Quelle proportion d'élèves fait le choix de cuber (5/2) et quelles sont les conditions d'acceptation ? | Dans ta classe, beaucoup d'élèves ont-ils cubé (5/2), et comment le lycée l'accepte-t-il ? |
| PASS et L.AS | Quelle proportion d'étudiants s'inscrit à une prépa privée en parallèle du tutorat universitaire et quels sont les tarifs pratiqués autour de la fac ? | Dans ta promo, beaucoup d'étudiants ont-ils pris une prépa privée en plus du tutorat ? Était-ce utile, et à quel prix ? |
| BUT | Quels sont les débouchés réels après le BUT (insertion directe vs poursuite en master ou école) ? | Dans ta promo, combien travaillent directement après le BUT, et combien continuent en master ou en école ? |
| Ingénieur, Commerce, Sciences Po | Dans quels secteurs… partent la majorité des diplômés ? | Dans ta promo, vers quels secteurs… partent les diplômés ? |

**3. Une question clé par famille (★)**, affichée en premier : celle qui décide le plus souvent d'un vœu (le loyer, le rythme, le coût, la sélection).

**4. Ajouts.** Le modèle « Autres formations » (sans lui, les établissements qui n'ont que des licences pro, des bachelors ou des titres RNCP n'auraient pas de FAQ) ; une famille « Budget » en licence (frais de rentrée, job à côté) ; « Vers quels masters partent les étudiants après la L3 ? » (licence) ; « Arrive-t-on à garder du temps pour dormir, faire du sport ou rentrer chez soi ? » (prépa) ; « Le service de santé étudiante et le soutien psychologique sont-ils faciles d'accès ? » (tronc commun université, repris de PASS).

**6. Paramédical et social** (remarque de data, 28/11 6h45) : trois questions propres à l'hôpital sont reformulées pour valoir aussi pour le travail social (institut de rattachement, restauration, budget de rentrée).

**5. Formulation.** Questions raccourcies, tutoiement, une idée principale par question quand c'était possible, sans changer le sens. En base, espaces insécables avant `? ! :` et dans les guillemets.

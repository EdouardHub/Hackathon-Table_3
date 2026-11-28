# Évaluation de la reco (T-REC-11)

*Rapport généré par `web/src/features/reco/evaluation/run-evaluation.mjs` le 28/11/2026 08:33:21, sur la base dev. Ne pas modifier à la main : relancer le script.*

**Score global : 26 attendus sur 52 trouvés dans les 10 premières formations (50 %).**
Dans toute la liste renvoyée (50 formations au plus) : 42 sur 52 (81 %).

Méthode : chaque profil est envoyé à `POST /api/reco` avec les poids par défaut. Un attendu est un type de formation qu'un conseiller d'orientation proposerait ; il compte s'il apparaît dans les 10 premières formations distinctes (les formations de même intitulé sont regroupées). Profils et attendus : `profiles.json`.

| Profil | Origine | Attendus dans le top 10 | Attendus dans la liste | Rang du 1er attendu | Top 10 sans taux d'accès | Phrase lue par le LLM |
|---|---|---|---|---|---|---|
| `lycee-data` | manuel | 2 / 5 | 5 / 5 | 1 | 3 / 10 | oui |
| `lycee-cinema` | manuel | 2 / 5 | 3 / 5 | 1 | 2 / 10 | oui |
| `master-ensai` | manuel | 5 / 5 | 5 / 5 | 1 | 3 / 10 | oui |
| `lycee-sante` | manuel | 2 / 5 | 5 / 5 | 6 | 1 / 10 | oui |
| `bac-pro-auto` | manuel | 2 / 5 | 2 / 5 | 5 | 0 / 10 | oui |
| `lycee-applis` | llm:qwen3-6-35b-moe (relu) | 2 / 4 | 4 / 4 | 2 | 7 / 10 | oui |
| `reorientation-social` | llm:qwen3-6-35b-moe (relu) | 1 / 5 | 3 / 5 | 10 | 3 / 10 | oui |
| `bac-techno-environnement` | llm:qwen3-6-35b-moe (relu) | 1 / 5 | 2 / 5 | 1 | 0 / 10 | oui |
| `master-droit` | llm:qwen3-6-35b-moe (relu) | 2 / 4 | 4 / 4 | 2 | 0 / 10 | oui |
| `bts-hotellerie` | llm:qwen3-6-35b-moe (relu) | 2 / 4 | 4 / 4 | 3 | 2 / 10 | oui |
| `terminale-aero-prepa` | manuel | 5 / 5 | 5 / 5 | 1 | 2 / 10 | oui |

## Détail par profil

### `lycee-data` · Lycéen, maths et informatique, veut travailler dans la data (profil de démo)

- Phrase de projet : « J'aime les maths et je voudrais travailler dans la data. »
- Attendus (2 / 5) : BUT Science des données : rang 1 · Licence MIASHS ou maths appliquées : rang 47 · Prépa MPSI ou MP2I : rang 12 · Formation en statistique : rang 3 · Licence ou BUT informatique : rang 24
- 50 formations renvoyées en 3.1 s

1. **93 %** · C.M.I - Cursus Master en Ingénierie - Mathématiques - Parcours Science des données (other) · Université de Bretagne Sud - Site de Vannes, Vannes · adéquation 88 %, sélectivité 44 % · parcoursup
2. **87 %** · cycle pluridisciplinaire d'études supérieures - Sciences des données, arts et cultures (school_degree) · Université Paris sciences et lettres, Paris 6e Arrondissement, 2 établissements · adéquation 91 %, sélectivité n. r. · direct
3. **86 %** · C.M.I - Cursus Master en Ingénierie - Mathématiques - Ingénierie de la Statistique et Informatique (ISI) (other) · Université de Bordeaux, Talence · adéquation 77 %, sélectivité 71 % · parcoursup
4. **80 %** · BUT - Science des données (but) · IUT de Paris - Rives de Seine - Université Paris Cité, Paris 16e Arrondissement, 15 établissements · adéquation 81 %, sélectivité 86 % · parcoursup
5. **80 %** · BUT science des données parcours visualisation, conception d'outils décisionnels (but) · Lycée Jacques Duhamel, Dole · adéquation 81 %, sélectivité n. r. · direct
6. **80 %** · cycle pluridisciplinaire d'études supérieures - Sciences des données, société et santé (school_degree) · Lycée International-Palaiseau-Paris-Saclay, Palaiseau · adéquation 80 %, sélectivité n. r. · direct
7. **80 %** · Cycle pluridisciplinaire d'Études Supérieures - Sciences des données, environnement et gestion des ressources naturelles (licence) · Université d'Orléans, Orléans · adéquation 80 %, sélectivité 42 % · parcoursup
8. **78 %** · Formation Bac + 4 - Bachelor Data science for responsible business (engineering_degree) · Centrale Lyon, Ecully · adéquation 71 %, sélectivité 41 % · parcoursup
9. **73 %** · CUPGE - Cycle universitaire préparatoire aux grandes écoles - Parcours Informatique, Mathématiques (other) · Université de Caen Normandie, Caen · adéquation 68 %, sélectivité 15 % · parcoursup
10. **73 %** · CUPGE - Classe Préparatoire Universitaire Mathématiques - Physique - Informatique (other) · Université de Lorraine - Faculté des Sciences et Technologies - site de Nancy (54), Vandoeuvre-lès-Nancy · adéquation 68 %, sélectivité 41 % · parcoursup

### `lycee-cinema` · Lycéenne, aime filmer et monter (profil de démo « filière discrète »)

- Phrase de projet : « J'aime filmer et monter des vidéos, je voudrais travailler dans le cinéma. »
- Attendus (2 / 5) : BTS audiovisuel : absent · Licence cinéma ou arts du spectacle : rang 17 · DN MADE image ou animation : rang 1 · BUT Métiers du multimédia et de l'internet : absent · École ou formation de cinéma : rang 1
- 50 formations renvoyées en 2.7 s

1. **86 %** · DN MADE - Animation - Spécialité : Cinéma d'Animation 2D (dn_made) · Lycée Estienne Esaig, Paris 13e Arrondissement, 2 établissements · adéquation 89 %, sélectivité 99 % · parcoursup
2. **86 %** · DN MADE - Animation - Spécialité : Cinéma d'animation 3D (dn_made) · Lycée Estienne Esaig, Paris 13e Arrondissement · adéquation 89 %, sélectivité 99 % · parcoursup
3. **86 %** · DN MADE - Animation - Spécialité : Cinéma d'animation et matériaux graphiques. (dn_made) · Lycée René Descartes, Cournon-d'Auvergne · adéquation 89 %, sélectivité 92 % · parcoursup
4. **86 %** · DN MADE - Animation - Spécialité : Cinéma d'animation au service de la fiction (dn_made) · Institut Sainte-Genevieve, Paris 6e Arrondissement · adéquation 89 %, sélectivité 92 % · parcoursup
5. **86 %** · DN MADE - Animation - Spécialité : Cinéma d'animation au service du réel (dn_made) · Institut Sainte-Genevieve, Paris 6e Arrondissement · adéquation 89 %, sélectivité 82 % · parcoursup
6. **83 %** · cycle maquillage cinéma et FX (school_degree) · TRAVELLING, École Supérieure du Cinéma et de la Télévision, Mauguio · adéquation 77 %, sélectivité n. r. · direct
7. **83 %** · formation supérieure en cinéma et audiovisuel - prépa Ciné-Sup (school_degree) · Lycée général Gabriel Guist'Hau, Nantes · adéquation 77 %, sélectivité n. r. · direct
8. **83 %** · Classe de mise à niveau Cinéma-Audiovisuel (other) · Lycée Robert Doisneau, Corbeil-Essonnes, 3 établissements · adéquation 77 %, sélectivité 70 % · parcoursup
9. **83 %** · Préparation concours écoles de cinéma, photo et son (CINÉ-PHOTO-SON) (other) · Lycée Saint Stanislas, Nîmes · adéquation 77 %, sélectivité 0 % · parcoursup
10. **83 %** · Classe préparatoire aux études supérieures - Cinéma audiovisuel - parcours scénario (other) · Lycée Marseilleveyre, Marseille 8e Arrondissement · adéquation 77 %, sélectivité 95 % · parcoursup

### `master-ensai` · Élève ingénieur en statistique (bac+4), vise la data dans la finance (profil de démo)

- Phrase de projet : « Je veux devenir data scientist dans la finance, idéalement en alternance. »
- Attendus (5 / 5) : Master de statistique : rang 3 · Master d'actuariat : rang 1 · Master de science des données : rang 2 · Master de finance quantitative ou d'économétrie : rang 1 · Master de maths appliquées : rang 1
- 50 formations renvoyées en 1.4 s

1. **80 %** · Master Mathématiques et informatique appliquées aux sciences humaines et sociales - miashs - Ingénierie de la donnée et actuariat-finance en alternance (master) · Facultés libres de l'Ouest, Angers · adéquation 71 %, sélectivité n. r. · monmaster
2. **77 %** · Master Mathématiques et informatique appliquées aux sciences humaines et sociales - miashs - Ingénierie continue pour les écosystèmes logiciels et données (ICE-LD) (master) · Université Toulouse - Jean Jaurès, Toulouse · adéquation 71 %, sélectivité 97 % · monmaster
3. **73 %** · Master Statistique et économie du risque - Data Science et Actuariat (DSA) (master) · Université Paris Nanterre, Nanterre, 2 établissements · adéquation 71 %, sélectivité 99 % · monmaster
4. **72 %** · Master Méthodes informatiques appliquées à la gestion des entreprises - MIAGE - M1 MIAGE - Ingénierie Logicielle pour la Science des Données - Apprentissage (PR707) (master) · Université Paris-Saclay, Palaiseau · adéquation 63 %, sélectivité 97 % · monmaster
5. **70 %** · Master Mathématiques appliquées, statistique - Ingénierie des risques économiques et financiers - Finance, Actuariat, Economic Risks and Data Science (master) · Université de Bordeaux, Talence · adéquation 92 %, sélectivité 93 % · monmaster
6. **69 %** · Master Informatique - Informatique et ingénierie des données (IID) (master) · Université Paris 8, Saint-Denis, 3 établissements · adéquation 63 %, sélectivité 99 % · monmaster
7. **69 %** · Master Mathématiques appliquées, statistique - MIASHS - Modélisation des données - Alternance (Contrat Pro + Apprentissage) (master) · Université de Lille, Lille · adéquation 57 %, sélectivité n. r. · monmaster
8. **65 %** · Master Statistique et économie du risque - Gestion du Risque et Actuariat (GRA) (master) · Université Paris Nanterre, Nanterre, 2 établissements · adéquation 57 %, sélectivité 99 % · monmaster
9. **65 %** · Master Mathématiques et applications - M1 Ingénierie Statistique, Actuariat et Data science (ISADS) (PR1221) (master) · Université Paris-Saclay, Palaiseau · adéquation 89 %, sélectivité 94 % · monmaster
10. **64 %** · Master Informatique - Data Sciences For Societal Challenges (master) · Université de Tours, Tours, 2 établissements · adéquation 47 %, sélectivité n. r. · monmaster

### `lycee-sante` · Lycéen SVT et physique-chimie, veut soigner

- Phrase de projet : « Je veux soigner les gens, peut-être devenir médecin ou kiné. »
- Attendus (2 / 5) : PASS (accès santé) : rang 29 · L.AS (licence accès santé) : rang 10 · Formation en soins infirmiers : rang 6 · Masso-kinésithérapie : rang 33 · Licence de biologie ou sciences de la vie : rang 15
- 50 formations renvoyées en 2.2 s

1. **79 %** · C.M.I - Cursus Master en Ingénierie - Biologie-Santé (other) · Université de Poitiers, Poitiers · adéquation 65 %, sélectivité 91 % · parcoursup
2. **75 %** · C.M.I - Cursus Master en Ingénierie - Sciences pour la santé - Génie biotechnologique (other) · La Rochelle Université, La Rochelle · adéquation 58 %, sélectivité 53 % · parcoursup
3. **67 %** · BTS - Services - Biologie médicale (bts) · Lycée Pierre-Gilles de Gennes - ENCPB, Paris 13e Arrondissement, 36 établissements · adéquation 65 %, sélectivité 82 % · parcoursup
4. **65 %** · Formation d'ingénieur Bac + 5 - Série générale (engineering_degree) · Université de technologie de Compiègne, Compiègne, 21 établissements · adéquation 42 %, sélectivité 78 % · parcoursup
5. **65 %** · Formation d'ingénieur Bac + 5 - Bac Général (engineering_degree) · ESITECH - partenaire INSA, Saint-Etienne-du-Rouvray, 59 établissements · adéquation 42 %, sélectivité 46 % · parcoursup
6. **64 %** · D.E Infirmier (other) · IFSI HCL-Secteur Est, Lyon, 341 établissements · adéquation 54 %, sélectivité 73 % · parcoursup
7. **64 %** · diplôme d'État de technicien de laboratoire médical (other) · Institut de formation de techniciens de laboratoire médical du CHU Amiens-Picardie, Amiens · adéquation 54 %, sélectivité n. r. · direct
8. **64 %** · Licence - Portail Sciences pour la santé (licence) · Université de Caen Normandie, Caen, 18 établissements · adéquation 54 %, sélectivité 33 % · parcoursup
9. **64 %** · D.E Technicien de Laboratoire Médical (other) · INSTITUT DE FORMATION DE TECHNICIENS DE LABORATOIRE MÉDICAL (IFTLM) SITE IFPS DU CHRU DE TOURS, Chambray-lès-Tours, 3 établissements · adéquation 54 %, sélectivité 76 % · parcoursup
10. **64 %** · Licence - Sciences pour la santé - Licence accès santé première année BI - Accès Santé (licence) · Université de Cergy-Pontoise - CY SUP, Cergy · adéquation 54 %, sélectivité 85 % · parcoursup

### `bac-pro-auto` · Bac pro, répare des voitures et des motos

- Phrase de projet : « Je répare des voitures et des motos, je veux continuer dans l'entretien des véhicules. »
- Attendus (2 / 5) : BTS Maintenance des véhicules : rang 10 · BTS Maintenance des matériels : absent · Formation moto ou motocycles : rang 5 · Carrosserie : absent · Après-vente automobile : absent
- 50 formations renvoyées en 1.4 s

1. **78 %** · CUPGE - Sciences pour l'ingénieur (other) · Université de Toulouse, Toulouse · adéquation 70 %, sélectivité 43 % · parcoursup
2. **78 %** · CUPGE - Cycle Universitaire Préparatoire aux Grandes Ecoles - CUPGE Scientifique - Cycle Universitaire Préparatoire aux Grandes Ecoles d'ingénieur (other) · CY Cergy Paris Université, Cergy · adéquation 70 %, sélectivité 51 % · parcoursup
3. **78 %** · CUPGE - Cursus préparatoire aux concours des grandes écoles d'ingénieurs (other) · Lyon-I université, Villeurbanne · adéquation 70 %, sélectivité 50 % · parcoursup
4. **78 %** · CPGE - TSI - (en 3 ans, destinée aux bacs professionnels) (cpge) · Lycée Emmanuel d'Alzon, Nîmes, 5 établissements · adéquation 70 %, sélectivité 4 % · parcoursup
5. **74 %** · BTS - Production - Motorisations toutes énergies (bts) · Ensemble scolaire Isaac de l'Etoile - Le Porteau, Poitiers, 10 établissements · adéquation 65 %, sélectivité 8 % · parcoursup
6. **74 %** · BTS - Production - Motorisations toutes énergies - parcours Marine Nationale/Maistrance-Défense (bts) · Lycée Vauban, Brest · adéquation 65 %, sélectivité 90 % · parcoursup
7. **74 %** · CUPGE - Cycle universitaire préparatoire aux grandes écoles - Mécanique (other) · Université de Montpellier, Montpellier · adéquation 65 %, sélectivité 52 % · parcoursup
8. **71 %** · FCIL - Technicien motoriste option Mécanique Hors Bord (other) · Lycée professionnel Emile James, Etel · adéquation 62 %, sélectivité 54 % · parcoursup
9. **71 %** · FCIL - Technicien motoriste option Mécanique In Bord (other) · Lycée professionnel Emile James, Etel · adéquation 62 %, sélectivité 42 % · parcoursup
10. **71 %** · BTS - Production - Maintenance des véhicules option motocycles (bts) · Lycée professionnel Jacques Brel, Choisy-le-Roi, 5 établissements · adéquation 61 %, sélectivité 68 % · parcoursup

### `lycee-applis` · Terminale générale maths et NSI, veut créer des applications mobiles

- Phrase de projet : « Je rêve de créer des applications mobiles innovantes qui simplifient la vie quotidienne. Je veux allier logique et créativité dans un secteur en pleine expansion. »
- Attendus (2 / 4) : BUT Informatique : rang 35 · Licence Informatique : rang 42 · BTS Services informatiques aux organisations : rang 6 · Prépa MP2I ou MPSI : rang 2
- 50 formations renvoyées en 2.4 s

1. **79 %** · bachelor développeur informatique - jeu vidéo (school_degree) · Gaming Campus Paris, Puteaux · adéquation 79 %, sélectivité n. r. · direct
2. **70 %** · CPGE - MPSI (cpge) · Lycée Saint-Louis (6ème), Paris 6e Arrondissement, 124 établissements · adéquation 70 %, sélectivité 87 % · parcoursup
3. **70 %** · CPGE - MP2I (cpge) · Lycée Louis Le Grand, Paris 5e Arrondissement, 41 établissements · adéquation 70 %, sélectivité 95 % · parcoursup
4. **70 %** · classe préparatoire physique, technologie et sciences de l'ingénieur (PTSI), 1re année (cpge) · Lycée polyvalent Jules Garnier, Nouméa, 2 établissements · adéquation 70 %, sélectivité n. r. · direct
5. **69 %** · concepteur développeur de solutions informatiques (school_degree) · 42 - Campus de Paris, Paris, 2 établissements · adéquation 69 %, sélectivité n. r. · direct
6. **67 %** · BTS services informatiques aux organisations option B solutions logicielles et applications métiers (bts) · Institut européen de formation en ingénierie informatique (Site Louis Lumière), Vincennes, 62 établissements · adéquation 67 %, sélectivité n. r. · direct
7. **62 %** · expert en programmation et mise en oeuvre des plateformes logicielles 3D (school_degree) · ISART Digital, Paris · adéquation 62 %, sélectivité n. r. · direct
8. **61 %** · BUT métiers du multimédia et de l'internet parcours développement web et dispositifs interactifs (but) · IUT de Nouvelle-Calédonie, Nouméa · adéquation 61 %, sélectivité n. r. · direct
9. **61 %** · Licence professionnelle - Métiers de l'informatique : Applications web - Entièrement en distanciel (other) · Université de Limoges, Limoges · adéquation 61 %, sélectivité 73 % · parcoursup
10. **60 %** · bachelor numérique option développement web et mobile (school_degree) · Lycée St J-B De La Salle, Reims · adéquation 60 %, sélectivité n. r. · direct

### `reorientation-social` · Réorientation à bac+1, veut aider les personnes vulnérables (médico-social)

- Phrase de projet : « J'ai réalisé que mon ancienne voie ne me plaisait pas. Je veux maintenant aider les personnes vulnérables et travailler dans le secteur médico-social avec empathie. »
- Attendus (1 / 5) : BUT Carrières sociales : rang 10 · Licence de sociologie : absent · Licence de sciences de l'éducation : absent · Licence de psychologie : rang 41 · Diplôme d'État du travail social (éducateur, assistant de service social) : rang 13
- 50 formations renvoyées en 1.8 s

1. **70 %** · CPGE - B/L - Lettres et sciences sociales (cpge) · Lycée Janson De Sailly, Paris 16e Arrondissement, 31 établissements · adéquation 70 %, sélectivité 87 % · parcoursup
2. **70 %** · classe préparatoire de lettres et sciences humaines (2e année ENS Lyon) spécialité lettres modernes (cpge) · Lycée Lapérouse, Nouméa · adéquation 70 %, sélectivité n. r. · direct
3. **70 %** · classe préparatoire de lettres et sciences humaines (2e année ENS Lyon) spécialité histoire et géographie (cpge) · Lycée Lapérouse, Nouméa · adéquation 70 %, sélectivité n. r. · direct
4. **70 %** · CPGE - Option lettres et sciences humaines (St Cyr) (cpge) · Lycée Militaire Prytanee National, La Flèche, 3 établissements · adéquation 70 %, sélectivité 64 % · parcoursup
5. **70 %** · CPGE - Lettres (cpge) · Lycée Henri IV, Paris 5e Arrondissement, 99 établissements · adéquation 70 %, sélectivité 84 % · parcoursup
6. **70 %** · CPGE - Ecole nationale des Chartes (cpge) · Lycée Henri IV, Paris 5e Arrondissement, 3 établissements · adéquation 70 %, sélectivité 78 % · parcoursup
7. **70 %** · classe préparatoire de lettres (1re année) (cpge) · Lycée Lapérouse, Nouméa · adéquation 70 %, sélectivité n. r. · direct
8. **62 %** · Licence - Sciences pour la santé - Sciences sanitaires et sociales - Accès Santé (licence) · Université de Reims Champagne-Ardenne, Reims · adéquation 62 %, sélectivité 62 % · parcoursup
9. **62 %** · Licence - Sciences sanitaires et sociales - Parcours Action sociale Santé (licence) · Université Bretagne Sud, Lorient · adéquation 62 %, sélectivité 0 % · parcoursup
10. **54 %** · BUT - Carrières sociales Parcours animation sociale et socioculturelle (but) · IUT Nord Franche-Comté - Site de Belfort, Belfort, 18 établissements · adéquation 54 %, sélectivité 21 % · parcoursup

### `bac-techno-environnement` · Terminale technologique STAV, veut protéger la biodiversité

- Phrase de projet : « Je veux protéger la biodiversité et comprendre les enjeux écologiques. Mon but est de travailler dans une ONG ou une administration publique dédiée à l'environnement. »
- Attendus (1 / 5) : BTSA Gestion et protection de la nature : absent · Licence de biologie ou d'écologie : rang 1 · BUT Génie biologique : rang 23 · Licence de géographie : absent · BTSA Aménagements paysagers : absent
- 50 formations renvoyées en 2.8 s

1. **58 %** · Licence - Portail Sciences de la vie et de la terre - Biologie générale, Biologie cellulaire moléculaire, Sciences de l'environnement, Biologie Biotechnologies, Biologie Biosanté, TACB (licence) · Université de Bretagne Sud - Site de Vannes, Vannes, 4 établissements · adéquation 58 %, sélectivité 12 % · parcoursup
2. **57 %** · Licence - Portail Sciences de la vie et de la terre - Biologie des organismes et Ecologie / Biologie générale et sciences de la terre et de l’univers / Géo-sciences, géo-risques, géo-environnements (licence) · Université des Antilles, Pointe-à-Pitre, 2 établissements · adéquation 57 %, sélectivité 0 % · parcoursup
3. **56 %** · Licence - Sciences de la terre - Parcours Licence - Portail Terre Eau Environnement (TEE) (licence) · Université de Montpellier, Montpellier · adéquation 56 %, sélectivité 33 % · parcoursup
4. **56 %** · Diplôme d'Etablissement - Cadre technique génie de l'environnement marin (school_degree) · CNAM-INTECHMER, Cherbourg-en-Cotentin · adéquation 56 %, sélectivité 93 % · parcoursup
5. **53 %** · Licence - Portail Portail Biologie Environnement Chimie du vivant (licence) · Université de Rennes, Rennes, 2 établissements · adéquation 53 %, sélectivité 17 % · parcoursup
6. **53 %** · Licence - Sciences de la terre - Parcours Sciences de la Terre et de l'Environnement (licence) · Université Grenoble Alpes, Saint-Martin-d'Hères · adéquation 53 %, sélectivité 1 % · parcoursup
7. **53 %** · Licence - Sciences de la Terre et environnement (licence) · Université de Tours, Tours · adéquation 53 %, sélectivité 0 % · parcoursup
8. **53 %** · Licence - Sciences de la terre - Parcours Sciences de la Terre, de l'Univers et de l'environnement (licence) · Université de Strasbourg, Strasbourg · adéquation 53 %, sélectivité 0 % · parcoursup
9. **51 %** · Licence - Portail Sciences de la vie, de la Terre et de l'environnement (licence) · Université de Lille, Lille, 4 établissements · adéquation 51 %, sélectivité 16 % · parcoursup
10. **51 %** · C.M.I - Cursus Master en Ingénierie - Sciences de la vie et de la terre - Chimie - Cursus Master en Ingénierie : Chimie Environnement (CE) (other) · Université d'Angers, Angers · adéquation 51 %, sélectivité 77 % · parcoursup

### `master-droit` · Licence de droit (bac+3), veut le conseil juridique des entreprises ou le notariat

- Phrase de projet : « Après trois ans de droit général, je souhaite me spécialiser pour exercer dans le conseil juridique des entreprises ou devenir notaire. »
- Attendus (2 / 4) : Master Droit des affaires : rang 24 · Master Droit public : rang 2 · Master Droit notarial : rang 10 · Master Droit international : rang 16
- 50 formations renvoyées en 0.8 s

1. **79 %** · Master Droit privé - Métiers du droit et de la justice (master) · Université Savoie Mont Blanc, Jacob-Bellecombette · adéquation 78 %, sélectivité 83 % · monmaster
2. **79 %** · Master Droit public - Carrières juridiques et affaires publiques (master) · Université Paris-Est Créteil, Créteil · adéquation 78 %, sélectivité 84 % · monmaster
3. **79 %** · Master Droit public - Droit du sport/Professions juridiques du sport (master) · Université Bourgogne Europe, Dijon · adéquation 78 %, sélectivité 89 % · monmaster
4. **78 %** · Master Droit public - Histoire de la pensée juridique moderne (HPJM) (master) · Université Paris 1 - Panthéon Sorbonne, Paris 5e Arrondissement · adéquation 78 %, sélectivité 79 % · monmaster
5. **78 %** · Master Droit privé - Justice, procès et procédures (master) · Université de Strasbourg, Strasbourg · adéquation 78 %, sélectivité 89 % · monmaster
6. **76 %** · Master Droit public - Professions Juridiques et Administratives (master) · Institut catholique de Lille, Lille · adéquation 78 %, sélectivité 40 % · monmaster
7. **76 %** · Master Droit public - Droit public des affaires (master) · Université de Bordeaux, Talence, 3 établissements · adéquation 72 %, sélectivité 93 % · monmaster
8. **75 %** · Master Droit privé (master) · Facultés libres de l'Ouest, Angers, 15 établissements · adéquation 72 %, sélectivité 27 % · monmaster
9. **75 %** · Master Droit privé - Commissaire de justice (master) · Université Lumière - Lyon 2, Lyon 7e Arrondissement · adéquation 78 %, sélectivité 84 % · monmaster
10. **74 %** · Master Droit privé - Notariat, immobilier et patrimoine (master) · Institut catholique de Lille, Lille · adéquation 78 %, sélectivité 72 % · monmaster

### `bts-hotellerie` · En BTS hôtellerie-restauration (bac+1, bac techno), vise la direction d'hôtel

- Phrase de projet : « Je suis passionné par le service client et la gestion d'établissement. Je vise une formation d'excellence pour diriger un grand hôtel ou un groupe touristique. »
- Attendus (2 / 4) : BTS Tourisme : rang 49 · Bachelor en management hôtelier : rang 3 · Licence professionnelle hôtellerie-tourisme : rang 5 · Licence Économie et gestion : rang 44
- 50 formations renvoyées en 1.6 s

1. **70 %** · CPGE - ECT - Option technologique (cpge) · Lycée Turgot, Paris 3e Arrondissement, 41 établissements · adéquation 70 %, sélectivité 80 % · parcoursup
2. **70 %** · CPGE - ECT - Option technologique - (réservée aux bacs technologiques) (cpge) · Lycée Elisa Lemonnier, Paris 12e Arrondissement · adéquation 70 %, sélectivité 84 % · parcoursup
3. **62 %** · Formation des écoles de commerce et de management Bac + 3 - Bachelor en management du tourisme et de l'hôtellerie (school_degree) · Excelia Group, La Rochelle, 3 établissements · adéquation 62 %, sélectivité 30 % · parcoursup
4. **59 %** · Formation des écoles de commerce et de management Bac + 3 - Bachelor Management du Tourisme (BMT) (school_degree) · École Supérieure de Tourisme - Troyes (Y SCHOOLS), Troyes, 2 établissements · adéquation 59 %, sélectivité 33 % · parcoursup
5. **46 %** · licence pro mention métiers du tourisme : commercialisation des produits touristiques (licence_pro) · I.U.T. de Lens, Lens, 5 établissements · adéquation 46 %, sélectivité n. r. · direct
6. **41 %** · Formation des écoles de commerce et de management (school_degree) · Neoma Business School, Mont-Saint-Aignan, 60 établissements · adéquation 41 %, sélectivité 39 % · parcoursup
7. **41 %** · Formation des écoles de commerce et de management Bac + 3 (school_degree) · Neoma Business School, Mont-Saint-Aignan, 3 établissements · adéquation 41 %, sélectivité 43 % · parcoursup
8. **39 %** · responsable de service en hôtellerie, tourisme et restauration (school_degree) · École de Savignac, Savignac-les-Églises · adéquation 39 %, sélectivité n. r. · direct
9. **39 %** · Licence - Tourisme - Parcours Tourisme, Hôtellerie, Alimentation (THA) (licence) · Université Toulouse - Jean Jaurès, Toulouse · adéquation 39 %, sélectivité 50 % · parcoursup
10. **35 %** · CPGE - ECG (cpge) · Lycée Janson De Sailly, Paris 16e Arrondissement, 195 établissements · adéquation 35 %, sélectivité 80 % · parcoursup

### `terminale-aero-prepa` · Terminale générale maths, physique-chimie et NSI : prépa puis école d'ingénieurs en aéronautique (signalé par Théau le 28/11)

- Phrase de projet : « Je veux faire une prépa puis une école d'ingénieur en aéronautique. »
- Attendus (5 / 5) : Prépa MPSI : rang 1 · Prépa MP2I : rang 3 · Prépa PCSI : rang 2 · Prépa PTSI : rang 4 · Prépa intégrée ou école d'ingénieurs post-bac : rang 10
- 50 formations renvoyées en 2.8 s

1. **99 %** · CPGE - MPSI (cpge) · Lycée Saint-Louis (6ème), Paris 6e Arrondissement, 124 établissements · adéquation 99 %, sélectivité 87 % · parcoursup
2. **99 %** · CPGE - PCSI (cpge) · Lycée Saint-Louis (6ème), Paris 6e Arrondissement, 138 établissements · adéquation 99 %, sélectivité 79 % · parcoursup
3. **99 %** · CPGE - MP2I (cpge) · Lycée Louis Le Grand, Paris 5e Arrondissement, 41 établissements · adéquation 99 %, sélectivité 95 % · parcoursup
4. **99 %** · CPGE - PTSI (cpge) · Lycée La Martiniere Monplaisir, Lyon 8e Arrondissement, 67 établissements · adéquation 99 %, sélectivité 73 % · parcoursup
5. **99 %** · classe préparatoire physique, technologie et sciences de l'ingénieur (PTSI), 1re année (cpge) · Lycée polyvalent Jules Garnier, Nouméa, 2 établissements · adéquation 99 %, sélectivité n. r. · direct
6. **50 %** · CPGE - TSI (cpge) · Lycée polyvalent de Cachan, Cachan, 43 établissements · adéquation 50 %, sélectivité 62 % · parcoursup
7. **50 %** · CPGE - TPC (cpge) · Lycée Jean Mermoz, Montpellier, 5 établissements · adéquation 50 %, sélectivité 48 % · parcoursup
8. **50 %** · CPGE - TSI - (en 3 ans, destinée aux bacs professionnels) (cpge) · Lycée Chaptal, Paris 8e Arrondissement, 5 établissements · adéquation 50 %, sélectivité 44 % · parcoursup
9. **46 %** · bachelor en sciences et ingénierie - génie mécanique, aéronautique et espace (school_degree) · Institut national des sciences appliquées de Lyon, Villeurbanne · adéquation 46 %, sélectivité n. r. · direct
10. **43 %** · Formation d'ingénieur Bac + 5 - Bac série générale avec la spécialité Maths en Terminale + une spécialité scientifique (engineering_degree) · EPF - École d'ingénieurs, Cachan, 18 établissements · adéquation 43 %, sélectivité 14 % · parcoursup

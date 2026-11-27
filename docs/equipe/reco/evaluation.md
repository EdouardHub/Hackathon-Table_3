# Évaluation de la reco (T-REC-11)

*Rapport généré par `web/src/features/reco/evaluation/run-evaluation.mjs` le 27/11/2026 19:34:02, sur la base dev. Ne pas modifier à la main : relancer le script.*

**Score global : 23 attendus sur 47 trouvés dans les 10 premières formations (49 %).**
Dans toute la liste renvoyée (50 formations au plus) : 35 sur 47 (74 %).

Méthode : chaque profil est envoyé à `POST /api/reco` avec les poids par défaut. Un attendu est un type de formation qu'un conseiller d'orientation proposerait ; il compte s'il apparaît dans les 10 premières formations distinctes (les formations de même intitulé sont regroupées). Profils et attendus : `profiles.json`.

| Profil | Origine | Attendus dans le top 10 | Attendus dans la liste | Rang du 1er attendu | Top 10 sans taux d'accès | Phrase lue par le LLM |
|---|---|---|---|---|---|---|
| `lycee-data` | manuel | 3 / 5 | 4 / 5 | 2 | 6 / 10 | oui |
| `lycee-cinema` | manuel | 2 / 5 | 4 / 5 | 1 | 5 / 10 | oui |
| `master-ensai` | manuel | 5 / 5 | 5 / 5 | 1 | 3 / 10 | oui |
| `lycee-sante` | manuel | 4 / 5 | 5 / 5 | 2 | 4 / 10 | oui |
| `bac-pro-auto` | manuel | 2 / 5 | 2 / 5 | 2 | 7 / 10 | oui |
| `lycee-applis` | llm:qwen3-6-35b-moe (relu) | 1 / 4 | 2 / 4 | 4 | 10 / 10 | oui |
| `reorientation-social` | llm:qwen3-6-35b-moe (relu) | 2 / 5 | 3 / 5 | 1 | 1 / 10 | oui |
| `bac-techno-environnement` | llm:qwen3-6-35b-moe (relu) | 1 / 5 | 3 / 5 | 7 | 6 / 10 | oui |
| `master-droit` | llm:qwen3-6-35b-moe (relu) | 2 / 4 | 3 / 4 | 1 | 0 / 10 | oui |
| `bts-hotellerie` | llm:qwen3-6-35b-moe (relu) | 1 / 4 | 4 / 4 | 1 | 8 / 10 | oui |

## Détail par profil

### `lycee-data` · Lycéen, maths et informatique, veut travailler dans la data (profil de démo)

- Phrase de projet : « J'aime les maths et je voudrais travailler dans la data. »
- Attendus (3 / 5) : BUT Science des données : rang 3 · Licence MIASHS ou maths appliquées : rang 15 · Prépa MPSI ou MP2I : absent · Formation en statistique : rang 2 · Licence ou BUT informatique : rang 4
- 50 formations renvoyées en 4.1 s

1. **86 %** · cycle pluridisciplinaire d'études supérieures - Sciences des données, arts et cultures (school_degree) · Université Paris sciences et lettres, Paris 6e Arrondissement, 2 établissements · adéquation 91 %, sélectivité n. r. · direct
2. **86 %** · diplôme de statisticien de l'Institut de statistique mention statisticien ingénierie statistique et data sciences (other) · UFR de mathématiques, Paris · adéquation 91 %, sélectivité n. r. · direct
3. **83 %** · BUT - Science des données (but) · I.U.T LUMIERE Lyon 2, Bron, 15 établissements · adéquation 81 %, sélectivité 89 % · parcoursup
4. **82 %** · Double licence - Economie / Informatique - Intelligence Artificielle : Sciences des Données et des Organisations (licence) · Université d'Orléans, Orléans · adéquation 82 %, sélectivité 83 % · parcoursup
5. **81 %** · BUT science des données parcours visualisation, conception d'outils décisionnels (but) · Lycée Jacques Duhamel, Dole · adéquation 81 %, sélectivité n. r. · direct
6. **81 %** · cycle pluridisciplinaire d'études supérieures - Sciences des données, société et santé (school_degree) · Lycée International-Palaiseau-Paris-Saclay, Palaiseau · adéquation 80 %, sélectivité n. r. · direct
7. **79 %** · Licence - Double diplôme - Licence Sciences de la vie - Diplôme d'Université Biologie Modélisation et analyse données (Roscoff) (licence) · Observatoire océanologique de Roscoff - Sorbonne Université, Roscoff · adéquation 68 %, sélectivité 94 % · parcoursup
8. **78 %** · diplôme sciences des données et techniques analytiques pour la gestion (ESSEC - CentraleSupélec) (school_degree) · CentraleSupélec, Gif-sur-Yvette, 2 établissements · adéquation 79 %, sélectivité n. r. · direct
9. **76 %** · bachelor science des données pour une entreprise responsable (École centrale de Lyon - emlyon) (school_degree) · Centrale Lyon, Ecully, 2 établissements · adéquation 61 %, sélectivité n. r. · direct
10. **74 %** · Licence - Economie et gestion - Parcours Cursus master en ingénierie (CMI) : Data science for social Sciences (licence) · Université Paris Nanterre, Nanterre · adéquation 64 %, sélectivité 85 % · parcoursup

### `lycee-cinema` · Lycéenne, aime filmer et monter (profil de démo « filière discrète »)

- Phrase de projet : « J'aime filmer et monter des vidéos, je voudrais travailler dans le cinéma. »
- Attendus (2 / 5) : BTS audiovisuel : rang 48 · Licence cinéma ou arts du spectacle : rang 23 · DN MADE image ou animation : rang 1 · BUT Métiers du multimédia et de l'internet : absent · École ou formation de cinéma : rang 1
- 50 formations renvoyées en 2.7 s

1. **90 %** · DN MADE - Animation - Spécialité : Cinéma d'animation 3D (dn_made) · Lycée Estienne Esaig, Paris 13e Arrondissement · adéquation 89 %, sélectivité 99 % · parcoursup
2. **90 %** · DN MADE - Animation - Spécialité : Cinéma d'Animation 2D (dn_made) · Lycée Estienne Esaig, Paris 13e Arrondissement, 2 établissements · adéquation 89 %, sélectivité 99 % · parcoursup
3. **88 %** · DN MADE - Animation - Spécialité : Cinéma d'animation au service de la fiction (dn_made) · Institut Sainte-Genevieve, Paris 6e Arrondissement · adéquation 89 %, sélectivité 92 % · parcoursup
4. **88 %** · DN MADE - Animation - Spécialité : Cinéma d'animation et matériaux graphiques. (dn_made) · Lycée René Descartes, Cournon-d'Auvergne · adéquation 89 %, sélectivité 92 % · parcoursup
5. **88 %** · concepteur-réalisateur en cinéma d'animation (school_degree) · École des métiers du cinéma d'animation, Angoulême · adéquation 82 %, sélectivité n. r. · direct
6. **88 %** · concepteur artistique - réalisateur en cinéma d'animation (school_degree) · ECOLE EMILE COHL, Lyon 3e Arrondissement · adéquation 82 %, sélectivité n. r. · direct
7. **87 %** · artiste concepteur de cinéma d'animation et de jeux vidéo (school_degree) · Objectif 3D, Angoulême · adéquation 89 %, sélectivité n. r. · direct
8. **87 %** · Classe préparatoire aux études supérieures - Cinéma audiovisuel - parcours scénario (other) · Lycée Marseilleveyre, Marseille 8e Arrondissement · adéquation 77 %, sélectivité 95 % · parcoursup
9. **87 %** · licence pro mention métiers du spectacle : scénographie, décor et costume pour la scène, le cinéma et l'événementiel (licence_pro) · Esaa Duperré, Paris 3e Arrondissement, 2 établissements · adéquation 80 %, sélectivité n. r. · direct
10. **85 %** · cycle maquillage cinéma et FX (school_degree) · TRAVELLING, École Supérieure du Cinéma et de la Télévision, Mauguio · adéquation 77 %, sélectivité n. r. · direct

### `master-ensai` · Élève ingénieur en statistique (bac+4), vise la data dans la finance (profil de démo)

- Phrase de projet : « Je veux devenir data scientist dans la finance, idéalement en alternance. »
- Attendus (5 / 5) : Master de statistique : rang 1 · Master d'actuariat : rang 1 · Master de science des données : rang 1 · Master de finance quantitative ou d'économétrie : rang 2 · Master de maths appliquées : rang 2
- 50 formations renvoyées en 1.1 s

1. **85 %** · Master Statistique et économie du risque - Data Science et Actuariat (DSA) (master) · Université Paris Nanterre, Nanterre, 2 établissements · adéquation 71 %, sélectivité 99 % · monmaster
2. **85 %** · Master Mathématiques et informatique appliquées aux sciences humaines et sociales - miashs - Ingénierie de la donnée et actuariat-finance en alternance (master) · Facultés libres de l'Ouest, Angers · adéquation 71 %, sélectivité n. r. · monmaster
3. **84 %** · Master Mathématiques et informatique appliquées aux sciences humaines et sociales - miashs - Ingénierie continue pour les écosystèmes logiciels et données (ICE-LD) (master) · Université Toulouse - Jean Jaurès, Toulouse · adéquation 71 %, sélectivité 97 % · monmaster
4. **81 %** · Master Informatique - Informatique et ingénierie des données (IID) (master) · Université Paris 8, Saint-Denis, 3 établissements · adéquation 63 %, sélectivité 99 % · monmaster
5. **80 %** · Master Méthodes informatiques appliquées à la gestion des entreprises - MIAGE - M1 MIAGE - Ingénierie Logicielle pour la Science des Données - Apprentissage (PR707) (master) · Université Paris-Saclay, Palaiseau · adéquation 63 %, sélectivité 97 % · monmaster
6. **78 %** · Master Statistique et économie du risque - Gestion du Risque et Actuariat (GRA) (master) · Université Paris Nanterre, Nanterre, 2 établissements · adéquation 57 %, sélectivité 99 % · monmaster
7. **77 %** · Master Mathématiques appliquées, statistique - MIASHS - Modélisation des données - Alternance (Contrat Pro + Apprentissage) (master) · Université de Lille, Lille · adéquation 54 %, sélectivité n. r. · monmaster
8. **74 %** · Master Science des données (master) · Université Bretagne Sud, Lorient, 2 établissements · adéquation 49 %, sélectivité 99 % · monmaster
9. **73 %** · Master Informatique - Cyber sécurité et sciences de données (CSSD) (master) · Université Paris 8, Saint-Denis, 2 établissements · adéquation 47 %, sélectivité 100 % · monmaster
10. **73 %** · Master Sociologie - Etudes numériques, statistique et data - En contrat pro (master) · Université de Lille, Lille · adéquation 47 %, sélectivité n. r. · monmaster

### `lycee-sante` · Lycéen SVT et physique-chimie, veut soigner

- Phrase de projet : « Je veux soigner les gens, peut-être devenir médecin ou kiné. »
- Attendus (4 / 5) : PASS (accès santé) : rang 33 · L.AS (licence accès santé) : rang 6 · Formation en soins infirmiers : rang 2 · Masso-kinésithérapie : rang 3 · Licence de biologie ou sciences de la vie : rang 7
- 50 formations renvoyées en 1.8 s

1. **76 %** · C.M.I - Cursus Master en Ingénierie - Biologie-Santé (other) · Université de Poitiers, Poitiers · adéquation 50 %, sélectivité 91 % · parcoursup
2. **72 %** · diplôme d'État infirmier en pratique avancée mention psychiatrie et santé mentale (other) · UFR de sciences médicales Faculté de médecine Hyacinthe Bastaraud, Pointe-à-Pitre, 12 établissements · adéquation 62 %, sélectivité n. r. · direct
3. **72 %** · Licence - Sciences et Techniques des Activités Physiques et Sportives - Parcours IFMK du Centre Hospitalier de Laval (Institut de Formation en Masso-Kinésithérapie) (licence) · Le Mans Université, Le Mans · adéquation 52 %, sélectivité 95 % · parcoursup
4. **72 %** · diplôme d'État de technicien de laboratoire médical (other) · Institut de formation de techniciens de laboratoire médical du CHU Amiens-Picardie, Amiens · adéquation 54 %, sélectivité n. r. · direct
5. **72 %** · BTS - Services - Biologie médicale (bts) · Lycée Pierre-Gilles de Gennes - ENCPB, Paris 13e Arrondissement, 36 établissements · adéquation 65 %, sélectivité 82 % · parcoursup
6. **70 %** · Licence - Sciences et Techniques des Activités Physiques et Sportives - Accès Santé (licence) · Université de Poitiers, Poitiers · adéquation 50 %, sélectivité 91 % · parcoursup
7. **70 %** · Licence - Sciences de la vie - Parcours Licence - portail Sciences de la Vie/Sciences de l'environnement (SVSE) - option Kinésithérapie (licence) · Université de Montpellier, Montpellier · adéquation 48 %, sélectivité 94 % · parcoursup
8. **70 %** · diplôme d'ingénieur de l'École publique d'ingénieurs de la santé et du numérique (EPISEN) de l'université Paris 12 spécialité génie biomédical et santé (engineering_degree) · École publique d'ingénieurs de la santé et du numérique, Créteil · adéquation 50 %, sélectivité n. r. · direct
9. **70 %** · diplôme d'ingénieur de l'École supérieure de physique et de chimie industrielles de la ville de Paris (engineering_degree) · École supérieure de physique et de chimie industrielles de la ville de Paris, Paris · adéquation 43 %, sélectivité n. r. · direct
10. **70 %** · Licence - Sciences et Techniques des Activités Physiques et Sportives - Parcours Masso-Kinésithérapie (licence) · Université de Limoges, Limoges · adéquation 52 %, sélectivité 87 % · parcoursup

### `bac-pro-auto` · Bac pro, répare des voitures et des motos

- Phrase de projet : « Je répare des voitures et des motos, je veux continuer dans l'entretien des véhicules. »
- Attendus (2 / 5) : BTS Maintenance des véhicules : rang 6 · BTS Maintenance des matériels : absent · Formation moto ou motocycles : rang 2 · Carrosserie : absent · Après-vente automobile : absent
- 50 formations renvoyées en 1.2 s

1. **84 %** · cycle préparatoire intégré CY Tech / ISAE-Supméca - Cycle pré-ingénieur mécanique (engineering_degree) · ISAE-Supméca, Saint-Ouen-sur-Seine · adéquation 80 %, sélectivité n. r. · direct
2. **79 %** · BTS - Production - Motorisations toutes énergies - parcours Marine Nationale/Maistrance-Défense (bts) · Lycée Vauban, Brest · adéquation 65 %, sélectivité 90 % · parcoursup
3. **76 %** · cycle préparatoire intégré de l'École spéciale de mécanique et d'électricité (engineering_degree) · ESME - campus de Paris, Paris, 3 établissements · adéquation 65 %, sélectivité n. r. · direct
4. **76 %** · cycle préparatoire intégré de l'École spéciale de mécanique et d'électricité - cycle anglophone (engineering_degree) · ESME - campus de Lille, Lille, 3 établissements · adéquation 65 %, sélectivité n. r. · direct
5. **75 %** · premier cycle INSA post bac général - STPI sciences et technologies pour l'ingénieur de l'INSA Centre Val de Loire (engineering_degree) · Institut national des sciences appliquées Centre Val de Loire · adéquation 62 %, sélectivité n. r. · direct
6. **74 %** · BTS - Production - Maintenance des véhicules option motocycles (bts) · Lycée François de Mahy, Saint-Pierre, 5 établissements · adéquation 61 %, sélectivité 81 % · parcoursup
7. **74 %** · cycle préparatoire ingénieur de l'École supérieure des technologies industrielles avancées (engineering_degree) · Lycée privé Saint-Louis Villa Pia, Bayonne · adéquation 60 %, sélectivité n. r. · direct
8. **73 %** · BTS - Production - Motorisations toutes énergies (bts) · Lycée professionnel Pierre Bérégovoy, Fourchambault, 10 établissements · adéquation 65 %, sélectivité 71 % · parcoursup
9. **73 %** · BTS motorisations toutes énergies (bts) · Lycée polyvalent privé La Joliverie - Site La Baugerie, Saint-Sébastien-sur-Loire · adéquation 57 %, sélectivité n. r. · direct
10. **71 %** · cycle pluridisciplinaire d'études supérieures - Sciences pour l'ingénieur, économie (school_degree) · Lycée Lislet Geoffroy, Saint-Denis · adéquation 63 %, sélectivité n. r. · direct

### `lycee-applis` · Terminale générale maths et NSI, veut créer des applications mobiles

- Phrase de projet : « Je rêve de créer des applications mobiles innovantes qui simplifient la vie quotidienne. Je veux allier logique et créativité dans un secteur en pleine expansion. »
- Attendus (1 / 4) : BUT Informatique : absent · Licence Informatique : rang 41 · BTS Services informatiques aux organisations : rang 4 · Prépa MP2I ou MPSI : absent
- 50 formations renvoyées en 1.5 s

1. **82 %** · bachelor développeur informatique - jeu vidéo (school_degree) · Gaming Campus Paris, Puteaux · adéquation 79 %, sélectivité n. r. · direct
2. **76 %** · concepteur développeur de solutions informatiques (school_degree) · 42 - Campus de Paris, Paris, 2 établissements · adéquation 69 %, sélectivité n. r. · direct
3. **76 %** · licence pro mention métiers de l'informatique : conception, développement et test de logiciels (licence_pro) · Institut national supérieur du professorat et de l'éducation Strasbourg - site de Colmar, Colmar, 2 établissements · adéquation 68 %, sélectivité n. r. · direct
4. **75 %** · BTS services informatiques aux organisations option B solutions logicielles et applications métiers (bts) · Institut européen de formation en ingénierie informatique (Site Louis Lumière), Vincennes, 62 établissements · adéquation 67 %, sélectivité n. r. · direct
5. **73 %** · développeur Web (Webecom) (school_degree) · LAHO Métropole lilloise, Roubaix · adéquation 64 %, sélectivité n. r. · direct
6. **72 %** · expert en programmation et mise en oeuvre des plateformes logicielles 3D (school_degree) · ISART Digital, Paris · adéquation 62 %, sélectivité n. r. · direct
7. **71 %** · licence pro mention métiers de l'informatique : applications web (licence_pro) · UFR de sciences, Angers, 5 établissements · adéquation 61 %, sélectivité n. r. · direct
8. **71 %** · BUT métiers du multimédia et de l'internet parcours développement web et dispositifs interactifs (but) · IUT de Nouvelle-Calédonie, Nouméa · adéquation 61 %, sélectivité n. r. · direct
9. **71 %** · bachelor numérique option développement web et mobile (school_degree) · Lycée St J-B De La Salle, Reims, 2 établissements · adéquation 60 %, sélectivité n. r. · direct
10. **69 %** · diplôme d'ingénieur de l'École polytechnique universitaire de l'université Côte d'Azur spécialité informatique (engineering_degree) · École polytechnique universitaire de l'Université Côte d'Azur, Biot, 2 établissements · adéquation 58 %, sélectivité n. r. · direct

### `reorientation-social` · Réorientation à bac+1, veut aider les personnes vulnérables (médico-social)

- Phrase de projet : « J'ai réalisé que mon ancienne voie ne me plaisait pas. Je veux maintenant aider les personnes vulnérables et travailler dans le secteur médico-social avec empathie. »
- Attendus (2 / 5) : BUT Carrières sociales : rang 1 · Licence de sociologie : absent · Licence de sciences de l'éducation : absent · Licence de psychologie : rang 42 · Diplôme d'État du travail social (éducateur, assistant de service social) : rang 1
- 50 formations renvoyées en 1.4 s

1. **68 %** · BUT - Carrières sociales Parcours éducation spécialisée (but) · I.U.T de la Réunion, Saint-Pierre, 7 établissements · adéquation 54 %, sélectivité 90 % · parcoursup
2. **66 %** · BUT - Carrières sociales Parcours assistance sociale (but) · I.U.T. de Bobigny - Université Sorbonne Paris Nord, Paris XIII (93), Bobigny, 6 établissements · adéquation 54 %, sélectivité 85 % · parcoursup
3. **66 %** · Licence - Portail Sciences sanitaires et sociales (licence) · Université Sorbonne Paris Nord - Antenne de Bobigny, Bobigny, 6 établissements · adéquation 48 %, sélectivité 93 % · parcoursup
4. **66 %** · BUT - Carrières sociales Parcours animation sociale et socioculturelle (but) · I.U.T. de Bobigny - Université Sorbonne Paris Nord, Paris XIII (93), Bobigny, 18 établissements · adéquation 54 %, sélectivité 84 % · parcoursup
5. **65 %** · licence pro mention gestion des structures sanitaires et sociales (licence_pro) · Institut francilien d'ingénierie des services, Serris, 5 établissements · adéquation 48 %, sélectivité n. r. · direct
6. **63 %** · Licence - Portail Santé et société - Santé et sciences humaines et sociales (licence) · Université Paris Nanterre, Nanterre, 2 établissements · adéquation 52 %, sélectivité 80 % · parcoursup
7. **62 %** · Licence - Sciences sanitaires et sociales - Portail Louis Pasteur (licence) · Aix-Marseille Université - Site de Marseille Saint Charles, Marseille 3e Arrondissement, 2 établissements · adéquation 48 %, sélectivité 83 % · parcoursup
8. **62 %** · BTS - Services - Services et prestations des secteurs sanitaire et social (bts) · Lycée Polyvalent de Dembeni, Dembeni, 123 établissements · adéquation 40 %, sélectivité 94 % · parcoursup
9. **62 %** · Licence - Sciences pour la santé - Sciences sanitaires et sociales - Accès Santé (licence) · Université de Reims Champagne-Ardenne, Reims · adéquation 62 %, sélectivité 62 % · parcoursup
10. **61 %** · BUT - Carrières sociales parcours villes et territoires durables (but) · I.U.T. de Bobigny - Université Sorbonne Paris Nord, Paris XIII (93), Bobigny, 10 établissements · adéquation 52 %, sélectivité 73 % · parcoursup

### `bac-techno-environnement` · Terminale technologique STAV, veut protéger la biodiversité

- Phrase de projet : « Je veux protéger la biodiversité et comprendre les enjeux écologiques. Mon but est de travailler dans une ONG ou une administration publique dédiée à l'environnement. »
- Attendus (1 / 5) : BTSA Gestion et protection de la nature : rang 41 · Licence de biologie ou d'écologie : rang 7 · BUT Génie biologique : rang 39 · Licence de géographie : absent · BTSA Aménagements paysagers : absent
- 50 formations renvoyées en 2.2 s

1. **71 %** · Diplôme d'Etablissement - Cadre technique génie de l'environnement marin (school_degree) · CNAM-INTECHMER, Cherbourg-en-Cotentin · adéquation 56 %, sélectivité 93 % · parcoursup
2. **64 %** · diplôme d'ingénieur de l'Institut Agro Rennes-Angers de l'institut national d'enseignement supérieur pour l'agriculture, l'alimentation et l'environnement (Institut Agro) spécialité agronomie (engineering_degree) · Institut Agro Rennes-Angers - campus de Rennes, Rennes · adéquation 53 %, sélectivité n. r. · direct
3. **62 %** · classe préparatoire universitaire Grandes transitions Biologie, Chimie, Physique, Environnement (other) · Université de Lorraine - UFR Sciences Fondamentales et Appliquées - Site de Metz (57), Metz · adéquation 50 %, sélectivité n. r. · direct
4. **62 %** · C.M.I - Cursus Master en Ingénierie - Sciences de la vie et de la terre - Chimie - Cursus Master en Ingénierie : Chimie Environnement (CE) (other) · Université d'Angers, Angers · adéquation 51 %, sélectivité 77 % · parcoursup
5. **61 %** · diplôme d'ingénieur de l'Institut Agro Rennes-Angers de l'institut national d'enseignement supérieur pour l'agriculture, l'alimentation et l'environnement (Institut Agro) spécialité agroalimentaire (engineering_degree) · Institut Agro Rennes-Angers - campus de Rennes, Rennes · adéquation 47 %, sélectivité n. r. · direct
6. **60 %** · chef de projet environnement (school_degree) · École de diététique et nutrition humaine, Lille, 9 établissements · adéquation 47 %, sélectivité n. r. · direct
7. **60 %** · Licence - Sciences de la vie - Parcours Licence - portail Sciences de la Vie/Sciences de l'environnement (SVSE) - option Kinésithérapie (licence) · Université de Montpellier, Montpellier · adéquation 37 %, sélectivité 94 % · parcoursup
8. **59 %** · diplôme d'ingénieur de l'Institut des sciences et industries du vivant et de l'environnement (engineering_degree) · AgroParisTech - Centre de Montpellier, Montpellier · adéquation 45 %, sélectivité n. r. · direct
9. **58 %** · bachelor en sciences et ingénierie - géosciences et environnement (school_degree) · Institut polytechnique UniLaSalle, Beauvais · adéquation 43 %, sélectivité n. r. · direct
10. **58 %** · C.M.I - Cursus Master en Ingénierie - Sciences de la vie et de la terre - Ingénierie Environnementale Cursus Master Ingénierie (Site Saint Charles) (other) · Aix-Marseille Université - Site de Marseille Saint Charles, Marseille 3e Arrondissement · adéquation 51 %, sélectivité 68 % · parcoursup

### `master-droit` · Licence de droit (bac+3), veut le conseil juridique des entreprises ou le notariat

- Phrase de projet : « Après trois ans de droit général, je souhaite me spécialiser pour exercer dans le conseil juridique des entreprises ou devenir notaire. »
- Attendus (2 / 4) : Master Droit des affaires : rang 10 · Master Droit public : rang 1 · Master Droit notarial : rang 18 · Master Droit international : absent
- 50 formations renvoyées en 0.6 s

1. **82 %** · Master Droit public - Droit du sport/Professions juridiques du sport (master) · Université Bourgogne Europe, Dijon · adéquation 78 %, sélectivité 89 % · monmaster
2. **82 %** · Master Droit privé - Justice, procès et procédures (master) · Université de Strasbourg, Strasbourg · adéquation 78 %, sélectivité 89 % · monmaster
3. **81 %** · Master Droit public - Droit public des affaires (master) · Université de Bordeaux, Talence, 3 établissements · adéquation 72 %, sélectivité 93 % · monmaster
4. **80 %** · Master Droit privé - Commissaire de justice (master) · Université Lumière - Lyon 2, Lyon 7e Arrondissement · adéquation 78 %, sélectivité 84 % · monmaster
5. **80 %** · Master Droit public - Carrières juridiques et affaires publiques (master) · Université Paris-Est Créteil, Créteil · adéquation 78 %, sélectivité 84 % · monmaster
6. **80 %** · Master Droit privé - Métiers du droit et de la justice (master) · Université Savoie Mont Blanc, Jacob-Bellecombette · adéquation 78 %, sélectivité 83 % · monmaster
7. **80 %** · Master Droit public des affaires - Contrats publics et partenariats (master) · Université de Montpellier, Montpellier · adéquation 72 %, sélectivité 91 % · monmaster
8. **80 %** · Master Droit public des affaires (master) · Université Paris 1 - Panthéon Sorbonne, Paris 5e Arrondissement, 4 établissements · adéquation 72 %, sélectivité 91 % · monmaster
9. **79 %** · Master Droit public des affaires - Droit de l'énergie (master) · Université Paris 1 - Panthéon Sorbonne, Paris 5e Arrondissement · adéquation 72 %, sélectivité 90 % · monmaster
10. **79 %** · Master Droit des affaires - Juriste d'entreprise et management juridique des entreprises - En apprentissage (master) · Université de Lille, Lille · adéquation 67 %, sélectivité 98 % · monmaster

### `bts-hotellerie` · En BTS hôtellerie-restauration (bac+1, bac techno), vise la direction d'hôtel

- Phrase de projet : « Je suis passionné par le service client et la gestion d'établissement. Je vise une formation d'excellence pour diriger un grand hôtel ou un groupe touristique. »
- Attendus (1 / 4) : BTS Tourisme : rang 36 · Bachelor en management hôtelier : rang 27 · Licence professionnelle hôtellerie-tourisme : rang 1 · Licence Économie et gestion : rang 28
- 50 formations renvoyées en 1.2 s

1. **65 %** · licence pro mention métiers du tourisme : commercialisation des produits touristiques (licence_pro) · I.U.T. de Lens, Lens, 5 établissements · adéquation 46 %, sélectivité n. r. · direct
2. **63 %** · Licence professionnelle - Métier du commerce international - Parcours Trilingue Tourisme international (other) · CY Cergy Paris Université, Cergy · adéquation 42 %, sélectivité 95 % · parcoursup
3. **62 %** · manager de la stratégie commerciale (school_degree) · Élysées Marbeuf, Paris, 15 établissements · adéquation 42 %, sélectivité n. r. · direct
4. **62 %** · manager de la stratégie marketing (IDRAC) (school_degree) · IDRAC Business School - Campus de Nice, Nice, 24 établissements · adéquation 42 %, sélectivité n. r. · direct
5. **60 %** · responsable de gestion et développement d'établissement dans le secteur de l'hôtellerie, du tourisme et de la restauration (school_degree) · FERRANDI Paris - L'école Française de Gastronomie et de Management Hôtelier, Paris 6e Arrondissement · adéquation 39 %, sélectivité n. r. · direct
6. **60 %** · responsable de service en hôtellerie, tourisme et restauration (school_degree) · École de Savignac, Savignac-les-Églises · adéquation 39 %, sélectivité n. r. · direct
7. **60 %** · manager des entreprises de l'hôtellerie, du tourisme et de la restauration (school_degree) · École de Savignac, Savignac-les-Églises · adéquation 39 %, sélectivité n. r. · direct
8. **58 %** · vendeur conseil en voyages d'affaires et tourisme (school_degree) · École internationale Tunon, Bordeaux, 16 établissements · adéquation 35 %, sélectivité n. r. · direct
9. **58 %** · bachelor tourisme (school_degree) · École de diététique et nutrition humaine, Lille, 8 établissements · adéquation 35 %, sélectivité n. r. · direct
10. **57 %** · Formation des écoles de commerce et de management (school_degree) · ESCE Courbevoie, Courbevoie, 53 établissements · adéquation 31 %, sélectivité 96 % · parcoursup

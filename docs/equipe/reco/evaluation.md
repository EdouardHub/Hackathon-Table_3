# Évaluation de la reco (T-REC-11)

*Rapport généré par `web/src/features/reco/evaluation/run-evaluation.mjs` le 28/11/2026 02:44:03, sur la base dev. Ne pas modifier à la main : relancer le script.*

**Score global : 29 attendus sur 52 trouvés dans les 10 premières formations (56 %).**
Dans toute la liste renvoyée (50 formations au plus) : 43 sur 52 (83 %).

Méthode : chaque profil est envoyé à `POST /api/reco` avec les poids par défaut. Un attendu est un type de formation qu'un conseiller d'orientation proposerait ; il compte s'il apparaît dans les 10 premières formations distinctes (les formations de même intitulé sont regroupées). Profils et attendus : `profiles.json`.

| Profil | Origine | Attendus dans le top 10 | Attendus dans la liste | Rang du 1er attendu | Top 10 sans taux d'accès | Phrase lue par le LLM |
|---|---|---|---|---|---|---|
| `lycee-data` | manuel | 4 / 5 | 5 / 5 | 2 | 3 / 10 | oui |
| `lycee-cinema` | manuel | 2 / 5 | 4 / 5 | 1 | 4 / 10 | oui |
| `master-ensai` | manuel | 5 / 5 | 5 / 5 | 1 | 4 / 10 | oui |
| `lycee-sante` | manuel | 4 / 5 | 5 / 5 | 2 | 1 / 10 | oui |
| `bac-pro-auto` | manuel | 2 / 5 | 2 / 5 | 1 | 6 / 10 | oui |
| `lycee-applis` | llm:qwen3-6-35b-moe (relu) | 2 / 4 | 4 / 4 | 2 | 7 / 10 | oui |
| `reorientation-social` | llm:qwen3-6-35b-moe (relu) | 2 / 5 | 2 / 5 | 8 | 3 / 10 | oui |
| `bac-techno-environnement` | llm:qwen3-6-35b-moe (relu) | 1 / 5 | 3 / 5 | 5 | 2 / 10 | oui |
| `master-droit` | llm:qwen3-6-35b-moe (relu) | 1 / 4 | 4 / 4 | 1 | 0 / 10 | oui |
| `bts-hotellerie` | llm:qwen3-6-35b-moe (relu) | 1 / 4 | 4 / 4 | 3 | 5 / 10 | oui |
| `terminale-aero-prepa` | manuel | 5 / 5 | 5 / 5 | 1 | 2 / 10 | oui |

## Détail par profil

### `lycee-data` · Lycéen, maths et informatique, veut travailler dans la data (profil de démo)

- Phrase de projet : « J'aime les maths et je voudrais travailler dans la data. »
- Attendus (4 / 5) : BUT Science des données : rang 3 · Licence MIASHS ou maths appliquées : rang 24 · Prépa MPSI ou MP2I : rang 9 · Formation en statistique : rang 4 · Licence ou BUT informatique : rang 2
- 50 formations renvoyées en 2.8 s

1. **86 %** · cycle pluridisciplinaire d'études supérieures - Sciences des données, arts et cultures (school_degree) · Université Paris sciences et lettres, Paris 6e Arrondissement, 2 établissements · adéquation 91 %, sélectivité n. r. · direct
2. **84 %** · Double licence - Economie / Informatique - Intelligence Artificielle : Sciences des Données et des Organisations (licence) · Université d'Orléans, Orléans · adéquation 86 %, sélectivité 83 % · parcoursup
3. **83 %** · BUT - Science des données (but) · I.U.T LUMIERE Lyon 2, Bron, 15 établissements · adéquation 81 %, sélectivité 89 % · parcoursup
4. **82 %** · C.M.I - Cursus Master en Ingénierie - Mathématiques - Ingénierie de la Statistique et Informatique (ISI) (other) · Université de Bordeaux, Talence · adéquation 77 %, sélectivité 71 % · parcoursup
5. **81 %** · BUT science des données parcours visualisation, conception d'outils décisionnels (but) · Lycée Jacques Duhamel, Dole · adéquation 81 %, sélectivité n. r. · direct
6. **81 %** · cycle pluridisciplinaire d'études supérieures - Sciences des données, société et santé (school_degree) · Lycée International-Palaiseau-Paris-Saclay, Palaiseau · adéquation 80 %, sélectivité n. r. · direct
7. **79 %** · Licence - Double diplôme - Licence Sciences de la vie - Diplôme d'Université Biologie Modélisation et analyse données (Roscoff) (licence) · Observatoire océanologique de Roscoff - Sorbonne Université, Roscoff · adéquation 68 %, sélectivité 94 % · parcoursup
8. **79 %** · C.M.I - Cursus Master en Ingénierie - Mathématiques - Parcours Science des données (other) · Université de Bretagne Sud - Site de Vannes, Vannes · adéquation 88 %, sélectivité 44 % · parcoursup
9. **77 %** · CPGE - MPSI (cpge) · Lycée Louis Le Grand, Paris 5e Arrondissement, 124 établissements · adéquation 68 %, sélectivité 96 % · parcoursup
10. **76 %** · Licence - Economie et gestion - Parcours Cursus master en ingénierie (CMI) : Data science for social Sciences (licence) · Université Paris Nanterre, Nanterre · adéquation 68 %, sélectivité 85 % · parcoursup

### `lycee-cinema` · Lycéenne, aime filmer et monter (profil de démo « filière discrète »)

- Phrase de projet : « J'aime filmer et monter des vidéos, je voudrais travailler dans le cinéma. »
- Attendus (2 / 5) : BTS audiovisuel : rang 37 · Licence cinéma ou arts du spectacle : rang 18 · DN MADE image ou animation : rang 1 · BUT Métiers du multimédia et de l'internet : absent · École ou formation de cinéma : rang 1
- 50 formations renvoyées en 2.5 s

1. **90 %** · DN MADE - Animation - Spécialité : Cinéma d'animation 3D (dn_made) · Lycée Estienne Esaig, Paris 13e Arrondissement · adéquation 89 %, sélectivité 99 % · parcoursup
2. **90 %** · DN MADE - Animation - Spécialité : Cinéma d'Animation 2D (dn_made) · Lycée Estienne Esaig, Paris 13e Arrondissement, 2 établissements · adéquation 89 %, sélectivité 99 % · parcoursup
3. **88 %** · DN MADE - Animation - Spécialité : Cinéma d'animation et matériaux graphiques. (dn_made) · Lycée René Descartes, Cournon-d'Auvergne · adéquation 89 %, sélectivité 92 % · parcoursup
4. **88 %** · DN MADE - Animation - Spécialité : Cinéma d'animation au service de la fiction (dn_made) · Institut Sainte-Genevieve, Paris 6e Arrondissement · adéquation 89 %, sélectivité 92 % · parcoursup
5. **87 %** · Classe préparatoire aux études supérieures - Cinéma audiovisuel - parcours scénario (other) · Lycée Marseilleveyre, Marseille 8e Arrondissement · adéquation 77 %, sélectivité 95 % · parcoursup
6. **86 %** · cycle maquillage cinéma et FX (school_degree) · TRAVELLING, École Supérieure du Cinéma et de la Télévision, Mauguio · adéquation 77 %, sélectivité n. r. · direct
7. **86 %** · formation supérieure en cinéma et audiovisuel - prépa Ciné-Sup (school_degree) · Lycée général Gabriel Guist'Hau, Nantes · adéquation 77 %, sélectivité n. r. · direct
8. **84 %** · DN MADE - Animation - Spécialité : Cinéma d'animation au service du réel (dn_made) · Institut Sainte-Genevieve, Paris 6e Arrondissement · adéquation 89 %, sélectivité 82 % · parcoursup
9. **84 %** · bachelor cinéma d'animation 2D - 3D (school_degree) · ECV Creative Schools & Community, Bordeaux, 2 établissements · adéquation 82 %, sélectivité n. r. · direct
10. **84 %** · cinéma d'animation (school_degree) · École des métiers du cinéma d'animation, Angoulême · adéquation 82 %, sélectivité n. r. · direct

### `master-ensai` · Élève ingénieur en statistique (bac+4), vise la data dans la finance (profil de démo)

- Phrase de projet : « Je veux devenir data scientist dans la finance, idéalement en alternance. »
- Attendus (5 / 5) : Master de statistique : rang 3 · Master d'actuariat : rang 1 · Master de science des données : rang 2 · Master de finance quantitative ou d'économétrie : rang 1 · Master de maths appliquées : rang 1
- 50 formations renvoyées en 1.8 s

1. **85 %** · Master Mathématiques et informatique appliquées aux sciences humaines et sociales - miashs - Ingénierie de la donnée et actuariat-finance en alternance (master) · Facultés libres de l'Ouest, Angers · adéquation 71 %, sélectivité n. r. · monmaster
2. **83 %** · Master Mathématiques et informatique appliquées aux sciences humaines et sociales - miashs - Ingénierie continue pour les écosystèmes logiciels et données (ICE-LD) (master) · Université Toulouse - Jean Jaurès, Toulouse · adéquation 71 %, sélectivité 97 % · monmaster
3. **80 %** · Master Statistique et économie du risque - Data Science et Actuariat (DSA) (master) · Université Paris Nanterre, Nanterre, 2 établissements · adéquation 71 %, sélectivité 99 % · monmaster
4. **79 %** · Master Méthodes informatiques appliquées à la gestion des entreprises - MIAGE - M1 MIAGE - Ingénierie Logicielle pour la Science des Données - Apprentissage (PR707) (master) · Université Paris-Saclay, Palaiseau · adéquation 63 %, sélectivité 97 % · monmaster
5. **78 %** · Master Informatique - Informatique et ingénierie des données (IID) (master) · Université Paris 8, Saint-Denis, 3 établissements · adéquation 63 %, sélectivité 99 % · monmaster
6. **77 %** · Master Mathématiques appliquées, statistique - MIASHS - Modélisation des données - Alternance (Contrat Pro + Apprentissage) (master) · Université de Lille, Lille · adéquation 57 %, sélectivité n. r. · monmaster
7. **76 %** · Master Mathématiques appliquées, statistique - Ingénierie des risques économiques et financiers - Finance, Actuariat, Economic Risks and Data Science (master) · Université de Bordeaux, Talence · adéquation 92 %, sélectivité 93 % · monmaster
8. **74 %** · Master Statistique et économie du risque - Gestion du Risque et Actuariat (GRA) (master) · Université Paris Nanterre, Nanterre, 2 établissements · adéquation 57 %, sélectivité 99 % · monmaster
9. **74 %** · Master Informatique - Data Sciences For Societal Challenges (master) · Université de Tours, Tours, 2 établissements · adéquation 47 %, sélectivité n. r. · monmaster
10. **73 %** · Master Informatique - Web et Science de Données (WeSciD) (master) · Université du Littoral Côte d'Opale, Dunkerque, 2 établissements · adéquation 46 %, sélectivité n. r. · monmaster

### `lycee-sante` · Lycéen SVT et physique-chimie, veut soigner

- Phrase de projet : « Je veux soigner les gens, peut-être devenir médecin ou kiné. »
- Attendus (4 / 5) : PASS (accès santé) : rang 31 · L.AS (licence accès santé) : rang 7 · Formation en soins infirmiers : rang 6 · Masso-kinésithérapie : rang 2 · Licence de biologie ou sciences de la vie : rang 8
- 50 formations renvoyées en 2.2 s

1. **83 %** · C.M.I - Cursus Master en Ingénierie - Biologie-Santé (other) · Université de Poitiers, Poitiers · adéquation 65 %, sélectivité 91 % · parcoursup
2. **75 %** · Licence - Portail Sciences pour la santé - Réadaptation : accès Ergothérapie, Orthoptie et Masso-kinésithérapie (licence) · Université Clermont Auvergne, Clermont-Ferrand, 4 établissements · adéquation 65 %, sélectivité 84 % · parcoursup
3. **72 %** · Licence - Sciences et Techniques des Activités Physiques et Sportives - Parcours IFMK du Centre Hospitalier de Laval (Institut de Formation en Masso-Kinésithérapie) (licence) · Le Mans Université, Le Mans · adéquation 52 %, sélectivité 95 % · parcoursup
4. **72 %** · BTS - Services - Biologie médicale (bts) · Lycée Pierre-Gilles de Gennes - ENCPB, Paris 13e Arrondissement, 36 établissements · adéquation 65 %, sélectivité 82 % · parcoursup
5. **72 %** · diplôme d'État de technicien de laboratoire médical (other) · Institut de formation de techniciens de laboratoire médical du CHU Amiens-Picardie, Amiens · adéquation 54 %, sélectivité n. r. · direct
6. **71 %** · D.E Infirmier - Réservé aux personnes en situation de handicap (other) · IFSI Vannes, Vannes, 3 établissements · adéquation 54 %, sélectivité 87 % · parcoursup
7. **70 %** · Licence - Sciences et Techniques des Activités Physiques et Sportives - Accès Santé (licence) · Université de Poitiers, Poitiers · adéquation 50 %, sélectivité 91 % · parcoursup
8. **70 %** · Licence - Sciences de la vie - Parcours Licence - portail Sciences de la Vie/Sciences de l'environnement (SVSE) - option Kinésithérapie (licence) · Université de Montpellier, Montpellier · adéquation 48 %, sélectivité 94 % · parcoursup
9. **70 %** · Licence - Sciences pour la santé - Licence accès santé première année BI - Accès Santé (licence) · Université de Cergy-Pontoise - CY SUP, Cergy · adéquation 54 %, sélectivité 85 % · parcoursup
10. **70 %** · Licence - Sciences et Techniques des Activités Physiques et Sportives - Parcours Masso-Kinésithérapie (licence) · Université de Limoges, Limoges · adéquation 52 %, sélectivité 87 % · parcoursup

### `bac-pro-auto` · Bac pro, répare des voitures et des motos

- Phrase de projet : « Je répare des voitures et des motos, je veux continuer dans l'entretien des véhicules. »
- Attendus (2 / 5) : BTS Maintenance des véhicules : rang 2 · BTS Maintenance des matériels : absent · Formation moto ou motocycles : rang 1 · Carrosserie : absent · Après-vente automobile : absent
- 50 formations renvoyées en 1.6 s

1. **79 %** · BTS - Production - Motorisations toutes énergies - parcours Marine Nationale/Maistrance-Défense (bts) · Lycée Vauban, Brest · adéquation 65 %, sélectivité 90 % · parcoursup
2. **74 %** · BTS - Production - Maintenance des véhicules option motocycles (bts) · Lycée François de Mahy, Saint-Pierre, 5 établissements · adéquation 61 %, sélectivité 81 % · parcoursup
3. **73 %** · BTS motorisations toutes énergies (bts) · Lycée polyvalent privé La Joliverie - Site La Baugerie, Saint-Sébastien-sur-Loire · adéquation 57 %, sélectivité n. r. · direct
4. **73 %** · BTS - Production - Motorisations toutes énergies (bts) · Lycée professionnel Pierre Bérégovoy, Fourchambault, 10 établissements · adéquation 65 %, sélectivité 71 % · parcoursup
5. **71 %** · FCIL mécanicien moto racing et accessoires (other) · Lycée des Métiers Pierre Mendès France, Montpellier · adéquation 54 %, sélectivité n. r. · direct
6. **71 %** · FCIL mécanicien moto de compétition (other) · Lycée Polyvalent Le Mans Sud, Le Mans · adéquation 54 %, sélectivité n. r. · direct
7. **71 %** · diplôme d'expert en automobile (other) · Lycée professionnel Frederic Mistral, Marseille 8e Arrondissement · adéquation 53 %, sélectivité n. r. · direct
8. **70 %** · Licence - Portail Sciences de l'ingénieur : Électronique, Mécanique (licence) · Sorbonne Université, Paris 6e Arrondissement, 2 établissements · adéquation 60 %, sélectivité 83 % · parcoursup
9. **70 %** · bachelor en sciences et ingénierie - génie mécanique et production (ENSAM) (school_degree) · ENSAM - campus de Bordeaux, Bordeaux, 2 établissements · adéquation 60 %, sélectivité n. r. · direct
10. **70 %** · FCIL préparation moteurs option mécanique de compétition (other) · Lycée Marcel Callo, Redon · adéquation 52 %, sélectivité n. r. · direct

### `lycee-applis` · Terminale générale maths et NSI, veut créer des applications mobiles

- Phrase de projet : « Je rêve de créer des applications mobiles innovantes qui simplifient la vie quotidienne. Je veux allier logique et créativité dans un secteur en pleine expansion. »
- Attendus (2 / 4) : BUT Informatique : rang 31 · Licence Informatique : rang 34 · BTS Services informatiques aux organisations : rang 6 · Prépa MP2I ou MPSI : rang 2
- 50 formations renvoyées en 2.4 s

1. **83 %** · bachelor développeur informatique - jeu vidéo (school_degree) · Gaming Campus Paris, Puteaux · adéquation 79 %, sélectivité n. r. · direct
2. **80 %** · CPGE - MPSI (cpge) · Lycée Louis Le Grand, Paris 5e Arrondissement, 124 établissements · adéquation 70 %, sélectivité 96 % · parcoursup
3. **80 %** · CPGE - MP2I (cpge) · Lycée Louis Le Grand, Paris 5e Arrondissement, 41 établissements · adéquation 70 %, sélectivité 95 % · parcoursup
4. **77 %** · classe préparatoire physique, technologie et sciences de l'ingénieur (PTSI), 1re année (cpge) · Lycée polyvalent Jules Garnier, Nouméa, 2 établissements · adéquation 70 %, sélectivité n. r. · direct
5. **77 %** · concepteur développeur de solutions informatiques (school_degree) · 42 - Campus de Paris, Paris, 2 établissements · adéquation 69 %, sélectivité n. r. · direct
6. **75 %** · BTS services informatiques aux organisations option B solutions logicielles et applications métiers (bts) · Institut européen de formation en ingénierie informatique (Site Louis Lumière), Vincennes, 62 établissements · adéquation 67 %, sélectivité n. r. · direct
7. **73 %** · expert en programmation et mise en oeuvre des plateformes logicielles 3D (school_degree) · ISART Digital, Paris · adéquation 62 %, sélectivité n. r. · direct
8. **72 %** · BUT métiers du multimédia et de l'internet parcours développement web et dispositifs interactifs (but) · IUT de Nouvelle-Calédonie, Nouméa · adéquation 61 %, sélectivité n. r. · direct
9. **71 %** · bachelor numérique option développement web et mobile (school_degree) · Lycée St J-B De La Salle, Reims · adéquation 60 %, sélectivité n. r. · direct
10. **69 %** · CPGE - PCSI (cpge) · Lycée Louis Le Grand, Paris 5e Arrondissement, 138 établissements · adéquation 53 %, sélectivité 93 % · parcoursup

### `reorientation-social` · Réorientation à bac+1, veut aider les personnes vulnérables (médico-social)

- Phrase de projet : « J'ai réalisé que mon ancienne voie ne me plaisait pas. Je veux maintenant aider les personnes vulnérables et travailler dans le secteur médico-social avec empathie. »
- Attendus (2 / 5) : BUT Carrières sociales : rang 8 · Licence de sociologie : absent · Licence de sciences de l'éducation : absent · Licence de psychologie : absent · Diplôme d'État du travail social (éducateur, assistant de service social) : rang 8
- 50 formations renvoyées en 1.9 s

1. **80 %** · CPGE - B/L - Lettres et sciences sociales (cpge) · Lycée Henri IV, Paris 5e Arrondissement, 30 établissements · adéquation 70 %, sélectivité 96 % · parcoursup
2. **78 %** · classe préparatoire de lettres et sciences humaines (2e année ENS Lyon) spécialité lettres modernes (cpge) · Lycée Lapérouse, Nouméa · adéquation 70 %, sélectivité n. r. · direct
3. **78 %** · classe préparatoire de lettres et sciences humaines (2e année ENS Lyon) spécialité histoire et géographie (cpge) · Lycée Lapérouse, Nouméa · adéquation 70 %, sélectivité n. r. · direct
4. **78 %** · classe préparatoire de lettres (1re année) (cpge) · Lycée Lapérouse, Nouméa · adéquation 70 %, sélectivité n. r. · direct
5. **76 %** · CPGE - Lettres (cpge) · Lycée Thiers, Marseille 1er Arrondissement, 69 établissements · adéquation 70 %, sélectivité 84 % · parcoursup
6. **75 %** · CPGE - Option lettres et sciences humaines (St Cyr) (cpge) · Lycée Militaire de Saint-Cyr, Saint-Cyr-l'Ecole, 3 établissements · adéquation 70 %, sélectivité 83 % · parcoursup
7. **73 %** · CPGE - Ecole nationale des Chartes (cpge) · Lycée Henri IV, Paris 5e Arrondissement, 3 établissements · adéquation 70 %, sélectivité 78 % · parcoursup
8. **68 %** · BUT - Carrières sociales Parcours éducation spécialisée (but) · I.U.T de la Réunion, Saint-Pierre, 7 établissements · adéquation 54 %, sélectivité 90 % · parcoursup
9. **66 %** · BUT - Carrières sociales Parcours assistance sociale (but) · I.U.T de la Réunion, Saint-Pierre, 6 établissements · adéquation 54 %, sélectivité 85 % · parcoursup
10. **66 %** · Licence - Portail Sciences sanitaires et sociales (licence) · Université Sorbonne Paris Nord - Antenne de Bobigny, Bobigny, 6 établissements · adéquation 48 %, sélectivité 93 % · parcoursup

### `bac-techno-environnement` · Terminale technologique STAV, veut protéger la biodiversité

- Phrase de projet : « Je veux protéger la biodiversité et comprendre les enjeux écologiques. Mon but est de travailler dans une ONG ou une administration publique dédiée à l'environnement. »
- Attendus (1 / 5) : BTSA Gestion et protection de la nature : rang 30 · Licence de biologie ou d'écologie : rang 5 · BUT Génie biologique : rang 28 · Licence de géographie : absent · BTSA Aménagements paysagers : absent
- 50 formations renvoyées en 2.5 s

1. **71 %** · Diplôme d'Etablissement - Cadre technique génie de l'environnement marin (school_degree) · CNAM-INTECHMER, Cherbourg-en-Cotentin · adéquation 56 %, sélectivité 93 % · parcoursup
2. **62 %** · classe préparatoire universitaire Grandes transitions Biologie, Chimie, Physique, Environnement (other) · Université de Lorraine - UFR Sciences Fondamentales et Appliquées - Site de Metz (57), Metz · adéquation 50 %, sélectivité n. r. · direct
3. **62 %** · C.M.I - Cursus Master en Ingénierie - Sciences de la vie et de la terre - Chimie - Cursus Master en Ingénierie : Chimie Environnement (CE) (other) · Université d'Angers, Angers · adéquation 51 %, sélectivité 77 % · parcoursup
4. **60 %** · CPGE - TB (cpge) · Lycée agricole Theodore Monod, Le Rheu, 8 établissements · adéquation 49 %, sélectivité 77 % · parcoursup
5. **60 %** · Licence - Sciences de la vie - Parcours Licence - portail Sciences de la Vie/Sciences de l'environnement (SVSE) - option Kinésithérapie (licence) · Université de Montpellier, Montpellier · adéquation 37 %, sélectivité 94 % · parcoursup
6. **58 %** · C.M.I - Cursus Master en Ingénierie - Sciences de la vie et de la terre - Ingénierie Environnementale Cursus Master Ingénierie (Site Saint Charles) (other) · Aix-Marseille Université - Site de Marseille Saint Charles, Marseille 3e Arrondissement · adéquation 51 %, sélectivité 68 % · parcoursup
7. **58 %** · bachelor en sciences et ingénierie - géosciences et environnement (school_degree) · Institut polytechnique UniLaSalle, Beauvais · adéquation 43 %, sélectivité n. r. · direct
8. **57 %** · Licence - Portail Sciences de la vie et de la terre - Biologie générale, Biologie cellulaire moléculaire, Sciences de l'environnement, Biologie Biotechnologies, Biologie Biosanté, TACB (licence) · Université de Bretagne Sud - Site de Vannes, Vannes, 4 établissements · adéquation 58 %, sélectivité 57 % · parcoursup
9. **57 %** · BTS - Maritime - Pêche et gestion de l'environnement marin (bts) · Lycée professionnel maritime, La Rochelle, 5 établissements · adéquation 44 %, sélectivité 77 % · parcoursup
10. **57 %** · DN MADE - Espace - Spécialité : Architecture, habitat, mobilier et environnement (dn_made) · ECOLE NATIONALE SUPERIEURE A.A-MET.D'ART., Paris 15e Arrondissement · adéquation 30 %, sélectivité 98 % · parcoursup

### `master-droit` · Licence de droit (bac+3), veut le conseil juridique des entreprises ou le notariat

- Phrase de projet : « Après trois ans de droit général, je souhaite me spécialiser pour exercer dans le conseil juridique des entreprises ou devenir notaire. »
- Attendus (1 / 4) : Master Droit des affaires : rang 13 · Master Droit public : rang 1 · Master Droit notarial : rang 44 · Master Droit international : rang 49
- 50 formations renvoyées en 0.8 s

1. **82 %** · Master Droit public - Droit du sport/Professions juridiques du sport (master) · Université Bourgogne Europe, Dijon · adéquation 78 %, sélectivité 89 % · monmaster
2. **81 %** · Master Droit public - Droit public des affaires (master) · Université de Bordeaux, Talence, 3 établissements · adéquation 72 %, sélectivité 93 % · monmaster
3. **81 %** · Master Droit privé - Justice, procès et procédures (master) · Université de Strasbourg, Strasbourg · adéquation 78 %, sélectivité 89 % · monmaster
4. **81 %** · Master Droit privé - Métiers du droit et de la justice (master) · Université Savoie Mont Blanc, Jacob-Bellecombette · adéquation 78 %, sélectivité 83 % · monmaster
5. **80 %** · Master Droit public - Carrières juridiques et affaires publiques (master) · Université Paris-Est Créteil, Créteil · adéquation 78 %, sélectivité 84 % · monmaster
6. **79 %** · Master Droit public des affaires - Contrats publics et partenariats (master) · Université de Montpellier, Montpellier · adéquation 72 %, sélectivité 91 % · monmaster
7. **79 %** · Master Droit public des affaires (master) · Université Jean Moulin - Lyon 3, Lyon 8e Arrondissement, 4 établissements · adéquation 72 %, sélectivité 90 % · monmaster
8. **79 %** · Master Droit public - Affaires et politiques publiques locales (master) · Le Mans Université, Le Mans · adéquation 61 %, sélectivité 95 % · monmaster
9. **78 %** · Master Droit public - Histoire de la pensée juridique moderne (HPJM) (master) · Université Paris 1 - Panthéon Sorbonne, Paris 5e Arrondissement · adéquation 78 %, sélectivité 79 % · monmaster
10. **78 %** · Master Droit privé - Commissaire de justice (master) · Université Lumière - Lyon 2, Lyon 7e Arrondissement · adéquation 78 %, sélectivité 84 % · monmaster

### `bts-hotellerie` · En BTS hôtellerie-restauration (bac+1, bac techno), vise la direction d'hôtel

- Phrase de projet : « Je suis passionné par le service client et la gestion d'établissement. Je vise une formation d'excellence pour diriger un grand hôtel ou un groupe touristique. »
- Attendus (1 / 4) : BTS Tourisme : rang 40 · Bachelor en management hôtelier : rang 30 · Licence professionnelle hôtellerie-tourisme : rang 3 · Licence Économie et gestion : rang 31
- 50 formations renvoyées en 2.6 s

1. **78 %** · CPGE - ECT - Option technologique (cpge) · Lycée Notre Dame du Grandchamp, Versailles, 14 établissements · adéquation 70 %, sélectivité 90 % · parcoursup
2. **76 %** · CPGE - ECT - Option technologique - (réservée aux bacs technologiques) (cpge) · Lycée Elisa Lemonnier, Paris 12e Arrondissement · adéquation 70 %, sélectivité 84 % · parcoursup
3. **65 %** · licence pro mention métiers du tourisme : commercialisation des produits touristiques (licence_pro) · I.U.T. de Lens, Lens, 5 établissements · adéquation 46 %, sélectivité n. r. · direct
4. **63 %** · Licence professionnelle - Métier du commerce international - Parcours Trilingue Tourisme international (other) · CY Cergy Paris Université, Cergy · adéquation 42 %, sélectivité 95 % · parcoursup
5. **60 %** · responsable de service en hôtellerie, tourisme et restauration (school_degree) · École de Savignac, Savignac-les-Églises · adéquation 39 %, sélectivité n. r. · direct
6. **60 %** · CPGE - ECG (cpge) · Lycée Henri IV, Paris 5e Arrondissement, 114 établissements · adéquation 35 %, sélectivité 97 % · parcoursup
7. **59 %** · CPGE - ENS Rennes D1 (cpge) · Lycée des métiers René Cassin, Strasbourg, 16 établissements · adéquation 35 %, sélectivité 94 % · parcoursup
8. **58 %** · classe préparatoire économie et gestion option économie, droit et gestion (ENS Rennes D1), 1re année (cpge) · École universitaire de recherche en droit et science politique - Faculté de droit et science politique - Campus Trotabas, Nice · adéquation 35 %, sélectivité n. r. · direct
9. **58 %** · classe préparatoire économie et gestion option économie, droit et gestion (ENS Rennes D1), 2e année (cpge) · Lycée Stanislas, Nice · adéquation 35 %, sélectivité n. r. · direct
10. **58 %** · classe préparatoire économique et commerciale générale (1re année) (cpge) · Lycée Rodin, Paris, 8 établissements · adéquation 35 %, sélectivité n. r. · direct

### `terminale-aero-prepa` · Terminale générale maths, physique-chimie et NSI : prépa puis école d'ingénieurs en aéronautique (signalé par Théau le 28/11)

- Phrase de projet : « Je veux faire une prépa puis une école d'ingénieur en aéronautique. »
- Attendus (5 / 5) : Prépa MPSI : rang 1 · Prépa MP2I : rang 2 · Prépa PCSI : rang 3 · Prépa PTSI : rang 4 · Prépa intégrée ou école d'ingénieurs post-bac : rang 9
- 50 formations renvoyées en 4.3 s

1. **98 %** · CPGE - MPSI (cpge) · Lycée Louis Le Grand, Paris 5e Arrondissement, 124 établissements · adéquation 99 %, sélectivité 96 % · parcoursup
2. **98 %** · CPGE - MP2I (cpge) · Lycée Louis Le Grand, Paris 5e Arrondissement, 41 établissements · adéquation 99 %, sélectivité 95 % · parcoursup
3. **97 %** · CPGE - PCSI (cpge) · Lycée Louis Le Grand, Paris 5e Arrondissement, 138 établissements · adéquation 99 %, sélectivité 93 % · parcoursup
4. **96 %** · CPGE - PTSI (cpge) · Lycée Sainte Geneviève, Versailles, 67 établissements · adéquation 99 %, sélectivité 92 % · parcoursup
5. **94 %** · classe préparatoire physique, technologie et sciences de l'ingénieur (PTSI), 1re année (cpge) · Lycée polyvalent Jules Garnier, Nouméa, 2 établissements · adéquation 99 %, sélectivité n. r. · direct
6. **67 %** · C.M.I - Cursus Master en Ingénierie - Sciences pour l'ingénieur - Cursus Master en Ingénierie (CMI): Ingénierie et Maintenance des Systèmes pour l'Aéronautique et les Transports (IMSAT) (other) · Université de Bordeaux, Talence · adéquation 58 %, sélectivité 81 % · parcoursup
7. **66 %** · bachelor en sciences et ingénierie - génie mécanique, aéronautique et espace (school_degree) · Institut national des sciences appliquées de Lyon, Villeurbanne · adéquation 54 %, sélectivité n. r. · direct
8. **65 %** · BTS - Production - Aéronautique (bts) · Lycée Marcel Dassault, Rochefort, 14 établissements · adéquation 44 %, sélectivité 97 % · parcoursup
9. **63 %** · Formation d'ingénieur Bac + 5 - Bac Série générale avec la spécialité Maths en Terminale + une spécialité non scientifique (engineering_degree) · École supérieure d'ingénieurs Léonard-de-Vinci, Courbevoie, 10 établissements · adéquation 46 %, sélectivité 89 % · parcoursup
10. **63 %** · Licence - Portail Mathématiques, Physique, Mécanique (licence) · Sorbonne Université, Paris 6e Arrondissement, 2 établissements · adéquation 45 %, sélectivité 90 % · parcoursup

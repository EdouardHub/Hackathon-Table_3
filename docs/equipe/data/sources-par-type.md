# Sources des faits utiles, par type de formation

*Rédigé par data (Edouard) le 28/11 vers 5h, pour reco, front et social. Recherche faite en lecture seule sur les portails publics ; couvertures mesurées sur notre base (`data/cache/referentiel/`, construite depuis `main`). Va avec [proposition-resultats-utiles.md](proposition-resultats-utiles.md).*

Licences :
- **LO** = Licence Ouverte v2.0 (Etalab), réutilisation libre avec mention de la source ;
- **ODbL** = ONISEP, afficher « Source : Onisep », partage à l'identique.

Portails :
- **ESR** = data.enseignementsup-recherche.gouv.fr ;
- **EN** = data.education.gouv.fr ;
- **data.gouv** = data.gouv.fr.

« Dans la base ? » : oui = déjà chargé ; v1.3 = PR #161 ; non = à charger.

## Prépas (CPGE) · 986 formations Parcoursup dans 415 lycées

| Fait | Source et champs | Portée, année | Couverture | Exemple | Dans la base ? |
|---|---|---|---|---|---|
| Internat : demandes et internes admis | Parcoursup `fr-esr-parcoursup` (ESR, LO) : `nb_voe_pp_internat`, `acc_internat` | formation, 2025 | 986/986 ; 738 avec au moins un interne | MPSI Louis-le-Grand : 356 demandes, 63 internes sur 144 admis ; MPSI Fermat (Toulouse) : 723 demandes, 60 internes | non |
| Conditions de l'internat | ONISEP `actions-sup` (ODbL) : `ens_hebergement` | lieu, 2025-26 | 956/986 | « internat (homme/femme - en CPGE uniquement) » (Louis-le-Grand) ; « réservé aux élèves habitant loin de Toulouse » (Fermat) | non (en cache) |
| Classes de 2e année, dont étoilées, avec effectifs | ministère `fr-esr-effectifs-d-etudiants-inscrits-en-classes-preparatoires-aux-grandes-ecole` (ESR, LO) : `uai`, `specialite` (« MP * (MATHEMATIQUE ET PHYSIQUE) »), `degre_d_etudes`, `nombre_d_eleves` | lycée × classe × année d'études, **2025-2026** | 411/415 lycées ; **89 de nos lycées ont une classe étoilée** (92 en France) | Louis-le-Grand, 2e année : MP* 121, PC* 124, PSI* 44, MPI* 39, MP 39 | non |
| Noms et options des classes de 2e année | ONISEP `formation_for_libelle` (ODbL) | classe | 947/986 | « mathématiques-physique (MP*), 2e année option informatique » | relié (T-DAT-14), pas exposé |
| Recrutement : même académie, même lycée, boursiers, filles | Parcoursup : `pct_aca_orig`, `pct_aca_orig_idf`, `pct_etab_orig`, `pct_bours`, `pct_f` | formation, 2025 | 986/986 | MPSI Louis-le-Grand : 37 % de la même académie (58 % d'Île-de-France), 19 % du lycée, 17 % de boursiers, 19 % de filles ; Fermat : 71 % de l'académie, 8 % de boursiers | non |
| Profil des admis : mention, type de bac | Parcoursup : `pct_tb`, `pct_tbf`, `pct_bg`, `pct_bt`, `pct_bp` | formation, 2025 | 13 954 formations Parcoursup | MPSI Louis-le-Grand : 44 % TB + 46 % TB avec félicitations | v1.3 |
| Places en 1re année | Parcoursup `capa_fin` | formation, 2025 | 986/986 | 144 | oui (`capacity`) |
| Nombre de classes | jamais publié ; estimation possible (effectif ÷ 48 environ) | — | — | — | à éviter |
| **Résultats aux concours, écoles intégrées** | **pas de source ouverte**. SCEI : tableaux par lycée jusqu'en 2019 seulement, sans licence ni conditions de réutilisation. Livret de l'École polytechnique : PDF protégé. Palmarès des magazines : propriétaires | — | — | — | **→ idée D1** |

## Écoles d'ingénieurs post-bac · 585 formations Parcoursup + 201 ONISEP

| Fait | Source et champs | Portée, année | Couverture | Exemple | Dans la base ? |
|---|---|---|---|---|---|
| Insertion et salaire médian | InserSup `fr-esr-insersup` (ESR, LO), `type_diplome = "Formation ingénieur"` : `tx_sortants_en_emploi_sal_fr_12/18`, `tx_sortants_en_emploi_stable_12`, `salaire_q2_12`, `nb_sortants_12` | école (UAI) × spécialité × promo, 2019-2024 | 243/585 par l'UAI, jusqu'à 326 (56 %) avec la maison mère | INSA Lyon, promo 2022 : 905 diplômés, 73,7 % en emploi salarié à 12 mois, salaire médian 2 680 € | non |
| Habilitation CTI | ONISEP `for_nature_du_certificat` = « Titre habilité par la CTI » (ODbL) ; à recouper avec l'arrêté annuel de la CTI | classe | 456/585 | un cycle prépa intégré est en « certificat délivré par l'école » (normal) | non |
| Coût de la scolarité | ONISEP `af_cout_scolarite`, texte à découper | classe, année écrite dans le texte | 504/585 (choisir la bonne classe : prépa intégrée ou cycle ingénieur) | INSA Lyon « 1256 euros en 2025 (628 euros par an) » ; EFREI prépa « 17450 euros en 2026 » | non |
| Données certifiées de la CTI | cti-commission.fr : PDF par école ; reproduction interdite sans accord | — | — | — | non disponible |

## BUT · 820 formations

| Fait | Source et champs | Portée, année | Couverture | Exemple | Dans la base ? |
|---|---|---|---|---|---|
| Insertion | InserSup, `type_diplome = "but"`, filtres `ensemble` et `diplômé` : `tx_sortants_en_emploi_sal_fr_6/12/18`, `nb_sortants_12` | **université** (pas l'IUT) × spécialité ; 1re promo (2024) | 776/820 avec une ligne (jointure par `id_paysage_actuel` pour les universités fusionnées), 339 avec un chiffre ; sinon le chiffre national | Science des données, France : 52 % en emploi salarié ; IUT de Vannes : masqué (9 sortants) | non |
| Poursuite d'études | InserSup : `nb_poursuivants_12` ÷ (`nb_poursuivants_12` + `nb_sortants_12`), calcul à signaler comme tel | idem | idem (masqué sous 20 sortants) | Science des données, France : 86 % poursuivent | non |
| Part de bacs technologiques | Parcoursup `pct_bt` ; `part_acces_tec` (part des terminales technologiques qui ont pu recevoir une proposition) | formation, 2025 | 820/820 | — | v1.3 (`part_acces_tec` : non) |
| Alternance | Parcoursup `fr-esr-parcoursup-apprentissage` (ESR, LO), formations à part (« … en apprentissage ») | formation, 2025 | **141 BUT, et 11 536 formations en apprentissage au total, absentes de notre base** | IUT de Saint-Nazaire, BUT Génie civil en apprentissage : 14 places, 565 candidats | non |
| Parcours | ONISEP (une fiche par parcours) | IUT × parcours | 1 644 fiches | Vannes, Science des données : parcours VCOD et EMS | relié |
| Réussite en 3 ans | seulement l'ancien DUT, national (cohortes 2013-2014) | — | — | — | **→ D2** |

## BTS · 5 351 formations

| Fait | Source et champs | Portée, année | Couverture | Exemple | Dans la base ? |
|---|---|---|---|---|---|
| Poursuite d'études, emploi à 6 et 12 mois | InserJeunes `fr-en-inserjeunes-lycee_pro-formation-fine` (EN, LO) : `taux_poursuite_etudes`, `taux_emploi_6_mois`, `taux_emploi_12_mois`, `code_formation_mefstat11`, `libelle_formation` | lycée (UAI) × formation, cumul 2023-2024 | 79 % reliés par l'UAI et l'intitulé ; 61 % avec un taux de poursuite | BTS Métiers de l'audiovisuel, Lycée de l'image et du son d'Angoulême : 46 % poursuivent, 12 % en emploi à 6 mois | non |
| Repli par lycée | InserJeunes `fr-en-inserjeunes-lycee_pro-examen` (`examen = "BTS"`), avec `taux_interruption_formation` | lycée × niveau | non mesuré | Angoulême, tous BTS : 31 % poursuivent, 56 % en emploi à 12 mois | non |
| Apprentis | InserJeunes `fr-en-inserjeunes-cfa-formation_fine` : idem + `part_contrats_apprentissage_interrompus` | CFA × diplôme | non mesuré | — | non |
| Internat du lycée | annuaire de l'Éducation `fr-en-annuaire-education` (EN, LO, mis à jour chaque jour) : `hebergement`, `restauration` ; nuancé par ONISEP `ens_hebergement` (« sauf BTS ») | établissement | 5 152/5 351 trouvés, 3 662 avec internat | — | non |

## Licence et licence professionnelle · 3 591 licences, 770 licences pro

| Fait | Source et champs | Portée, année | Couverture | Exemple | Dans la base ? |
|---|---|---|---|---|---|
| Poursuite d'études, insertion | InserSup, `type_diplome = "Licence générale"` ou `"Licence professionnelle"` | université × mention × promo, 2019-2024 | licence : 3 250/3 591 avec une ligne, 65 % avec un chiffre ; licence pro : 80 % avec une ligne, 60 % avec un chiffre | Université de Rennes, Économie et gestion, promo 2022 : 93 % poursuivent | non |
| Réussite en 3 ans | `fr-esr-parcours-et-reussite-des-bacheliers-en-licence-export` : **national**, par discipline, bac et mention, cohorte 2012 | — | — | — | **→ D2** |
| Spécialités du bac des admis | `fr-esr-parcoursup-enseignements-de-specialite-bacheliers-generaux-3` : national, par type de formation et doublette | 2025 | — | BUT Science des données, maths + physique-chimie : 706 propositions | contexte seulement |

## Écoles privées, d'art, de cinéma, de commerce · 9 120 formations ONISEP

| Fait | Source et champs | Portée, année | Couverture | Exemple | Dans la base ? |
|---|---|---|---|---|---|
| Reconnaissance du diplôme | ONISEP `for_nature_du_certificat` (ODbL) | classe | 9 120/9 120 ; **1 332 « certificat délivré par l'école »** (non reconnu par l'État, hors RNCP), dont 420 en écoles d'art | Ateliers de l'image et du son, « bachelor réalisation » : certificat d'école | non |
| Titre RNCP : actif ou expiré, niveau, visa, grade | France Compétences, export RNCP (data.gouv, LO, chaque jour) : `Numero_Fiche`, `Actif`, `Nomenclature_Europe_Niveau`, `Date_Fin_Enregistrement`, `Abrege_Libelle` (`DIPLOVIS`, `DipViGrL`, `DipViGrM`, `Grade_Master`…) ; jointure par le `code_rncp` des fiches ONISEP | certification | 6 924/9 120 avec un code ; 6 683 actifs, **241 expirés** | ESRA, DHEC : RNCP41241, visé, niveau 7, actif jusqu'au 31/08/2029 | non |
| Coût | ONISEP `af_cout_scolarite` : « N euros en AAAA (note) », parfois une fourchette ; le montant de tête est le **total de la formation** | classe | 6 960/9 120 (écoles de commerce 99 %, d'art 96 %) ; un analyseur d'essai lit 6 959 lignes sur 6 960 | ESRA « 19300 euros en 2026 (9650 euros par an) » ; La Fémis « 1832 euros en 2026 (458 euros par an, exonération pour les boursiers) » | non |
| Insertion des diplômes visés ou à grade | InserSup (`Diplôme visé…`, `grade licence`, `grade master`) | école × diplôme | au niveau de l'école : art 212, commerce 212 formations | La Fémis : 40 % en emploi salarié à 12 mois (35 diplômés) ; Louis-Lumière : 62 % | non |
| Admission sur épreuves (oui ou non) | cartographie Parcoursup `fr-esr-cartographie_formations_parcoursup` : `aut` | formation Parcoursup, 2026 | 2 174 formations | — | non |
| Mode d'admission hors Parcoursup (concours, dossier, entretien, frais de dossier) | rien de structuré (ONISEP : texte rare) | — | — | — | **→ D2** |

**Piège** : l'ONISEP range La Fémis et Louis-Lumière en « diplôme national ». InserSup et le RNCP disent « grade master », et le titre RNCP de Louis-Lumière a expiré le 31/08/2026. Quand le RNCP ou InserSup répondent, ils passent avant l'ONISEP.

**Défaut de notre pipeline** : le lien Parcoursup ↔ ONISEP calculé par `data/onisep.py` n'est pas gardé dans la base. Les formations Parcoursup des écoles privées (bachelors de l'ESRA…) ne peuvent donc pas montrer leur coût ni la reconnaissance de leur diplôme. À corriger côté data.

## Santé

| Fait | Source | Couverture | Dans la base ? |
|---|---|---|---|
| PASS, LAS, IFSI, autres paramédicaux : places, taux d'accès, profil des admis | Parcoursup | PASS 287, LAS 513, IFSI 344 | oui (+ v1.3) |
| Coût (kiné : de 0 € dans le public à plus de 23 000 € dans le privé) | ONISEP | IFSI 283/344, kiné 49/53 | non |
| Réussite en PASS ou LAS par université | aucune : seulement la note nationale du SIES (PASS 47,5 % admis en 2e année en 1 ou 2 ans) | — | **→ D2** |
| Réussite, abandons, insertion par IFSI | aucune : DREES par région seulement ; InserSup ne couvre pas le paramédical | — | **→ D2** |

## Pour tous les types

| Fait | Source | Couverture | Dans la base ? |
|---|---|---|---|
| Journées portes ouvertes | ONISEP `structures-sup.journees_portes_ouvertes` (« le JJ/MM/AAAA de HHhMM à HHhMM voir URL ») | 629/5 890 établissements, dont 610 avec une date à venir (écoles de commerce : 17/242) | non |
| Résidences CROUS proches | CNOUS « Logements étudiants » (data.gouv, LO v1) : 831 résidences localisées ; loyers non structurés | 56 % de nos établissements à moins de 2 km | non |
| Écoles du ministère de la Culture (art, architecture) | data.gouv (LO v1), 114 sites, sans UAI | 99 reliées par le site web ou la position | non |
| Alternance des formations ONISEP | `af_modalites_scolarite` + note du coût (« gratuit en apprentissage ») | 3 739 avec un signal, contre 133 aujourd'hui dans `apprenticeship` | partiel |

## Ce que les données ouvertes ne donnent nulle part
- **Prépas** :
  - les écoles intégrées et les résultats aux concours par lycée ;
  - le passage en classe étoilée et la règle du redoublement en 2e année ;
  - le prix et les conditions réelles de l'internat ;
  - la charge de travail, les colles, l'ambiance.
- **BUT, licences, BTS** :
  - où vont réellement les diplômés : quel master, quelle école ;
  - la réussite par IUT ou par université ;
  - les chiffres masqués sous 20 diplômés.
- **Écoles hors Parcoursup** :
  - le mode d'admission (concours, dossier, entretien, frais) ;
  - le coût réel avec les frais annexes ;
  - l'insertion des certificats d'école et des titres RNCP privés.
- **Santé** : la réussite en PASS ou LAS par université, et la réussite par IFSI.
- **Partout** :
  - la taille des groupes et l'encadrement ;
  - la facilité à trouver une alternance ou un stage ;
  - les journées portes ouvertes de 9 établissements sur 10.

C'est la matière de l'idée D (étudiants vérifiés), dans la proposition.

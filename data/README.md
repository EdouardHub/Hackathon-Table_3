# data/

Propriétaire : rôle **data** (Edouard). Pipeline Python hors ligne qui construit le référentiel des établissements et des formations, puis le charge dans Supabase.

- Les fichiers téléchargés vont dans `data/raw/` et `data/cache/`, qui ne sont pas versionnés.
- La structure et les choix sont décrits dans `docs/equipe/data.md`.
- Chaque source est documentée ci-dessous : URL, licence, date de téléchargement.

## Utilisation
```bash
python3 data/echantillon.py                                 # échantillon versionné → supabase/seed/*.csv
python3 data/referentiel.py                                 # France entière → data/cache/referentiel/*.csv (non versionné)
uv run --project data data/load.py                          # charge l'échantillon (DATABASE_URL dans data/.env)
uv run --project data data/load.py data/cache/referentiel --sync   # charge la France entière et retire les lignes périmées
```
`data/.env` (ignoré par Git) contient une seule ligne : `DATABASE_URL=…`. On la prend dans Supabase → bouton « Connect » → **Session pooler** (la connexion directe passe uniquement par IPv6). Le chargement est un upsert : on peut le relancer sans créer de doublon.

## Fichiers
| Fichier | Rôle |
|---|---|
| `commun.py` | Règles communes : téléchargement (avec cache), conversion vers C1, C2 et C4, écriture des CSV |
| `echantillon.py` | Échantillon versionné (T-DAT-05) : formations du parcours de démo + filière discrète cinéma/audiovisuel |
| `referentiel.py` | France entière (T-DAT-07, T-DAT-08) : Parcoursup + liste du ministère + ONISEP ; affiche la couverture |
| `insersup.py` | Insertion après le master (T-DAT-13) : InserSup relié aux masters par l'UAI et la mention ; promotion la plus récente qui a un chiffre ; aucune estimation |
| `medias.py` | Logos et photos (C1 v1.1) : élément Wikidata par ROR, puis UAI, puis identifiant du ministère ; métadonnées Commons ; logo hérité de la maison mère pour une composante (IUT, UFR seulement, jamais une école rattachée) ; fichiers sans auteur alors que l'attribution est exigée écartés |
| `monmaster.py` | Masters de Mon Master 2026 (capacité, candidats, taux d'accès, alternance), rattachés à l'établissement porteur |
| `enrichissement/` | Écrit par reco (T-REC-09) : étiquettes C3 choisies par un LLM dans la liste fermée des sous-domaines, pour les formations sans étiquette ONISEP (`program_tags_llm.csv`, poids 0,6, source `llm:<modèle>`). `referentiel.py` les relit à chaque construction |
| `domaines_etudiants.py` | Domaines des adresses étudiantes (C4, `audience = 'students'`, Q-SOC-08) : pour chaque domaine d'une université ou d'une école, le DNS public dit si `etu.`, `etud.`, `etudiant(s).`, `eleve(s).` ou `student(s).` devant ce domaine reçoit des e-mails (MX) ; un nom inventé sert de témoin contre les domaines « joker » ; réponses en cache dans `cache/dns/` |
| `cpge.py` | Classes de prépa de chaque lycée de la base, dont les classes étoilées (MP*, PC*…), avec leur effectif (ministère, 2025-2026, T-DAT-27) ; à lancer à part (`python3 data/cpge.py`) après `referentiel.py` ; écrit `cache/referentiel/cpge_classes.csv` et `sorties/cpge_classes_exemple.csv`. **Pas encore chargé** : format à valider par reco et front (proposition « résultats utiles ») |
| `filtres.py` | Colonnes des filtres de résultats (C2 v1.4, D-DAT-07), appelé par `referentiel.py` : reconnaissance du diplôme (ONISEP, corrigée par l'export du RNCP de France Compétences, en cache dans `cache/rncp/`), coût par an seulement s'il est écrit, internat (texte de l'ONISEP et ses restrictions, internes de Parcoursup pour les prépas), classes étoilées dans la suite d'une prépa de 1re année (`cpge.py`) |
| `onisep.py` | Enrichissement ONISEP : lien Parcoursup ↔ ONISEP, formations hors Parcoursup, université de rattachement, étiquettes C3 (`tags`, `program_tags`), couverture par domaine |
| `sorties/tags.csv` | Étiquettes C3 chargées dans `tags` (20 domaines `dom.*`, 132 sous-domaines `mat.*`) tirées de l'ONISEP, à relire par reco ; les liens formation → étiquette (`program_tags`, environ 102 000) sont dans `cache/referentiel/` |
| `sorties/domaines_etudiants.csv` | Domaines étudiants trouvés (89 pour 85 établissements), avec le domaine général, les serveurs de messagerie qui servent de preuve et la date : à relire par social |
| `sorties/couverture_domaines.csv` | Par domaine ONISEP : part des formations présentes dans Parcoursup seul, puis dans notre référentiel |
| `load.py` | Chargement des CSV (échantillon `supabase/seed/` ou référentiel complet) dans les tables C1, C2, C4 et C3 ; avec `--sync`, une étiquette ONISEP disparue passe obsolète au lieu d'être supprimée |
| `pyproject.toml`, `uv.lock` | Environnement Python (uv) |

## Sources
| Source | Utilisée pour | Licence | Téléchargée le |
|---|---|---|---|
| Parcoursup 2025, `fr-esr-parcoursup` ([portail du ministère](https://data.enseignementsup-recherche.gouv.fr/explore/dataset/fr-esr-parcoursup/)) | Formations, établissements d'accueil (UAI, ville, GPS, public ou privé), places, candidats, taux d'accès | Licence Ouverte v2.0 (Etalab) | 27/11/2026 |
| Principaux établissements d'enseignement supérieur, `fr-esr-principaux-etablissements-enseignement-superieur` (245 établissements) | Nom officiel, sigle, site web, ROR, SIRET, Wikidata, Paysage ; future mesure de la couverture | Licence Ouverte v2.0 (Etalab) | 27/11/2026 |
| Mon Master 2026, `fr-esr-mon_master` ([portail du ministère](https://data.enseignementsup-recherche.gouv.fr/explore/dataset/fr-esr-mon_master/)) | 7 467 parcours de master : établissement porteur, mention, parcours, capacité, candidats, propositions, alternance | Licence Ouverte v2.0 (Etalab) | 27/11/2026 |
| Trouver mon master, mentions de master, `fr-esr-tmm-donnees-du-portail-dinformation-trouver-mon-master-mentions-de-master` (campagnes 2019 à 2021) | Orthographe officielle (accents) des mentions de master sans fiche ONISEP ; les 10 mentions plus récentes (M2E 2026, intelligence artificielle…) sont accentuées à la main dans `monmaster.py` | Licence Ouverte v2.0 (Etalab) | 27/11/2026 |
| ONISEP, [data.onisep.fr](https://opendata.onisep.fr/) : domaines et sous-domaines, actions de formation du supérieur, structures du supérieur | Formations hors Parcoursup, domaines des formations, université de rattachement, type d'établissement, sites web | **ODbL 1.0** : citer « Source : Onisep » sur le site ; une base dérivée diffusée reste sous ODbL | 27/11/2026 |
| InserSup, `fr-esr-insersup` (édition 2026_S1) | Insertion des diplômés de master (`program_outcomes`) : emploi salarié en France et part d'emplois stables parmi eux, à 12 et 18 mois, par établissement et mention ; 5 261 masters | Licence Ouverte v2.0 (Etalab) | 27/11/2026 |
| Wikidata (logo P154 / P8972, photo P18 ; correspondance par ROR P6782, UAI P3202) et Wikimedia Commons (fichiers, licence, auteur) | Logos (186, + 486 IUT et UFR qui reprennent celui de leur université) et photos (537) des établissements, table `institution_media` | Wikidata : CC0 ; chaque fichier Commons garde sa licence (CC BY-SA, CC BY, CC0, domaine public) et son auteur, à afficher | 27/11/2026 |
| DNS public (Cloudflare, DNS sur HTTPS : `cloudflare-dns.com/dns-query`), enregistrements MX | Domaines des adresses étudiantes (`audience = 'students'`) : un sous-domaine au nom clair qui reçoit vraiment des e-mails ; le DNS local n'est pas utilisé (celui du réseau de l'ENSAI donne une vue interne) | Données publiques du DNS | 27/11/2026 |
| ONISEP, Idéo-Métiers (`5fa5949243f97`) | 1 138 métiers (`tags` niveau `job`, `met.onisep-<numéro>`) et leur indexation par domaine et sous-domaine (`job_tags`, 3 589 liens), pour l'écran « Quels métiers t'intéressent ? » de reco | ODbL 1.0 : « Source : Onisep » | 27/11/2026 |
| ROR, [api.ror.org](https://ror.org/) | ENSAI et ENSAE, absentes de Parcoursup et de la liste du ministère ; leurs domaines e-mail | CC0 1.0 | 27/11/2026 |

## Chiffres (27/11 23h, France entière)
5 864 établissements, 30 299 formations (dont 14 252 Parcoursup et 7 467 masters Mon Master, le reste de l'ONISEP), 965 domaines e-mail (876 généraux + 89 étudiants), environ 850 établissements rattachés à leur université. Liste du ministère : 245/245 présents, 222/245 avec des formations (91 %). Reliées à leur fiche ONISEP (domaines connus) : 86 % des formations Parcoursup (dont 98 % des prépas), 90 % des masters.

Couverture des formations ONISEP du supérieur (hors masters), Parcoursup seul → notre référentiel : arts 29 % → 98 %, information-communication et audiovisuel 31 % → 93 %, santé et social 52 % → 91 %, sciences 78 % → 89 % ; tous les domaines entre 84 % et 98 % (détail : `sorties/couverture_domaines.csv`). Une classe prépa de 2e année compte comme couverte quand sa filière de 1re année est dans Parcoursup.

## Limites connues
- Taux d'accès des masters = propositions / candidats de la phase principale de Mon Master (`n_prop_pp / n_can_pp`).
- Mentions de master : orthographe de l'ONISEP, sinon de « Trouver mon master », sinon accents rétablis à la main (10 mentions). Les parcours gardent le texte saisi par l'établissement (395 sans accents).
- La construction est reproductible (départage stable à score égal) : deux lancements donnent les mêmes fichiers.
- Rapprochement Parcoursup ↔ ONISEP : par les mots de l'intitulé dans la même famille d'établissements ; les prépas par filière dans le même lycée (une MPSI est reliée à ses classes MPSI, MP, MP*, PSI, PSI*) ; un BUT sans parcours précisé à toutes ses fiches de parcours (l'intitulé est aussi comparé à la partie de la fiche avant « parcours ») ; une école d'ingénieurs sans lien à toutes ses fiches d'ingénieur d'un seul site. Une formation encore sans fiche (master, licence, BUT, BTS, DN MADE, DEUST, PASS) reçoit les étiquettes que partagent au moins la moitié des formations de même diplôme et même mention ailleurs, avec le poids 0,8 au lieu de 1 (Q-REC-09 : 716 masters sans étiquette → 8, BUT → 0). Restent sans étiquette : écoles de commerce, BPJEPS, CMI, Sciences Po, doubles licences (1 134 formations Parcoursup). Une licence ONISEP dont un portail Parcoursup de la même famille n'a pas été relié n'est ni ajoutée ni comptée (probable doublon).
- Domaines e-mail tirés des sites ONISEP : seulement pour les universités, UFR, IUT et écoles (pas les lycées, IFSI, MFR, CFA, associations), et jamais un domaine partagé ou académique.
- Jamais retenus, quelle que soit la source (`DOMAINES_EXCLUS`, Q-SOC-08) : raccourcisseurs de liens (`bit.ly`…), collectivités (`*agglo*`, `*metropole*`) et ministère des Armées (`terre.defense.gouv.fr` pour Saint-Cyr).
- Domaines étudiants (`audience = 'students'`, 89 pour 85 établissements : 50 universités sur 73, 22 écoles d'ingénieurs sur 98, 9 écoles de commerce sur 72, 4 écoles d'art sur 179). Là où il en existe un, social ne vérifie plus que lui : le personnel n'a plus le badge « étudiant vérifié » (T-SOC-17). Ailleurs, le domaine général vérifie toujours, étudiants comme personnel. Préfixe `edu.` écarté (il peut désigner les enseignants) ; domaines « joker » écartés (`pantheonsorbonne.fr`, `unc.nc`). Limite : une ancienne adresse étudiante qui reçoit encore des e-mails passerait pour l'actuelle ; la liste est dans `sorties/domaines_etudiants.csv` pour la relire.
- Le type d'établissement vient de l'ONISEP quand il est connu, sinon il est déduit du nom.
- Niveau d'entrée (`entry_level`, C2 v1.2) : rempli seulement quand il est sûr (Parcoursup 0, M1 de Mon Master 3, BTS/BUT/DN MADE/DEUST 0, licence pro 2, diplôme d'une ENS 2, spécialisation = sortie − durée). Inconnu pour les licences et masters de l'ONISEP et les diplômes d'ingénieur (un M2 peut recruter directement en 2e année, comme le Master ABC de l'ENSTIB). Spécialisations ajoutées : 313 mastères spécialisés, 100 Master of Science, 20 diplômes d'ingénieur spécialisé (ONISEP, hors Parcoursup et Mon Master). Manque connu : les M2 à entrée directe (absents de Mon Master, et l'ONISEP ne nomme pas toujours le parcours).
- ENS : seule l'ENS de Lyon est dans Parcoursup, Mon Master et la liste du ministère. Les ENS de la rue d'Ulm (PSL), de Rennes et Paris-Saclay viennent des structures ONISEP, avec leurs masters ONISEP (30, candidature sur Mon Master) ; Mon Master range ces masters sous l'université qui délivre le diplôme. Chaque ENS a aussi son diplôme propre (« diplôme de l'École normale supérieure de Rennes », 4 ans, bac + 5), pris dans le catalogue national de l'ONISEP (`5fa591127f501`), qui ne le rattache à aucun lieu : sans lui, une ENS disparaissait d'une recherche au niveau prépa.
- Écoles visées après une prépa sans formation localisée (ENSIIE, ENSEA, ENSAIT, Télécom SudParis Évry, AgroParisTech, IFP School, ENSTIB, Institut Agro Montpellier, CHEC) : leur diplôme vient du catalogue national ONISEP, rattaché seulement si l'école n'a encore aucun diplôme d'ingénieur ni d'école, si elle est le premier établissement cité dans l'intitulé (pas le groupe : Grenoble INP, IP Paris) avec un nom complet, et si l'intitulé ne désigne qu'une école (23 diplômes). Nom officiel d'AgroParisTech dans `NOMS_OFFICIELS`.
- ENSAI et ENSAE gardent leur id `ror-…` (publié en premier) ; leur UAI et l'id `uai-…` correspondant sont des identifiants (`uai`, `alias`).
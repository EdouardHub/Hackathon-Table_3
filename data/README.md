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
uv run --project data data/load.py data/cache/referentiel   # charge la France entière
```
`data/.env` (ignoré par Git) contient une seule ligne : `DATABASE_URL=…`. On la prend dans Supabase → bouton « Connect » → **Session pooler** (la connexion directe passe uniquement par IPv6). Le chargement est un upsert : on peut le relancer sans créer de doublon.

## Fichiers
| Fichier | Rôle |
|---|---|
| `commun.py` | Règles communes : téléchargement (avec cache), conversion vers C1, C2 et C4, écriture des CSV |
| `echantillon.py` | Échantillon versionné (T-DAT-05) : formations du parcours de démo + filière discrète cinéma/audiovisuel |
| `referentiel.py` | France entière (T-DAT-07) : toutes les formations Parcoursup + tous les établissements de la liste du ministère ; affiche la couverture |
| `load.py` | Chargement des CSV de `supabase/seed/` dans les tables C1, C2 et C4 |
| `pyproject.toml`, `uv.lock` | Environnement Python (uv) |

## Sources
| Source | Utilisée pour | Licence | Téléchargée le |
|---|---|---|---|
| Parcoursup 2025, `fr-esr-parcoursup` ([portail du ministère](https://data.enseignementsup-recherche.gouv.fr/explore/dataset/fr-esr-parcoursup/)) | Formations, établissements d'accueil (UAI, ville, GPS, public ou privé), places, candidats, taux d'accès | Licence Ouverte v2.0 (Etalab) | 27/11/2026 |
| Principaux établissements d'enseignement supérieur, `fr-esr-principaux-etablissements-enseignement-superieur` (245 établissements) | Nom officiel, sigle, site web, ROR, SIRET, Wikidata, Paysage ; future mesure de la couverture | Licence Ouverte v2.0 (Etalab) | 27/11/2026 |
| ROR, [api.ror.org](https://ror.org/) | ENSAI et ENSAE, absentes de Parcoursup et de la liste du ministère ; leurs domaines e-mail | CC0 1.0 | 27/11/2026 |

## Chiffres (27/11, France entière)
4 123 établissements, 14 252 formations, 243 domaines e-mail. Liste du ministère : 245/245 établissements présents (100 %), 182/245 avec des formations (74 %). Les 63 sans formations sont surtout des écoles recrutant sur concours, hors Parcoursup (Ponts et Chaussées, HEC, ISAE, La Fémis, Louis-Lumière…) : leurs formations viendront de l'ONISEP.

## Limites connues
- Le type d'établissement (`kind`) est déduit du nom et de la filière : environ 930 établissements restent « other » (instituts de formation, écoles diverses).
- Environ 1 300 formations « other » n'ont pas de niveau (intitulé sans « Bac + N ») : à compléter avec l'ONISEP.
- `parent_id` n'est pas encore rempli : le lien IUT → université viendra du référentiel Paysage.
- Les domaines e-mail viennent des sites web officiels (domaine du site = domaine des adresses, sous-domaines compris) : vrai pour la plupart des universités, à vérifier établissement par établissement.
- ENSAI et ENSAE n'ont pas encore de formations : elles viendront de l'ONISEP (T-DAT-08).

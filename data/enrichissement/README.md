# data/enrichissement/

Écrit par **reco** (T-REC-09), avec l'accord de data (Q-REC-05). Data charge la sortie ; reco relance le script quand des formations sans étiquette apparaissent.

## Étiquetage C3 par LLM des formations sans étiquette ONISEP
`etiquetage_llm.py` lit dans Supabase les formations qui n'ont **aucun** lien `program_tags`, demande au LLM du SSP Cloud (`qwen3-6-35b-moe`) de choisir 1 à 3 sous-domaines dans la liste fermée de `data/sorties/tags.csv`, puis écrit :

| Fichier | Contenu |
|---|---|
| `program_tags_llm.csv` | Liens au format de la table `program_tags` : `program_id, tag_id, weight, source`. Chaque sous-domaine choisi et son domaine parent ; `weight = 0.6` (1 = ONISEP direct, 0,8 = déduit) ; `source = 'llm:<modèle>'` |
| `program_tags_llm_relecture.csv` | Une ligne lisible par formation (intitulé, type, sous-domaines choisis), pour la relecture |

- Le LLM ne fait que choisir des identifiants existants : sortie JSON imposée avec une liste fermée (`enum`), réponse revalidée. Il n'écrit aucun texte affiché. Une formation qu'il ne sait pas classer reste sans étiquette.
- `load.py --sync` ne purge que les liens de source `onisep` : ces liens survivent aux rechargements du référentiel. Si l'ONISEP étiquette plus tard une de ces formations, ses liens `onisep` s'ajoutent aux liens `llm`.

```bash
python3 data/enrichissement/etiquetage_llm.py              # toutes les formations sans étiquette
python3 data/enrichissement/etiquetage_llm.py --limite 24  # essai
```
Variables : `NEXT_PUBLIC_SUPABASE_URL`, clé publique Supabase, `LLM_BASE_URL`, `LLM_API_KEY`, `LLM_MODEL`, lues dans l'environnement sinon dans `web/.env.local`. Les réponses du LLM sont gardées dans `data/cache/etiquetage_llm.json` (non versionné) : un relancement ne reclasse que les nouvelles formations.

## Chargement (data)
Chargé sur dev le 28/11 vers 1h50 (3 372 liens `llm:` pour 1 102 formations ; 40 formations restent sans étiquette). `referentiel.py` relit `program_tags_llm.csv` à chaque construction (PR #140 de data) : pour une mise à jour, relancer le script puis la construction et le chargement de data.

**Attention** : `load.py --sync` ne purge jamais un lien `llm:`. Si une nouvelle version du script **retire** des liens (formation reclassée, modèle changé), prévenir data pour qu'il les supprime à la main.

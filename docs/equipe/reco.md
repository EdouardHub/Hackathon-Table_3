# Rôle : reco (recommandation et IA)

- **Responsable** : @theauclt · **Préfixe** : REC
- **Dossiers possédés** : `web/src/features/reco/`, `web/src/app/(reco)/`, `web/src/app/api/reco/`, migrations `supabase/migrations/*_reco_*`
- **Binôme** : data (taxonomie et enrichissement), et renfort de data quand il est en retard
- **Dernière mise à jour** : 27/11 12h (pré-remplissage, à valider avec la skill `demarrage`)

*Seul le responsable modifie ce fichier. Les autres le lisent ; leurs questions vont dans leur propre fichier, adressées `→ reco`.*

## Mission
Transformer le projet d'un élève (goûts, matières, débouché visé, contraintes) en une liste de **formations réelles**, classées de façon transparente et expliquées. Permettre ensuite un classement personnalisé selon les critères que l'élève choisit. C'est la fonction qui apporte de la valeur même sans utilisateurs sur le réseau.

## Périmètre
**Je fais** : définition de la taxonomie (C3) avec data, API de recommandation (C5), prompts, calcul du score, interface des résultats et du classement personnalisé, enrichissement des formations par LLM hors ligne (en binôme avec data), évaluation sur des profils types.
**Je ne fais pas** : l'import des sources (data), les pages communes (front), les comptes et les canaux (social).

## Je fournis
| Contrat | À qui | Pour quand | Statut |
|---|---|---|---|
| C3 Taxonomie, définition | data, front | point 0 | à définir |
| C5 API de recommandation | front | proposition au point 0, maquette JSON à J0 | à définir |
| Composants de résultats (`<RecoResults>`, `<SimilarFormations>`…) | front | J1 | à définir |

## J'ai besoin de
| De qui | Quoi | Pour quand | Statut |
|---|---|---|---|
| data | C1, C2 et un échantillon | J0 | en attente |
| équipe | Clé API LLM pour l'application | J0 | question d'équipe ouverte |
| front | Place de la reco dans le parcours de démo | point 0 | en attente |
| social | Avis agrégés (C8), seulement si utile au classement | après J2 | facultatif |

## État
**Fait** : —
**En cours** : —
**Bloqué** : —

## Prochaines tâches
- [ ] T-REC-01 · Lancer `demarrage` (entretien de cadrage)
- [ ] T-REC-02 · Proposer la taxonomie C3 pour la réunion contrats
- [ ] T-REC-03 · Proposer C5 (entrée, sortie) et sa maquette JSON
- [ ] T-REC-04 · Prototype « texte libre → critères structurés » sur 10 profils types
- [ ] T-REC-05 · Avec data : enrichissement des formations (matières, débouchés)

## Pistes de départ (propositions à discuter pendant le cadrage)
- **Chaîne en quatre temps** : le LLM traduit le texte de l'élève en critères structurés (JSON) ; la base sélectionne les formations (filtres SQL et/ou recherche sémantique pgvector) ; un score transparent les classe (pondérations visibles) ; le LLM explique le classement en ne citant que les données récupérées.
- **Jamais d'invention** : une formation ou un chiffre qui ne vient pas de la base ne s'affiche pas.
- **Classement personnalisé** : pondération de critères explicites, choisis parmi ceux que les données permettent réellement (à vérifier avec data).
- **Modèles** : famille Claude 5 (par exemple Sonnet 5.5 pour la qualité, Haiku 5.5 pour le coût et la vitesse). À confirmer avec la skill `claude-api` de Claude Code.
- **Démo** : mettre en cache les réponses des profils de démo pour ne dépendre ni du réseau ni du quota.

## Choix techniques locaux
*(À remplir pendant le cadrage.)*

## Questions de cadrage (traitées par `demarrage`, noter la réponse puis cocher)
- [ ] Approche du matching : filtres et score, recherche sémantique, ou mélange des deux ?
- [ ] Taxonomie : quels niveaux (domaines, matières, métiers), quelle granularité, quelle source de référence ?
- [ ] Embeddings pour la recherche sémantique : quel fournisseur, ou un modèle local calculé hors ligne par le pipeline ?
- [ ] Clé API LLM de l'application : qui la fournit, quel budget, quels modèles ?
- [ ] Saisie du projet : texte libre, questions guidées, ou les deux ?
- [ ] Critères du classement personnalisé : lesquels sont disponibles dans les données ?
- [ ] Évaluation : quels 10 profils types, et quels résultats attendus ?
- [ ] Que montrer quand il n'y a pas de résultat ou que des données manquent ?

## Questions aux autres
*(Format : `- [ ] Q-REC-01 → data · 27/11 14h · question · Besoin pour : J0`)*

## Journal
*(Le plus récent en haut. Format : `- 27/11 16h · ce qui a été fait ou décidé`)*
- 27/11 12h · Fichier pré-rempli par Nassim lors de la mise en place du dépôt.

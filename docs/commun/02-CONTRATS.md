# 02 · Contrats d'interface

*Fichier commun. Chaque contrat a un seul fournisseur : lui seul le modifie, avec la skill `contrat`, dans une PR relue par au moins un consommateur. Un consommateur qui veut un changement le demande avec la skill `question`.*

## À quoi sert ce fichier
Quatre Claude travaillent en parallèle sans se voir. Ils ne peuvent s'accorder que sur ce qui est écrit ici. Tout ce qu'un rôle fournit à un autre (une table, une route API, un composant, une liste de valeurs) est un contrat.

**Statuts** : `à définir` → `proposé` → `validé` → `maquette dispo` → `implémenté`.
**Règle de la maquette** : dès qu'un contrat est validé, le fournisseur publie des fausses données au bon format (chemin indiqué dans le contrat). Les consommateurs codent contre la maquette sans attendre.
**Changement cassant** : il est annoncé en tête du contrat (« CHANGEMENT CASSANT ») et dans le chat d'équipe, et tous les consommateurs relisent la PR.

## Carte des contrats
| ID | Contrat | Fournisseur | Consommateurs | Statut | Version |
|---|---|---|---|---|---|
| C1 | Établissement | data | reco, social, front | à définir | 0 |
| C2 | Formation | data | reco, front | à définir | 0 |
| C3 | Taxonomie (domaines, matières, débouchés) | reco définit, data remplit | data, front | à définir | 0 |
| C4 | Domaines e-mail → établissement | data | social | à définir | 0 |
| C5 | API de recommandation | reco | front | à définir | 0 |
| C6 | Utilisateur, profil, statut vérifié | social | front, reco | à définir | 0 |
| C7 | Composants et canaux exposés par social | social | front | à définir | 0 |
| C8 | Avis agrégés par établissement (facultatif) | social | reco, front | à définir | 0 |

C1 à C7 se fixent pendant la réunion contrats du point 0 (voir [03-PLANNING.md](03-PLANNING.md)). Le fournisseur arrive avec une proposition, la réunion la valide ou la corrige.

---

## Modèle d'un contrat
Pour chaque contrat, on remplit :
- **Fournisseur / consommateurs / statut / version**
- **Définition** : champs, types, obligatoire ou non, exemple concret (SQL, JSON ou signature TypeScript)
- **Maquette** : chemin du fichier de fausses données
- **Garanties** : ce que le fournisseur promet (ex. « l'identifiant ne change jamais »)
- **Historique** : une ligne par version

---

### C1 · Établissement
- Fournisseur : data · Consommateurs : reco, social, front · Statut : à définir · Version : 0
- À décider : format de l'identifiant interne, qui doit être stable puisque social y rattache les canaux ; champs minimaux (nom, pays, ville, type, site web…) ; identifiants externes conservés (UAI, ROR…) ; source et licence par ligne.
- Définition : *(à remplir)*
- Maquette : *(à remplir)*

### C2 · Formation
- Fournisseur : data · Consommateurs : reco, front · Statut : à définir · Version : 0
- À décider : lien vers C1 ; niveau et type de diplôme ; durée ; sélectivité et autres indicateurs disponibles ; liens vers la taxonomie C3 ; texte de description utilisable pour la recherche sémantique ; source.
- Définition : *(à remplir)*
- Maquette : *(à remplir)*

### C3 · Taxonomie
- Définition : reco · Remplissage : data · Consommateurs : front (filtres) · Statut : à définir · Version : 0
- À décider : niveaux (domaines, matières, débouchés ou métiers), granularité, source de référence, format des étiquettes.
- Définition : *(à remplir)*
- Maquette : *(à remplir)*

### C4 · Domaines e-mail → établissement
- Fournisseur : data · Consommateur : social · Statut : à définir · Version : 0
- À décider : format du domaine (`ensai.fr`), gestion des sous-domaines (`etudiant.univ-xxx.fr`), plusieurs domaines par établissement, établissements sans domaine.
- Définition : *(à remplir)*
- Maquette : *(à remplir)*

### C5 · API de recommandation
- Fournisseur : reco · Consommateur : front · Statut : à définir · Version : 0
- À décider : route (`POST /api/reco/...`), entrée (texte libre, critères structurés, pondérations), sortie (liste de formations C2 avec score, explication et sources), délai de réponse attendu, comportement si aucun résultat.
- Définition : *(à remplir)*
- Maquette : *(à remplir)*

### C6 · Utilisateur, profil, statut vérifié
- Fournisseur : social · Consommateurs : front, reco · Statut : à définir · Version : 0
- À décider : champs publics du profil, niveaux de vérification, comment front lit l'utilisateur connecté (fonction ou hook fourni par social).
- Définition : *(à remplir)*
- Maquette : *(à remplir)*

### C7 · Composants et canaux exposés par social
- Fournisseur : social · Consommateur : front · Statut : à définir · Version : 0
- À décider : liste des composants (`<ChannelPreview>`, `<VerifiedBadge>`…), leurs propriétés, chemins d'import, URL des pages de `(social)`.
- Définition : *(à remplir)*
- Maquette : *(à remplir)*

### C8 · Avis agrégés par établissement (facultatif)
- Fournisseur : social · Consommateurs : reco (critère de classement), front · Statut : à définir · Version : 0
- À décider si le temps le permet, après le jalon J2.

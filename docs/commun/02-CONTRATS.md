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
| C9 | Pages, URL et paramètres | front (coordonne ; chaque rôle tient ses lignes) | tous | validé | 1 |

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

### C9 · Pages, URL et paramètres
- Fournisseur : front (tient la liste et `web/src/lib/routes.ts`) ; chaque rôle reste propriétaire de ses pages · Consommateurs : tous · Statut : validé (relu par social) · Version : 1
- **Pourquoi** : les liens entre les pages des 4 rôles ont changé trois fois (Q-FRT-03, Q-FRT-04, Q-REC-06, Q-FRT-06). Une URL ou un paramètre qui change sans prévenir casse silencieusement le parcours de démo.
- **Définition** :

| URL | Propriétaire | Paramètres (tous facultatifs) | Accès |
|---|---|---|---|
| `/` | front | `niveau` = `lycee` \| `prepa` \| `licence` \| `master` (défaut `lycee`) | public |
| `/recherche` | front | `q` (texte, 200 car. max) · `type` = `formation` \| `ecole` \| `ville` · `domaine` = id de domaine (provisoire, puis C3) · `niveau` | public |
| `/etablissements/[id]` | front | `id` = C1 `institutions.id` · `onglet` = `formations` (absent = École) | public |
| `/orientation` | reco | `niveau` (`lycee`, `prepa`, `licence` → parcours post-bac ; `master` → parcours master) · `projet` (texte, accepté) | public |
| `/resultats` | reco | `profil` = profil encodé par reco (`resultsHref` dans `web/src/features/reco/profile-url.ts` ; à exporter par `@/features/reco` si un autre rôle en a besoin) | **compte requis** (D-EQ-05) |
| `/connexion` | social | `suivant` = chemin interne où revenir après la connexion (doit commencer par `/` ; sinon retour à l'accueil) · `erreur=lien` (posé par social seul) | public |
| `/profil` | social | `suivant` (même règle, après la création du profil) | compte requis |
| `/auth/confirm` | social | route technique, cible du lien de l'e-mail ; ne pas la lier depuis le site (doit rester dans les Redirect URLs de Supabase : `http://localhost:3000/**`) | — |
| `/social/[institutionId]` | social | `onglet` = `faq` \| `questions` \| `canal` (défaut `questions`) · `formation` = C2 `programs.id` | lecture partielle sans compte (Q-SOC-03) |
| `/social/[institutionId]/questions/[questionId]` | social | — | idem |

```ts
// web/src/lib/routes.ts : à utiliser pour tout lien vers une autre page
import { routes } from "@/lib/routes";
routes.orientation("master");                         // "/orientation?niveau=master"
routes.recherche({ q: "BTS audiovisuel", niveau: "lycee" });
routes.etablissement("uai-0350000x", "formations");   // "/etablissements/uai-0350000x?onglet=formations"
routes.social("uai-0350000x", { onglet: "canal", formation: "psup-1234" });
routes.question("uai-0350000x", "8b1c…");           // id de question = UUID
routes.connexionPuis("/social/uai-0350000x");          // "/connexion?suivant=%2Fsocial%2Fuai-0350000x"
```
- **Maquette** : `web/src/lib/routes.ts` (implémentation réelle, utilisée par l'accueil, la recherche et la fiche).
- **Garanties** :
  - une URL ou un paramètre de ce tableau ne change pas sans nouvelle version de C9 et sans prévenir les consommateurs ;
  - toute page **ignore** un paramètre inconnu ou invalide (pas d'erreur, valeur par défaut) ;
  - les identifiants dans les URL sont ceux de C1 et C2, encodés avec `encodeURIComponent`.
- **Règle d'évolution** : le propriétaire d'une page ajoute ou modifie sa ligne dans une PR qui touche ce tableau et `routes.ts`, relue par front.
- **Historique** :
  - v1 · 27/11 17h · Milyan (front) · première version : URL réellement en place sur `main` et URL annoncées par social (C7) et reco.
  - v1 · 27/11 17h45 · relue par social (Nassim) : paramètres `suivant` et `erreur` de `/connexion`, `/profil?suivant=`, route `/auth/confirm`, `routes.connexionPuis()`. Statut : validé.

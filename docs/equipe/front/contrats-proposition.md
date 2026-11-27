# Front · propositions pour la réunion contrats (point 0)

*Note de travail de front (Milyan). Rien ici n'est validé : à discuter au point 0, puis les fournisseurs reportent ce qui est retenu dans `docs/commun/02-CONTRATS.md` avec la skill `contrat`.*

## Carte des URL proposée
| URL | Page | Propriétaire | Dossier |
|---|---|---|---|
| `/` | Accueil : l'élève décrit son projet en texte libre | front | `web/src/app/page.tsx` |
| `/resultats?q=<texte>` | Formations classées, explications, curseurs de critères | reco | `web/src/app/(reco)/resultats/` |
| `/etablissements/[id]` | Fiche établissement + bouton « Parler aux étudiants » | front | `web/src/app/etablissements/[id]/` |
| `/canal/[etablissementId]` | Canal de l'établissement (questions des futurs étudiants, réponses des étudiants vérifiés) | social | `web/src/app/(social)/canal/[etablissementId]/` |
| `/connexion`, `/profil` | Comptes | social | `web/src/app/(social)/…` |
| `/recherche`, `/comparer` | Après J2 | front | — |

`[id]` est l'identifiant interne stable de C1. Les noms d'URL sont des propositions : reco et social décident pour leurs pages (Q-FRT-03, Q-FRT-04).

## Parcours de démo (étapes de `00-VISION.md`)
1. **Accueil** (front) : champ de texte « Décris ce que tu aimes et ce que tu voudrais faire » → envoie vers `/resultats?q=…`.
2. et 3. **Résultats** (reco) : liste classée avec explication ; les curseurs de critères mettent le classement à jour sur la même page. Chaque formation renvoie vers `/etablissements/[id]`.
4. **Fiche établissement** (front) : informations centralisées, liste des formations, bouton « Parler aux étudiants ».
5. **Canal** (social) : page séparée ; le lycéen pose sa question, un étudiant vérifié répond (badge visible).

Le pitch (~3 min) s'appuie sur une vidéo pré-enregistrée de ce parcours : il doit passer d'un bout à l'autre sans retouche.

## Pour data : champs affichés sur la fiche établissement (C1, C2)
**Établissement (C1)** : nom, ville, pays, type (université, école d'ingénieurs…), site web, source et date d'import. Facultatif si disponible : logo ou image, nombre d'étudiants, statut public/privé.
**Formations de l'établissement (C2)** : intitulé, niveau (bac+3, bac+5…), type de diplôme, durée, sélectivité (taux d'accès si disponible), lien vers la source.

## Pour reco
- La reco occupe les étapes 2 et 3 du parcours, sur sa propre page `/resultats`.
- L'accueil lui transmet le texte de l'élève dans l'URL (`?q=`). Si reco préfère un autre moyen (formulaire envoyé en POST, état côté navigateur), on s'aligne.
- Composants attendus si front doit les afficher ailleurs (après J2) : `<SimilarFormations etablissementId=…>` sur la fiche.

## Pour social
- Système de design : shadcn/ui sur Tailwind, composants dans `web/src/components/ui/`, à réutiliser pour que tout le site ait le même look.
- Le canal est une page à part, faite par social ; la fiche établissement n'affiche qu'un bouton qui y mène.
- Front a besoin, pour l'en-tête du site : une fonction qui renvoie l'utilisateur connecté (ou `null`) et, si possible, `<VerifiedBadge>`.

## Convention : fichiers vitrines
Chaque rôle expose ce qu'il partage dans **un seul fichier**, et les autres n'importent que depuis ce fichier :
```ts
// web/src/features/social/index.ts (tenu par social)
export { VerifiedBadge } from "./components/VerifiedBadge";
export { getCurrentUser } from "./auth";

// dans une page de front
import { VerifiedBadge, getCurrentUser } from "@/features/social";
```
Front crée ces deux fichiers vides (`features/reco/index.ts`, `features/social/index.ts`) dans le squelette ; ensuite chaque rôle remplit le sien.

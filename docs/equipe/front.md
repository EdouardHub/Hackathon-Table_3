# Rôle : front (interface et intégration)

- **Responsable** : Milyan (@Milyanvk) · **Préfixe** : FRT
- **Dossiers possédés** : `web/` sauf les dossiers de reco et de social (voir CLAUDE.md), `.github/workflows/`, `README.md`
- **Autre responsabilité** : garde `main` (intégration, gel du code, script de démo)
- **Renfort de** : social
- **Dernière mise à jour** : 27/11 12h (pré-remplissage, à valider avec la skill `demarrage`)

*Seul le responsable modifie ce fichier. Les autres le lisent ; leurs questions vont dans leur propre fichier, adressées `→ front`.*

## Mission
Faire l'application que voit le jury : le squelette, le design, les pages qui assemblent les briques des autres, le déploiement, et un parcours de démo qui fonctionne du premier au dernier clic. Garder `main` toujours déployable.

## Périmètre
**Je fais** : squelette Next.js dans `web/`, clients Supabase, système de design, layout et navigation, pages communes (accueil, recherche, fiche établissement, comparateur), CI (lint et build), déploiement Vercel et prévisualisations des PR, README, script de démo et support du pitch avec l'équipe, gel du code.
**Je ne fais pas** : la logique de reco, de social ou de data. J'intègre les composants qu'ils exposent.

## Je fournis
| Quoi | À qui | Pour quand | Statut |
|---|---|---|---|
| Squelette `web/` déployé, conventions de code | tous | J0 (le plus tôt possible : tout le monde en dépend) | à faire |
| `web/src/components/ui/`, `web/src/lib/supabase/`, layout | tous | J0 | à faire |
| Pages qui accueillent les composants des autres | reco, social | J1 | à faire |

## J'ai besoin de
| De qui | Quoi | Pour quand | Statut |
|---|---|---|---|
| data | C1, C2 et l'échantillon | J0 | en attente |
| reco | C5 et ses composants de résultats | J1 | en attente |
| social | C6 et C7 | J1 | en attente |
| Edouard | Autoriser l'application Vercel sur le dépôt (il en est le propriétaire) | J0 | en attente |

## État
**Fait** : —
**En cours** : —
**Bloqué** : —

## Prochaines tâches
- [ ] T-FRT-01 · Lancer `demarrage` (entretien de cadrage)
- [ ] T-FRT-02 · Installer Node LTS, créer le squelette Next.js dans `web/` (TypeScript, Tailwind, ESLint, App Router, `src/`), créer les dossiers des groupes de routes `(reco)` et `(social)`, créer `web/.env.example`, pousser
- [ ] T-FRT-03 · CI GitHub Actions (lint et build), puis demander à Edouard de la rendre obligatoire sur `main`
- [ ] T-FRT-04 · Connecter Vercel (prévisualisation par PR)
- [ ] T-FRT-05 · Maquette du parcours de démo : pages vides reliées entre elles
- [ ] T-FRT-06 · Brouillon du script de démo

## Pistes de départ (propositions à discuter pendant le cadrage)
- `create-next-app` avec TypeScript, Tailwind, ESLint, App Router, `src/` et l'alias `@/*`. Le dossier `web/` doit être vide au moment de la création.
- Composants : shadcn/ui sur Tailwind, pour aller vite avec un rendu propre.
- Groupes de routes par rôle (`app/(social)`, `app/(reco)`) pour que chacun ait ses pages sans toucher aux tiennes.
- Une prévisualisation Vercel par PR pour tester l'intégration avant de fusionner.
- Une vidéo de secours de la démo enregistrée à J4.

## Choix techniques locaux
*(À remplir pendant le cadrage.)*

## Questions de cadrage (traitées par `demarrage`, noter la réponse puis cocher)
- [ ] Bibliothèque de composants : shadcn/ui, autre chose ?
- [ ] Identité visuelle : nom du projet, couleurs, ton ; mobile d'abord ?
- [ ] Pages du parcours de démo, et dans quel ordre ?
- [ ] Langue de l'interface : français seul, ou français et anglais dès le départ ?
- [ ] Vérifications obligatoires de la CI : lint, typage, build ?
- [ ] Convention pour que reco et social exposent leurs composants (chemins d'import, propriétés) ?
- [ ] Pitch : slides, démo en direct, vidéo de secours ?

## Questions aux autres
*(Format : `- [ ] Q-FRT-01 → data · 27/11 14h · question · Besoin pour : J0`)*

## Journal
*(Le plus récent en haut. Format : `- 27/11 16h · ce qui a été fait ou décidé`)*
- 27/11 12h · Fichier pré-rempli par Nassim lors de la mise en place du dépôt.

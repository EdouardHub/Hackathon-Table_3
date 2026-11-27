# Rôle : data (données)

- **Responsable** : Edouard (@EdouardHub) · **Préfixe** : DAT
- **Dossiers possédés** : `data/`, `supabase/seed/`, migrations `supabase/migrations/*_data_*`
- **Renfort désigné** : reco (@theauclt)
- **Dernière mise à jour** : 27/11 12h (pré-remplissage, à valider avec la skill `demarrage`)

*Seul le responsable modifie ce fichier. Les autres le lisent ; leurs questions vont dans leur propre fichier, adressées `→ data`.*

## Mission
Construire le référentiel le plus complet possible des établissements et des formations, et le charger dans la base pour qu'il serve de socle à reco, social et front. « Aucun établissement oublié » doit se **mesurer** : on affiche un taux de couverture par rapport à une liste officielle.

## Périmètre
**Je fais** : téléchargement et nettoyage des sources, dédoublonnage, identifiants internes stables, chargement dans Supabase, remplissage de la taxonomie (avec reco), table des domaines e-mail, mesure de couverture, documentation des sources et licences, données de démo du référentiel.
**Je ne fais pas** : la logique de recommandation (reco), les pages (front), les comptes et les canaux (social).

## Je fournis
| Contrat | À qui | Pour quand | Statut |
|---|---|---|---|
| C1 Établissement | reco, social, front | proposition au point 0, maquette à J0 | à définir |
| C2 Formation | reco, front | proposition au point 0, maquette à J0 | à définir |
| C3 Taxonomie, remplissage | reco, front | après validation de la définition par reco | à définir |
| C4 Domaines e-mail → établissement | social | maquette à J1 | à définir |

## J'ai besoin de
| De qui | Quoi | Pour quand | Statut |
|---|---|---|---|
| reco | Définition de la taxonomie (C3) | point 0 | en attente |
| front | Champs affichés sur la fiche établissement | point 0 | en attente |
| social | Format attendu pour C4 (sous-domaines, plusieurs domaines) | J0 | en attente |

## État
**Fait** : —
**En cours** : —
**Bloqué** : —

## Prochaines tâches
- [ ] T-DAT-01 · Lancer `demarrage` (entretien de cadrage)
- [ ] T-DAT-02 · Lancer `bash scripts/proteger-main.sh` (tu es le seul admin du dépôt)
- [ ] T-DAT-03 · Créer le projet Supabase dev et partager les accès, si l'équipe le valide (question d'équipe dans 03-PLANNING)
- [ ] T-DAT-04 · Préparer les propositions C1, C2 et C4 pour la réunion contrats
- [ ] T-DAT-05 · Maquette : environ 50 établissements et 200 formations au format C1/C2 (avant J0)
- [ ] T-DAT-06 · Pipeline de la première source réelle

## Pistes de départ (propositions à discuter pendant le cadrage)
- **Identifiants** : un identifiant interne stable, plus une table de correspondance vers les identifiants externes (UAI, ROR, code Parcoursup…). Social rattache les canaux à cet identifiant : il ne doit jamais changer.
- **Couches** : établissements du monde entier (nom, pays, site web) via ROR ou OpenAlex ; formations détaillées pour la France via Parcoursup et Mon Master.
- **Traçabilité** : chaque ligne garde sa source, sa date d'import et sa licence.
- **Couverture** : comparer avec une liste officielle (par exemple l'annuaire des établissements de l'enseignement supérieur) et afficher le taux.
- **Enrichissement** : matières et débouchés par formation, à partir de données existantes (ONISEP, à vérifier) et/ou d'une extraction par LLM hors ligne, en binôme avec reco.
- **Sources repérées le 26/11** (résumés de recherche, jeux de données ni téléchargés ni testés) :
  - ROR, registre mondial d'organisations de recherche, CC0 : https://ror.org/
  - OpenAlex, institutions, API gratuite, CC0 : https://developers.openalex.org/
  - Parcoursup, jeu annuel, Licence Ouverte : https://data.enseignementsup-recherche.gouv.fr/
  - Mon Master, sur le même portail
  - Cartographie des formations Parcoursup : https://www.data.gouv.fr/datasets/cartographie-des-formations-parcoursup-1/informations
  - College Scorecard (États-Unis) : https://collegescorecard.ed.gov/data/api-documentation/
  - À vérifier : Hipolabs university-domains-list (domaines web, utile pour C4), Discover Uni (Royaume-Uni), WHED (conditions de réutilisation inconnues), ONISEP (open data formations et métiers).

## Choix techniques locaux
*(À remplir pendant le cadrage : outils, format des fichiers intermédiaires, organisation de `data/`.)*

## Questions de cadrage (traitées par `demarrage`, noter la réponse puis cocher)
- [ ] Périmètre : établissements du monde entier en liste simple et formations détaillées pour la France seulement, ou autre découpage ?
- [ ] Quelle source fait référence pour la liste des établissements français, et comment mesurer la couverture ?
- [ ] Format de l'identifiant interne (texte lisible, UUID…) et identifiants externes à conserver ?
- [ ] Organisation du pipeline : un script par source ? Versionner les fichiers produits ou seulement les scripts ? Comment charger dans Supabase ?
- [ ] Rapprochement des doublons entre sources (même établissement sous deux noms) : quelle règle ?
- [ ] Enrichissement en matières et débouchés : quelles données, et quelle part par LLM (avec reco) ?
- [ ] Quels établissements doivent être parfaits pour le parcours de démo ?
- [ ] Qui crée le projet Supabase (proposition : toi) ?

## Questions aux autres
*(Format : `- [ ] Q-DAT-01 → reco · 27/11 14h · question · Besoin pour : J0`)*

## Journal
*(Le plus récent en haut. Format : `- 27/11 16h · ce qui a été fait ou décidé`)*
- 27/11 12h · Fichier pré-rempli par Nassim lors de la mise en place du dépôt.

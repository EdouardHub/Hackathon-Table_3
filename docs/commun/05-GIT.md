# 05 · Flux Git de l'équipe

*Fichier commun : modifié par PR avec une relecture. Gardien : Milyan (front).*

## Principes
1. `main` est toujours déployable : c'est ce que voit le jury.
2. On ne travaille jamais directement sur `main`.
3. On intègre souvent : une branche qui vit plus de 3 h devient une source de conflits.
4. Le dépôt est la mémoire de l'équipe : ce qui n'est pas poussé n'existe pas pour les autres.

## Installation (une fois par personne)
```bash
gh repo clone EdouardHub/Hackathon-Table_3      # ou git clone https://github.com/EdouardHub/Hackathon-Table_3.git
cd Hackathon-Table_3
git config pull.rebase true                      # pull = rebase, pas de commits de fusion inutiles
git config rebase.autoStash true                 # met de côté les modifications le temps du rebase
gh auth login                                    # si gh n'est pas encore connecté
```
Installer `gh` : `brew install gh` (macOS) ou `winget install GitHub.cli` (Windows).

## La boucle de travail
```bash
git switch main && git pull                      # partir d'un main à jour
git switch -c social/canal-temps-reel            # une branche par tâche : <rôle>/<sujet-court>
# … travail, avec un commit toutes les 30 à 60 min :
git add <fichiers> && git commit -m "feat(social): affiche les messages en temps réel"
git fetch origin && git rebase origin/main       # se remettre à jour avant de pousser
git push -u origin social/canal-temps-reel
gh pr create --fill --base main                  # ouvrir la PR (ou depuis le site GitHub)
gh pr checks                                     # attendre que la CI passe
gh pr merge --squash --delete-branch             # fusionner si la PR ne touche que mes dossiers
```
Les skills `debut` et `fin` font tout ça pour toi.

## Nommage
- **Branches** : `<rôle>/<sujet-court>` en minuscules avec des tirets (`data/import-parcoursup`, `front/fiche-etablissement`). Pour un contrat : `contrat/C2-ajout-duree`.
- **Commits** : `type(rôle): message au présent`. Types : `feat` (fonctionnalité), `fix` (correction), `docs` (documentation), `data` (données, imports), `refactor`, `chore` (config, outils), `wip` (travail inachevé, sauvegardé sur sa branche ; une PR qui contient du `wip` n'est jamais fusionnée telle quelle).
  Exemples : `feat(reco): classe les formations par score pondéré`, `docs(social): met à jour l'état après la session`.

## Pull requests
- **Petites** : une tâche par PR, idéalement moins de 400 lignes modifiées.
- **Modèle** : `.github/pull_request_template.md` est rempli automatiquement.
- **Fusion en squash** : un commit par PR sur `main`, et la branche est supprimée après la fusion.
- **Qui fusionne** :
  - PR qui ne touche que tes dossiers et ton fichier de rôle : tu fusionnes toi-même dès que la CI passe.
  - PR qui touche un fichier partagé (contrats, migrations, `CLAUDE.md`, `.claude/`, `.github/`, `docs/commun/` sauf PLANNING et DECISIONS) : relecture obligatoire par un autre membre. GitHub la demande automatiquement grâce à `.github/CODEOWNERS`.
- **Relire vite** : une demande de relecture passe avant ton propre travail, parce que quelqu'un attend. Délai visé : 15 min.

## Conflits
1. Pas de panique, rien n'est perdu tant que c'est commité.
2. `git status` montre les fichiers en conflit. Pour chacun, garde les deux intentions, puis `git add <fichier>` et `git rebase --continue`.
3. Conflit sur le fichier d'un autre ou sur un contrat : appelle son responsable, ne tranche pas seul.
4. En cas de doute : `git rebase --abort` revient à l'état d'avant.

## Interdits (bloqués par `.claude/hooks/garde-git.sh` et par la protection de `main`)
- `git push --force` (utilise `--force-with-lease`, et seulement sur ta propre branche).
- Commit ou push directement sur `main`.
- Supprimer `main` ou réécrire son historique.

## `main` est cassée ?
Le premier qui s'en aperçoit prévient l'équipe. L'auteur du dernier commit corrige dans les 15 min, ou bien on annule avec `git revert <commit>` dans une PR. On ne fusionne rien d'autre tant que `main` n'est pas réparée.

## Secrets
- Jamais de clé dans Git. Les clés vont dans `web/.env.local` (ignoré) ; `web/.env.example` liste les noms des variables.
- Une clé poussée par erreur doit être révoquée immédiatement, même si le commit a été supprimé depuis.

## Base de données
- Le schéma ne change que par un fichier `supabase/migrations/<horodatage>_<rôle>_<sujet>.sql` dans une PR relue.
- Jamais de modification du schéma à la main dans le tableau de bord Supabase.
- Après la fusion, l'auteur applique la migration sur la base dev et prévient l'équipe.

## Protection de `main` (à faire une fois par Edouard, propriétaire du dépôt)
```bash
bash scripts/proteger-main.sh
```
Le script crée un ensemble de règles GitHub : pas de suppression ni de force-push sur `main`, PR obligatoire, relecture CODEOWNERS sur les fichiers partagés, fusion en squash. Sur un dépôt privé, il faut que le propriétaire ait GitHub Pro, gratuit avec le GitHub Student Developer Pack. En cas de refus (erreur 403), les hooks de garde et la discipline suffisent.

Quand la CI existe (tâche de front), on ajoute la vérification obligatoire dans **Settings → Rules → Protection de main → Require status checks**.

## Gels
- **Gel des fonctionnalités (J3)** : on ne fusionne plus que des corrections.
- **Gel du code (J4)** : on ne fusionne plus rien sur `main` sans l'accord de Milyan.

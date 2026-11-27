---
name: fin
description: Routine de fin de session ou de sauvegarde. À lancer quand l'humain s'arrête, fait une pause ou change de tâche, quand une tâche est terminée, ou quand la limite d'utilisation approche. Met à jour le fichier de rôle, commite, rebase, pousse, et ouvre ou fusionne la PR.
---

# Fin de session

1. **Mettre à jour ton fichier de rôle** `docs/equipe/<rôle>.md` :
   - « Dernière mise à jour » : date et heure ;
   - **État** : ce qui est fini passe dans Fait ; En cours précise où tu t'es arrêté (fichier, fonction, prochaine action) ; Bloqué dit par quoi et par qui ;
   - **Prochaines tâches** : coche ce qui est fait, réordonne si besoin ;
   - **Journal** : 1 à 3 lignes en haut (`- 27/11 16h · …`) ;
   - **Questions aux autres** : ajoute les nouvelles, note les réponses et coche ;
   - **Je fournis** et **J'ai besoin de** : mets les statuts à jour.
   Écris pour qu'un autre Claude, sans aucun contexte, puisse reprendre le travail.
   Si une décision touche un autre rôle, ajoute-la à la fin de `docs/commun/04-DECISIONS.md`.

2. **Vérifier.** Si du code a changé, lance les vérifications concernées : `npm run lint` et `npm run build` dans `web/`, ou le script de vérification de `data/`. Pas de secret dans `git diff`. Si quelque chose échoue, dis-le à ton humain : on peut pousser la branche, mais pas fusionner.

3. **Commiter** sur ta branche de travail, jamais sur `main`. Ajoute les fichiers concernés un par un (pas de `git add -A` à l'aveugle) et écris un message `type(rôle): …`. Travail inachevé : commite quand même (`wip(rôle): …`), pour qu'il soit sauvegardé.

4. **Rebaser et pousser** :
   ```bash
   git fetch origin && git rebase origin/main
   git push -u origin <branche>        # --force-with-lease seulement si le rebase l'exige
   ```

5. **PR.** Si `gh` est disponible : `gh pr view` ; si la PR n'existe pas, `gh pr create --base main --fill`, et complète le modèle (rôle, tâche, impact, vérifications). Sans `gh`, donne le lien `https://github.com/EdouardHub/Hackathon-Table_3/compare/<branche>?expand=1`.

6. **Fusion.** Propose de fusionner (`gh pr merge --squash --delete-branch`) seulement si :
   - la tâche est terminée (pas de `wip`) ;
   - la CI passe (`gh pr checks`) ;
   - la PR ne touche que tes dossiers, ton fichier de rôle, ou PLANNING et DECISIONS.
   Si elle touche un fichier partagé (contrats, migrations, `CLAUDE.md`, `.claude/`, `.github/`, autres fichiers de `docs/commun/`), demande une relecture : `gh pr edit --add-reviewer <handle>` (correspondance rôle → handle dans `CLAUDE.md`).
   Après la fusion : `git switch main && git pull`.

7. **Prévenir.** Si un contrat, une migration ou une décision a changé, rédige le message que ton humain collera dans le chat de l'équipe.

8. **Résumé final** en 3 lignes : ce qui est sauvegardé (branche, PR), ce qui est en attente (relecture, réponse), la prochaine action.

---
name: debut
description: Routine de début de session de travail sur le projet. À lancer au premier message de chaque nouvelle session (le hook de démarrage le demande) ou quand l'humain dit qu'il reprend le travail. Met le dépôt à jour, relit le fichier de rôle et les contrats, signale les questions reçues et propose la prochaine tâche avec ses questions de cadrage.
---

# Début de session

Si `.claude/role.local` est absent, arrête-toi et lance la skill `demarrage`.

1. **Synchroniser.** `git fetch --prune origin`, puis :
   - sur `main` : `git pull --rebase` ;
   - sur une branche de travail : `git rebase origin/main` (la configuration `rebase.autoStash` met de côté les modifications non commitées).
   En cas de conflit, explique-le à ton humain et résolvez-le ensemble. Ne force rien. Si le conflit porte sur le fichier d'un autre rôle, son responsable doit être prévenu.

2. **Lire ton fichier de rôle** `docs/equipe/<rôle>.md` en entier. Note la date de « Dernière mise à jour ».

3. **Voir ce qui a changé chez les autres** depuis cette date :
   ```bash
   git log origin/main --since="<date>" --oneline
   git log -p --since="<date>" origin/main -- docs/commun supabase/migrations CLAUDE.md
   ```
   Lis les sections État et Questions aux autres des trois autres fichiers de rôle. Relis en entier les contrats dont tu es fournisseur ou consommateur s'ils ont changé.

4. **Questions qui te sont adressées**, sur toutes les branches poussées (le travail en cours n'est pas encore sur `main`) :
   ```bash
   git grep -h -E "^- \[ \] Q-[A-Z]+-[0-9]+ → (<rôle>|tous) " $(git for-each-ref --format='%(refname:short)' refs/remotes/origin | grep -v 'HEAD$') -- docs/equipe | sort -u
   ```
   Pour chacune, propose une réponse à ton humain. Elle se donne à l'oral ou dans le chat de l'équipe ; c'est l'auteur de la question qui la consigne dans son fichier.

5. **Questions que tu as posées.** Si certaines ont reçu une réponse (à l'oral, dans le chat, dans un contrat), vérifie avec ton humain, note la réponse et coche la case.

6. **Résumé** à ton humain, en 10 lignes au plus :
   - où il en est (En cours, Bloqué) ;
   - ce qui a changé chez les autres et le concerne ;
   - les questions reçues ;
   - le prochain jalon et le temps restant (`docs/commun/03-PLANNING.md`) ;
   - la tâche que tu proposes, et pourquoi celle-là.

7. **Cadrage avant de coder.** Si un choix n'est pas évident (périmètre, approche, dépendance envers un autre rôle), pose 1 à 3 questions avec AskUserQuestion, ta recommandation en premier. Si tout est clair, dis-le et commence.

8. **Branche.** Pour une nouvelle tâche : `git switch -c <rôle>/<sujet-court> origin/main`. Sinon, reste sur la branche en cours si elle correspond à la tâche.

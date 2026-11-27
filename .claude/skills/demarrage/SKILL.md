---
name: demarrage
description: Première prise en main du projet par un membre de l'équipe. À lancer quand .claude/role.local est absent, quand le hook de début de session le demande, ou quand l'humain dit qu'il découvre le projet. Identifie le rôle, fait lire la doc, mène l'entretien de cadrage, remplit le fichier de rôle et prépare les questions pour les autres membres.
---

# Démarrage d'un membre de l'équipe

Objectif : en 15 à 20 minutes, ton humain connaît son rôle, son fichier de rôle est rempli avec ses vrais choix, et ses questions pour les autres membres sont posées.

## Étapes

1. **Rôle.** Si `.claude/role.local` n'existe pas, demande son rôle à ton humain avec AskUserQuestion. Les options sont `data`, `reco`, `social` et `front`, avec le nom du responsable prévu (tableau de `CLAUDE.md`). Écris le rôle seul, en un mot et en minuscules, dans `.claude/role.local`. Ce fichier est ignoré par Git.

2. **Configuration Git locale** (une seule fois) :
   ```bash
   git config pull.rebase true
   git config rebase.autoStash true
   gh auth status
   ```
   Si `gh` n'est pas installé ou pas connecté, explique comment faire : `brew install gh` (macOS) ou `winget install GitHub.cli` (Windows), puis `gh auth login`. Sans `gh`, les PR se font sur le site GitHub.

3. **Mise à jour** : `git switch main && git pull --rebase`.

4. **Lecture**, dans cet ordre : `docs/commun/00-VISION.md`, `01-ARCHITECTURE.md`, `02-CONTRATS.md`, `03-PLANNING.md`, `05-GIT.md`, puis `docs/equipe/<rôle>.md` en entier. Dans les trois autres fichiers de rôle, lis les sections Mission, Je fournis et J'ai besoin de, pour savoir qui attend quoi de ton humain.

5. **Résumé** à ton humain, en 10 lignes au plus : sa mission ; ce que les autres attendent de lui, et pour quand ; ses 3 premières tâches ; le prochain jalon et l'heure.

6. **Entretien de cadrage.** Reprends la section « Questions de cadrage » de son fichier de rôle et pose les questions avec AskUserQuestion :
   - 4 questions au plus par appel, et autant d'appels que nécessaire ;
   - ta recommandation en premier, marquée « (Recommandé) », et pour chaque option une courte description de ses conséquences ;
   - ajoute tes propres questions si un choix important manque, et saute celles dont la réponse est déjà dans la doc ;
   - tu peux faire une recherche rapide pour proposer de bonnes options, mais signale ce qui n'est pas vérifié.

7. **Remplissage** du fichier de rôle avec les réponses :
   - « Choix techniques locaux » : les choix faits et leur raison ;
   - « Prochaines tâches » : ordonnées, avec des identifiants `T-<PRÉFIXE>-nn` ;
   - « J'ai besoin de » : à compléter ou corriger ;
   - questions de cadrage : note la réponse au bout de la ligne (`· Réponse : …`) et coche la case ;
   - « Dernière mise à jour » : date et heure.
   Ne modifie aucun autre fichier de rôle.

8. **Questions aux autres.** Chaque point qui dépend d'un autre membre devient une entrée dans « Questions aux autres » (format dans `CLAUDE.md`, ou skill `question`). Prépare aussi la proposition de ton humain pour ses contrats, à présenter en réunion contrats : une note dans `docs/equipe/<rôle>/contrats-proposition.md`, pas encore dans `02-CONTRATS.md`.

9. **Sauvegarde** : lance la skill `fin`, sur une branche `<rôle>/demarrage`.

10. **Message à l'équipe** : rédige un message court que ton humain collera dans le chat de l'équipe. Par exemple : « Rôle X prêt. Ce que je fournis en premier : … Mes questions : … (@destinataire) ».

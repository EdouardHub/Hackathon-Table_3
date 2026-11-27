---
name: point
description: Préparer ou animer un point d'équipe (stand-up). Lit les quatre fichiers de rôle, y compris sur les branches pas encore fusionnées, ainsi que le planning, les contrats et les PR ouvertes, puis donne un tableau de bord de l'équipe avec les blocages et les risques sur le prochain jalon. À utiliser quand l'humain demande où en est l'équipe ou prépare un point.
---

# Point d'équipe

1. **Récupérer l'état réel**, y compris le travail pas encore fusionné :
   ```bash
   git fetch --prune origin
   git for-each-ref --sort=-committerdate --format='%(refname:short) %(committerdate:relative)' refs/remotes/origin
   ```
   Pour chaque rôle, lis `docs/equipe/<rôle>.md` dans sa version la plus récente : celle de `origin/main`, ou celle de la branche `origin/<rôle>/…` poussée le plus récemment (`git show <branche>:docs/equipe/<rôle>.md`).

2. **Lire** `docs/commun/03-PLANNING.md` (prochain jalon et heure) et la carte de `docs/commun/02-CONTRATS.md`. Si `gh` est disponible : `gh pr list --state open`.

3. **Produire le tableau de bord**, lisible à voix haute en 2 minutes :
   - **Par rôle**, une ligne : fait depuis le dernier point · en cours · bloqué ;
   - **Contrats** : statut de chacun, et ceux qui bloquent quelqu'un ;
   - **Questions** sans réponse depuis plus de 2 h (sur toutes les branches) ;
   - **PR** ouvertes : celles qui attendent une relecture, et depuis combien de temps ;
   - **Prochain jalon** : critère de sortie atteint ou non, temps restant, ce qu'on pourrait couper ;
   - **3 décisions** à prendre pendant le point.
   Pas de détail technique, sauf s'il bloque.

4. **Après le point**, si ton humain est l'animateur (rôle social) : propose la mise à jour de `docs/commun/03-PLANNING.md` (ligne dans l'historique des points, jalons décalés, questions d'équipe tranchées), et des entrées dans `04-DECISIONS.md` pour les décisions prises. Ensuite, la skill `fin`.

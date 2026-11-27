---
name: question
description: Poser une question à un autre membre de l'équipe (data, reco, social, front ou tous). À utiliser dès qu'une tâche dépend d'une information, d'un choix ou d'une interface qui appartient à un autre rôle, au lieu de deviner. Sert aussi à consigner la réponse reçue.
---

# Poser une question à un autre rôle

1. **Vérifier** que la réponse n'est pas déjà dans `docs/commun/02-CONTRATS.md`, `docs/commun/04-DECISIONS.md` ou le fichier de rôle du destinataire (sur `origin/main` et sur ses branches poussées).

2. **Formuler** une question à laquelle on répond en une phrase ou par un choix :
   - le contexte en une ligne ;
   - les options possibles ;
   - la préférence de ton humain et sa raison ;
   - pour quand vous avez besoin de la réponse.

3. **L'écrire** dans la section « Questions aux autres » de **ton** fichier de rôle, avec le numéro suivant :
   ```
   - [ ] Q-<PRÉFIXE>-nn → <destinataire> · <JJ/MM HHh> · <question> · Besoin pour : <heure ou jalon>
   ```
   `<destinataire>` vaut `data`, `reco`, `social`, `front` ou `tous`. Garde exactement ce format : le hook et la skill `debut` du destinataire le cherchent.

4. **Publier** : commit `docs(<rôle>): question Q-<PRÉFIXE>-nn` puis push de la branche en cours, pour que le destinataire la voie à sa prochaine session.

5. **Prévenir** : rédige le message à coller dans le chat de l'équipe, avec la mention du destinataire (prénom et handle, voir `CLAUDE.md`). Si la question bloque, conseille à ton humain d'aller la poser de vive voix.

6. **En attendant** : propose de continuer avec une hypothèse explicite (notée dans « Choix techniques locaux ») ou avec une maquette, et note ce qu'il faudra changer si la réponse diffère.

7. **Quand la réponse arrive** : ajoute-la au bout de la ligne (`· Réponse : … (de <rôle>, <heure>)`) et coche la case. Si elle touche d'autres rôles, ajoute une décision à la fin de `docs/commun/04-DECISIONS.md`. Si elle change un contrat, c'est au fournisseur de lancer la skill `contrat`.

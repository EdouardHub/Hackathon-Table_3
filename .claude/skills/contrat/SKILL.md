---
name: contrat
description: Créer, modifier ou valider un contrat d'interface entre rôles (table partagée, format d'API, composant exposé, taxonomie, liste de valeurs). À utiliser avant de modifier une interface qu'un autre rôle utilise, y compris une migration qui change une table lue par un autre rôle.
---

# Créer ou modifier un contrat

1. **Identifier** le contrat dans la carte de `docs/commun/02-CONTRATS.md` (C1, C2…), ou en créer un nouveau avec le numéro suivant.
   Vérifie que le rôle de ton humain en est le **fournisseur**. Sinon, ne modifie rien : demande le changement au fournisseur avec la skill `question`.

2. **Branche dédiée** depuis un `main` à jour :
   ```bash
   git fetch origin && git switch -c contrat/<Cn>-<sujet> origin/main
   ```

3. **Rédiger** la section du contrat :
   - définition précise : champs, types, obligatoire ou non, valeurs possibles, exemple concret (SQL, JSON ou signature TypeScript) ;
   - garanties (par exemple « l'identifiant ne change jamais ») ;
   - version incrémentée, statut (`proposé`, puis `validé` après relecture) ;
   - une ligne dans l'historique du contrat ;
   - mise à jour de la ligne correspondante dans la carte des contrats.
   Si le changement casse l'existant, écris « CHANGEMENT CASSANT » en tête de la section, avec ce que chaque consommateur doit adapter.

4. **Maquette.** Crée ou mets à jour le fichier de fausses données au format du contrat (dans tes dossiers, par exemple `supabase/seed/` pour data ou `web/src/features/<rôle>/mocks/`) et indique son chemin dans le contrat.

5. **Décision.** Ajoute une entrée à la fin de `docs/commun/04-DECISIONS.md`.

6. **PR** :
   ```bash
   git add docs/commun/02-CONTRATS.md docs/commun/04-DECISIONS.md <maquette>
   git commit -m "docs(contrat): <Cn> v<N> <résumé>"
   git push -u origin contrat/<Cn>-<sujet>
   gh pr create --base main --fill --reviewer <handles des consommateurs>
   ```
   Correspondance rôle → handle : data = EdouardHub, reco = theauclt, social = NassimTahri, front = Milyanvk.
   La PR ne se fusionne qu'après la relecture d'au moins un consommateur.

7. **Prévenir** : rédige le message pour le chat de l'équipe (contrat, version, ce qui change, qui doit relire, pour quand).

8. **Après la fusion** : mets à jour « Je fournis » dans ton fichier de rôle. Le statut passe à `maquette dispo`, puis à `implémenté` quand le vrai code suit.

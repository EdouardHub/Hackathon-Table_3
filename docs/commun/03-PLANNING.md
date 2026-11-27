# 03 · Planning

*Fichier commun tenu par Nassim (animateur), mis à jour après chaque point d'équipe. Les tâches détaillées sont dans chaque fichier de rôle.*

**Horaires du hackathon** : du vendredi 27/11 à 10 h au samedi 28/11 à 17 h, soit environ 31 h. *À confirmer : une durée de 36 h a aussi été annoncée.*

## Jalons
| Jalon | Quand | Critère de sortie (vérifiable) |
|---|---|---|
| **J0 · Fondations** | ven. ~14 h | Les 4 ont lancé `demarrage` ; C1 à C7 au moins « proposé », C1, C2 et C5 « validé » ; squelette Next.js sur `main`, qui se lance en local et passe la CI ; projet Supabase dev créé et accès partagés ; `main` protégée |
| **J1 · Bout en bout sur maquettes** | ven. ~18 h | En local, à partir de `main` (`npm run dev` dans `web/`) : la fiche d'un vrai établissement de l'échantillon s'affiche ; la connexion par lien e-mail fonctionne ; la reco renvoie un résultat (même maquette) ; une question reçoit une réponse dans l'espace Social |
| **J2 · Parcours de démo jouable** | sam. ~0 h | Données France chargées ; reco v1 sur les vraies données ; canal temps réel ; vérification étudiante ; les 5 étapes du parcours de démo passent |
| **J3 · Gel des fonctionnalités** | sam. ~11 h | Plus aucune nouvelle fonctionnalité : corrections, finitions, données de démo |
| **J4 · Gel du code** | sam. ~14 h | Base « demo » propre ; `main` figée ; vidéo de la démo enregistrée en local à partir de `main` (c'est le support du pitch) ; pitch répété au moins deux fois |
| **Rendu** | sam. 17 h | Dépôt propre, README à jour, démo devant le jury |

## Points d'équipe (10 min, debout, avec la skill `point`)
- **Point 0 : réunion contrats** (45 min max), dès que les 4 ont fini `demarrage`. Chaque fournisseur présente sa proposition pour ses contrats ; on valide C1, C2 et C5 en priorité.
- Ensuite toutes les 3 h quand l'équipe est éveillée : ven. 15 h, 18 h, 21 h, (minuit), sam. 9 h, 12 h, 15 h.
- Ordre du jour fixe : ce qui est fait, ce qui bloque, questions sans réponse, risques sur le prochain jalon, ce qu'on coupe.

## Nuit
À décider au point de 21 h : qui dort quand. Règle : on ne dort jamais avec du travail non poussé (lancer `fin` avant).

## Questions d'équipe ouvertes
- [ ] Heure exacte du rendu et durée réelle (31 h ou 36 h) ?
- [ ] Règlement : critères du jury, format du rendu, durée de la démo ?
- [ ] Nom du projet ?
- [x] Clé API LLM pour l'application : qui la fournit, quel budget ? · Réponse : le LLM du SSP Cloud de l'ENSAI, une clé personnelle par membre (D-REC-01).
- [x] Démo en local ou déployée sur Vercel ? (Q-REC-01) · Réponse : en local, pas de Vercel (D-FRT-02).
- [ ] Qui crée le projet Supabase (proposition : data) ?

## Historique des points
*(Une ligne par point d'équipe : heure, décisions, changements de planning.)*
- 27/11 16h · Hors point d'équipe : les jalons passent en local, sans Vercel (D-FRT-02), et le LLM est celui du SSP Cloud (D-REC-01). Les critères « URL déployée » de J0, J1 et J4 sont remplacés par « en local à partir de `main` ».

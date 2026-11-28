# 03 · Planning

*Fichier commun tenu par Nassim (animateur), mis à jour après chaque point d'équipe. Les tâches détaillées sont dans chaque fichier de rôle.*

**Horaires du hackathon** : du vendredi 27/11 à 10 h au samedi 28/11 à 17 h, soit environ 31 h. *À confirmer : une durée de 36 h a aussi été annoncée.*

## Jalons
| Jalon | Quand | Critère de sortie (vérifiable) |
|---|---|---|
| **J0 · Fondations** | ven. ~14 h | Les 4 ont lancé `demarrage` ; C1 à C7 au moins « proposé », C1, C2 et C5 « validé » ; squelette Next.js sur `main`, qui se lance en local et passe la CI ; projet Supabase dev créé et accès partagés ; `main` protégée |
| **J1 · Bout en bout sur maquettes** | ven. ~18 h | En local, à partir de `main` (`npm run dev` dans `web/`) : la fiche d'un vrai établissement de l'échantillon s'affiche ; la connexion par lien e-mail fonctionne ; la reco renvoie un résultat (même maquette) ; une question reçoit une réponse dans l'espace Social |
| **J2 · Parcours principal jouable** | sam. ~0 h | Données France chargées ; reco v1 sur les vraies données ; canal temps réel ; vérification étudiante ; les 5 étapes du parcours principal (`00-VISION.md`) passent. *Atteint dans la nuit.* |
| **J3 · Gel des fonctionnalités** | sam. 11 h | Produit d'abord (D-FRT-07) : chaque page marche sur tout le catalogue, pas seulement sur l'exemple de la vidéo, et dans les cas vides (aucun résultat, aucun avis, aucune réponse, aucune formation, visiteur sans compte, téléphone). Après 11 h : plus aucune nouvelle fonctionnalité, seulement des corrections et des finitions |
| **J4 · Gel du code** | sam. ~14 h | Base de la démo propre (T-DAT-23) ; `main` figée ; vidéo enregistrée en local à partir de `main`, **sur le vrai produit** (scénario en annexe : [scenario-demo.md](../equipe/front/scenario-demo.md)), support du pitch ; pitch répété au moins deux fois |
| **Rendu** | sam. 17 h | Dépôt propre, README à jour, démo devant le jury |

## Avant le gel de J3 (sam. 11 h)
*D'après les fichiers de rôle (28/11 4h) ; à confirmer au point de 9 h. Ordre : ce qui sert à l'élève sur tout le catalogue d'abord (D-FRT-07).*
- **social**, dans cet ordre : FAQ par modèles et Questions des élèves (D-SOC-06, T-SOC-27) ; « Où vont les anciens » et chiffres des étudiants dans « Mon cursus » (D-SOC-09, T-SOC-31, T-SOC-32) ; page de chaque formation (D-SOC-09, T-SOC-33) ; profil public et message privé (D-SOC-07, T-SOC-28) et 2 demandes de message par semaine (D-SOC-08, T-SOC-29), à revoir au point de 9 h ; relecture, fusion et migration de la #110 de front ; test à la main (T-SOC-24). Coupé : parrainage et vérification manuelle (T-SOC-15).
- **front** : passe de finition sur tout le catalogue (T-FRT-15) ; en-tête et routes après les messages privés (T-FRT-21) ; profil en tableau de bord après la #110 (T-FRT-22) ; scénario de la vidéo (T-FRT-06).
- **reco** : niveau des prépas (T-REC-28) ; master cohérent avec la licence (T-REC-29), selon les réponses de data (Q-REC-12 à Q-REC-14).
- **data** : Q-REC-12 à Q-REC-14 ; avant J4, base de la démo (T-DAT-23).

## Points d'équipe (10 min, debout, avec la skill `point`)
- **Point 0 : réunion contrats** (45 min max), dès que les 4 ont fini `demarrage`. Chaque fournisseur présente sa proposition pour ses contrats ; on valide C1, C2 et C5 en priorité.
- Ensuite toutes les 3 h quand l'équipe est éveillée : ven. 15 h, 18 h, 21 h, (minuit), sam. 9 h, 12 h, 15 h.
- Ordre du jour fixe : ce qui est fait, ce qui bloque, questions sans réponse, risques sur le prochain jalon, ce qu'on coupe.

## Nuit
À décider au point de 21 h : qui dort quand. Règle : on ne dort jamais avec du travail non poussé (lancer `fin` avant).

## Questions d'équipe ouvertes
- [ ] Heure exacte du rendu et durée réelle (31 h ou 36 h) ?
- [ ] Règlement : critères du jury, format du rendu, durée de la démo ?
- [x] Nom du projet ? · Réponse : What'Sup (D-EQ-06).
- [x] Clé API LLM pour l'application : qui la fournit, quel budget ? · Réponse : le LLM du SSP Cloud de l'ENSAI, une clé personnelle par membre (D-REC-01).
- [x] Démo en local ou déployée sur Vercel ? (Q-REC-01) · Réponse : en local, pas de Vercel (D-FRT-02).
- [x] Qui crée le projet Supabase (proposition : data) ? · Réponse : data, projet dev créé le 27/11.

## Historique des points
*(Une ligne par point d'équipe : heure, décisions, changements de planning.)*
- 27/11 16h · Hors point d'équipe : les jalons passent en local, sans Vercel (D-FRT-02), et le LLM est celui du SSP Cloud (D-REC-01). Les critères « URL déployée » de J0, J1 et J4 sont remplacés par « en local à partir de `main` ».
- 28/11 4h · Hors point d'équipe : D-FRT-07 (produit d'abord) reporté dans les critères de J2 à J4 (Q-FRT-09). Social : FAQ par modèles, fin de l'onglet Questions-Réponses (D-SOC-06), profil public (D-SOC-07), quota de messages (D-SOC-08), page de chaque formation avec « où vont les anciens » et chiffres des étudiants (D-SOC-09, idée de data). Gel de J3 maintenu à 11 h.

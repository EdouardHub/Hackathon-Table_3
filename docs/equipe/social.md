# Rôle : social (comptes, vérification, canaux, modération)

- **Responsable** : Nassim (@NassimTahri) · **Préfixe** : SOC
- **Dossiers possédés** : `web/src/features/social/`, `web/src/app/(social)/`, `web/src/app/api/social/`, migrations `supabase/migrations/*_social_*` (y compris les politiques RLS)
- **Autre responsabilité** : animateur des points d'équipe, tient `docs/commun/03-PLANNING.md`
- **Renfort désigné** : front (@Milyanvk)
- **Dernière mise à jour** : 27/11 12h (pré-remplissage, à valider avec la skill `demarrage`)

*Seul le responsable modifie ce fichier. Les autres le lisent ; leurs questions vont dans leur propre fichier, adressées `→ social`.*

## Mission
Construire la partie sociale qui fait la valeur ajoutée de l'application : des échanges et des retours d'étudiants **vérifiés**, indépendants des établissements, et sûrs pour des lycéens.

## Périmètre
**Je fais** : comptes (Supabase Auth), profils, vérification du statut étudiant, canaux par établissement, messages en temps réel, signalement et modération, règles d'accès (RLS), protection des mineurs et RGPD, interface de la partie sociale, contenu de démo marqué comme tel.
**Je ne fais pas** : le référentiel des établissements (data), la recommandation (reco), les pages communes et le design (front).

## Je fournis
| Contrat | À qui | Pour quand | Statut |
|---|---|---|---|
| C6 Utilisateur, profil, statut vérifié | front, reco | proposition au point 0 | à définir |
| C7 Composants et canaux (`<ChannelPreview>`, `<VerifiedBadge>`…) | front | proposition au point 0, maquette à J1 | à définir |
| C8 Avis agrégés (facultatif) | reco, front | après J2 | à définir |

## J'ai besoin de
| De qui | Quoi | Pour quand | Statut |
|---|---|---|---|
| data | C1 : identifiant stable de l'établissement | point 0 | en attente |
| data | C4 : domaines e-mail → établissement | J1 | en attente |
| front | Layout, système de design, emplacement du canal sur la fiche | J0 | en attente |

## État
**Fait** : —
**En cours** : —
**Bloqué** : —

## Prochaines tâches
- [ ] T-SOC-01 · Lancer `demarrage` (entretien de cadrage)
- [ ] T-SOC-02 · Animer le point 0 (réunion contrats) dès que les 4 sont prêts
- [ ] T-SOC-03 · Proposer C6 et C7 pour la réunion contrats
- [ ] T-SOC-04 · Migrations social (profils, canaux, messages, signalements) et politiques RLS
- [ ] T-SOC-05 · Connexion par lien e-mail et vérification par domaine
- [ ] T-SOC-06 · Canal temps réel minimal sur les établissements de la maquette

## Pistes de départ (propositions à discuter pendant le cadrage)
- **Vérification** : l'étudiant se connecte avec son e-mail universitaire (lien magique) ; si le domaine correspond à un établissement de C4, il obtient le badge « étudiant vérifié » de cet établissement.
- **Niveaux de confiance** : vérifié par e-mail, déclaré non vérifié, et éventuellement une solution de repli pour les établissements sans domaine (justificatif, parrainage par un étudiant vérifié).
- **Canaux** : un canal par établissement, créé automatiquement à partir du référentiel (C1), en temps réel avec Supabase Realtime.
- **Modération** : signalement, masquage automatique après plusieurs signalements, filtrage éventuel par LLM.
- **Mineurs et RGPD** : données minimales, pas de messages privés non sollicités vers un lycéen, l'e-mail n'est jamais affiché.

## Choix techniques locaux
*(À remplir pendant le cadrage.)*

## Questions de cadrage (traitées par `demarrage`, noter la réponse puis cocher)
- [ ] Vérification : e-mail universitaire seulement, ou aussi un autre moyen pour les établissements sans domaine dédié ?
- [ ] Que peut faire un utilisateur non vérifié : lire, poser des questions, répondre ?
- [ ] Forme des échanges : discussion libre, questions-réponses façon forum, avis structurés et notés, ou un mélange ?
- [ ] Messages privés : oui, non, ou seulement à l'initiative du futur étudiant ?
- [ ] Mineurs : âge minimum, ce qu'on bloque, comment on le présente au jury ?
- [ ] Modération : signalement manuel, filtre automatique par LLM, rôle de modérateur ?
- [ ] Un canal par établissement seulement, ou aussi par formation ?
- [ ] Identité affichée : pseudonyme ou vrai nom ?

## Questions aux autres
*(Format : `- [ ] Q-SOC-01 → data · 27/11 14h · question · Besoin pour : J0`)*

## Journal
*(Le plus récent en haut. Format : `- 27/11 16h · ce qui a été fait ou décidé`)*
- 27/11 12h · Mise en place du dépôt : CLAUDE.md, docs communes, fichiers de rôle, skills et hooks.

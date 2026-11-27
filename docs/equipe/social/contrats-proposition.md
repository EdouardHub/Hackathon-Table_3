# Social · propositions pour la réunion contrats (point 0)

*Note de travail de social (Nassim). Rien ici n'est validé : à discuter au point 0, puis social reporte ce qui est retenu dans `docs/commun/02-CONTRATS.md` avec la skill `contrat`.*
*S'appuie sur les propositions de data (`institutions`, `programs`, `institution_for_email`) et sur les conventions de front (fichier vitrine `@/features/social`). Conception d'ensemble : [conception.md](conception.md).*

## Ce que social garantit
- **Pas de rôle global** : le statut « vérifié » vaut toujours *pour un établissement donné*. Utilise `getBadge` ou `<VerifiedBadge>` plutôt que de recalculer.
- **Données personnelles** : ni l'adresse e-mail ni la date de naissance ne sont lisibles par un autre utilisateur (RLS). Les autres rôles lisent les vues publiques.
- **Démo** : tout contenu pré-rempli a `is_demo = true`, et les composants affichent le marqueur « Démo ».
- **Imports** : tout passe par `web/src/features/social/index.ts`.

---

## C6 · Utilisateur, profil, statut vérifié
Fournisseur : social · Consommateurs : front (en-tête), reco (personnalisation éventuelle)

```sql
create table profiles (
  id          uuid primary key references auth.users(id) on delete cascade,
  pseudo      text not null unique check (char_length(pseudo) between 3 and 30),
  birth_date  date not null,                 -- privée ; inscription refusée sous 17 ans
  created_at  timestamptz not null default now(),
  is_demo     boolean not null default false
);

create type verification_status as enum
  ('declared', 'email_verified', 'sponsored', 'manual_pending', 'manual_verified');

create table affiliations (                  -- un utilisateur peut en avoir plusieurs (licence puis master)
  id                    uuid primary key default gen_random_uuid(),
  user_id               uuid not null references profiles(id) on delete cascade,
  institution_id        text not null references institutions(id),   -- C1
  program_id            text references programs(id),                -- C2, formation déclarée (null si inconnue)
  level_label           text,                  -- déclaré : « 2A », « L3 », « M1 »
  promo_year            smallint,              -- déclaré : année de diplôme prévue
  verification_status   verification_status not null default 'declared',
  verified_email_domain text,                  -- domaine utilisé, jamais l'adresse
  verified_at           timestamptz,
  sponsor_id            uuid references profiles(id),
  show_program          boolean not null default true,   -- réglages du badge
  show_level            boolean not null default true,
  show_promo            boolean not null default false,
  is_demo               boolean not null default false,
  unique (user_id, institution_id)
);
```
Lecture publique par la vue `public_profiles` (id, pseudo, is_demo, et depuis C6 v2 avatar_color, avatar_icon, avatar_path) ; les affiliations ne sont visibles qu'à travers les badges.

**C6 v2 · Avatar** (Q-FRT-08, migration `*_social_avatars`) : `profiles.avatar_color` et `avatar_icon` (clés de `web/src/components/profil/avatar.tsx`, null = défaut), `avatar_path` (photo dans le bucket Storage public `avatars`, dossier `<uid>/`, 2 Mo, JPEG/PNG/WebP). Photo réservée aux étudiants vérifiés **et majeurs** (décision de Nassim, 27/11), contrôlée par la base.

**Fonctions exposées** (`@/features/social`, côté serveur) :
```ts
export type CurrentUser = {
  id: string;
  pseudo: string | null;            // null juste après le premier lien, tant que le profil n'est pas créé
  profileComplete: boolean;         // false = renvoyer vers /profil
  isAdult: boolean | null;          // calculé côté serveur, l'âge n'est jamais renvoyé
  affiliations: { institutionId: string; programId: string | null; status: VerificationStatus }[];
  avatar: ChoixAvatar;              // C6 v2 : à passer tel quel à <Avatar choix={…} /> de front
} | null;

export async function getCurrentUser(): Promise<CurrentUser>;   // null si non connecté · IMPLÉMENTÉ (affiliations vides pour l'instant)

export type Badge = {
  kind: "verified" | "declared" | "candidate";
  institutionName?: string;         // toujours présent si kind = "verified"
  programName?: string;             // selon les réglages de l'utilisateur
  level?: string;
  promoYear?: number;
  isDemo: boolean;
};
export async function getBadge(userId: string, institutionId: string): Promise<Badge>;   // IMPLÉMENTÉ (fonction SQL badges_for, un appel pour une liste)
```
Règle de `getBadge` : `verified` si l'utilisateur a une affiliation `email_verified`, `sponsored` ou `manual_verified` à cet établissement, à sa maison mère (`parent_id`) ou à l'une de ses composantes ; `declared` s'il n'a qu'une affiliation `declared` ; sinon `candidate`.

## C7 · Composants et pages de social
Fournisseur : social · Consommateur : front

**Composants** (`import { … } from "@/features/social"`) :
| Composant | Propriétés | Où front l'affiche | Priorité |
|---|---|---|---|
| `<LoginButton />` | aucune | en-tête : « Se connecter », « Finir mon profil », ou le pseudo (lien vers `/profil`, où se trouve la déconnexion) · **implémenté** | P0 |
| `<VerifiedBadge userId institutionId />` | `userId: string`, `institutionId: string` | partout où un auteur est affiché · **implémenté** | P0 |
| `<SocialLink institutionId />` | `institutionId: string` | fiche établissement : lien vers l'onglet Social, avec le nombre de questions · **implémenté** | P0 |
| `<ReviewsSummary institutionId programId? />` | `programId?: string` | onglet École (et fiche formation) : moyenne des 4 critères et nombre d'avis ; rien sous 3 avis | P1 |
| `<ReviewsList institutionId programId? limit? />` | `limit?: number` (5 par défaut) | onglet École : détail des avis | P1 |

Tous sont des composants serveur, sauf mention contraire, et utilisent `@/components/ui`.

**Pages de `web/src/app/(social)/`** :
| URL | Contenu |
|---|---|
| `/connexion` | connexion par lien magique |
| `/profil` | pseudo, affiliations, réglages du badge, vérification |
| `/social/[institutionId]` | onglet Social : `?onglet=faq\|questions\|canal` (`questions` par défaut), `?formation=<programId>` pour filtrer |
| `/social/[institutionId]/questions/[questionId]` | une question et ses réponses |

Réponse à Q-FRT-04 : `/social/[institutionId]` plutôt que `/canal/[etablissementId]`, parce que l'onglet Social compte trois sous-onglets, dont le Canal. L'identifiant est l'`id` de C1.

## C8 · Avis agrégés par établissement et par formation

**Implémenté** le 27/11 (migration `20261127210000_social_reviews.sql`, PR des avis). Différences avec la proposition ci-dessous : les deux niveaux sont calculés séparément (pas de `grouping sets`, qui aurait produit deux lignes « tout l'établissement »), une colonne `has_demo` signale la présence d'avis de démo, et la fonction `review_count(institution_id)` donne le nombre d'avis même sous 3.
Fournisseur : social · Consommateurs : reco (critère de classement), front

```sql
create view review_aggregates as      -- lecture publique
select institution_id,
       program_id,                    -- null = tout l'établissement
       count(*)                       as review_count,
       round(avg(atmosphere), 1)      as avg_atmosphere,   -- Ambiance et entraide
       round(avg(teaching), 1)        as avg_teaching,     -- Pédagogie et disponibilité des profs
       round(avg(support), 1)         as avg_support,      -- Accompagnement et administration
       round(avg(campus), 1)          as avg_campus        -- Organisation et cadre de vie
from reviews
where not is_hidden                   -- avis masqués par la modération exclus
group by grouping sets ((institution_id), (institution_id, program_id))
having count(*) >= 3;                 -- moins de 3 avis : aucune ligne
```
- Seuls les avis d'étudiants vérifiés de l'établissement existent dans `reviews` (contrôle à l'écriture).
- **Échelle** : chaque note va de 1 (très insatisfait) à 5 (très satisfait), et 5 est toujours le meilleur ressenti. Les 4 moyennes peuvent donc servir telles quelles de critère de classement. Ce sont des ressentis subjectifs d'étudiants, à présenter comme tels (« selon N étudiants vérifiés »).
- Définition de chaque critère : voir [conception.md](conception.md), section Avis.
- Absence de ligne = pas assez d'avis, et non pas « mauvais établissement ».
- Les avis `is_demo` sont comptés, et marqués « Démo » à l'affichage.

---

## Annexe : tables internes de social (à titre indicatif, pas un contrat)
`questions` (institution_id, program_id?, theme?, author_id, body, vote_count, is_hidden, is_demo) · `answers` (question_id, author_id, body, is_official, faq_theme : non nul = épinglée en FAQ) · `question_votes` · `reviews` (user_id, institution_id, program_id?, atmosphere, teaching, support, campus (1 à 5), comment, unique (user_id, institution_id)) · `channel_messages` (institution_id, program_id?, author_id, body, is_demo) · `reports` (target_type, target_id, reporter_id, reason, status) · `moderators` (user_id).
Migrations prévues : `supabase/migrations/<horodatage>_social_*.sql`, avec les politiques RLS dans la même migration que chaque table.

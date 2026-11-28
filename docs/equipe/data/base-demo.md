# Base de la démo (T-DAT-23)

*Note de data (Edouard), 28/11 10h. Vérifiée sur dev à 9h40, serveur local à partir de `main` (`0753e44`).*

## Proposition
- **La base de la démo est la base dev** (`wtsdmczgzqfrnnatzrbc`). Pas de 2e projet Supabase : l'organisation a déjà 2 projets, la limite de l'offre gratuite. Et il faudrait refaire l'auth, les e-mails (Brevo) et le contenu de démo de social à 4 h du rendu.
- **Dev reproduit `main`** : aucune PR data n'a été fusionnée depuis le dernier chargement (#161, 28/11 07h). Aucun rechargement n'est prévu.
- **Gel de la base à 13h30** :
  - plus aucun chargement data, plus aucune migration ;
  - T-DAT-29 (noms des prépas ONISEP) attend la fin du rendu.

  Seule exception : social relance `demo.sql` juste avant le tournage (T-SOC-20).

## Pages du tournage et faits attendus
| Plan | Page | Ce qui doit s'afficher (vérifié) |
|---|---|---|
| Résultats de Léa | `/resultats` (profil de Léa, `docs/equipe/reco.md`) | master de Rennes `mm-1701347rrjgm` dans la liste, 10e depuis D-REC-04 (au montage : coupe sur le défilement) |
| Master de Rennes | `/formations/mm-1701347rrjgm` | 20 places, 563 candidats, 15,45 % d'accès (Mon Master 2026) ; 72 % en emploi à 18 mois (InserSup, chiffre de la mention dans l'établissement) ; 5 avis de démo ; « Où vont les anciens » marqué « Exemple » |
| Passage lycéen : prépa | `/formations/psup-4671` (MPSI, lycée Chateaubriand, Rennes) | internat oui (50 internes sur 141 admis) ; classes étoilées MP*, PSI* ; admis : 95 % de mention Très bien, 68 % de la même académie (Parcoursup 2025) ; anciens : 3 étudiants à l'ENSAI, « Exemple » |
| Passage lycéen : cinéma (5 s, au choix) | `/formations/onisep-af134148` (« Film Making ») ou `/formations/onisep-af48029` (diplôme visé, 9 650 € par an) | « Certificat d'école, non reconnu par l'État » ; coût « 30000 euros en 2026 (15000 euros par an) » (ONISEP) |
| Recherche | `/recherche?q=filmer` | répond en 6 s environ : couper au montage |

Toutes ces pages répondent 200 sur le serveur local.

## Requête de contrôle (lecture seule, à relancer avant le tournage)
```sql
select p.id, p.access_rate, p.capacity, p.applicants, p.has_boarding, p.star_classes,
       p.admitted_total, p.admitted_boarding, p.state_recognition, p.tuition_per_year_eur,
       (select count(*) from reviews r where r.program_id = p.id) as avis
from programs p
where p.id in ('mm-1701347rrjgm', 'psup-4671', 'onisep-af134148', 'onisep-af48029');
```
Attendu : `mm-1701347rrjgm` 15.45 / 20 / 563 / 5 avis ; `psup-4671` true / {MP*,PSI*} / 141 / 50 ; `onisep-af134148` school_certificate / 15000 ; `onisep-af48029` visa / 9650.

## Contenu de démo complété (28/11 10h50, accord de Nassim)
- **Canal de Rennes** : 4 messages d'exemple d'avance (2 candidats, 2 étudiants vérifiés), pour qu'il ne soit pas vide quand Léa écrit.
- **ENSAI** : 4 avis d'élèves de démo sur le diplôme d'ingénieur. L'ENSAI entre dans le classement de l'accueil (2 lignes au lieu d'une). L'avis réel d'Edouard sur l'établissement reste.
- Ces ajouts sont les sections 10 et 11 de `web/src/features/social/demo/demo.sql` : une relance du script par social les recrée.
- **Contenu de test masqué** sur l'ENSAI (`is_hidden = true`, réversible) : 3 messages du Canal (le 4e, « Laisse moi tranquille », l'était déjà), la question « Y a combien de filles a l'école ? » et sa réponse de test. La question sur la taille des promos et la réponse de Nassim restent visibles.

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
| Résultats de Léa | `/resultats` (profil de Léa, `docs/equipe/reco.md`) | master de Rennes `mm-1701347rrjgm` 6e (mesuré à 11h avec `POST /api/reco`) ; en tête, les masters de l'UPEC, de Grenoble Alpes, de Bordeaux et de Toulouse - Jean Jaurès, qui ont maintenant des avis |
| Master de Rennes | `/formations/mm-1701347rrjgm` | 20 places, 563 candidats, 15,45 % d'accès (Mon Master 2026) ; 72 % en emploi à 18 mois (InserSup, chiffre de la mention dans l'établissement) ; 12 avis de démo ; « Avant cette formation » : licence MIASHS de Rennes 2, BUT de Vannes (4), ailleurs (3), marqués « Exemple » |
| Passage lycéen : prépa | `/formations/psup-4671` (MPSI, lycée Chateaubriand, Rennes) | internat oui (50 internes sur 141 admis) ; classes étoilées MP*, PSI* ; admis : 95 % de mention Très bien, 68 % de la même académie (Parcoursup 2025) ; anciens : ENSAI 3, INSA Rennes 3, ailleurs 1, « Exemple » |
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
Attendu : `mm-1701347rrjgm` 15.45 / 20 / 563 / 12 avis ; `psup-4671` true / {MP*,PSI*} / 141 / 50 ; `onisep-af134148` school_certificate / 15000 ; `onisep-af48029` visa / 9650.

## Contenu de démo complété (28/11 10h50, accord de Nassim)
- **Canal de Rennes** : 4 messages d'exemple d'avance (2 candidats, 2 étudiants vérifiés), pour qu'il ne soit pas vide quand Léa écrit.
- **ENSAI** : 4 avis d'élèves de démo sur le diplôme d'ingénieur. L'ENSAI entre dans le classement de l'accueil (2 lignes au lieu d'une). L'avis réel d'Edouard sur l'établissement reste.
- Ces ajouts sont les sections 10 et 11 de `web/src/features/social/demo/demo.sql` : une relance du script par social les recrée.
- **Contenu de test masqué** sur l'ENSAI (`is_hidden = true`, réversible) : 3 messages du Canal (le 4e, « Laisse moi tranquille », l'était déjà), la question « Y a combien de filles a l'école ? » et sa réponse de test. La question sur la taille des promos et la réponse de Nassim restent visibles.

## Écosystème de démo (28/11 12h, section 12 de `demo.sql`, accord de Nassim)
- **32 étudiants vérifiés de démo de plus**, un avis chacun, dans 9 établissements :
  - le master de Rennes (12 avis en tout) ;
  - les 4 masters en tête des résultats de Léa : UPEC, Grenoble Alpes, Bordeaux, Toulouse - Jean Jaurès ;
  - la licence MIASHS de Rennes 2 ;
  - l'INSA Rennes ;
  - le BUT Science des données de Vannes ;
  - l'ENSAE.

  10 formations ont maintenant au moins 3 avis.
- **Autour des avis** :
  - 66 réponses de FAQ, dont 8 à l'ENSAI ;
  - 3 questions d'élèves répondues, dont une de Léa sur le master de l'UPEC ;
  - 6 messages de Canal (UPEC, ENSAI) ;
  - 11 anciens ;
  - 58 chiffres d’étudiants.
- **Profil de Léa** : niveau L3, domaines (sciences, informatique, économie), présentation de 2 phrases.
- **Comptes** : appliqués sur dev avec un mot de passe jetable, car ces comptes ne servent pas à se connecter. Une relance de `demo.sql` par Nassim leur donne le mot de passe des comptes de démo.
- **Les réponses racontent un vécu**, sans chiffre officiel inventé : les chiffres officiels restent ceux de la page de la formation.

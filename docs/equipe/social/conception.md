# Social · conception de l'espace social

*Note de travail de social (Nassim), issue de l'entretien de cadrage du 27/11 à 16 h. Les interfaces exposées aux autres rôles sont dans [contrats-proposition.md](contrats-proposition.md). Tout ce qui touche un autre rôle reste à valider au point 0.*

## Principes
1. **Des retours vérifiés et indépendants** : on affiche exactement ce qui est prouvé (l'établissement, par l'e-mail) et ce qui est seulement déclaré (formation, niveau, promo).
2. **Les rôles sont relatifs à l'espace consulté** : un étudiant de licence est « vérifié » dans l'espace de son université et « candidat » quand il se renseigne sur le master d'un autre établissement. On ne stocke donc pas de rôle global, mais des **affiliations**.
3. **Sûr pour les lycéens** : rien de privé entre inconnus pendant le hackathon, des pseudonymes, un âge minimum.
4. **Démarrage à froid** : le contenu est concentré dans un seul espace par établissement, et les bonnes réponses sont recyclées dans la FAQ.

## Page d'un établissement
| Onglet | Propriétaire | Contenu |
|---|---|---|
| **École** | front (page), social (composants d'avis) | Présentation générale (données C1) et synthèse des avis vérifiés : 4 critères notés sur 5, plus le détail des avis avec leur commentaire court |
| **Formations** | front (données C2) | Pour une université : menus déroulants par niveau (« Licences », « Masters »…), et chaque formation mène à ses informations et à ses avis |
| **Social** | social | Trois sous-onglets : FAQ, Questions-Réponses, Canal |

### Avis (affichés sur l'onglet École)
- On note son **ressenti** d'élève, pas des chiffres : 4 critères, de 1 (très insatisfait) à 5 (très satisfait), plus un commentaire court (500 caractères au plus). Le formulaire affiche sous chaque critère la description ci-dessous, pour que tout le monde note la même chose :
  1. **Ambiance et entraide** : esprit de promo (solidarité ou compétition), qualité de l'intégration, vie associative au quotidien.
  2. **Pédagogie et disponibilité des profs** : clarté des enseignements, accessibilité des profs en dehors des cours, part de projets concrets par rapport à la théorie.
  3. **Accompagnement et administration** : réactivité de la scolarité (le point noir n° 1 dans le supérieur), suivi en cas de difficulté, aide réelle pour trouver un stage ou une alternance.
  4. **Organisation et cadre de vie** : stabilité des emplois du temps, qualité des locaux et des équipements (salles, Wi-Fi, espaces de travail), facilité d'accès et restauration.
- Les 4 critères vont dans le même sens : 5 est toujours le meilleur ressenti.
- Seul un étudiant vérifié de l'établissement peut donner un avis, et un seul par établissement (modifiable). Il peut le rattacher à sa formation.
- Pas de moyenne affichée sous 3 avis : on montre « pas encore assez d'avis » avec le nombre.

### Onglet Social
1. **FAQ** : les meilleures réponses de la Q&R, épinglées par un modérateur et classées par thème. Aucune génération par LLM. Thèmes :
   - logement et accès (résidences proches du campus, loyers moyens, temps de trajet depuis le centre ou la gare, restauration et RU) ;
   - admission et rythme (voies Parcoursup, concours, admissions sur titre ; volume horaire hebdomadaire ; assiduité ; matières clés) ;
   - coût et financement (frais annuels, bourses, alternance, année de césure, gratification des stages) ;
   - ouverture et débouchés (doubles diplômes, semestres à l'étranger, secteurs et métiers) ;
   - vie de campus (BDE, BDS, Junior-Entreprise, installations sportives).
   Les chiffres officiels (taux d'accès, places…) restent sur l'onglet École, avec leurs données C2.
2. **Questions-Réponses** : le vécu, sans langue de bois (charge de travail réelle, entraide ou compétition, intégration quand on ne vient pas de la filière classique). Les candidats posent des questions et votent pour les plus utiles. Seul un étudiant vérifié de l'établissement publie une **réponse officielle**. Chaque question est rattachée à une formation ou à tout l'établissement (questions de campus), avec un filtre par formation.
3. **Canal** : discussion générale en temps réel (Supabase Realtime) entre étudiants vérifiés et candidats. Chaque message porte un badge : « Étudiant vérifié · ENSAI · 2A » ou « Candidat ».

Tout contenu pré-rempli pour la démo (avis, questions, réponses, messages) a `is_demo = true` en base et le marqueur « Démo » dans l'interface.

## Droits par statut (dans un espace donné)
| Action | Visiteur non connecté | Connecté, candidat ou non vérifié | Vérifié de cet établissement | Modérateur |
|---|---|---|---|---|
| Présentation de l'école, formations | oui | oui | oui | oui |
| Lire les avis (synthèse) | oui | oui | oui | oui |
| Lire la FAQ et la Q&R | quelques réponses, puis « connecte-toi pour lire la suite » | oui | oui | oui |
| Lire et écrire dans le Canal | non | oui | oui | oui |
| Poser une question, voter | non | oui | oui | oui |
| Répondre officiellement, donner un avis | non | non | oui | oui |
| Signaler | non | oui | oui (dont « hors périmètre ») | oui |
| Épingler en FAQ, masquer, valider une vérification manuelle | non | non | non | oui |

*L'accès sans connexion est une proposition, à confirmer en équipe au point 0 (Q-SOC-03).*

## Vérification
Statuts, dans `affiliations.verification_status` :
1. `declared` : l'utilisateur dit qu'il est dans l'établissement. Affiché « déclaré, non vérifié », sans droit de réponse officielle.
2. `email_verified` : connexion par lien magique avec une adresse dont le domaine renvoie à l'établissement (`institution_for_email`, C4 de data). Un domaine d'université vaut aussi pour ses composantes (IUT, UFR, via `parent_id`).
3. `sponsored` (P2) : un étudiant vérifié de l'établissement se porte garant.
4. `manual_pending` → `manual_verified` (P2) : pour les rares cas sans domaine ni parrain. La demande est validée par un modérateur. Pendant le hackathon, pas d'envoi de fichier : un justificatif est une donnée sensible au sens du RGPD.
On ne stocke que le **domaine** utilisé, jamais l'adresse e-mail dans les tables publiques.

**Hors périmètre** : l'e-mail prouve l'université, pas le diplôme exact. Le badge affiche donc la formation et le niveau comme *déclarés*. Les autres vérifiés de l'établissement peuvent signaler une réponse ou un avis « hors périmètre », par exemple un étudiant de licence qui décrit le programme précis d'un master.

## Identité et mineurs
- **Nom affiché** : un pseudonyme. L'e-mail n'est jamais affiché.
- **Badge réglable** : l'établissement vérifié est toujours visible. La formation et le niveau sont affichés par défaut, la promo est masquée par défaut, et l'étudiant peut tout changer dans son profil. Plus le badge est précis, plus on est reconnaissable dans une petite promo.
- **Âge** : date de naissance demandée à l'inscription, jamais publique. Inscription refusée sous 17 ans ; sous 18 ans, aucun message privé et aucune prise de contact entrante (quand les messages privés existeront).

## Modération
- Signalement avec motif : contenu inapproprié, faux statut, publicité ou démarchage, **hors périmètre**, autre.
- Masquage automatique après 3 signalements, en attendant une décision.
- Modérateurs : les 4 membres de l'équipe (table `moderators`). Pas d'interface d'administration avant P2 : on passe par le tableau de bord Supabase.

## Messages privés (dans l'appli depuis le 28/11, décision de Nassim ; PR #111)
Seul le candidat peut demander un contact à un étudiant vérifié, jamais l'inverse. Un sas montre un aperçu de la demande, que l'étudiant accepte ou refuse. Un quota limite les demandes en attente à 2 ; une seule demande par paire de personnes. Impossible pour les moins de 18 ans, dans les deux sens, sans révéler l'âge de l'autre. La conversation n'est lisible que par ses deux participants ; chacun peut la fermer ; un message signalé arrive dans la file de modération.

## Priorités
| Niveau | Échéance | Contenu |
|---|---|---|
| **P0** | J1 (ven. 18 h) | Connexion par lien e-mail, profil (pseudo, date de naissance) et affiliations, vérification par domaine, Q&R (question, puis réponse officielle), badges, `is_demo`, `getCurrentUser` et `<LoginButton>` pour l'en-tête |
| **P1** | J2 (sam. 0 h) | Avis et composants pour l'onglet École, vue C8, votes, signalements et masquage automatique |
| **P2** | J3 (sam. 11 h) | Canal temps réel, FAQ par épinglage, filtre par formation, parrainage, demande de vérification manuelle |
| P2 bis | J3 (sam. 11 h) | Messages privés avec sas et quota (avancés du pitch à l'appli le 28/11) |

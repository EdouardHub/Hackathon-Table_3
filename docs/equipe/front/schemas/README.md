# Schémas des interfaces (front)

Dossier de Milyan : maquettes, croquis et photos de tableau qui décrivent les écrans de l'application. Claude s'en sert pour comparer chaque écran avec ce qui est codé.

## Ajouter un schéma
1. Dépose l'image dans ce dossier (glisser-déposer dans l'explorateur de VS Code).
2. Nomme-la `<écran>-<sujet>.<ext>`, en minuscules, sans espace ni accent, par exemple :
   - `accueil-hero.png`
   - `recherche-filtres.jpg`
   - `fiche-onglet-ecole.png`
   - `social-canal.jpg` (écran de social : on transmet à Nassim, on ne modifie pas son code)
3. Formats : PNG, JPG, WebP ou PDF, 2 Mo au plus par fichier (une photo de téléphone se réduit facilement). Évite les espaces et les accents dans le nom : sous Windows, Git ne voit plus le fichier.
4. Si besoin, ajoute une ligne dans le tableau ci-dessous.

## Liste
| Fichier | Écran | Notes |
|---|---|---|
| [schema-hackathon.pdf](schema-hackathon.pdf) | Fiche établissement | Onglets École, Formations, Social. École : nom, localisation, site officiel, logo, statistiques et infos sur l'école « pas sous forme de tableau ». Formations : triées par niveau et parcours. Social : FAQ, questions-réponses, canal, contacts. |
| [logo-planche.png](logo-planche.png) | Logo | Les 6 propositions de logo côte à côte (27/11, à choisir) |
| [logo-a-bulle-fleche.png](logo-a-bulle-fleche.png) | Logo A | Bulle de discussion + flèche vers le haut (« Sup », le supérieur) |
| [logo-b-bulle-w.png](logo-b-bulle-w.png) | Logo B | Bulle avec un « W » tracé comme une ligne qui monte et descend |
| [logo-c-logotype.png](logo-c-logotype.png) | Logo C | Nom seul, l'apostrophe devient une petite bulle |
| [logo-d-bulle-mortier.png](logo-d-bulle-mortier.png) | Logo D | Bulle avec un chapeau de diplômé |
| [logo-e-deux-bulles.png](logo-e-deux-bulles.png) | Logo E | Deux bulles : l'élève (clair) et l'étudiant (bleu) |
| [logo-f-cercle-ws.png](logo-f-cercle-ws.png) | Logo F | Pastille ronde « W'S » |
| [bouton-reco-planche.png](bouton-reco-planche.png) | Accès à la reco | Les 6 formes possibles du bouton « Chercher une formation » (vers le questionnaire de reco), côte à côte (28/11, à choisir, T-FRT-20) |
| [bouton-reco-a.png](bouton-reco-a.png) | Reco A | « Trouver ma formation » avec un menu : chercher par mot-clé ou être guidé |
| [bouton-reco-b.png](bouton-reco-b.png) | Reco B | Bouton « Être guidé » avec une étincelle, la recherche reste sur l'accueil |
| [bouton-reco-c.png](bouton-reco-c.png) | Reco C | Interrupteur « Chercher / Être guidé » dans l'en-tête |
| [bouton-reco-d.png](bouton-reco-d.png) | Reco D | Pas de bouton dans l'en-tête : carte « Pas d'idée ? Laisse-toi guider » sous la recherche |
| [bouton-reco-e.png](bouton-reco-e.png) | Reco E | « Me guider » dans la barre de recherche, à côté de « Rechercher » |
| [bouton-reco-f.png](bouton-reco-f.png) | Reco F | Bouton flottant « Être guidé » en bas à droite, sur toutes les pages |
| [aspect-reco-planche.png](aspect-reco-planche.png) | Aspect du bouton de la reco | Le bouton de l'en-tête mène toujours au questionnaire (« se laisser guider ») ; seul son aspect change. 6 propositions côte à côte (28/11, à choisir, T-FRT-20) |
| [aspect-reco-1.png](aspect-reco-1.png) | Aspect 1 | « Être guidé » + étincelle, pilule pleine |
| [aspect-reco-2.png](aspect-reco-2.png) | Aspect 2 | « Chercher une formation » + étincelle, bleu clair |
| [aspect-reco-3.png](aspect-reco-3.png) | Aspect 3 | « Me laisser guider » + boussole, pilule pleine |
| [aspect-reco-4.png](aspect-reco-4.png) | Aspect 4 | « Chercher une formation » en contour bleu + flèche |
| [aspect-reco-5.png](aspect-reco-5.png) | Aspect 5 | « Me laisser guider », étincelle dans un rond blanc |
| [aspect-reco-6.png](aspect-reco-6.png) | Aspect 6 | Bouton flottant « Être guidé » en bas à droite |
| [questionnaire-planche.png](questionnaire-planche.png) | Questionnaire de reco (`/orientation`) | 6 présentations possibles des questions (mêmes questions, même ordre, seule la présentation change), côte à côte (28/11, à choisir puis à valider avec reco) |
| [questionnaire-0-actuel.png](questionnaire-0-actuel.png) | Questionnaire, actuel | Une question par écran, liste de choix, barre de progression fine |
| [questionnaire-1.png](questionnaire-1.png) | Questionnaire 1 | Tuiles illustrées et étapes nommées en haut |
| [questionnaire-2.png](questionnaire-2.png) | Questionnaire 2 | Conversation : questions en bulles de What'Sup, réponses visibles au-dessus |
| [questionnaire-3.png](questionnaire-3.png) | Questionnaire 3 | Profil qui se remplit à gauche, question à droite |
| [questionnaire-4.png](questionnaire-4.png) | Questionnaire 4 | Tout sur une page, sections repliables, réponses modifiables |
| [questionnaire-5.png](questionnaire-5.png) | Questionnaire 5 | Plein écran, choix au clavier (A, B, C…), Entrée pour valider |
| [questionnaire-6.png](questionnaire-6.png) | Questionnaire 6 | Cartes empilées, durée estimée |
| [accueil-pistes-planche.png](accueil-pistes-planche.png) | Accueil « moins IA » | 4 pistes pour le haut de l'accueil, issues de la critique impeccable du 28/11 (spécificité jugée faible) ; à choisir |
| [accueil-piste-a.png](accueil-piste-a.png) | Accueil A | Frise Bac → Bac+5 avec « Tu es ici », à la place des pilules de niveau |
| [accueil-piste-b.png](accueil-piste-b.png) | Accueil B | Deux portes de même poids : « Je sais ce que je cherche » et « Je ne sais pas encore » |
| [accueil-piste-c.png](accueil-piste-c.png) | Accueil C | La conversation en vitrine : question de lycéen et réponses d'étudiants vérifiés en bulles |
| [accueil-piste-d.png](accueil-piste-d.png) | Accueil D | La donnée d'abord : vrai nombre de formations, sources, domaines en liste typographique (nombres de la maquette fictifs) |
| [classement-planche.png](classement-planche.png) | Accueil : à la place de « Explorer par domaine » | Le classement sans pub (2e pilier) : 3 propositions côte à côte (28/11, à choisir). Données fictives, marquées « Exemple » |
| [classement-a.png](classement-a.png) | Classement A | Liste classée : rang, formation, note des étudiants vérifiés, nombre d'avis, filtrée par niveau |
| [classement-b.png](classement-b.png) | Classement B | Quatre podiums, un par critère d'avis (ambiance, pédagogie, accompagnement, cadre de vie) |
| [classement-c.png](classement-c.png) | Classement C | Classement des avis à gauche, entrée « Ton classement à toi » vers la recommandation à droite |
| [profil-planche.png](profil-planche.png) | Profil (`/profil`) | 3 façons de remplacer les blocs, onglets gardés (28/11, à choisir). Références de la bibliothèque design-md : Vercel, Airbnb, Notion |
| [profil-a.png](profil-a.png) | Profil A | Réglages en sections : menu vertical, un bloc par réglage avec sa barre « Enregistrer » (Vercel) |
| [profil-b.png](profil-b.png) | Profil B | Carte d'identité à gauche, lignes « valeur · Modifier » à droite, sans blocs (Airbnb) ; chiffres de la carte à confirmer |
| [profil-c.png](profil-c.png) | Profil C | Formulaire sans cadres et aperçu de la carte en direct ; niveaux en pastilles (L1… M2), 5 domaines sur 20 (Notion) |
| [faq-planche.png](faq-planche.png) | FAQ de l'onglet Social (`/social/[id]`) | 3 présentations verticales à la place des onglets horizontaux des thèmes (28/11, à choisir) ; écran de social, à transmettre à Nassim |
| [faq-a.png](faq-a.png) | FAQ A | Sommaire vertical des thèmes à gauche (questions répondues / total), questions en accordéon à droite |
| [faq-b.png](faq-b.png) | FAQ B | Une colonne : chaque thème en titre, ses questions en accordéon dessous |
| [faq-c.png](faq-c.png) | FAQ C | Liste verticale des questions groupées par thème, question choisie et réponses à droite |
| [formation-planche.png](formation-planche.png) | Page d'une formation (`/formations/[id]`) | Où placer « Questions et réponses » : 3 propositions (28/11) ; **choix de Milyan : C** ; écran de social |
| [formation-a.png](formation-a.png) | Formation A | Actuel : bouton bleu « Questions et réponses » puis « Voir la fiche de l'établissement » sous le titre |
| [formation-b.png](formation-b.png) | Formation B | Encart « Une question sur cette formation ? » en fin de page, après les avis |
| [formation-c.png](formation-c.png) | Formation C | Bandeau fixe en bas de l'écran : « Une question ? Les étudiants vérifiés répondent. » + bouton |

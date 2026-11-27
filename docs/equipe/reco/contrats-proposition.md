# Reco · propositions pour la réunion contrats (point 0)

*Note de travail de reco (@theauclt). Rien ici n'est validé : à discuter au point 0, puis reco reporte ce qui est retenu dans `docs/commun/02-CONTRATS.md` avec la skill `contrat`.*

## Parcours côté reco (réponse à Q-FRT-03)
| URL | Page | Propriétaire | Dossier |
|---|---|---|---|
| `/orientation` | Questionnaire court : « Où en es-tu ? », puis parcours post-bac ou master (environ 6 questions et 1-2 phrases de projet pro) | reco | `web/src/app/(reco)/orientation/` |
| `/resultats?profil=<encodé>` | Formations classées, explications, curseurs de critères (recalcul instantané côté client) | reco | `web/src/app/(reco)/resultats/` |

- **Changement par rapport à la proposition de front** : l'accueil ne contient plus un grand champ de texte libre. Il mène à `/orientation`, avec un bouton, ou avec un champ court qui pré-remplit la phrase de projet (`/orientation?projet=…`). Raison : un lycéen ne rédige pas un long texte, et les questions d'un futur M1 ne sont pas celles d'un lycéen.
- Chaque résultat renvoie vers `/etablissements/[id]` (identifiant C1), comme proposé par front.
- L'étape 1 du parcours de démo (`00-VISION.md`) devient : « Un lycéen répond à quelques questions rapides et décrit son projet en une phrase ».

## C3 · Taxonomie (reco définit, data remplit)
**Source (révisé le 27/11 15h, réponse à Q-DAT-01)** : on part des **domaines, sous-domaines et métiers de l'ONISEP**, déjà reliés aux formations. On garde notre format d'identifiants stables et on conserve le code ONISEP à côté. Reco ajoute ce que l'ONISEP n'a pas (spécialités du bac `spe.*`). Le LLM ne fait que combler les formations restées sans étiquette. Correspondance prévue, à vérifier avec data sur le vrai jeu : domaine ONISEP → `dom.*`, sous-domaine → `mat.*`, métier → `met.*`.

**Étiquette**
```ts
type Etiquette = {
  id: string;                // stable, jamais renommé : "dom.numerique", "mat.statistiques", "met.data-ia", "spe.maths"
  niveau: "domaine" | "matiere" | "metier" | "specialite";
  libelle: string;           // affiché : "Numérique et informatique"
  parent: string | null;     // matière ou métier → son domaine ; null pour un domaine ou une spécialité
  codeOnisep: string | null; // code du domaine, sous-domaine ou métier ONISEP ; null pour ce qu'ajoute reco (spe.*)
  synonymes: string[];       // aide à l'étiquetage et à l'interprétation de la phrase de projet
};
```
**Lien formation ↔ étiquette** (rempli par data à partir du script d'enrichissement)
```sql
formation_etiquette (
  formation_id  text  references formation(id),   -- C2
  etiquette_id  text  references etiquette(id),   -- C3
  poids         real  check (poids between 0 and 1),
  source        text,                             -- "onisep", "llm:qwen3-6-35b-moe" ou "manuel"
  cree_le       timestamptz default now(),
  primary key (formation_id, etiquette_id)
)
```
**Garanties** : les identifiants sont en minuscules ASCII avec des tirets, préfixés par le niveau, et ne changent jamais (une étiquette retirée est marquée obsolète, pas supprimée). Reco tient la liste de référence ; data la charge et remplit les liens.

**Domaines indicatifs (v1, environ 15, à remplacer par la liste ONISEP réelle)** : `dom.sciences` (maths, physique, chimie), `dom.numerique`, `dom.ingenierie`, `dom.sante`, `dom.vivant-environnement`, `dom.economie-gestion`, `dom.commerce-marketing`, `dom.droit-science-po`, `dom.lettres-langues`, `dom.sciences-humaines`, `dom.arts-design`, `dom.communication-medias`, `dom.education-social`, `dom.sport`, `dom.architecture-btp`, `dom.tourisme-hotellerie`.

**Exemples de matières** (environ 60 en v1) : `mat.mathematiques`, `mat.statistiques`, `mat.informatique`, `mat.physique`, `mat.chimie`, `mat.biologie`, `mat.economie`, `mat.gestion`, `mat.droit`, `mat.histoire`, `mat.philosophie`, `mat.langues-etrangeres`…

**Exemples de familles de métiers** (environ 30 en v1) : `met.data-ia`, `met.developpement-logiciel`, `met.finance-actuariat`, `met.soin-sante`, `met.recherche`, `met.enseignement`, `met.justice-droit`, `met.industrie-ingenierie`…

**Spécialités du bac général (13)** : `spe.arts`, `spe.bio-ecologie`, `spe.eppcs` (éducation physique), `spe.hggsp`, `spe.hlp`, `spe.llcer`, `spe.lca`, `spe.maths`, `spe.nsi`, `spe.physique-chimie`, `spe.svt`, `spe.si`, `spe.ses`. Chacune est reliée à des matières (par exemple `spe.nsi` → `mat.informatique`).

La liste complète arrive avec T-REC-03, établie à partir du jeu ONISEP que data télécharge.

## C5 · API de recommandation (fournisseur reco, consommateur front)
**Route** : `POST /api/reco` (route Next.js côté serveur ; le LLM n'est jamais appelé depuis le navigateur).

**Entrée**
```ts
type Format = {
  duree: "courte" | "longue" | "indifferent";
  alternance: "oui" | "non" | "indifferent";
  statut: "public" | "prive" | "indifferent";
};
type Poids = Partial<Record<Critere, number>>; // par défaut : adequation 3, selectivite 2, les autres 1
type Critere = "adequation" | "selectivite" | "reussite" | "statut" | "alternance" | "duree";

type RecoRequest =
  | {
      parcours: "post_bac";
      profil: {
        niveau: "seconde" | "premiere" | "terminale" | "bac+1" | "bac+2";
        bac: "general" | "techno" | "pro";
        specialites: string[]; // ids spe.*
        matieres: string[];    // ids mat.*
        domaines: string[];    // ids dom.*
        format: Format;
      };
      projet?: string;         // 1-2 phrases, 300 caractères au plus
      poids?: Poids;
    }
  | {
      parcours: "master";
      profil: {
        niveau: "bac+3" | "bac+4" | "bac+5";
        formationActuelle: string; // texte court, ou id C2 si on le trouve
        disciplines: string[];     // ids dom.* ou mat.*
        specialisation: string[];  // ids mat.*
        metiers: string[];         // ids met.*
        orientation: "pro" | "recherche" | "indifferent";
        format: Format;
      };
      projet?: string;
      poids?: Poids;
    };
```

**Sortie**
```ts
type RecoResponse = {
  profilInterprete: { domaines: string[]; matieres: string[]; metiers: string[]; viaLlm: boolean };
  elargissements: { critere: Critere | "domaine"; message: string }[]; // ex. « alternance élargie : peu de formations correspondaient »
  resultats: {
    formationId: string;     // C2
    etablissementId: string; // C1
    scores: Record<Critere, number | null>; // de 0 à 1 ; null = donnée non renseignée (critère retiré de la moyenne)
    scoreTotal: number;      // avec les poids reçus ; le client le recalcule quand l'élève bouge les curseurs
    explication: {
      texte: string;
      source: "gabarit" | "llm" | "cache";
      faits: { champ: string; valeur: string; source: string }[]; // chaque chiffre cité, avec sa source
    };
  }[];                       // 50 au plus, triés par scoreTotal décroissant
  meta: { modele: string | null; dureeMs: number; version: 1 };
};
```
**Comportement**
- 400 si l'entrée est invalide (validation de schéma). Un résultat vide n'est jamais une erreur : on élargit automatiquement jusqu'à 5 résultats et on le signale dans `elargissements`.
- Délai visé : moins de 2 s sans LLM, moins de 8 s avec interprétation de `projet`.
- Sans LLM disponible, la route répond quand même : explications par gabarit, `viaLlm: false`.
- Jamais d'invention : toute formation, tout établissement et tout chiffre viennent de la base (C1, C2).

**Maquette** : `docs/equipe/reco/maquettes/reco-response.json` (T-REC-04, avant J0), déplacée dans `web/src/features/reco/mocks/` quand `web/` existera.

## Ce que reco attend de C1 et C2 (pour data)
Pour chaque formation : identifiant stable, `etablissement_id` (C1), intitulé, **niveau d'entrée** (post-bac ou master) et niveau de sortie, type de diplôme, durée, statut public/privé, alternance possible, **taux d'accès**, indicateurs d'insertion ou de réussite si disponibles, description texte (pour l'étiquetage et la v2 sémantique), source et licence. Les champs absents restent `null` : reco les affiche « non renseigné ».

## Points à trancher au point 0
1. Démo en local ou déploiement Vercel (Q-REC-01) : cela change la gestion de la clé LLM.
2. Mon Master dès J2 (Q-REC-04) : condition du parcours master.
3. Accueil → `/orientation` (Q-REC-06), et ajustement de l'étape 1 de `00-VISION.md`.
4. Où vit la liste de référence C3 : fichier JSON dans `web/src/features/reco/` (lu par le script de data), ou table chargée par une migration `*_reco_*`.
5. Correspondance exacte entre les niveaux ONISEP (domaine, sous-domaine, métier) et `dom.*` / `mat.*` / `met.*`, à vérifier avec data sur le vrai jeu.

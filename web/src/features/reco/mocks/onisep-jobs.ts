/**
 * Maquette de C3 v1.1 (métiers ONISEP) : quelques lignes au format des tables `tags` (level = 'job')
 * et `job_tags`, pour coder l'écran des métiers avant le chargement d'Idéo-Métiers par data (T-DAT-15).
 * Identifiants et rattachements FICTIFS (« maquette ») ; les sous-domaines `mat.*` sont, eux, réels.
 */

/** Un métier ONISEP et ses étiquettes (domaines et sous-domaines ONISEP de son indexation). */
export interface OnisepJob {
  /** `tags.id` : 'met.onisep-<numéro>' */
  id: string;
  /** Libellé ONISEP, affiché tel quel */
  label: string;
  /** `job_tags.tag_id` : 'dom.*' ou 'mat.*' */
  tagIds: string[];
}

export const MOCK_ONISEP_JOBS: readonly OnisepJob[] = [
  { id: "met.onisep-maquette-01", label: "Analyste financier / financière", tagIds: ["dom.banque-assurances-immobilier", "mat.finances", "mat.banque"] },
  { id: "met.onisep-maquette-02", label: "Actuaire", tagIds: ["dom.banque-assurances-immobilier", "mat.assurances", "mat.mathematiques"] },
  { id: "met.onisep-maquette-03", label: "Data scientist", tagIds: ["dom.informatique-internet", "mat.bases-de-donnees", "mat.mathematiques"] },
  { id: "met.onisep-maquette-04", label: "Statisticien / statisticienne", tagIds: ["dom.sciences", "mat.mathematiques"] },
  { id: "met.onisep-maquette-05", label: "Développeur / développeuse d'applications mobiles", tagIds: ["dom.informatique-internet", "mat.developpement-programmation-logiciel"] },
  { id: "met.onisep-maquette-06", label: "Monteur / monteuse audiovisuel", tagIds: ["dom.information-communication-audiovisuel", "mat.audiovisuel"] },
  { id: "met.onisep-maquette-07", label: "Infirmier / infirmière", tagIds: ["dom.sante-social-sport", "mat.paramedical"] },
  { id: "met.onisep-maquette-08", label: "Avocat / avocate", tagIds: ["dom.economie-droit-politique", "mat.droit-generalites", "mat.activite-judiciaire"] },
];

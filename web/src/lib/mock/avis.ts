/**
 * MAQUETTE C8 (avis agrégés, fictifs), en attendant <ReviewsSummary> et
 * <ReviewsList> exportés par "@/features/social". Même forme que la vue
 * `review_aggregates` : pas de ligne sous 3 avis.
 */

export type CritereAvis = "atmosphere" | "teaching" | "support" | "campus";

export const CRITERES_AVIS: { id: CritereAvis; nom: string; description: string }[] = [
  { id: "atmosphere", nom: "Ambiance et entraide", description: "Esprit de promo, intégration, vie associative." },
  { id: "teaching", nom: "Pédagogie et disponibilité des profs", description: "Clarté des cours, profs accessibles, projets concrets." },
  { id: "support", nom: "Accompagnement et administration", description: "Scolarité réactive, suivi, aide pour les stages." },
  { id: "campus", nom: "Organisation et cadre de vie", description: "Emplois du temps, locaux, accès, restauration." },
];

export type AvisAgreges = { reviewCount: number } & Record<CritereAvis, number>;

export type AvisDetail = { id: string; auteur: string; statut: string; commentaire: string; isDemo: true };

/** Par établissement ; absence de clé = moins de 3 avis. */
export const avisAgregesMaquette: Record<string, AvisAgreges> = {
  "uai-maquette-01": { reviewCount: 14, atmosphere: 4.4, teaching: 4.1, support: 3.6, campus: 3.9 },
  "uai-maquette-02": { reviewCount: 23, atmosphere: 3.8, teaching: 3.5, support: 2.9, campus: 3.3 },
  "uai-maquette-03": { reviewCount: 9, atmosphere: 4.6, teaching: 4.5, support: 4.2, campus: 3.4 },
  "uai-maquette-04": { reviewCount: 6, atmosphere: 4.0, teaching: 3.9, support: 4.3, campus: 4.4 },
};

/** Nombre d'avis quand il y en a moins de 3 (affiché « pas encore assez d'avis »). */
export const avisInsuffisantsMaquette: Record<string, number> = {
  "uai-maquette-11": 2,
  "uai-maquette-14": 1,
};

export const avisDetailMaquette: Record<string, AvisDetail[]> = {
  "uai-maquette-01": [
    { id: "a1", auteur: "lucie_sd", statut: "Étudiante vérifiée · BUT Science des données · 2e année", commentaire: "Beaucoup de projets en groupe dès la 1re année. Les profs de stats répondent vite, même en dehors des cours.", isDemo: true },
    { id: "a2", auteur: "mathis.mmi", statut: "Étudiant vérifié · BUT MMI · 3e année", commentaire: "Super ambiance. L'emploi du temps change parfois la veille, il faut s'y faire.", isDemo: true },
  ],
  "uai-maquette-02": [
    { id: "a3", auteur: "ines_miashs", statut: "Étudiante vérifiée · Licence MIASHS · L2", commentaire: "Bonne formation, mais la scolarité met des semaines à répondre. Le tutorat de L1 aide beaucoup.", isDemo: true },
  ],
};

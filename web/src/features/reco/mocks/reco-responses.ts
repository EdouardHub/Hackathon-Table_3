/**
 * Maquette du contrat C5 (T-REC-04) : fausses données au format exact de `POST /api/reco`.
 * TOUT EST FICTIF : établissements, identifiants, taux d'accès. `meta.isMock = true`,
 * et l'interface doit l'indiquer. Les vraies données viendront de C1/C2 (data).
 * Les identifiants suivent le format proposé par data (`psup-…`, `mm-…`, `uai-…`).
 */
import { rankResults, weightsForFormat } from "../scoring";
import type { RecoRequest, RecoResponse, RecoResult } from "../types";

export type MockProfileKey = "highSchoolData" | "highSchoolFilm" | "masterEnsai";

type MockResult = Omit<RecoResult, "totalScore">;

const MOCK_SOURCE = "Parcoursup (valeur fictive de maquette)";
const MOCK_SOURCE_MASTER = "Mon Master (valeur fictive de maquette)";

function buildMockResponse(
  request: RecoRequest,
  base: Pick<RecoResponse, "interpretedProfile" | "relaxations">,
  results: MockResult[],
): RecoResponse {
  const weights = weightsForFormat(request.profile.format);
  return {
    ...base,
    weights,
    results: rankResults(results, weights),
    meta: { model: null, durationMs: 0, version: 1, isMock: true },
  };
}

export const MOCK_RECO_REQUESTS: Record<MockProfileKey, RecoRequest> = {
  highSchoolData: {
    track: "post_bac",
    profile: {
      currentLevel: "terminale",
      bacType: "general",
      specialties: ["spe.maths", "spe.nsi"],
      favoriteSubjects: ["mat.mathematiques", "mat.statistiques", "mat.informatique"],
      interestDomains: ["dom.numerique", "dom.sciences"],
      format: { duration: "long", apprenticeship: "any", sector: "public" },
    },
    project: "J'aime les maths et je voudrais travailler dans la data.",
  },
  highSchoolFilm: {
    track: "post_bac",
    profile: {
      currentLevel: "terminale",
      bacType: "general",
      specialties: ["spe.arts", "spe.hlp"],
      favoriteSubjects: ["mat.arts-plastiques", "mat.cinema-audiovisuel", "mat.lettres"],
      interestDomains: ["dom.arts-design", "dom.communication-medias"],
      format: { duration: "short", apprenticeship: "yes", sector: "any" },
    },
    project: "J'aime filmer et monter des vidéos, je voudrais travailler dans le cinéma.",
  },
  masterEnsai: {
    track: "master",
    profile: {
      currentLevel: "bac_plus_4",
      currentProgram: "Diplôme d'ingénieur ENSAI, 2e année",
      disciplines: ["dom.sciences", "mat.statistiques"],
      specialization: ["mat.statistiques", "mat.informatique"],
      targetJobs: ["met.data-ia", "met.finance-actuariat"],
      orientation: "professional",
      format: { duration: "any", apprenticeship: "yes", sector: "any" },
    },
    project: "Je veux devenir data scientist dans la finance, idéalement en alternance.",
  },
};

const highSchoolData = buildMockResponse(
  MOCK_RECO_REQUESTS.highSchoolData,
  {
    interpretedProfile: {
      domains: ["dom.numerique", "dom.sciences"],
      subjects: ["mat.mathematiques", "mat.statistiques", "mat.informatique"],
      jobs: ["met.data-ia"],
      viaLlm: true,
    },
    relaxations: [],
  },
  [
    {
      programId: "psup-maquette-01",
      institutionId: "uai-maquette-01",
      summary: {
        programName: "BUT Science des données",
        institutionName: "IUT de Port-Exemple",
        city: "Port-Exemple",
        degreeType: "but",
        durationYears: 3,
        admissionPlatform: "parcoursup",
      },
      scores: { fit: 0.92, selectivity: 0.55, success: null, sector: 1, apprenticeship: null, duration: 0.6 },
      explanation: {
        text: "Forme directement aux métiers de la data, avec beaucoup de statistiques et d'informatique, tes matières préférées. Établissement public.",
        source: "template",
        facts: [
          { field: "access_rate", value: "45 %", source: MOCK_SOURCE },
          { field: "sector", value: "public", source: MOCK_SOURCE },
          { field: "duration_years", value: "3 ans", source: MOCK_SOURCE },
        ],
      },
    },
    {
      programId: "psup-maquette-02",
      institutionId: "uai-maquette-02",
      summary: {
        programName: "Licence MIASHS (mathématiques et informatique appliquées aux sciences humaines et sociales)",
        institutionName: "Université de Ville-Exemple",
        city: "Ville-Exemple",
        degreeType: "licence",
        durationYears: 3,
        admissionPlatform: "parcoursup",
      },
      scores: { fit: 0.85, selectivity: 0.3, success: null, sector: 1, apprenticeship: null, duration: 0.6 },
      explanation: {
        text: "Mathématiques et informatique appliquées, une bonne porte d'entrée vers un master en science des données. Peu sélective.",
        source: "template",
        facts: [{ field: "access_rate", value: "70 %", source: MOCK_SOURCE }],
      },
    },
    {
      programId: "psup-maquette-03",
      institutionId: "uai-maquette-03",
      summary: {
        programName: "CPGE MPSI (mathématiques, physique et sciences de l'ingénieur)",
        institutionName: "Lycée Exemple-Centre",
        city: "Ville-Exemple",
        degreeType: "cpge",
        durationYears: 2,
        admissionPlatform: "parcoursup",
      },
      scores: { fit: 0.7, selectivity: 0.8, success: null, sector: 1, apprenticeship: null, duration: 0.4 },
      explanation: {
        text: "Très sélective et centrée sur les mathématiques ; prépare aux concours des écoles d'ingénieurs, dont certaines spécialisées en statistique.",
        source: "template",
        facts: [{ field: "access_rate", value: "20 %", source: MOCK_SOURCE }],
      },
    },
    {
      programId: "psup-maquette-04",
      institutionId: "uai-maquette-04",
      summary: {
        programName: "Cycle ingénieur post-bac, parcours data",
        institutionName: "École d'ingénieurs Exemple",
        city: "Ville-Exemple",
        degreeType: "engineering_degree",
        durationYears: 5,
        admissionPlatform: "parcoursup",
      },
      scores: { fit: 0.88, selectivity: 0.7, success: null, sector: 0, apprenticeship: null, duration: 1 },
      explanation: {
        text: "Parcours data complet en 5 ans, sélectif. Établissement privé, alors que tu préfères le public.",
        source: "template",
        facts: [
          { field: "access_rate", value: "30 %", source: MOCK_SOURCE },
          { field: "sector", value: "privé", source: MOCK_SOURCE },
        ],
      },
    },
    {
      programId: "psup-maquette-05",
      institutionId: "uai-maquette-02",
      summary: {
        programName: "Licence Mathématiques",
        institutionName: "Université de Ville-Exemple",
        city: "Ville-Exemple",
        degreeType: "licence",
        durationYears: 3,
        admissionPlatform: "parcoursup",
      },
      scores: { fit: 0.75, selectivity: 0.2, success: null, sector: 1, apprenticeship: null, duration: 0.6 },
      explanation: {
        text: "Mathématiques fondamentales, avec des options de statistique en 3e année.",
        source: "template",
        facts: [{ field: "access_rate", value: "80 %", source: MOCK_SOURCE }],
      },
    },
  ],
);

const highSchoolFilm = buildMockResponse(
  MOCK_RECO_REQUESTS.highSchoolFilm,
  {
    interpretedProfile: {
      domains: ["dom.arts-design", "dom.communication-medias"],
      subjects: ["mat.cinema-audiovisuel", "mat.arts-plastiques"],
      jobs: ["met.audiovisuel-cinema"],
      viaLlm: true,
    },
    relaxations: [],
  },
  [
    {
      programId: "psup-maquette-11",
      institutionId: "uai-maquette-11",
      summary: {
        programName: "BTS Métiers de l'audiovisuel, option montage et post-production",
        institutionName: "Lycée Exemple-des-Arts",
        city: "Ville-Exemple",
        degreeType: "bts",
        durationYears: 2,
        admissionPlatform: "parcoursup",
      },
      scores: { fit: 0.95, selectivity: 0.8, success: null, sector: null, apprenticeship: 1, duration: 1 },
      explanation: {
        text: "Formation courte et très ciblée sur le montage, possible en alternance. Très sélective.",
        source: "template",
        facts: [
          { field: "access_rate", value: "20 %", source: MOCK_SOURCE },
          { field: "apprenticeship", value: "oui", source: MOCK_SOURCE },
        ],
      },
    },
    {
      programId: "psup-maquette-12",
      institutionId: "uai-maquette-01",
      summary: {
        programName: "BUT Métiers du multimédia et de l'internet (MMI)",
        institutionName: "IUT de Port-Exemple",
        city: "Port-Exemple",
        degreeType: "but",
        durationYears: 3,
        admissionPlatform: "parcoursup",
      },
      scores: { fit: 0.75, selectivity: 0.65, success: null, sector: null, apprenticeship: 1, duration: 0.6 },
      explanation: {
        text: "Vidéo, design et web : plus large que l'audiovisuel seul, avec de l'alternance en 2e et 3e année.",
        source: "template",
        facts: [{ field: "access_rate", value: "35 %", source: MOCK_SOURCE }],
      },
    },
    {
      programId: "psup-maquette-13",
      institutionId: "uai-maquette-02",
      summary: {
        programName: "Licence Cinéma et audiovisuel",
        institutionName: "Université de Ville-Exemple",
        city: "Ville-Exemple",
        degreeType: "licence",
        durationYears: 3,
        admissionPlatform: "parcoursup",
      },
      scores: { fit: 0.85, selectivity: 0.4, success: null, sector: null, apprenticeship: 0, duration: 0.6 },
      explanation: {
        text: "Analyse de films et pratique de la réalisation ; pas d'alternance.",
        source: "template",
        facts: [{ field: "access_rate", value: "60 %", source: MOCK_SOURCE }],
      },
    },
    {
      programId: "onisep-maquette-14",
      institutionId: "uai-maquette-14",
      summary: {
        programName: "Bachelor Réalisation et montage",
        institutionName: "École privée de cinéma Exemple",
        city: "Ville-Exemple",
        degreeType: "school_degree",
        durationYears: 3,
        admissionPlatform: "direct",
      },
      scores: { fit: 0.9, selectivity: null, success: null, sector: null, apprenticeship: null, duration: 0.6 },
      explanation: {
        text: "Formation hors Parcoursup : candidature directe auprès de l'école. Taux d'accès et alternance non renseignés.",
        source: "template",
        facts: [{ field: "admission_platform", value: "candidature directe", source: "ONISEP (valeur fictive de maquette)" }],
      },
    },
  ],
);

const masterEnsai = buildMockResponse(
  MOCK_RECO_REQUESTS.masterEnsai,
  {
    interpretedProfile: {
      domains: ["dom.sciences", "dom.numerique"],
      subjects: ["mat.statistiques", "mat.informatique"],
      jobs: ["met.data-ia", "met.finance-actuariat"],
      viaLlm: true,
    },
    relaxations: [
      {
        criterion: "apprenticeship",
        message: "Alternance élargie : seules 2 formations correspondantes proposent l'apprentissage, d'autres sont affichées.",
      },
    ],
  },
  [
    {
      programId: "mm-maquette-21",
      institutionId: "uai-maquette-02",
      summary: {
        programName: "Master Mathématiques appliquées, statistique, parcours science des données",
        institutionName: "Université de Ville-Exemple",
        city: "Ville-Exemple",
        degreeType: "master",
        durationYears: 2,
        admissionPlatform: "monmaster",
      },
      scores: { fit: 0.9, selectivity: 0.88, success: null, sector: null, apprenticeship: 1, duration: null },
      explanation: {
        text: "Statistique et apprentissage automatique, en alternance. Très sélectif.",
        source: "template",
        facts: [{ field: "access_rate", value: "12 %", source: MOCK_SOURCE_MASTER }],
      },
    },
    {
      programId: "mm-maquette-22",
      institutionId: "uai-maquette-22",
      summary: {
        programName: "Master Actuariat",
        institutionName: "Université de Port-Exemple",
        city: "Port-Exemple",
        degreeType: "master",
        durationYears: 2,
        admissionPlatform: "monmaster",
      },
      scores: { fit: 0.85, selectivity: 0.91, success: null, sector: null, apprenticeship: 1, duration: null },
      explanation: {
        text: "Le lien le plus direct avec la finance et l'assurance, en alternance. Très sélectif.",
        source: "template",
        facts: [{ field: "access_rate", value: "9 %", source: MOCK_SOURCE_MASTER }],
      },
    },
    {
      programId: "mm-maquette-23",
      institutionId: "uai-maquette-02",
      summary: {
        programName: "Master Économétrie, statistiques",
        institutionName: "Université de Ville-Exemple",
        city: "Ville-Exemple",
        degreeType: "master",
        durationYears: 2,
        admissionPlatform: "monmaster",
      },
      scores: { fit: 0.8, selectivity: 0.75, success: null, sector: null, apprenticeship: 0, duration: null },
      explanation: {
        text: "Économétrie et statistique appliquées ; pas d'alternance (affiché après élargissement).",
        source: "template",
        facts: [{ field: "access_rate", value: "25 %", source: MOCK_SOURCE_MASTER }],
      },
    },
    {
      programId: "onisep-maquette-24",
      institutionId: "uai-maquette-24",
      summary: {
        programName: "Mastère spécialisé Big data",
        institutionName: "École de commerce Exemple",
        city: "Ville-Exemple",
        degreeType: "rncp_title",
        durationYears: 1,
        admissionPlatform: "direct",
      },
      scores: { fit: 0.7, selectivity: null, success: null, sector: null, apprenticeship: null, duration: null },
      explanation: {
        text: "Formation d'un an après un bac+5 ou un M1, sur candidature directe. Taux d'accès non renseigné.",
        source: "template",
        facts: [{ field: "admission_platform", value: "candidature directe", source: "ONISEP (valeur fictive de maquette)" }],
      },
    },
  ],
);

export const MOCK_RECO_RESPONSES: Record<MockProfileKey, RecoResponse> = {
  highSchoolData,
  highSchoolFilm,
  masterEnsai,
};

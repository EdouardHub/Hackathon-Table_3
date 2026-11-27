/**
 * Sources des données de data (colonnes `source` et `license` de C1/C2),
 * avec le nom et la licence à afficher. L'attribution est obligatoire :
 * ODbL pour l'Onisep, Licence Ouverte (Etalab) pour Parcoursup et le ministère.
 */
export type SourceAffichee = { nom: string; url?: string; licence: string; urlLicence?: string };

const LICENCE_OUVERTE = { licence: "Licence Ouverte 2.0", urlLicence: "https://www.etalab.gouv.fr/licence-ouverte-open-licence/" };

const SOURCES: Record<string, SourceAffichee> = {
  onisep: {
    nom: "Onisep",
    url: "https://www.onisep.fr",
    licence: "ODbL 1.0",
    urlLicence: "https://opendatacommons.org/licenses/odbl/1-0/",
  },
  parcoursup: { nom: "Parcoursup", url: "https://data.enseignementsup-recherche.gouv.fr", ...LICENCE_OUVERTE },
  mesr: {
    nom: "Ministère de l'Enseignement supérieur et de la Recherche",
    url: "https://data.enseignementsup-recherche.gouv.fr",
    ...LICENCE_OUVERTE,
  },
  monmaster: { nom: "Mon Master", url: "https://data.enseignementsup-recherche.gouv.fr", ...LICENCE_OUVERTE },
  insersup: {
    nom: "InserSup (ministère de l'Enseignement supérieur)",
    url: "https://data.enseignementsup-recherche.gouv.fr",
    ...LICENCE_OUVERTE,
  },
  ror: { nom: "ROR (Research Organization Registry)", url: "https://ror.org", licence: "CC0 1.0", urlLicence: "https://creativecommons.org/publicdomain/zero/1.0/" },
};

/** « parcoursup-2025+mesr » → [Parcoursup 2025, Ministère…] ; source inconnue : affichée telle quelle avec sa licence. */
export function sourcesAffichees(source: string, license: string): SourceAffichee[] {
  return source.split("+").map((brute) => {
    const [cle, annee] = brute.trim().split("-");
    const connue = SOURCES[cle];
    if (!connue) return { nom: brute, licence: license };
    return annee && /^\d{4}$/.test(annee) ? { ...connue, nom: `${connue.nom} ${annee}` } : connue;
  });
}

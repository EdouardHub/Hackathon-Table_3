import { enregistrerCursus } from "../actions";
import { GROUPES_NIVEAUX, anneesDePromo, formationsPourCursus, mesCursus, type FormationCursus } from "../lib/cursus";
import { textesSocial } from "../textes";
import { CursusPanel, type GroupeFormations } from "./cursus-panel";

const textes = textesSocial.cursus;
const ORDRE = Object.keys(textes.groupes);

/** Formations rangées par type de diplôme (licences, masters…), la composante entre parenthèses. */
function grouper(formations: FormationCursus[]): GroupeFormations[] {
  const groupes = new Map<string, GroupeFormations>();
  for (const f of formations) {
    const libelle = textes.groupes[f.degreeType] ?? textes.autres;
    const groupe = groupes.get(libelle) ?? { libelle, formations: [] };
    groupe.formations.push({ id: f.id, nom: f.composante ? `${f.name} (${f.composante})` : f.name });
    groupes.set(libelle, groupe);
  }
  const rang = (libelle: string) => {
    const i = ORDRE.findIndex((cle) => textes.groupes[cle] === libelle);
    return i === -1 ? ORDRE.length : i;
  };
  return [...groupes.values()].sort((a, b) => rang(a.libelle) - rang(b.libelle));
}

/** Section « Mon cursus » de /profil, une par établissement où l'utilisateur est vérifié. */
export async function MonCursus() {
  const cursus = await mesCursus();
  if (cursus.length === 0) return <p className="text-base text-muted-foreground">{textes.nonVerifie}</p>;

  const annees = anneesDePromo();
  const listes = await Promise.all(cursus.map((c) => formationsPourCursus(c.institutionId)));
  return (
    <>
      {cursus.map((c, i) => (
        <CursusPanel
          key={c.affiliationId}
          action={enregistrerCursus.bind(null, c.affiliationId)}
          etablissement={c.institutionName}
          abreviation={c.institutionShortName}
          groupes={grouper(listes[i])}
          niveaux={GROUPES_NIVEAUX}
          annees={annees}
          valeurs={c}
        />
      ))}
    </>
  );
}

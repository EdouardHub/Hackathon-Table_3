import { enregistrerChiffres, enregistrerCursus } from "../actions";
import { mesFormationsPrecedentes } from "../lib/anciens";
import { CHIFFRES_PAR_TYPE, decrireFormations, mesChiffres } from "../lib/chiffres";
import { GROUPES_NIVEAUX, anneesDePromo, formationsPourCursus, mesCursus, type FormationCursus } from "../lib/cursus";
import { textesSocial } from "../textes";
import { intituleComplet } from "@/lib/data/intitules";
import { CursusPanel, type GroupeFormations } from "./cursus-panel";
import { ChiffresFormation } from "./chiffres-formation";
import { FormationsPrecedentes } from "./formations-precedentes";

const textes = textesSocial.cursus;
const ORDRE = Object.keys(textes.groupes);

/** Formations rangées par type de diplôme (licences, masters…), la composante entre parenthèses. */
function grouper(formations: FormationCursus[]): GroupeFormations[] {
  const groupes = new Map<string, GroupeFormations>();
  for (const f of formations) {
    const libelle = textes.groupes[f.degreeType] ?? textes.autres;
    const groupe = groupes.get(libelle) ?? { libelle, formations: [] };
    groupe.formations.push({ id: f.id, nom: f.composante ? `${intituleComplet(f.name)} (${f.composante})` : intituleComplet(f.name) });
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
  const anneesDeSortie = Array.from({ length: 12 }, (_, i) => new Date().getFullYear() - i);
  const [listes, precedentes, reponses] = await Promise.all([
    Promise.all(cursus.map((c) => formationsPourCursus(c.institutionId))),
    mesFormationsPrecedentes(),
    mesChiffres(),
  ]);
  // Chiffres (D-SOC-09) : sur la formation actuelle déclarée et sur chaque formation précédente.
  const aDecrire = cursus.flatMap((c) => [
    ...(c.programId ? [c.programId] : []),
    ...(precedentes.get(c.affiliationId) ?? []).map((p) => p.programId),
  ]);
  const formations = await decrireFormations(aDecrire);
  const blocChiffres = (programId: string) => {
    const f = formations.get(programId);
    if (!f) return null;
    return (
      <ChiffresFormation
        key={programId}
        action={enregistrerChiffres.bind(null, programId)}
        formation={`${f.nom} · ${f.etablissement}`}
        questions={CHIFFRES_PAR_TYPE[f.type]}
        valeurs={reponses.get(programId) ?? {}}
      />
    );
  };
  return (
    <>
      {cursus.map((c, i) => (
        <div key={c.affiliationId} className="flex flex-col gap-4">
          <CursusPanel
            action={enregistrerCursus.bind(null, c.affiliationId)}
            etablissement={c.institutionName}
            abreviation={c.institutionShortName}
            groupes={grouper(listes[i])}
            niveaux={GROUPES_NIVEAUX}
            annees={annees}
            valeurs={c}
          />
          {c.programId && blocChiffres(c.programId)}
          {/* Formation précédente : « Où vont les anciens » (D-SOC-09). */}
          <FormationsPrecedentes
            affiliationId={c.affiliationId}
            etablissement={c.institutionShortName ?? c.institutionName}
            precedentes={precedentes.get(c.affiliationId) ?? []}
            annees={anneesDeSortie}
          />
          {(precedentes.get(c.affiliationId) ?? []).map((p) => blocChiffres(p.programId))}
        </div>
      ))}
    </>
  );
}

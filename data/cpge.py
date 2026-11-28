"""Classes de prépa de chaque lycée, dont les classes étoilées (T-DAT-27, proposition « résultats utiles »).

Source : « Effectifs d'étudiants inscrits en classes préparatoires aux grandes écoles », jeu
fr-esr-effectifs-d-etudiants-inscrits-en-classes-preparatoires-aux-grandes-ecole du ministère (Licence Ouverte v2.0),
année 2025-2026. Une ligne par lycée (UAI), classe (« MP * (MATHEMATIQUE ET PHYSIQUE) »), année d'études et sexe ;
on additionne les sexes.

Sortie : une ligne par lycée de notre base × classe × année d'études, avec l'effectif et un drapeau « étoilée ».
Ce que la fiche d'une prépa peut dire : « En 2e année dans ce lycée : MP* (121 élèves), PC* (124), MP (39) ».
Rien n'est chargé dans la base tant que reco et front n'ont pas validé le format (contrat C1 ou C2).

Usage : python3 data/cpge.py   (écrit data/cache/referentiel/cpge_classes.csv et l'exemple de data/sorties/)
"""

import csv
import re
from collections import defaultdict

from commun import AUJOURDHUI, CACHE, LICENCE_ETALAB, RACINE, export_mesr

JEU_CPGE = "fr-esr-effectifs-d-etudiants-inscrits-en-classes-preparatoires-aux-grandes-ecole"
ANNEE = "2025-2026"
SOURCE = "mesr-cpge-2025-2026"

# Lycées de l'exemple : Louis-le-Grand (étoilées, internat), Pierre de Fermat (Toulouse, internat), Blaise Pascal
# (Orsay, sans internat sur Parcoursup).
EXEMPLE = {"uai-0750655e", "uai-0310036w", "uai-0910626l"}


def code_classe(specialite: str) -> str:
    """« MP * (MATHEMATIQUE ET PHYSIQUE) » → « MP* » ; une classe sans sigle garde son libellé du ministère."""
    m = re.match(r"^([A-Z0-9 /-]+?)\s*(\*)?\s*\(", specialite)
    return f"{m.group(1).strip()}{m.group(2) or ''}" if m else specialite.strip()


def classes(etablissements: set[str]) -> list[dict]:
    lignes = export_mesr(JEU_CPGE, ["uai", "specialite", "degre_d_etudes", "nombre_d_eleves"], "cpge-2025-2026",
                         where=f"annee_scolaire='{ANNEE}'")
    effectifs: dict[tuple, int] = defaultdict(int)
    for r in lignes:
        iid = f"uai-{(r.get('uai') or '').lower()}"
        if iid in etablissements and r.get("specialite"):
            effectifs[(iid, r["specialite"].strip(), int(r["degre_d_etudes"]))] += int(r.get("nombre_d_eleves") or 0)
    return [
        {
            "institution_id": iid,
            "class_code": code_classe(spe),
            "class_label": spe,
            "year_of_study": annee,
            "is_star": "*" in spe,
            "students": n,
            "school_year": ANNEE,
            "source": SOURCE,
            "license": LICENCE_ETALAB,
            "imported_at": AUJOURDHUI,
        }
        for (iid, spe, annee), n in sorted(effectifs.items())
    ]


def ecrire(chemin, lignes: list[dict]) -> None:
    with open(chemin, "w", newline="", encoding="utf-8") as f:
        w = csv.DictWriter(f, fieldnames=list(lignes[0]), lineterminator="\n")
        w.writeheader()
        w.writerows({k: (str(v).lower() if isinstance(v, bool) else v) for k, v in l.items()} for l in lignes)


def main() -> None:
    dossier = CACHE / "referentiel"
    with open(dossier / "institutions.csv", encoding="utf-8") as f:
        institutions = {r["id"]: r["name"] for r in csv.DictReader(f)}
    with open(dossier / "programs.csv", encoding="utf-8") as f:
        lycees_prepa = {r["institution_id"] for r in csv.DictReader(f) if r["degree_type"] == "cpge"}

    lignes = classes(set(institutions))
    ecrire(dossier / "cpge_classes.csv", lignes)

    avec = {l["institution_id"] for l in lignes}
    etoiles = {l["institution_id"] for l in lignes if l["is_star"]}
    print(f"Classes de prépa {ANNEE} : {len(lignes)} lignes, {len(avec)} lycées ; "
          f"{len(lycees_prepa & avec)}/{len(lycees_prepa)} lycées à prépa de la base reliés, "
          f"{len(lycees_prepa & etoiles)} avec une classe étoilée")

    exemple = EXEMPLE
    ecrire(RACINE / "data" / "sorties" / "cpge_classes_exemple.csv", [l for l in lignes if l["institution_id"] in exemple])


if __name__ == "__main__":
    main()

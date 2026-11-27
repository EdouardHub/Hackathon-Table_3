"""Référentiel France entière (T-DAT-07) : toutes les formations Parcoursup 2025 et leurs établissements.

Les CSV produits (plusieurs Mo) vont dans data/cache/referentiel/, non versionné.
Chargement :  uv run --project data data/load.py data/cache/referentiel

Lancer depuis la racine du dépôt :  python3 data/referentiel.py
"""

from commun import CACHE, CHAMPS_PSUP, JEU_PARCOURSUP, construire, ecrire, export_mesr, liste_ministere

if __name__ == "__main__":
    formations = export_mesr(JEU_PARCOURSUP, CHAMPS_PSUP, "psup-france")
    tables = construire(formations, tout_le_ministere=True)
    ecrire(CACHE / "referentiel", tables)

    # Couverture de la liste du ministère : établissements présents, et ceux qui ont déjà des formations.
    presents = {i["id"] for i in tables["institutions"]}
    avec_formations = {p["institution_id"] for p in tables["programs"]}
    # Une fiche du ministère peut avoir plusieurs UAI : elle est couverte si l'une d'elles l'est.
    ministere = [{f"uai-{u.lower()}" for u in r["uais"]} for r in liste_ministere().values()]
    n = len(ministere)
    p = sum(bool(ids & presents) for ids in ministere)
    f = sum(bool(ids & avec_formations) for ids in ministere)
    print(f"Liste du ministère : {p}/{n} établissements présents ({100 * p / n:.0f} %), "
          f"{f}/{n} avec des formations ({100 * f / n:.0f} %)")

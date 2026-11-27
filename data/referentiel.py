"""Référentiel France entière (T-DAT-07, T-DAT-08) : Parcoursup 2025 + Mon Master 2026 + liste du ministère + ONISEP.

Sorties :
  data/cache/referentiel/  tables C1, C2, C4 complètes (plusieurs Mo, non versionnées) et liens
                           formation → étiquette (program_tags_brouillon.csv) ;
  data/sorties/            petits fichiers versionnés : brouillon de la taxonomie C3 pour reco
                           (tags_brouillon.csv) et couverture par domaine (couverture_domaines.csv).
Chargement :  uv run --project data data/load.py data/cache/referentiel

Lancer depuis la racine du dépôt :  python3 data/referentiel.py
"""

from commun import (CACHE, CHAMPS_PSUP, JEU_PARCOURSUP, RACINE, construire, ecrire, export_mesr,
                    liste_ministere)
from monmaster import ajouter as ajouter_masters
from onisep import enrichir

TABLES_C1_C2_C4 = ["institutions", "institution_identifiers", "programs", "institution_email_domains"]

if __name__ == "__main__":
    formations = export_mesr(JEU_PARCOURSUP, CHAMPS_PSUP, "psup-france")
    tables = enrichir(ajouter_masters(construire(formations, tout_le_ministere=True)))

    ecrire(CACHE / "referentiel", {n: tables[n] for n in TABLES_C1_C2_C4 + ["program_tags_brouillon"]})
    ecrire(RACINE / "data" / "sorties", {n: tables[n] for n in ["tags_brouillon", "couverture_domaines"]})

    s = tables["_stats"][0]
    print(f"Parcoursup ↔ ONISEP : {s['psup_relies']}/{s['psup_total']} formations Parcoursup reliées "
          f"({100 * s['psup_relies'] / s['psup_total']:.0f} %) ; {s['onisep_ajoutees']} formations ONISEP ajoutées "
          f"(sur {s['actions_perimetre']} du périmètre post-bac hors masters)")
    print(f"Mon Master ↔ ONISEP : {s['mm_relies']}/{s['mm_total']} masters reliés à une fiche ONISEP "
          f"({100 * s['mm_relies'] / max(1, s['mm_total']):.0f} %)")

    # Couverture de la liste du ministère : établissements présents, et ceux qui ont déjà des formations.
    presents = {i["id"] for i in tables["institutions"]}
    avec_formations = {p["institution_id"] for p in tables["programs"]}
    ministere = [{f"uai-{u.lower()}" for u in r["uais"]} for r in liste_ministere().values()]
    n = len(ministere)
    p = sum(bool(ids & presents) for ids in ministere)
    f = sum(bool(ids & avec_formations) for ids in ministere)
    print(f"Liste du ministère : {p}/{n} établissements présents ({100 * p / n:.0f} %), "
          f"{f}/{n} avec des formations ({100 * f / n:.0f} %)")

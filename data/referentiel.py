"""Référentiel France entière (T-DAT-07, T-DAT-08, T-DAT-13) : Parcoursup 2025 + Mon Master 2026 + liste du ministère
+ ONISEP + InserSup.

Sorties :
  data/cache/referentiel/  tables C1, C2 (dont program_outcomes : insertion), C3 (tags, program_tags) et C4,
                           complètes (plusieurs Mo, non versionnées) ;
  data/sorties/            petits fichiers versionnés : étiquettes C3 (tags.csv, à relire par reco)
                           et couverture par domaine (couverture_domaines.csv).
Chargement :  uv run --project data data/load.py data/cache/referentiel

Lancer depuis la racine du dépôt :  python3 data/referentiel.py
"""

import csv

from commun import (CACHE, CHAMPS_PSUP, JEU_PARCOURSUP, RACINE, construire, ecrire, export_mesr,
                    liste_ministere)
from domaines_etudiants import ajouter as ajouter_domaines_etudiants
from filtres import ajouter as ajouter_filtres
from insersup import ajouter as ajouter_insertion
from medias import ajouter as ajouter_medias
from monmaster import ajouter as ajouter_masters
from onisep import enrichir

# Étiquettes C3 choisies par le LLM de reco pour les formations sans étiquette ONISEP (T-REC-09, Q-REC-05) :
# relues à chaque construction. Reco relance son script pour les mettre à jour (data/enrichissement/README.md).
LIENS_LLM = RACINE / "data" / "enrichissement" / "program_tags_llm.csv"


def ajouter_liens_llm(tables: dict) -> dict:
    """Ajoute les liens du LLM (source « llm:… », poids 0,6) d'une formation qui existe encore, vers une étiquette
    connue, sans écraser un lien déjà posé par l'ONISEP ou à la main."""
    if not LIENS_LLM.exists():
        tables["_liens_llm"] = (0, 0)
        return tables
    programmes = {p["id"] for p in tables["programs"]}
    etiquettes = {t["id"] for t in tables["tags"]}
    deja = {(l["program_id"], l["tag_id"]) for l in tables["program_tags"]}
    lignes = list(csv.DictReader(LIENS_LLM.open(encoding="utf-8")))
    ajout = [{"program_id": r["program_id"], "tag_id": r["tag_id"], "weight": float(r["weight"]), "source": r["source"]}
             for r in lignes
             if r["program_id"] in programmes and r["tag_id"] in etiquettes and (r["program_id"], r["tag_id"]) not in deja]
    tables["program_tags"] = sorted(tables["program_tags"] + ajout, key=lambda l: (l["program_id"], l["tag_id"]))
    tables["_liens_llm"] = (len(ajout), len({l["program_id"] for l in ajout}))
    return tables


TABLES_CHARGEES = ["institutions", "institution_identifiers", "programs", "institution_email_domains",
                   "tags", "program_tags", "job_tags", "program_outcomes", "institution_media"]

if __name__ == "__main__":
    # Clé de cache changée quand CHAMPS_PSUP change (v1.3 : profil des admis), pour retélécharger.
    formations = export_mesr(JEU_PARCOURSUP, CHAMPS_PSUP, "psup-france-v13b")
    tables = ajouter_filtres(ajouter_liens_llm(ajouter_medias(ajouter_insertion(ajouter_domaines_etudiants(
        enrichir(ajouter_masters(construire(formations, tout_le_ministere=True))))))))

    ecrire(CACHE / "referentiel", {n: tables[n] for n in TABLES_CHARGEES})
    ecrire(RACINE / "data" / "sorties", {n: tables[n] for n in ["tags", "couverture_domaines", "domaines_etudiants"]})

    n_llm, f_llm = tables["_liens_llm"]
    print(f"Étiquettes du LLM de reco (data/enrichissement/) : {n_llm} liens pour {f_llm} formations"
          + ("" if LIENS_LLM.exists() else " (fichier absent)"))
    de = tables["_domaines_etudiants_stats"][0]
    print(f"Domaines étudiants (DNS, audience = 'students') : {len(tables['domaines_etudiants'])} domaines ; "
          + ", ".join(f"{k} {e}/{n}" for k, (n, e) in de["par_type"].items())
          + f" ; {len(de['jokers'])} domaines « joker » écartés ({', '.join(de['jokers'])})")

    s = tables["_stats"][0]
    print(f"Parcoursup ↔ ONISEP : {s['psup_relies']}/{s['psup_total']} formations Parcoursup reliées "
          f"({100 * s['psup_relies'] / s['psup_total']:.0f} %) ; {s['onisep_ajoutees']} formations ONISEP ajoutées "
          f"(sur {s['actions_perimetre']} du périmètre post-bac hors masters)")
    from onisep import M2_DIRECTS_ACTIFS
    print(f"M2 à entrée directe (masters ONISEP d'1 an, T-DAT-20) : {s['m2_directs']} ajoutés sur {s['m2_candidats']}"
          + (" (les autres sont déjà reliés à un master de Mon Master)" if M2_DIRECTS_ACTIFS else " : désactivés (M2_DIRECTS_ACTIFS, Q-DAT-08)"))
    print("Étiquettes corrigées à la main (par mention) : "
          + (", ".join(f"{m} ({n} formations)" for m, n in s["corrections_mentions"].items()) or "aucune"))
    print(f"Mon Master ↔ ONISEP : {s['mm_relies']}/{s['mm_total']} masters reliés à une fiche ONISEP "
          f"({100 * s['mm_relies'] / max(1, s['mm_total']):.0f} %)")
    avec_insertion = {o["program_id"] for o in tables["program_outcomes"] if o["months_after"] == 18}
    print(f"Insertion (InserSup) : {len(avec_insertion)}/{s['mm_total']} masters avec un taux d'emploi à 18 mois "
          f"({100 * len(avec_insertion) / max(1, s['mm_total']):.0f} %)")

    medias = tables["institution_media"]
    propres = {m["institution_id"] for m in medias if m["kind"] == "logo" and not m["inherited_from"]}
    herites = {m["institution_id"] for m in medias if m["kind"] == "logo" and m["inherited_from"]}
    photos = {m["institution_id"] for m in medias if m["kind"] == "photo"}
    print(f"Logos et photos (Wikidata + Commons) : {tables['_medias_stats'][0]['elements']} établissements reliés à Wikidata ; "
          f"logo : {len(propres)} (+ {len(herites)} hérités de la maison mère) ; photo : {len(photos)}")

    # Couverture de la liste du ministère : établissements présents, et ceux qui ont déjà des formations.
    presents = {i["id"] for i in tables["institutions"]}
    avec_formations = {p["institution_id"] for p in tables["programs"]}
    ministere = [{f"uai-{u.lower()}" for u in r["uais"]} for r in liste_ministere().values()]
    n = len(ministere)
    p = sum(bool(ids & presents) for ids in ministere)
    f = sum(bool(ids & avec_formations) for ids in ministere)
    print(f"Liste du ministère : {p}/{n} établissements présents ({100 * p / n:.0f} %), "
          f"{f}/{n} avec des formations ({100 * f / n:.0f} %)")

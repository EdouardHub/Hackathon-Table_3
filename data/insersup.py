"""Insertion professionnelle après le master (T-DAT-13), pour le critère « insertion » de reco et la fiche de front.

Source : InserSup, « Insertion professionnelle des diplômés des établissements d'enseignement supérieur »,
jeu fr-esr-insersup du ministère (édition 2026_S1, Licence Ouverte v2.0). InserSup suit les diplômés sortis
des études à partir de données administratives (pas une enquête), par établissement et par mention de diplôme.

On garde, pour chaque master de Mon Master, la ligne InserSup de son établissement (UAI) et de sa mention :
  - taux d'emploi salarié en France (employment_rate) et part d'emplois stables parmi les diplômés en emploi
    salarié (stable_employment_rate, qui peut donc dépasser employment_rate), à 12 et 18 mois ;
  - nombre de diplômés sortis des études (graduates) et promotion (cohort_year : la plus récente qui a un chiffre).
Le chiffre porte sur la mention, donc sur tous ses parcours : scope = « mention », ou « program » quand le master
n'a pas de parcours. Rien n'est calculé ni estimé : quand le ministère masque un petit effectif (« nd »),
le master n'a pas de ligne.
"""

from __future__ import annotations

from collections import defaultdict

from commun import LICENCE_ETALAB, export_mesr
from monmaster import CHAMPS_MM, JEU_MON_MASTER, SESSION, cle

JEU_INSERSUP = "fr-esr-insersup"
EDITION = "2026_S1"
SOURCE_INSERSUP = f"insersup-{EDITION.lower()}"
MOIS = (12, 18)
CHAMPS = ["etablissement", "type_diplome_long", "libelle_diplome", "promo"] + [
    f"{prefixe}_{m}" for m in MOIS
    for prefixe in ("nb_sortants", "tx_sortants_en_emploi_sal_fr", "tx_sortants_en_emploi_stable")]
FILTRE = ('type_diplome_long in ("Master LMD", "Master MEEF") and genre="ensemble" and nationalite="ensemble" '
          'and regime_inscription="ensemble" and obtention_diplome="diplômé" and uo_lib!="National"')


def nombre(valeur) -> float | None:
    """« 85.71 » → 85.71 ; « nd », vide ou hors bornes → None."""
    try:
        x = float(valeur)
    except (TypeError, ValueError):
        return None
    return x if 0 <= x <= 100 else None


def effectif(valeur) -> int | None:
    try:
        return int(float(valeur))
    except (TypeError, ValueError):
        return None


def ajouter(tables: dict[str, list[dict]]) -> dict[str, list[dict]]:
    """Ajoute la table program_outcomes (C2, insertion) pour les masters de Mon Master."""
    lignes = export_mesr(JEU_INSERSUP, CHAMPS, f"insersup-{EDITION.lower()}-masters", where=FILTRE)
    par_mention: dict[tuple[str, str], list[dict]] = defaultdict(list)
    for r in lignes:
        mention = (r.get("libelle_diplome") or "").split(" : ", 1)[-1]  # « SCIENCES HUMAINES ET SOCIALES : PSYCHOLOGIE »
        par_mention[((r.get("etablissement") or "").upper(), cle(mention))].append(r)

    # Lignes brutes de Mon Master (déjà en cache, mêmes paramètres que monmaster.ajouter) : UAI, mention, parcours.
    masters = {f"mm-{m['ifc'].lower()}": m
               for m in export_mesr(JEU_MON_MASTER, CHAMPS_MM, f"monmaster-{SESSION}", where=f'session="{SESSION}"')
               if m.get("ifc")}
    resultats: list[dict] = []
    for p in tables["programs"]:
        brut = masters.get(p["id"])
        if not brut:
            continue
        candidates = par_mention.get(((brut.get("eta_uai") or "").upper(), cle(brut.get("mention"))), [])
        for m in MOIS:
            avec = [r for r in candidates if nombre(r.get(f"tx_sortants_en_emploi_sal_fr_{m}")) is not None]
            if not avec:
                continue
            # Promotion la plus récente ; à égalité, la plus grande cohorte, puis l'ordre des promotions (reproductible).
            r = max(avec, key=lambda x: (max(x.get("promo") or ["0"]), effectif(x.get(f"nb_sortants_{m}")) or 0,
                                          ",".join(sorted(x.get("promo") or []))))
            resultats.append({
                "program_id": p["id"],
                "months_after": m,
                "employment_rate": nombre(r[f"tx_sortants_en_emploi_sal_fr_{m}"]),
                "stable_employment_rate": nombre(r.get(f"tx_sortants_en_emploi_stable_{m}")),
                "graduates": effectif(r.get(f"nb_sortants_{m}")),
                "cohort_year": int(max(r.get("promo") or ["0"])) or None,
                # Chiffre de la mention : il vaut pour le master lui-même s'il n'a pas de parcours propre.
                "scope": "program" if cle(brut.get("parcours")) in ("", cle(brut.get("mention"))) else "mention",
                "source": SOURCE_INSERSUP,
                "license": LICENCE_ETALAB,
            })
    resultats.sort(key=lambda x: (x["program_id"], x["months_after"]))
    return {**tables, "program_outcomes": resultats}

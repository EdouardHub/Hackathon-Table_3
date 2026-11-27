"""Masters de Mon Master (T-DAT-07, promis à reco pour J2 ; la démo porte sur la recherche d'un master).

Source : « Mon Master », session 2026, jeu fr-esr-mon_master du ministère (Licence Ouverte v2.0).
Une ligne = un parcours de master dans un établissement (identifiant ifc), avec capacité, candidats,
propositions et acceptations de la phase principale.

Les masters sont rattachés à l'établissement porteur (université, école), celui dont le domaine e-mail
sert à la vérification des étudiants. Leurs domaines viennent de l'ONISEP (onisep.enrichir, qui relie
aussi les masters aux fiches master de l'ONISEP).
"""

from __future__ import annotations

import re

from commun import AUJOURDHUI, LICENCE_ETALAB, export_mesr, propre
from onisep import charger_onisep, sans_accents

JEU_MON_MASTER = "fr-esr-mon_master"
SESSION = "2026"
SOURCE_MM = f"monmaster-{SESSION}"
CHAMPS_MM = [
    "ifc", "eta_uai", "eta_nom", "acad_reg_lib", "mention", "parcours", "alternance", "modalite_enseignement",
    "lieux", "disci_lib", "secteur_disci_lib", "col", "n_can_pp", "n_prop_pp", "n_accept_total",
]


def cle(texte: str) -> str:
    return re.sub(r"[^a-z0-9]+", " ", sans_accents(texte or "").lower()).strip()


def libelles_accentues() -> dict[str, str]:
    """Mentions de master écrites correctement (avec accents), tirées des fiches master de l'ONISEP.

    Mon Master écrit les mentions en majuscules sans accents (« MATHEMATIQUES APPLIQUEES, STATISTIQUE »).
    """
    resultat: dict[str, str] = {}
    for a in charger_onisep("actions-sup"):
        if (a.get("for_type") or "").strip() != "master":
            continue
        m = re.match(r"master mention (.+?)(?: parcours .*)?$", a.get("formation_for_libelle") or "", re.I)
        if m:
            resultat.setdefault(cle(m.group(1)), m.group(1).strip())
    return resultat


def ajouter(tables: dict[str, list[dict]]) -> dict[str, list[dict]]:
    """Ajoute les masters de Mon Master (et les établissements porteurs manquants) aux tables C1/C2."""
    lignes = export_mesr(JEU_MON_MASTER, CHAMPS_MM, f"monmaster-{SESSION}", where=f'session="{SESSION}"')
    institutions = {i["id"]: i for i in tables["institutions"]}
    canon = {r["value"]: r["institution_id"] for r in tables["institution_identifiers"] if r["scheme"] == "uai"}
    identifiants = list(tables["institution_identifiers"])
    accents = libelles_accentues()
    programmes = list(tables["programs"])

    for m in lignes:
        uai = (m.get("eta_uai") or "").upper()
        if not uai or not m.get("ifc"):
            continue
        iid = canon.get(uai, f"uai-{uai.lower()}")
        if iid not in institutions:  # Grenoble INP, AgroParisTech… : établissement porteur absent des autres sources
            institutions[iid] = {
                "id": iid, "name": propre(m["eta_nom"]), "short_name": None, "country_code": "FR",
                "city": None, "region": m.get("acad_reg_lib"), "latitude": None, "longitude": None,
                "kind": "university" if "universit" in (m["eta_nom"] or "").lower() else "engineering_school"
                        if re.search(r"polytechnique|ing[ée]nieur|INP\b|AgroParisTech", m["eta_nom"] or "") else "other",
                "sector": "public", "website": None, "parent_id": None, "source": SOURCE_MM,
                "license": LICENCE_ETALAB, "imported_at": AUJOURDHUI, "is_demo": False,
            }
            canon[uai] = iid
            identifiants.append({"institution_id": iid, "scheme": "uai", "value": uai})

        mention = accents.get(cle(m["mention"]), (m["mention"] or "").capitalize())
        parcours = propre(m.get("parcours"))
        candidats, propositions = m.get("n_can_pp"), m.get("n_prop_pp")
        taux = round(min(100.0, 100 * propositions / candidats), 2) if candidats and propositions is not None else None
        programmes.append({
            "id": f"mm-{m['ifc'].lower()}",
            "institution_id": iid,
            "name": f"Master {mention}" + (f" - {parcours}" if parcours else ""),
            "degree_type": "master",
            "level_after_bac": 5,
            "duration_years": 2,
            "admission_platform": "monmaster",
            "is_selective": True,
            "capacity": m.get("col"),
            "applicants": candidats,
            "access_rate": taux,
            "apprenticeship": {"1": True, "0": False}.get(m.get("alternance")),
            "url": None,
            "description": " · ".join(x for x in [
                f"Master mention {mention}", f"parcours {parcours}" if parcours else None,
                m.get("secteur_disci_lib"), m.get("disci_lib"), f"lieu : {propre(m['lieux'])}" if m.get("lieux") else None,
            ] if x),
            "source": SOURCE_MM,
            "license": LICENCE_ETALAB,
            "imported_at": AUJOURDHUI,
            "is_demo": False,
        })

    return {**tables, "institutions": list(institutions.values()), "institution_identifiers": identifiants,
            "programs": programmes}

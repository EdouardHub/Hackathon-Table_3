"""Colonnes des filtres de résultats (C2 v1.4, D-DAT-07) : reconnaissance du diplôme, coût par an, internat,
classe étoilée. Chaque filtre ne vaut que pour certains types de formation (tableau « Filtres par type » de C2).

Sources :
  - ONISEP « formations initiales en France » (actions-sup, ODbL, déjà en cache) : for_nature_du_certificat,
    af_cout_scolarite, ens_hebergement ; fiches formations (code_rncp) ;
  - RNCP de France Compétences (data.gouv, Licence Ouverte), export du jour : titre actif ou expiré, successeur ;
  - Parcoursup 2025 (fili, acc_internat) et effectifs des classes préparatoires du ministère (data/cpge.py).
Rien n'est deviné : une valeur absente de la source reste null. Le coût par an n'est jamais calculé.
"""

import csv
import io
import json
import re
import urllib.request
import zipfile
from collections import Counter

from commun import CACHE, JEU_PARCOURSUP, SSL, export_mesr
from cpge import classes as classes_cpge

DATASET_RNCP = "https://www.data.gouv.fr/api/1/datasets/5eebbc067a14b6fecc9c9976/"

COLONNES = ["state_recognition", "is_state_recognized", "tuition_per_year_eur", "tuition_year",
            "tuition_free_apprenticeship", "tuition_text", "has_boarding", "boarding_note",
            "has_star_class", "star_classes"]

NATURE = {
    "Diplôme national ou diplôme d'État": "national",
    "Formation inscrite au RNCP": "rncp",
    "Certificat délivré par l'école": "school_certificate",
    "Label de la Conférence des grandes écoles (CGE)": "private_label",
    "Diplôme d'école revêtu d'un visa officiel": "visa",
    "Diplôme d'université (DU)": "university_diploma",
    "Titre habilité par la Commission des titres d'ingénieur (CTI)": "engineering_cti",
    "Formation complémentaire d'initiative locale (FCIL)": "local_course",
    "Diplôme conférant le grade de licence": "grade_licence",
    "Diplôme conférant le grade de master": "grade_master",
    "Label DSP": "private_label",
    "Titre professionnel (Ministère chargé de l'Emploi)": "rncp",
    "Titre des Chambres de métiers et de l'artisanat": "rncp",
}
RECONNUS = {"national", "visa", "grade_licence", "grade_master", "engineering_cti", "rncp"}
# Filières Parcoursup qui ne préparent que des diplômes nationaux ou d'État.
FILIERES_NATIONALES = {"BTS", "BUT", "Licence", "Licence_Las", "PASS", "IFSI", "EFTS"}

# Classes étoilées de 2e année dans la suite d'une prépa de 1re année (même lycée).
SUITE_ETOILEE = {"MPSI": ["MP*", "PSI*"], "MP2I": ["MPI*", "MP*"], "PCSI": ["PC*", "PSI*"], "PTSI": ["PT*", "PSI*"]}


def id_action(af: str) -> str:
    return "onisep-" + af.replace(".", "").lower()


def rncp() -> tuple[dict[str, bool], dict[str, str]]:
    """Numéro de fiche → actif ? ; ancienne fiche → nouvelle. Export du jour, mis en cache dans cache/rncp/."""
    dossier = CACHE / "rncp"
    dossier.mkdir(parents=True, exist_ok=True)
    zips = sorted(dossier.glob("export-fiches-csv-*.zip"))
    if not zips:
        requete = urllib.request.Request(DATASET_RNCP, headers={"User-Agent": "hackathon-referentiel/0.1"})
        with urllib.request.urlopen(requete, timeout=60, context=SSL) as r:
            ressources = json.load(r)["resources"]
        derniere = max((x for x in ressources if re.match(r"export-fiches-csv-\d{4}-\d\d-\d\d\.zip", x.get("title") or "")),
                       key=lambda x: x["title"])
        cible = dossier / derniere["title"]
        with urllib.request.urlopen(urllib.request.Request(derniere["url"], headers=requete.headers), timeout=120, context=SSL) as r:
            cible.write_bytes(r.read())
        zips = [cible]
    z = zipfile.ZipFile(zips[-1])

    def lire(motif: str) -> list[dict]:
        nom = next(n for n in z.namelist() if motif in n)
        with z.open(nom) as f:
            return list(csv.DictReader(io.TextIOWrapper(f, encoding="utf-8-sig"), delimiter=";"))

    actif = {r["Numero_Fiche"]: r["Actif"] == "ACTIVE" for r in lire("Standard")}
    suite = {r["Numero_Fiche"]: r["Nouvelle_Certification"] for r in lire("Ancienne_Nouvelle") if r.get("Nouvelle_Certification")}
    return actif, suite


def rncp_actif(code: str | None, actif: dict[str, bool], suite: dict[str, str]) -> bool | None:
    """Le titre (ou son successeur) est-il encore enregistré ? None si le numéro est inconnu."""
    fiche = f"RNCP{code}" if code else None
    if fiche not in actif:
        return None
    vus = set()
    while fiche and fiche not in vus:
        if actif.get(fiche):
            return True
        vus.add(fiche)
        fiche = suite.get(fiche)
    return False


def reconnaissance(action: dict, code_rncp: str | None, actif: dict, suite: dict) -> str | None:
    categorie = NATURE.get(action.get("for_nature_du_certificat") or "")
    if categorie in ("rncp", "private_label"):
        etat = rncp_actif(code_rncp, actif, suite)
        if categorie == "rncp" and etat is False:
            return "rncp_expired"
        if categorie == "private_label" and etat:
            return "rncp"
    return categorie


def cout(texte: str | None, duree) -> dict:
    """Coût par an seulement s'il est écrit (« 9650 euros par an »), pour une formation d'un an, ou s'il est nul."""
    vide = {"tuition_per_year_eur": None, "tuition_year": None, "tuition_free_apprenticeship": None, "tuition_text": None}
    if not texte:
        return vide
    t = texte.replace(" ", " ").replace("\xa0", " ")
    annee = re.search(r"en (20\d\d)", t)
    # Le coût par an doit ouvrir la parenthèse : « (9650 euros par an », « (soit 8638.5 euros par an ».
    # Ailleurs, « par an » peut être un supplément (« supplément de 1000 euros par an » pour les étudiants hors Europe).
    par_an = re.search(r"\(\s*(?:soit\s+)?(\d[\d ]*(?:[.,]\d+)?)\s?euros par an", t)
    total = re.match(r"(\d[\d ]*) ?euros en 20\d\d", t)  # pas une fourchette « de … jusqu'à … »
    valeur = None
    if par_an:
        nombre = par_an.group(1).replace(" ", "")
        # « 5.000 » : point des milliers ; « 2003.50 », « 6273,75 » : décimales.
        nombre = nombre.replace(".", "") if re.fullmatch(r"\d{1,3}(\.\d{3})+", nombre) else nombre.replace(",", ".")
        valeur = round(float(nombre))
    elif total and int(total.group(1).replace(" ", "")) == 0:
        valeur = 0
    elif total and duree not in (None, "") and float(duree) == 1:
        valeur = int(total.group(1).replace(" ", ""))
    return {
        "tuition_per_year_eur": valeur,
        "tuition_year": int(annee.group(1)) if annee else None,
        "tuition_free_apprenticeship": True if "gratuit en apprentissage" in t else None,
        "tuition_text": texte[:600],
    }


def internat(texte: str | None, type_diplome: str) -> bool | None:
    """Internat ouvert à cette formation, d'après le texte de l'ONISEP et ses restrictions."""
    if not texte:
        return None
    t = texte.lower()
    if t.startswith("sans hébergement") or t.startswith("hébergement organisé hors"):
        return False
    if not t.startswith("internat"):
        return None
    restriction = " ".join(re.findall(r"\((.*?)\)", t))
    if re.search(r"lycée uniquement|sections? de lycée|secondaire uniquement", restriction):
        return False
    if re.search(r"cpge|classes? prépa", restriction) and re.search(r"uniquement|réserv|seulement", restriction):
        return type_diplome == "cpge"
    if re.search(r"sauf (les |en )?bts", restriction):
        return type_diplome != "bts"
    if re.search(r"sauf (les |en )?(cpge|classes? prépa)", restriction):
        return type_diplome != "cpge"
    if re.search(r"sauf (le |les |en )?(post-?bac|étudiants|supérieur)", restriction):
        return False
    return True


def ajouter(tables: dict) -> dict:
    programmes = tables["programs"]
    actions = json.loads((CACHE / "onisep" / "actions-sup.json").read_text(encoding="utf-8"))
    fiches = json.loads((CACHE / "onisep" / "formations.json").read_text(encoding="utf-8"))
    rncp_par_for = {f["url_et_id_onisep"].rsplit("/", 1)[-1]: f["code_rncp"] for f in fiches if f.get("code_rncp")}
    par_action = {id_action(a["action_de_formation_af_identifiant_onisep"]): a for a in actions}
    hebergement_lieu: dict[str, Counter] = {}
    for a in actions:
        if a.get("ens_code_uai") and a.get("ens_hebergement"):
            hebergement_lieu.setdefault("uai-" + a["ens_code_uai"].lower(), Counter())[a["ens_hebergement"].strip()] += 1
    psup = {f"psup-{r['cod_aff_form']}": r for r in export_mesr(JEU_PARCOURSUP, ["cod_aff_form", "fili", "acc_internat"], "psup-filtres")}
    actif, suite = rncp()
    etoilees: dict[str, set[str]] = {}
    for c in classes_cpge({p["institution_id"] for p in programmes if p["degree_type"] == "cpge"}):
        if c["is_star"] and c["year_of_study"] == 2:
            etoilees.setdefault(c["institution_id"], set()).add(c["class_code"])

    for p in programmes:
        valeurs = dict.fromkeys(COLONNES)
        a = par_action.get(p["id"])
        # Reconnaissance et coût : fiche ONISEP de la formation, ou filière Parcoursup, ou Mon Master.
        if a:
            code = rncp_par_for.get((a.get("for_url_et_id_onisep") or "").rsplit("/", 1)[-1])
            valeurs["state_recognition"] = reconnaissance(a, code, actif, suite)
            valeurs.update(cout(a.get("af_cout_scolarite"), p.get("duration_years")))
        elif p["id"].startswith("mm-"):
            valeurs["state_recognition"] = "national"
        elif p["id"] in psup and psup[p["id"]].get("fili") in FILIERES_NATIONALES:
            valeurs["state_recognition"] = "national"
        if valeurs["state_recognition"]:
            valeurs["is_state_recognized"] = valeurs["state_recognition"] in RECONNUS
        # Internat : texte de la fiche, sinon le plus fréquent du lieu ; une prépa avec des internes en a un.
        texte = (a or {}).get("ens_hebergement") or None
        if not texte and p["institution_id"] in hebergement_lieu:
            texte = hebergement_lieu[p["institution_id"]].most_common(1)[0][0]
        if texte:
            valeurs["boarding_note"] = texte.strip()[:600]
            valeurs["has_boarding"] = internat(texte, p["degree_type"])
        if p["degree_type"] == "cpge" and (psup.get(p["id"], {}).get("acc_internat") or 0) > 0:
            valeurs["has_boarding"] = True
        # Classe étoilée : prépas scientifiques de 1re année, d'après les classes de 2e année du même lycée.
        filiere = next((f for f in SUITE_ETOILEE if re.search(rf"\b{f}\b", p["name"] or "")), None)
        if p["degree_type"] == "cpge" and filiere:
            trouvees = [c for c in SUITE_ETOILEE[filiere] if c in etoilees.get(p["institution_id"], set())]
            valeurs["has_star_class"] = bool(trouvees)
            valeurs["star_classes"] = "{" + ",".join(f'"{c}"' for c in trouvees) + "}"
        p.update(valeurs)

    def compte(col, val=None):
        return sum(1 for p in programmes if (p[col] is not None if val is None else p[col] == val))
    direct = [p for p in programmes if p["admission_platform"] == "direct"]
    print(f"Filtres (C2 v1.4) : reconnaissance {compte('state_recognition')}/{len(programmes)} "
          f"(hors Parcoursup : {sum(1 for p in direct if p['state_recognition'])}/{len(direct)}, "
          f"non reconnus {sum(1 for p in direct if p['is_state_recognized'] is False)}) ; "
          f"coût par an {compte('tuition_per_year_eur')} ; internat oui {compte('has_boarding', True)}, "
          f"non {compte('has_boarding', False)} ; classe étoilée {compte('has_star_class', True)}/{compte('has_star_class')} prépas")
    return tables

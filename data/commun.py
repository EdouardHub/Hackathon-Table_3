"""Règles communes du pipeline data : téléchargement, conversion vers C1, C2 et C4, écriture des CSV.

Utilisé par echantillon.py (maquette versionnée) et referentiel.py (France entière).
Bibliothèque standard uniquement.
"""

from __future__ import annotations

import csv
import json
import os
import re
import ssl
import urllib.parse
import urllib.request
from collections.abc import Iterable
from datetime import date
from pathlib import Path

RACINE = Path(__file__).resolve().parent.parent
CACHE = RACINE / "data" / "cache"
AUJOURDHUI = date.today().isoformat()

API_MESR = "https://data.enseignementsup-recherche.gouv.fr/api/explore/v2.1/catalog/datasets"
JEU_PARCOURSUP = "fr-esr-parcoursup"
JEU_MINISTERE = "fr-esr-principaux-etablissements-enseignement-superieur"
LICENCE_ETALAB = "Licence Ouverte v2.0 (Etalab)"
SOURCE_PSUP = "parcoursup-2025"

# Colonnes Parcoursup utilisées (le jeu en a plus de 110).
CHAMPS_PSUP = [
    "cod_aff_form", "cod_uai", "g_ea_lib_vx", "contrat_etab", "ville_etab", "region_etab_aff",
    "g_olocalisation_des_formations", "fili", "lib_for_voe_ins", "fil_lib_voe_acc", "form_lib_voe_acc",
    "detail_forma", "select_form", "capa_fin", "voe_tot", "taux_acces_ens", "lien_form_psup",
    "acc_neobac", "pct_tb", "pct_tbf", "pct_bg", "pct_bt", "pct_bp",
    "acc_tot", "nb_voe_pp_internat", "acc_internat", "pct_f", "pct_aca_orig", "pct_aca_orig_idf", "pct_etab_orig", "pct_bours",
]

# C2 v1.3 (Q-REC-13) : profil des admis néo-bacheliers, colonne de `programs` → champ Parcoursup.
PROFIL_ADMIS = {
    "admitted_pct_very_good": "pct_tb", "admitted_pct_highest_honours": "pct_tbf",
    "admitted_pct_general_bac": "pct_bg", "admitted_pct_techno_bac": "pct_bt", "admitted_pct_vocational_bac": "pct_bp",
    "admitted_pct_same_academy": "pct_aca_orig", "admitted_pct_same_academy_idf": "pct_aca_orig_idf",
    "admitted_pct_same_school": "pct_etab_orig", "admitted_pct_scholarship": "pct_bours",
}


def profil_admis(f: dict) -> dict:
    """Admis, internat et profil des admis. Les pourcentages PROFIL_ADMIS portent sur les admis néo-bacheliers :
    null quand il n'y en a aucun. La part de filles porte sur tous les admis : null quand il n'y a aucun admis."""
    n, total = f.get("acc_neobac"), f.get("acc_tot")
    return {
        "admitted_total": total,
        "admitted_new_bac": n,
        "boarding_applicants": f.get("nb_voe_pp_internat"),
        "admitted_boarding": f.get("acc_internat"),
        "admitted_pct_women": f.get("pct_f") if total else None,
        **{col: (f.get(champ) if n else None) for col, champ in PROFIL_ADMIS.items()},
    }

# Écoles absentes de Parcoursup (recrutement sur concours), prises dans ROR, avec leur UAI trouvée dans
# les structures de l'ONISEP le 27/11. Leur id reste « ror-… » (publié en premier, utilisé par social) ;
# l'UAI et l'id « uai-… » correspondant sont enregistrés comme identifiant et comme alias.
ROR_HORS_PARCOURSUP = {"00k206f19": "0352480F", "01fz7mn40": "0912381U"}  # ENSAI, ENSAE Paris

# Sigles de la liste du ministère qui ressemblent à un code et s'afficheraient tels quels dans les badges
# (remarque de social, PR #34). Remplacés dans le style que la liste emploie ailleurs (« Université Tours »).
# Unicaen, Unistra ou Unilim sont de vrais noms d'usage : on les garde.
SIGLES_LISIBLES = {"UNIVRENNES": "Université Rennes", "UNIROUEN": "Université Rouen",
                   "UNILEHAVRE": "Université Le Havre"}


def sigle_officiel(officiel: dict) -> str | None:
    sigle = officiel.get("sigle") or officiel.get("nom_court")
    return SIGLES_LISIBLES.get(sigle, sigle)


# --- Téléchargement (avec cache local, ignoré par Git) ---------------------------------

# Le Python de python.org sur macOS n'a pas de certificats racine : on ajoute ceux du système.
SSL = ssl.create_default_context()
if os.path.exists("/etc/ssl/cert.pem"):
    SSL.load_verify_locations("/etc/ssl/cert.pem")


def telecharger_json(url: str, cle_cache: str) -> object:
    chemin = CACHE / f"{cle_cache}.json"
    if chemin.exists():
        return json.loads(chemin.read_text(encoding="utf-8"))
    requete = urllib.request.Request(url, headers={"User-Agent": "hackathon-referentiel/0.1"})
    with urllib.request.urlopen(requete, timeout=120, context=SSL) as reponse:
        donnees = json.load(reponse)
    CACHE.mkdir(parents=True, exist_ok=True)
    chemin.write_text(json.dumps(donnees, ensure_ascii=False), encoding="utf-8")
    return donnees


def enregistrements_mesr(jeu: str, where: str | None, cle_cache: str) -> list[dict]:
    """Enregistrements filtrés d'un jeu du ministère (pages de 100)."""
    resultats: list[dict] = []
    debut = 0
    while True:
        params = {"limit": 100, "offset": debut}
        if where:
            params["where"] = where
        url = f"{API_MESR}/{jeu}/records?{urllib.parse.urlencode(params)}"
        page = telecharger_json(url, f"{cle_cache}-{debut}")
        resultats += page["results"]
        debut += 100
        if debut >= page["total_count"]:
            return resultats


def export_mesr(jeu: str, champs: list[str] | None, cle_cache: str, where: str | None = None) -> list[dict]:
    """Jeu complet (ou filtré par where) du ministère en un seul appel."""
    params = {"limit": -1}
    if champs:
        params["select"] = ",".join(champs)
    if where:
        params["where"] = where
    return telecharger_json(f"{API_MESR}/{jeu}/exports/json?{urllib.parse.urlencode(params)}", cle_cache)


def liste_ministere() -> dict[str, dict]:
    """Principaux établissements d'enseignement supérieur, par UAI principale (la première) en majuscules.

    Quelques fiches ont plusieurs UAI dans le même champ (« 0333415H;0022134J ») : la première sert
    d'identifiant, toutes sont listées dans r["uais"].
    """
    resultat: dict[str, dict] = {}
    for r in enregistrements_mesr(JEU_MINISTERE, None, "mesr-etablissements"):
        uais = [u.strip().upper() for u in re.split(r"[;,\s]+", r.get("uai") or "") if u.strip()]
        if uais:
            resultat[uais[0]] = {**r, "uais": uais}
    return resultat


def index_par_uai(ministere: dict[str, dict]) -> dict[str, dict]:
    """Chaque UAI (principale ou secondaire) → fiche du ministère."""
    return {u: r for r in ministere.values() for u in r["uais"]}


# --- Règles de conversion vers C1 et C2 ---------------------------------------------------

def propre(texte: str | None) -> str | None:
    """Espaces multiples ramenés à un seul (« Paris  5e  Arrondissement »)."""
    return re.sub(r"\s+", " ", texte).strip() if texte else texte


def secteur(contrat: str | None) -> str | None:
    if not contrat:
        return None
    c = contrat.lower()
    return "public" if c.startswith("public") else "private" if c.startswith("priv") else None


def type_etablissement(nom: str, filiere: str) -> str:
    n = nom.lower().replace(".", "")
    if re.search(r"\blyc[ée]e\b|\blgt\b|\blpo\b", n):
        return "lycee"
    if re.search(r"\biut\b|institut universitaire de technologie", n):
        return "iut"
    if re.search(r"\bufr\b|unité de formation et de recherche", n):
        return "ufr"
    if "universit" in n:
        return "university"
    if filiere == "Ecole d'Ingénieur" or "ingénieur" in n:
        return "engineering_school"
    if filiere == "Ecole de Commerce" or re.search(r"business|management|commerce", n):
        return "business_school"
    if re.search(r"\bart|cin[ée]ma|audiovisuel|ensad|design|image et du son|louis lumi[èe]re"
                 r"|musique|danse|th[ée][âa]tre|cirque", n):
        return "art_school"
    return "other"


TYPES_DIPLOME = {
    "BTS": "bts", "BUT": "but", "Licence": "licence", "Licence_Las": "licence", "CPGE": "cpge",
    "Ecole d'Ingénieur": "engineering_degree", "Ecole de Commerce": "school_degree",
}
NIVEAUX = {"bts": 2, "but": 3, "licence": 3, "cpge": 2, "dn_made": 3, "deust": 2}

# Filières Parcoursup santé et social : (type, niveau atteint, durée) ; None = lu dans l'intitulé.
FILIERES_SANTE_SOCIAL = {
    "PASS": ("other", 1, 1),    # parcours d'accès spécifique santé : une année de licence
    "IFSI": ("other", 3, 3),    # diplôme d'État d'infirmier
    "EFTS": ("other", None, None),  # travail social : niveau selon le diplôme d'État
}

# Formations rangées « Autre formation » par Parcoursup : (motif de l'intitulé, type, niveau atteint, durée).
AUTRES_FORMATIONS = [
    (r"DN MADE", "dn_made", 3, 3),
    (r"DEUST", "deust", 2, 2),
    (r"Cursus Master en Ingénierie|\bC\.?M\.?I\b", "other", 5, 5),       # licence + master renforcés
    (r"Cycle pluridisciplinaire d'[ÉE]tudes Supérieures", "licence", 3, 3),  # CPES, délivre une licence
    (r"Classe préparatoire aux études supérieures|Classe de mise à niveau|Préparation concours", "other", 1, 1),
    (r"\bFCIL\b", "other", 1, 1),
    (r"écoles? supérieures? d'art|Diplôme d'[ÉE]tablissement", "school_degree", None, None),
]


def type_niveau_duree(f: dict) -> tuple[str, int | None, float | None]:
    texte = f"{f.get('fil_lib_voe_acc') or ''} {f.get('lib_for_voe_ins') or ''}"
    if f["fili"] in TYPES_DIPLOME:
        diplome, niv, duree = TYPES_DIPLOME[f["fili"]], None, None
    elif f["fili"] in FILIERES_SANTE_SOCIAL:
        diplome, niv, duree = FILIERES_SANTE_SOCIAL[f["fili"]]
    else:
        diplome, niv, duree = next(((d, n, du) for motif, d, n, du in AUTRES_FORMATIONS
                                    if re.search(motif, texte, re.I)), ("other", None, None))
    niv = niv or NIVEAUX.get(diplome)
    if niv is None:
        m = re.search(r"bac\s*\+\s*(\d)", texte, re.I)
        niv = int(m.group(1)) if m else None
    return diplome, niv, duree or niv


def domaine_du_site(url: str | None) -> str | None:
    if not url:
        return None
    hote = urllib.parse.urlparse(url if "//" in url else f"https://{url}").hostname or ""
    hote = re.sub(r"^www\d?\.", "", hote.lower())
    return hote if re.fullmatch(r"[a-z0-9-]+(\.[a-z0-9-]+)+", hote) else None


# Sites qui ne sont pas ceux d'un établissement (Q-SOC-08, social) : raccourcisseurs de liens, collectivités
# (tous leurs agents auraient le badge « étudiant vérifié ») et ministère des Armées (l'armée de Terre, pour
# Saint-Cyr). Jamais retenus comme domaine e-mail, quelle que soit la source (ministère, ROR, ONISEP).
DOMAINES_EXCLUS = re.compile(
    r"(^|\.)(bit\.ly|tinyurl\.com|goo\.gl|linktr\.ee|defense\.gouv\.fr"
    r"|[a-z0-9-]*(agglo|metropole)[a-z0-9-]*\.fr)$")


# --- Construction des tables C1, C2 et C4 ------------------------------------------------

def identifiants_officiels(iid: str, officiel: dict) -> set[tuple[str, str, str]]:
    """ROR, SIRET, Wikidata et Paysage d'un établissement de la liste du ministère."""
    resultat = set()
    for schema, champ in [("ror", "identifiant_ror"), ("siret", "siret"),
                          ("wikidata", "identifiant_wikidata"), ("paysage", "etablissement_id_paysage")]:
        valeurs = officiel.get(champ)
        for v in valeurs if isinstance(valeurs, list) else [valeurs]:
            if v:
                resultat.add((iid, schema, str(v)))
    return resultat


def construire(formations_psup: Iterable[dict], tout_le_ministere: bool = False) -> dict[str, list[dict]]:
    """Tables institutions, institution_identifiers, programs et institution_email_domains.

    tout_le_ministere : ajoute aussi les établissements de la liste du ministère absents de Parcoursup
    (grandes écoles sur concours, La Fémis, Louis-Lumière…), sans formations pour l'instant.
    """
    formations = {f["cod_aff_form"]: f for f in formations_psup if f.get("cod_uai") and f.get("cod_aff_form")}
    ministere = liste_ministere()
    par_uai = index_par_uai(ministere)

    institutions: dict[str, dict] = {}
    identifiants: set[tuple[str, str, str]] = set()
    programmes: list[dict] = []

    for f in sorted(formations.values(), key=lambda x: (x["cod_uai"], x["cod_aff_form"])):
        uai = f["cod_uai"].upper()
        iid = f"uai-{uai.lower()}"
        if iid not in institutions:
            geo = f.get("g_olocalisation_des_formations") or {}
            officiel = par_uai.get(uai, {})
            institutions[iid] = {
                "id": iid,
                "name": propre(officiel.get("uo_lib") or f["g_ea_lib_vx"]),
                "short_name": sigle_officiel(officiel),
                "country_code": "FR",
                "city": propre(f.get("ville_etab")),
                "region": f.get("region_etab_aff"),
                "latitude": geo.get("lat"),
                "longitude": geo.get("lon"),
                "kind": type_etablissement(f["g_ea_lib_vx"], f["fili"]),
                "sector": secteur(f.get("contrat_etab")),
                "website": officiel.get("url"),
                "parent_id": None,
                "source": SOURCE_PSUP + ("+mesr" if officiel else ""),
                "license": LICENCE_ETALAB,
                "imported_at": AUJOURDHUI,
                "is_demo": False,
            }
            identifiants.add((iid, "uai", uai))
            identifiants |= identifiants_officiels(iid, officiel)

        diplome, niv, duree = type_niveau_duree(f)
        libelle = propre(f.get("lib_for_voe_ins") or f.get("fil_lib_voe_acc"))
        programmes.append({
            "id": f"psup-{f['cod_aff_form']}",
            "institution_id": iid,
            "name": libelle,
            "degree_type": diplome,
            "level_after_bac": niv,
            "duration_years": duree,
            "admission_platform": "parcoursup",
            "parcoursup_track": f.get("fili"),  # C2 v1.3 : filière Parcoursup (PASS, Licence_Las, IFSI, EFTS…)
            "is_selective": f.get("select_form") == "formation sélective",
            "capacity": f.get("capa_fin"),
            "applicants": f.get("voe_tot"),
            "access_rate": f.get("taux_acces_ens"),
            **profil_admis(f),
            "apprenticeship": True if "apprentissage" in (libelle or "").lower() else None,
            "url": f.get("lien_form_psup"),
            "description": " · ".join(x for x in [f.get("fil_lib_voe_acc"), f.get("detail_forma"), f.get("form_lib_voe_acc")] if x),
            "source": SOURCE_PSUP,
            "license": LICENCE_ETALAB,
            "imported_at": AUJOURDHUI,
            "is_demo": False,
        })

    # Écoles que le nom ne permet pas de classer, mais dont toutes les formations sont artistiques
    # (ESRA, 3IS…) : écoles d'art.
    artistique = re.compile(r"audiovisuel|cin[ée]ma|image et son|DN MADE|écoles? supérieures? d'art", re.I)
    par_etablissement: dict[str, list[dict]] = {}
    for p in programmes:
        par_etablissement.setdefault(p["institution_id"], []).append(p)
    for inst in institutions.values():
        siennes = par_etablissement.get(inst["id"], [])
        if inst["kind"] == "other" and siennes and all(artistique.search(p["name"] or "") for p in siennes):
            inst["kind"] = "art_school"

    if tout_le_ministere:
        for uai, officiel in sorted(ministere.items()):
            iid = f"uai-{uai.lower()}"
            if any(f"uai-{u.lower()}" in institutions for u in officiel["uais"]):
                continue
            types = officiel.get("type_d_etablissement") or []
            geo = officiel.get("coordonnees") or {}
            nom = propre(officiel["uo_lib"])
            institutions[iid] = {
                "id": iid,
                "name": nom,
                "short_name": sigle_officiel(officiel),
                "country_code": "FR",
                "city": propre(officiel.get("com_nom")),
                "region": officiel.get("reg_nom"),
                "latitude": geo.get("lat"),
                "longitude": geo.get("lon"),
                "kind": "university" if "Université" in types else type_etablissement(nom, ""),
                "sector": secteur(officiel.get("secteur_d_etablissement")),
                "website": officiel.get("url"),
                "parent_id": None,
                "source": "mesr",
                "license": LICENCE_ETALAB,
                "imported_at": AUJOURDHUI,
                "is_demo": False,
            }
            identifiants |= {(iid, "uai", u) for u in officiel["uais"]}
            identifiants |= identifiants_officiels(iid, officiel)

    domaines: dict[str, dict] = {}
    for inst in institutions.values():
        d = domaine_du_site(inst["website"])
        if d and d not in domaines and not DOMAINES_EXCLUS.search(d):
            domaines[d] = {"domain": d, "institution_id": inst["id"], "includes_subdomains": True,
                           "audience": "all", "source": "site-web-mesr"}

    for ror, uai in ROR_HORS_PARCOURSUP.items():
        o = telecharger_json(f"https://api.ror.org/v2/organizations/{ror}", f"ror-{ror}")
        iid = f"ror-{ror}"
        identifiants |= {(iid, "uai", uai), (iid, "alias", f"uai-{uai.lower()}")}
        loc = o["locations"][0]["geonames_details"]
        institutions[iid] = {
            "id": iid,
            "name": next(n["value"] for n in o["names"] if "ror_display" in n["types"]),
            "short_name": next((n["value"] for n in o["names"] if "acronym" in n["types"]), None),
            "country_code": loc["country_code"],
            "city": loc["name"],
            "region": None,
            "latitude": loc.get("lat"),
            "longitude": loc.get("lng"),
            "kind": "engineering_school",
            "sector": "public",
            "website": next((l["value"] for l in o.get("links", []) if l.get("type") == "website"), None),
            "parent_id": None,
            "source": "ror",
            "license": "CC0 1.0",
            "imported_at": AUJOURDHUI,
            "is_demo": False,
        }
        identifiants.add((iid, "ror", ror))
        for d in o.get("domains", []):
            if DOMAINES_EXCLUS.search(d):
                continue
            domaines.setdefault(d, {"domain": d, "institution_id": iid, "includes_subdomains": True,
                                    "audience": "all", "source": "ror"})

    # Un identifiant externe ne désigne qu'un seul établissement (clé primaire scheme + value) :
    # si deux lieux de formation partagent la fiche du ministère, le premier le garde.
    uniques: dict[tuple[str, str], str] = {}
    for i, s, v in sorted(identifiants):
        uniques.setdefault((s, v), i)

    return {
        "institutions": list(institutions.values()),
        "institution_identifiers": [{"institution_id": i, "scheme": s, "value": v}
                                    for (s, v), i in sorted(uniques.items(), key=lambda x: (x[1], x[0]))],
        "programs": programmes,
        "institution_email_domains": sorted(domaines.values(), key=lambda d: d["domain"]),
    }


def ecrire(dossier: Path, tables: dict[str, list[dict]]) -> None:
    dossier.mkdir(parents=True, exist_ok=True)
    for nom, lignes in tables.items():
        with open(dossier / f"{nom}.csv", "w", newline="", encoding="utf-8") as fichier:
            w = csv.DictWriter(fichier, fieldnames=list(lignes[0]), lineterminator="\n")
            w.writeheader()
            for ligne in lignes:
                w.writerow({k: ("" if v is None else str(v).lower() if isinstance(v, bool) else v)
                            for k, v in ligne.items()})
    print(", ".join(f"{len(l)} {n}" for n, l in tables.items()) + f" → {dossier.relative_to(RACINE)}/")

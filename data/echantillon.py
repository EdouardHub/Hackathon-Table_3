"""Échantillon du référentiel en vraies données (T-DAT-05).

Construit les fichiers CSV de supabase/seed/ au format des contrats C1, C2 et C4 :
  - formations Parcoursup 2025 du parcours de démo (data, statistiques, MIASHS, maths
    en Bretagne et en Île-de-France) et d'une filière discrète (cinéma, audiovisuel) ;
  - leurs établissements, complétés par la liste du ministère (site web, ROR, SIRET, Wikidata) ;
  - ENSAI et ENSAE, absentes de Parcoursup et de la liste du ministère, prises dans ROR ;
  - les domaines e-mail tirés des sites web officiels (vérification par e-mail de social).

Sources ouvertes, sans clé. Bibliothèque standard uniquement.
Lancer depuis la racine du dépôt :  python3 data/echantillon.py
"""

from __future__ import annotations

import csv
import json
import os
import re
import ssl
import urllib.parse
import urllib.request
from datetime import date
from pathlib import Path

RACINE = Path(__file__).resolve().parent.parent
CACHE = RACINE / "data" / "cache"
SORTIE = RACINE / "supabase" / "seed"
AUJOURDHUI = date.today().isoformat()

API_MESR = "https://data.enseignementsup-recherche.gouv.fr/api/explore/v2.1/catalog/datasets"
LICENCE_ETALAB = "Licence Ouverte v2.0 (Etalab)"
SOURCE_PSUP = "parcoursup-2025"

# Sélections Parcoursup (syntaxe ODSQL de l'API du ministère).
DATA_STATS = (
    'search(lib_for_voe_ins,"science des données") or search(lib_for_voe_ins,"MIASHS")'
    ' or search(lib_for_voe_ins,"statistique")'
)
MATHS_BRETAGNE_IDF = (
    'fili="Licence" and search(lib_for_voe_ins,"mathématiques")'
    ' and (region_etab_aff="Bretagne" or region_etab_aff="Ile-de-France")'
)
CINEMA = 'search(lib_for_voe_ins,"audiovisuel") or search(lib_for_voe_ins,"cinéma")'

# Écoles du parcours de démo absentes de Parcoursup (recrutement sur concours).
ROR_HORS_PARCOURSUP = ["00k206f19", "01fz7mn40"]  # ENSAI, ENSAE Paris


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
    with urllib.request.urlopen(requete, timeout=60, context=SSL) as reponse:
        donnees = json.load(reponse)
    CACHE.mkdir(parents=True, exist_ok=True)
    chemin.write_text(json.dumps(donnees, ensure_ascii=False), encoding="utf-8")
    return donnees


def enregistrements_mesr(jeu: str, where: str | None, cle_cache: str) -> list[dict]:
    """Tous les enregistrements d'un jeu du ministère (pages de 100)."""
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


# --- Règles de conversion vers C1 et C2 ---------------------------------------------------

def secteur(contrat: str | None) -> str | None:
    if not contrat:
        return None
    return "public" if contrat.lower().startswith("public") else "private" if contrat.lower().startswith("priv") else None


def propre(texte: str | None) -> str | None:
    """Espaces multiples ramenés à un seul (« Paris  5e  Arrondissement »)."""
    return re.sub(r"\s+", " ", texte).strip() if texte else texte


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
    if re.search(r"\bart|cin[ée]ma|audiovisuel|ensad|design", n):
        return "art_school"
    return "other"


TYPES_DIPLOME = {
    "BTS": "bts", "BUT": "but", "Licence": "licence", "Licence_Las": "licence", "CPGE": "cpge",
    "Ecole d'Ingénieur": "engineering_degree", "Ecole de Commerce": "school_degree",
}
NIVEAUX = {"bts": 2, "but": 3, "licence": 3, "cpge": 2, "dn_made": 3, "deust": 2}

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


# --- Construction -------------------------------------------------------------------------

def main() -> None:
    formations: dict[str, dict] = {}
    for nom, where in [("data-stats", DATA_STATS), ("maths", MATHS_BRETAGNE_IDF), ("cinema", CINEMA)]:
        for f in enregistrements_mesr("fr-esr-parcoursup", where, f"psup-{nom}"):
            if f.get("cod_uai") and f.get("cod_aff_form"):
                formations[f["cod_aff_form"]] = f

    ministere = {
        r["uai"].upper(): r
        for r in enregistrements_mesr("fr-esr-principaux-etablissements-enseignement-superieur", None, "mesr-etablissements")
        if r.get("uai")
    }

    institutions: dict[str, dict] = {}
    identifiants: set[tuple[str, str, str]] = set()
    programmes: list[dict] = []

    for f in sorted(formations.values(), key=lambda x: (x["cod_uai"], x["cod_aff_form"])):
        uai = f["cod_uai"].upper()
        iid = f"uai-{uai.lower()}"
        if iid not in institutions:
            geo = f.get("g_olocalisation_des_formations") or {}
            officiel = ministere.get(uai, {})
            institutions[iid] = {
                "id": iid,
                "name": propre(officiel.get("uo_lib") or f["g_ea_lib_vx"]),
                "short_name": officiel.get("sigle") or officiel.get("nom_court"),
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
            for schema, champ in [("ror", "identifiant_ror"), ("siret", "siret"),
                                  ("wikidata", "identifiant_wikidata"), ("paysage", "etablissement_id_paysage")]:
                valeurs = officiel.get(champ)
                for v in valeurs if isinstance(valeurs, list) else [valeurs]:
                    if v:
                        identifiants.add((iid, schema, str(v)))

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
            "is_selective": f.get("select_form") == "formation sélective",
            "capacity": f.get("capa_fin"),
            "applicants": f.get("voe_tot"),
            "access_rate": f.get("taux_acces_ens"),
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
    for inst in institutions.values():
        siennes = [p for p in programmes if p["institution_id"] == inst["id"]]
        if inst["kind"] == "other" and siennes and all(artistique.search(p["name"] or "") for p in siennes):
            inst["kind"] = "art_school"

    domaines: dict[str, dict] = {}
    for inst in institutions.values():
        d = domaine_du_site(inst["website"])
        if d and d not in domaines:
            domaines[d] = {"domain": d, "institution_id": inst["id"], "includes_subdomains": True,
                           "audience": "all", "source": "site-web-mesr"}

    for ror in ROR_HORS_PARCOURSUP:
        o = telecharger_json(f"https://api.ror.org/v2/organizations/{ror}", f"ror-{ror}")
        iid = f"ror-{ror}"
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
            domaines.setdefault(d, {"domain": d, "institution_id": iid, "includes_subdomains": True,
                                    "audience": "all", "source": "ror"})

    SORTIE.mkdir(parents=True, exist_ok=True)
    ecrire("institutions.csv", list(institutions.values()))
    ecrire("institution_identifiers.csv",
           [{"institution_id": i, "scheme": s, "value": v} for i, s, v in sorted(identifiants)])
    ecrire("programs.csv", programmes)
    ecrire("institution_email_domains.csv", sorted(domaines.values(), key=lambda d: d["domain"]))

    print(f"{len(institutions)} établissements, {len(programmes)} formations, "
          f"{len(identifiants)} identifiants, {len(domaines)} domaines e-mail → {SORTIE.relative_to(RACINE)}/")


def ecrire(nom: str, lignes: list[dict]) -> None:
    with open(SORTIE / nom, "w", newline="", encoding="utf-8") as fichier:
        w = csv.DictWriter(fichier, fieldnames=list(lignes[0]))
        w.writeheader()
        for ligne in lignes:
            w.writerow({k: ("" if v is None else str(v).lower() if isinstance(v, bool) else v) for k, v in ligne.items()})


if __name__ == "__main__":
    main()

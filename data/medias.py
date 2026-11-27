"""Logos et photos des établissements (contrat C1 v1.1, table institution_media), pour la fiche de front.

Seule source utilisée : Wikidata (logo P154, à défaut petit logo P8972 ; photo P18) et les fichiers de
Wikimedia Commons, qui n'accepte que des fichiers libres ou du domaine public. Jamais de logo pris sur le site
d'une école (droits d'auteur et de marque). Pour chaque fichier, on garde la licence, l'auteur et la mention
« marque déposée » quand Commons la donne.

Correspondance établissement → élément Wikidata, par ordre de confiance : identifiant ROR (P6782), puis UAI
(P3202), puis l'identifiant Wikidata de la liste du ministère (parfois périmé : pour l'Université de Rennes,
il désigne l'université d'avant 1969). À confiance égale, l'élément le plus récent (numéro Q le plus grand).
Une composante sans logo (IUT, UFR seulement) reprend celui de sa maison mère (inherited_from) ; jamais une école
rattachée (elle a sa propre identité), jamais une photo (elle montrerait un autre bâtiment).
"""

from __future__ import annotations

import html
import json
import re
import time
import urllib.error
import urllib.parse
import urllib.request
from collections import defaultdict

from commun import CACHE, SSL

AGENT = {"User-Agent": "hackathon-referentiel/0.1"}
SPARQL = "https://query.wikidata.org/sparql"
COMMONS = "https://commons.wikimedia.org/w/api.php"
LARGEUR = 400  # vignette servie par upload.wikimedia.org (un SVG devient un PNG)


def lire_json(req: urllib.request.Request, delai: int = 120) -> object:
    """Appel poli : une pause après chaque appel, et jusqu'à 6 reprises quand Wikimedia répond 429 ou 503."""
    for essai in range(6):
        try:
            with urllib.request.urlopen(req, timeout=delai, context=SSL) as r:
                donnees = json.load(r)
            time.sleep(1)
            return donnees
        except urllib.error.HTTPError as e:
            if e.code not in (429, 503) or essai == 5:
                raise
            time.sleep(int(e.headers.get("Retry-After") or 0) or 10 * (essai + 1))
    raise RuntimeError("inaccessible")


def _cache(cle: str, telecharger) -> object:
    chemin = CACHE / "wikidata" / f"{cle}.json"
    if chemin.exists():
        return json.loads(chemin.read_text(encoding="utf-8"))
    donnees = telecharger()
    chemin.parent.mkdir(parents=True, exist_ok=True)
    chemin.write_text(json.dumps(donnees, ensure_ascii=False), encoding="utf-8")
    return donnees


def sparql(requete: str, cle: str) -> list[dict]:
    def appel():
        corps = urllib.parse.urlencode({"query": requete, "format": "json"}).encode()
        req = urllib.request.Request(SPARQL, data=corps, headers={**AGENT, "Content-Type": "application/x-www-form-urlencoded"})
        return lire_json(req, 180)["results"]["bindings"]
    return _cache(cle, appel)


def q_de(uri: str) -> str:
    return uri.rsplit("/", 1)[1]


def numero(q: str) -> int:
    return int(q[1:])


def fichier(uri: str) -> str:
    """« http://commons.wikimedia.org/wiki/Special:FilePath/Univ-rennes-logo.png » → « Univ-rennes-logo.png »."""
    return urllib.parse.unquote(uri.rsplit("/", 1)[1])


def texte(valeur: str | None) -> str | None:
    """HTML de Commons (« <a …>Jean Dupont</a><span style="display: none;">…</span> ») → texte simple."""
    if not valeur:
        return None
    sans_caches = re.sub(r"<span[^>]*display:\s*none[^>]*>.*?</span>", "", valeur, flags=re.S)
    t = html.unescape(re.sub(r"<[^>]+>", " ", sans_caches))
    return re.sub(r"\s+", " ", t).strip() or None


def metadonnees_commons(noms: list[str]) -> dict[str, dict]:
    """Licence, auteur, vignette et page de chaque fichier Commons, par lots de 50."""
    resultat: dict[str, dict] = {}
    for k in range(0, len(noms), 50):
        lot = noms[k:k + 50]

        def appel(lot=lot):
            params = {"action": "query", "titles": "|".join("File:" + n for n in lot), "prop": "imageinfo",
                      "iiprop": "url|extmetadata", "iiurlwidth": LARGEUR, "format": "json"}
            return lire_json(urllib.request.Request(f"{COMMONS}?{urllib.parse.urlencode(params)}", headers=AGENT))
        donnees = _cache(f"commons-{k // 50:03d}-{len(noms)}", appel)
        normalise = {n["to"]: n["from"] for n in donnees.get("query", {}).get("normalized", [])}
        for page in donnees.get("query", {}).get("pages", {}).values():
            if not page.get("imageinfo"):
                continue
            ii, m = page["imageinfo"][0], page["imageinfo"][0].get("extmetadata", {})
            nom = normalise.get(page["title"], page["title"]).removeprefix("File:")
            licence = texte(m.get("LicenseShortName", {}).get("value"))
            if not licence:
                continue
            resultat[nom.replace(" ", "_")] = {
                "image_url": (ii.get("thumburl") or ii["url"]).split("?")[0],
                "file_page": ii.get("descriptionurl"),
                "author": texte(m.get("Artist", {}).get("value")),
                "license": licence,
                "attribution_required": (m.get("AttributionRequired", {}).get("value") or "").lower() == "true",
                "trademarked": "trademark" in (m.get("Restrictions", {}).get("value") or "").lower(),
            }
    return resultat


def ajouter(tables: dict[str, list[dict]]) -> dict[str, list[dict]]:
    """Ajoute la table institution_media (logo et photo) aux tables du référentiel."""
    institutions = {i["id"]: i for i in tables["institutions"]}
    rors: dict[str, set[str]] = defaultdict(set)
    uais: dict[str, set[str]] = defaultdict(set)
    wikidata: dict[str, set[str]] = defaultdict(set)
    for iid in institutions:
        if iid.startswith("uai-"):
            uais[iid].add(iid[4:].upper())
        if iid.startswith("ror-"):
            rors[iid].add(iid[4:])
    for r in tables["institution_identifiers"]:
        {"ror": rors, "uai": uais, "wikidata": wikidata}.get(r["scheme"], {}).setdefault(r["institution_id"], set()).add(
            r["value"].upper() if r["scheme"] == "uai" else r["value"])

    # 1. Éléments Wikidata par ROR et par UAI (par lots, en cache).
    def correspondances(prop: str, valeurs: list[str], cle: str) -> dict[str, set[str]]:
        par_valeur: dict[str, set[str]] = defaultdict(set)
        for k in range(0, len(valeurs), 800):
            lot = " ".join(json.dumps(v) for v in valeurs[k:k + 800])
            for r in sparql(f"SELECT ?i ?v WHERE {{ VALUES ?v {{ {lot} }} ?i wdt:{prop} ?v }}", f"{cle}-{k // 800:03d}-{len(valeurs)}"):
                par_valeur[r["v"]["value"]].add(q_de(r["i"]["value"]))
        return par_valeur
    par_ror = correspondances("P6782", sorted({v for s in rors.values() for v in s}), "ror")
    par_uai = correspondances("P3202", sorted({v for s in uais.values() for v in s}), "uai")

    element: dict[str, str] = {}
    for iid in sorted(institutions):
        for candidats in ({q for v in rors[iid] for q in par_ror.get(v, ())},
                          {q for v in uais[iid] for q in par_uai.get(v, ())},
                          set(wikidata[iid])):
            if candidats:
                element[iid] = max(candidats, key=numero)
                break

    # 2. Logo et photo de chaque élément.
    qs = sorted(set(element.values()), key=numero)
    medias: dict[str, dict[str, str]] = defaultdict(dict)
    for k in range(0, len(qs), 400):
        valeurs = " ".join("wd:" + q for q in qs[k:k + 400])
        for r in sparql(f"SELECT ?i ?logo ?petit ?photo WHERE {{ VALUES ?i {{ {valeurs} }} OPTIONAL {{ ?i wdt:P154 ?logo }} "
                        f"OPTIONAL {{ ?i wdt:P8972 ?petit }} OPTIONAL {{ ?i wdt:P18 ?photo }} }}", f"medias-{k // 400:03d}-{len(qs)}"):
            q = q_de(r["i"]["value"])
            for genre, cles in (("logo", ("logo", "petit")), ("photo", ("photo",))):
                noms = sorted(fichier(r[c]["value"]) for c in cles if c in r)
                if noms:
                    actuel = medias[q].get(genre)
                    medias[q][genre] = min([n for n in [actuel, noms[0]] if n])

    # 3. Métadonnées Commons (licence, auteur, vignette).
    noms = sorted({n.replace(" ", "_") for m in medias.values() for n in m.values()})
    meta = metadonnees_commons(noms)

    lignes: dict[tuple[str, str], dict] = {}
    for iid, q in element.items():
        for genre, nom in medias.get(q, {}).items():
            m = meta.get(nom.replace(" ", "_"))
            if m and not (m["attribution_required"] and not m["author"]):  # créditer est impossible sans auteur
                lignes[(iid, genre)] = {"institution_id": iid, "kind": genre, **m, "inherited_from": None,
                                        "source": "wikidata+commons"}
    # Seules les composantes (IUT, UFR) reprennent le logo de leur maison mère : une école rattachée (ENS Rennes,
    # Centrale Nantes, Télécom Paris, un Sciences Po…) a sa propre identité, le logo d'un autre la tromperait.
    for iid, inst in sorted(institutions.items()):
        parent = inst.get("parent_id")
        if (iid, "logo") not in lignes and parent and (parent, "logo") in lignes and inst.get("kind") in ("iut", "ufr"):
            lignes[(iid, "logo")] = {**lignes[(parent, "logo")], "institution_id": iid, "inherited_from": parent}

    return {**tables, "institution_media": [lignes[k] for k in sorted(lignes)],
            "_medias_stats": [{"elements": len(element)}]}

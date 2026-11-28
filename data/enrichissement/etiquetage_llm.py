"""Étiquetage C3 par LLM des formations sans étiquette ONISEP (T-REC-09 ; écrit par reco, accord de data : Q-REC-05).

Lit dans Supabase (lecture publique) les formations qui n'ont aucun lien `program_tags`, demande au LLM du
SSP Cloud de choisir 1 à 3 sous-domaines ONISEP dans la liste fermée de `data/sorties/tags.csv`, puis écrit :
  - `data/enrichissement/program_tags_llm.csv` : les liens au format de la table `program_tags` (program_id,
    tag_id, weight, source) ; chaque sous-domaine choisi et son domaine, `weight = 0.6`, `source = 'llm:<modèle>'` ;
  - `data/enrichissement/program_tags_llm_relecture.csv` : une ligne lisible par formation, pour la relecture.
Le LLM n'écrit aucun texte affiché : il choisit seulement des identifiants existants (sortie JSON imposée, enum),
et toute réponse est revalidée sur la liste fermée. Une formation qu'il ne sait pas classer reste sans étiquette.
`load.py --sync` ne purge que les liens de source « onisep » : ces liens survivent aux rechargements.

Relançable : les réponses sont gardées dans `data/cache/etiquetage_llm.json` (non versionné).

Variables lues dans l'environnement, sinon dans `web/.env.local` :
  NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY (ou NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY),
  LLM_BASE_URL, LLM_API_KEY, LLM_MODEL

Lancer depuis la racine du dépôt :
  python3 data/enrichissement/etiquetage_llm.py              # toutes les formations sans étiquette
  python3 data/enrichissement/etiquetage_llm.py --limite 24  # essai sur 24 formations
"""

from __future__ import annotations

import csv
import json
import os
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

RACINE = Path(__file__).resolve().parent.parent.parent
TAGS_CSV = RACINE / "data" / "sorties" / "tags.csv"
SORTIE = RACINE / "data" / "enrichissement" / "program_tags_llm.csv"
RELECTURE = RACINE / "data" / "enrichissement" / "program_tags_llm_relecture.csv"
CACHE = RACINE / "data" / "cache" / "etiquetage_llm.json"

# C3 : 1 = lien ONISEP direct, 0,8 = déduit de la même mention ailleurs (Q-REC-09), 0,6 = choisi par le LLM.
POIDS_LLM = 0.6
MAX_SOUS_DOMAINES = 3
TAILLE_LOT = 8
APPELS_PARALLELES = 4
PAGE = 1000
DELAI_LLM_S = 90
DESCRIPTION_MAX = 300
ESSAIS_LECTURE = 3
PAUSE_ESSAI_S = 10

CONSIGNE = (
    "Tu classes des formations de l'enseignement supérieur français dans la nomenclature ONISEP des "
    "sous-domaines. Pour chaque formation (intitulé, type de diplôme, niveau, début de description), choisis "
    f"de 1 à {MAX_SOUS_DOMAINES} sous-domaines dans la liste fermée, du plus central au plus secondaire. "
    "Ne choisis que ce que l'intitulé ou la description justifie clairement ; si rien ne convient, renvoie une "
    "liste vide. Réponds uniquement avec les identifiants de la liste."
)


def lire_env() -> dict[str, str]:
    valeurs = dict(os.environ)
    fichier = RACINE / "web" / ".env.local"
    if fichier.exists():
        for ligne in fichier.read_text(encoding="utf-8").splitlines():
            if "=" in ligne and not ligne.lstrip().startswith("#"):
                cle, valeur = ligne.split("=", 1)
                valeurs.setdefault(cle.strip(), valeur.strip().strip('"').strip("'"))
    cle_anon = valeurs.get("NEXT_PUBLIC_SUPABASE_ANON_KEY") or valeurs.get("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY")
    manquantes = [n for n in ("NEXT_PUBLIC_SUPABASE_URL", "LLM_BASE_URL", "LLM_API_KEY", "LLM_MODEL") if not valeurs.get(n)]
    if manquantes or not cle_anon:
        sys.exit(f"Variables manquantes : {', '.join(manquantes or ['clé publique Supabase'])} (environnement ou web/.env.local).")
    return {**valeurs, "SUPABASE_KEY": cle_anon}


def lire_tags() -> tuple[dict[str, str], dict[str, str]]:
    """Sous-domaines `mat.*` (libellé) et leur domaine parent, depuis la taxonomie C3 de data."""
    libelles: dict[str, str] = {}
    parents: dict[str, str] = {}
    with TAGS_CSV.open(encoding="utf-8", newline="") as f:
        for ligne in csv.DictReader(f):
            if ligne["id"].startswith("mat.") and ligne.get("parent_id"):
                libelles[ligne["id"]] = ligne["label"]
                parents[ligne["id"]] = ligne["parent_id"]
    return libelles, parents


def get_json(url: str, entetes: dict[str, str]) -> list | dict:
    """GET JSON avec trois essais : la base dev expire parfois quand data charge en même temps."""
    for essai in range(1, ESSAIS_LECTURE + 1):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers=entetes), timeout=60) as reponse:
                return json.load(reponse)
        except urllib.error.URLError as erreur:
            if essai == ESSAIS_LECTURE:
                raise
            print(f"  lecture Supabase en échec ({erreur}), nouvel essai dans {PAUSE_ESSAI_S} s")
            time.sleep(PAUSE_ESSAI_S)
    raise AssertionError("inaccessible")


def formations_sans_etiquette(env: dict[str, str]) -> list[dict]:
    """Formations sans aucun lien `program_tags`, par pages triées (jointure gauche, `is.null`)."""
    entetes = {"apikey": env["SUPABASE_KEY"], "Authorization": f"Bearer {env['SUPABASE_KEY']}"}
    colonnes = "id,name,degree_type,level_after_bac,admission_platform,description,program_tags!left(tag_id)"
    formations: list[dict] = []
    while True:
        params = urllib.parse.urlencode(
            {"select": colonnes, "program_tags": "is.null", "order": "id", "offset": len(formations), "limit": PAGE}
        )
        page = get_json(f"{env['NEXT_PUBLIC_SUPABASE_URL']}/rest/v1/programs?{params}", entetes)
        if not isinstance(page, list):
            sys.exit(f"Lecture des formations impossible : {page}")
        formations.extend(page)
        if len(page) < PAGE:
            return formations


def decrire(formation: dict) -> str:
    description = " ".join((formation.get("description") or "").split())[:DESCRIPTION_MAX]
    niveau = formation.get("level_after_bac")
    morceaux = [
        f"id : {formation['id']}",
        f"intitulé : {formation['name']}",
        f"type : {formation['degree_type']}",
        f"niveau : bac + {niveau}" if niveau else None,
        f"description : {description}" if description else None,
    ]
    return " | ".join(m for m in morceaux if m)


def classer_lot(lot: list[dict], libelles: dict[str, str], env: dict[str, str]) -> dict[str, list[str]]:
    """Un appel au LLM pour un lot de formations ; réponse revalidée sur les identifiants du lot et la liste fermée."""
    ids = [f["id"] for f in lot]
    schema = {
        "type": "object",
        "properties": {
            "formations": {
                "type": "array",
                "items": {
                    "type": "object",
                    "properties": {
                        "id": {"type": "string", "enum": ids},
                        "sous_domaines": {"type": "array", "items": {"type": "string", "enum": sorted(libelles)}, "maxItems": MAX_SOUS_DOMAINES},
                    },
                    "required": ["id", "sous_domaines"],
                    "additionalProperties": False,
                },
            }
        },
        "required": ["formations"],
        "additionalProperties": False,
    }
    liste = "\n".join(f"{tag} : {libelle}" for tag, libelle in sorted(libelles.items()))
    corps = {
        "model": env["LLM_MODEL"],
        "temperature": 0,
        "chat_template_kwargs": {"enable_thinking": False},
        "response_format": {"type": "json_schema", "json_schema": {"name": "etiquetage", "strict": True, "schema": schema}},
        "messages": [
            {"role": "system", "content": f"{CONSIGNE}\n\nListe fermée des sous-domaines :\n{liste}"},
            {"role": "user", "content": "\n".join(decrire(f) for f in lot)},
        ],
    }
    requete = urllib.request.Request(
        f"{env['LLM_BASE_URL'].rstrip('/')}/chat/completions",
        data=json.dumps(corps).encode("utf-8"),
        headers={"Content-Type": "application/json", "Authorization": f"Bearer {env['LLM_API_KEY']}"},
    )
    with urllib.request.urlopen(requete, timeout=DELAI_LLM_S) as reponse:
        contenu = json.load(reponse)["choices"][0]["message"]["content"]
    choix = json.loads(contenu).get("formations", [])
    resultat: dict[str, list[str]] = {i: [] for i in ids}
    for element in choix:
        if element.get("id") in resultat:
            tags = [t for t in dict.fromkeys(element.get("sous_domaines", [])) if t in libelles]
            resultat[element["id"]] = tags[:MAX_SOUS_DOMAINES]
    return resultat


def lire_cache() -> dict[str, dict]:
    return json.loads(CACHE.read_text(encoding="utf-8")) if CACHE.exists() else {}


def ecrire_cache(cache: dict[str, dict]) -> None:
    CACHE.parent.mkdir(parents=True, exist_ok=True)
    CACHE.write_text(json.dumps(cache, ensure_ascii=False, indent=1, sort_keys=True), encoding="utf-8")


def classer(a_classer: list[dict], libelles: dict[str, str], env: dict[str, str], cache: dict[str, dict]) -> None:
    """Classe les formations absentes du cache, par lots en parallèle ; un lot en échec est signalé et sauté."""
    lots = [a_classer[i : i + TAILLE_LOT] for i in range(0, len(a_classer), TAILLE_LOT)]
    print(f"{len(a_classer)} formations à classer, {len(lots)} appels au LLM ({env['LLM_MODEL']})")

    def traiter(lot: list[dict]) -> tuple[list[dict], dict[str, list[str]] | None, str | None]:
        try:
            return lot, classer_lot(lot, libelles, env), None
        except Exception as erreur:  # réseau, délai, JSON invalide : le lot sera repris au prochain lancement
            return lot, None, str(erreur)

    with ThreadPoolExecutor(APPELS_PARALLELES) as pool:
        for numero, (lot, resultat, erreur) in enumerate(pool.map(traiter, lots), 1):
            if resultat is None:
                print(f"  lot {numero} en échec ({erreur}) : repris au prochain lancement")
                continue
            for f in lot:
                cache[f["id"]] = {"intitule": f["name"], "sous_domaines": resultat[f["id"]], "modele": env["LLM_MODEL"]}
            if numero % 20 == 0:
                ecrire_cache(cache)
                print(f"  {numero} / {len(lots)} lots")
    ecrire_cache(cache)


def ecrire_sorties(formations: list[dict], cache: dict[str, dict], libelles: dict[str, str], parents: dict[str, str]) -> None:
    liens: set[tuple[str, str, str]] = set()
    with RELECTURE.open("w", encoding="utf-8", newline="") as f:
        relecture = csv.writer(f)
        relecture.writerow(["program_id", "intitule", "type", "sous_domaines"])
        for formation in sorted(formations, key=lambda x: x["id"]):
            entree = cache.get(formation["id"])
            if entree is None:
                continue
            source = f"llm:{entree['modele']}"
            for tag in entree["sous_domaines"]:
                liens.update({(formation["id"], tag, source), (formation["id"], parents[tag], source)})
            noms = " · ".join(libelles[t] for t in entree["sous_domaines"]) or "(aucun)"
            relecture.writerow([formation["id"], formation["name"], formation["degree_type"], noms])
    with SORTIE.open("w", encoding="utf-8", newline="") as f:
        sortie = csv.writer(f)
        sortie.writerow(["program_id", "tag_id", "weight", "source"])
        for program_id, tag_id, source in sorted(liens):
            sortie.writerow([program_id, tag_id, POIDS_LLM, source])
    classees = sum(1 for f in formations if cache.get(f["id"], {}).get("sous_domaines"))
    print(f"{classees} formations étiquetées sur {len(formations)}, {len(liens)} liens → {SORTIE.relative_to(RACINE)}")


def main() -> None:
    limite = None
    if "--limite" in sys.argv:
        limite = int(sys.argv[sys.argv.index("--limite") + 1])
    env = lire_env()
    libelles, parents = lire_tags()
    formations = formations_sans_etiquette(env)[:limite]
    cache = lire_cache()
    classer([f for f in formations if f["id"] not in cache], libelles, env, cache)
    ecrire_sorties(formations, cache, libelles, parents)


if __name__ == "__main__":
    main()

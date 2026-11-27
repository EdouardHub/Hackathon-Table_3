"""Domaines des adresses e-mail étudiantes : C4, `audience = 'students'` (Q-SOC-08, T-DAT-19).

Les domaines de C4 viennent des sites web des établissements : le personnel (`prof@ensai.fr`) y était
vérifié comme les étudiants (`eleve@eleve.ensai.fr`). Là où un domaine `students` existe, social ne vérifie
plus que lui (T-SOC-17, PR #95). Ce module trouve ces domaines sans rien inventer :

- pour chaque domaine d'une université ou d'une école (pas des composantes, qui suivent leur université),
  on demande au DNS public si `<préfixe>.<domaine>` reçoit des e-mails (enregistrement MX), pour des
  préfixes au sens clair (etu, etudiant, eleve, student…) ; « edu » est écarté (il peut désigner les
  enseignants) ;
- un nom inventé sert de témoin : s'il reçoit lui aussi des e-mails, le domaine accepte tout (« joker »)
  et on n'en tire rien ;
- un établissement sans domaine étudiant trouvé ne change pas : son domaine général vérifie toujours.

DNS public de Cloudflare (DNS sur HTTPS), pour ne pas dépendre du réseau local : le DNS du réseau de l'ENSAI
donne une vue interne. Réponses gardées en cache (`data/cache/dns/`) : une reconstruction redonne le même
résultat ; supprimer ce dossier pour tout revérifier.
Sortie versionnée, à relire par social : `data/sorties/domaines_etudiants.csv` (avec les serveurs de
messagerie qui servent de preuve et la date de vérification).
"""

from __future__ import annotations

import json
import urllib.parse
import urllib.request
from concurrent.futures import ThreadPoolExecutor

from commun import AUJOURDHUI, CACHE, SSL

DOH = "https://cloudflare-dns.com/dns-query"
PREFIXES = ["etu", "etud", "etudiant", "etudiants", "eleve", "eleves", "student", "students"]
TEMOIN = "zz-controle-8472"  # nom inventé : s'il reçoit des e-mails, le domaine accepte n'importe quel nom
TYPES = {"university", "engineering_school", "business_school", "art_school"}
DOSSIER = CACHE / "dns"


def mx(nom: str) -> dict:
    """Serveurs de messagerie publics (MX) de `nom` et date de la vérification, depuis le cache si possible."""
    chemin = DOSSIER / f"{nom}.json"
    if chemin.exists():
        return json.loads(chemin.read_text(encoding="utf-8"))
    url = f"{DOH}?{urllib.parse.urlencode({'name': nom, 'type': 'MX'})}"
    requete = urllib.request.Request(url, headers={"accept": "application/dns-json"})
    for essai in range(3):
        try:
            with urllib.request.urlopen(requete, timeout=20, context=SSL) as r:
                reponse = json.load(r)
            break
        except OSError:
            if essai == 2:
                raise
    # Statut DNS : 0 = réponse, 3 = le nom n'existe pas, 2 = le serveur du domaine ne répond pas correctement.
    # Seul 0 avec un MX vaut preuve ; les autres sont gardés tels quels (un nom qui ne se résout pas ne reçoit
    # pas d'e-mails non plus). Une coupure réseau, elle, arrête tout et n'est pas mise en cache.
    resultat = {"status": reponse.get("Status"),
                "mx": sorted(a["data"] for a in reponse.get("Answer", []) if a.get("type") == 15),
                "checked_on": AUJOURDHUI}
    DOSSIER.mkdir(parents=True, exist_ok=True)
    chemin.write_text(json.dumps(resultat), encoding="utf-8")
    return resultat


def recoit(reponse: dict) -> bool:
    """Vrai si le nom reçoit des e-mails (un « MX nul », `0 .`, veut dire qu'il les refuse)."""
    return reponse["status"] == 0 and any(s.split()[-1] != "." for s in reponse["mx"])


def ajouter(tables: dict) -> dict:
    institutions = {i["id"]: i for i in tables["institutions"]}
    domaines = {d["domain"]: d for d in tables["institution_email_domains"]}
    bases = sorted(d for d, ligne in domaines.items()
                   if ligne["audience"] == "all"
                   and institutions[ligne["institution_id"]]["kind"] in TYPES
                   and not institutions[ligne["institution_id"]]["parent_id"])
    noms = [f"{p}.{b}" for b in bases for p in [TEMOIN, *PREFIXES]]
    with ThreadPoolExecutor(12) as pool:
        reponses = dict(zip(noms, pool.map(mx, noms)))

    trouves, jokers = [], []
    for b in bases:
        if recoit(reponses[f"{TEMOIN}.{b}"]):
            jokers.append(b)
            continue
        iid = domaines[b]["institution_id"]
        for p in PREFIXES:
            d = f"{p}.{b}"
            # Un domaine déjà rattaché à un autre établissement n'est jamais déplacé.
            if recoit(reponses[d]) and (d not in domaines or domaines[d]["institution_id"] == iid):
                trouves.append({"institution_id": iid, "institution_name": institutions[iid]["name"],
                                "kind": institutions[iid]["kind"], "general_domain": b, "student_domain": d,
                                "mail_servers": " ".join(reponses[d]["mx"]),
                                "checked_on": reponses[d]["checked_on"]})

    for t in trouves:
        domaines[t["student_domain"]] = {"domain": t["student_domain"], "institution_id": t["institution_id"],
                                         "includes_subdomains": True, "audience": "students", "source": "dns-mx"}
    tables["institution_email_domains"] = sorted(domaines.values(), key=lambda d: d["domain"])
    tables["domaines_etudiants"] = sorted(trouves, key=lambda t: (t["kind"], t["institution_name"], t["student_domain"]))
    # Établissements testés et établissements avec au moins un domaine étudiant, par type.
    par_type = {k: (set(), set()) for k in sorted(TYPES)}
    for b in bases:
        iid = domaines[b]["institution_id"]
        par_type[institutions[iid]["kind"]][0].add(iid)
    for t in trouves:
        par_type[t["kind"]][1].add(t["institution_id"])
    tables["_domaines_etudiants_stats"] = [{"bases": len(bases), "jokers": jokers,
                                            "par_type": {k: (len(a), len(e)) for k, (a, e) in par_type.items()}}]
    return tables

"""Enrichissement du référentiel par l'ONISEP (T-DAT-08, T-DAT-11, couverture de T-DAT-10).

À partir des tables construites par commun.construire() (Parcoursup + liste du ministère) :
  1. relie chaque formation Parcoursup à son action de formation ONISEP (même UAI, intitulés proches) ;
  2. ajoute les formations post-bac de l'ONISEP absentes de Parcoursup (hors masters, qui viendront
     de Mon Master) et leurs établissements ;
  3. complète les établissements : université de rattachement (parent_id), type, site web ;
  4. construit la taxonomie C3 (domaines et sous-domaines ONISEP → tags) et les liens
     formation → étiquette (program_tags) ;
  5. mesure la couverture par domaine : part des formations ONISEP présentes dans Parcoursup seul,
     puis dans notre référentiel.

Données ONISEP : licence ODbL 1.0 (attribution « Source : Onisep » et partage à l'identique de la base dérivée).
"""

from __future__ import annotations

import re
import unicodedata
from collections import Counter, defaultdict

from commun import AUJOURDHUI, DOMAINES_EXCLUS, domaine_du_site, propre, telecharger_json

LICENCE_ODBL = "ODbL 1.0 (Onisep)"
JEUX_ONISEP = {
    "domaines": "5fa58d750a60c",       # nomenclature domaines / sous-domaines
    "actions-sup": "605344579a7d7",    # actions de formation, univers enseignement supérieur
    "structures-sup": "5fa586da5c4b6", # structures d'enseignement supérieur
    "formations": "5fa591127f501",     # catalogue national des formations (diplômes, sans lieu)
    "metiers": "5fa5949243f97",        # Idéo-Métiers : fiches métiers et leur indexation (C3 v1.1)
}

# Écoles dont le diplôme porte le nom officiel plutôt que le nom d'usage (catalogue national ONISEP).
NOMS_OFFICIELS = {"uai-0912456a": "Institut des sciences et industries du vivant et de l'environnement"}  # AgroParisTech

# Diplôme propre de chaque ENS (catalogue national ONISEP) → UAI de l'ENS. Le catalogue ne le rattache à aucun
# lieu de formation : ni Parcoursup ni les actions de formation ONISEP ne le portent.
DIPLOMES_ENS = {"FOR.12294": "0694123G", "FOR.12293": "0912423P", "FOR.12297": "0352440M", "FOR.12298": "0753455Y"}

# Types ONISEP hors périmètre : masters (Mon Master), formations après bac + 3 ou après concours.
TYPES_EXCLUS = {
    "master", "Master of Science", "mastère spécialisé", "préparation à l'agrégation", "magistère",
    "formation de fonctionnaires (après concours)", "diplôme d'ingénieur spécialisé",
}
NIVEAU_MAX = 5  # au-delà (bac + 6 et plus : médecine, mastères…), hors périmètre post-bac

# Spécialisations, souvent après un bac + 5 (question d'Edouard, C2 v1.2) : ajoutées à part, hors du périmètre
# post-bac mesuré par la couverture. Jamais sur Parcoursup ni sur Mon Master, donc sans risque de doublon.
TYPES_SPECIALISATION = {"mastère spécialisé", "Master of Science", "diplôme d'ingénieur spécialisé"}
TYPES_SPECIALISES = {"specialized_master", "master_of_science", "specialized_engineering_degree"}

# Q-REC-12 : niveau d'entrée d'un diplôme d'ingénieur que le calcul « sortie moins durée » donnerait faux. L'ESPCI
# recrute après une prépa, mais sa fiche ONISEP compte 4 ans (3 ans d'école et une année de spécialisation).
ENTREE_INGENIEUR_MANUELLE = {"onisep-af12355": 2}

# Sigles ONISEP ambigus, précisés (« ENS » seul ne dit pas laquelle).
SIGLES_ONISEP = {"0912423P": "ENS Paris-Saclay"}
TYPES_MASTER = {"master", "Master of Science"}

# T-DAT-20 : M2 à entrée directe (masters ONISEP d'1 an). Activés le 28/11 : reco exclut `degree_type = 'master'` du
# post-bac et les propose aux profils bac + 4 et bac + 5 (Q-DAT-08, PR #129 de reco). Ne pas réactiver sans
# cette exclusion : le post-bac de reco prend toute la candidature directe.
M2_DIRECTS_ACTIFS = True

TYPES_DIPLOME_ONISEP = {
    "master": "master",
    # Spécialisations (C2 v1.2) : pas des masters au sens du diplôme national.
    "Master of Science": "master_of_science", "mastère spécialisé": "specialized_master",
    "diplôme d'ingénieur spécialisé": "specialized_engineering_degree",
    "brevet de technicien supérieur": "bts", "brevet de technicien supérieur agricole": "bts",
    "bachelor universitaire de technologie": "but",
    "licence": "licence", "licence pro": "licence_pro",
    "prépa scientifique et technologique": "cpge", "prépa littéraire et artistique": "cpge",
    "prépa économique et commerciale": "cpge",
    "diplôme d'ingénieur": "engineering_degree", "cycle préparatoire intégré": "engineering_degree",
    "cycle préparatoire commun": "engineering_degree",
    "diplôme national des métiers d'art et du design": "dn_made",
    "diplôme d'études universitaires scientifiques et techniques": "deust",
    "titre professionnel": "rncp_title",
    "formation d'école spécialisée": "school_degree",
    "diplôme d'école de commerce visé de niveau bac + 4 ou 5": "school_degree",
    "diplôme d'école de commerce visé (bac + 3)": "school_degree",
    "diplôme des écoles d'architecture": "school_degree", "diplôme national d'art": "school_degree",
    "diplôme national supérieur d'expression plastique": "school_degree",
    "diplôme d'État en art": "school_degree", "diplôme d'établissement en art": "school_degree",
    "diplôme supérieur d'arts appliqués": "school_degree", "diplôme national supérieur professionnel": "school_degree",
    "diplôme universitaire de musicien intervenant": "school_degree", "diplôme d'IEP": "school_degree",
    "bachelor en sciences et ingénierie": "school_degree", "bachelor agro": "school_degree",
}

TYPES_ETABLISSEMENT_ONISEP = [  # (début du type ONISEP, kind C1)
    ("lycée", "lycee"), ("unité de formation et de recherche", "ufr"),
    ("institut universitaire de technologie", "iut"), ("université", "university"),
    ("école d'ingénieurs", "engineering_school"), ("école d'art", "art_school"),
    ("école de gestion et de commerce", "business_school"),
]

# Hébergeurs et domaines partagés : jamais utilisés comme domaine e-mail d'un établissement.
DOMAINES_PARTAGES = re.compile(
    r"(^|\.)(ac-[a-z-]+\.fr|education\.gouv\.fr|gouv\.fr|wixsite\.com|wix\.com|google\.com|free\.fr"
    r"|wanadoo\.fr|orange\.fr|sfr\.fr|facebook\.com|jimdo\.com|wordpress\.com|e-lyco\.fr|monbureaunumerique\.fr"
    r"|index-education\.net|toutatice\.fr|ent[a-z0-9-]*\.fr)$")


# --- Outils -------------------------------------------------------------------------------

def sans_accents(texte: str) -> str:
    return unicodedata.normalize("NFKD", texte).encode("ascii", "ignore").decode()


def slug(texte: str) -> str:
    return re.sub(r"[^a-z0-9]+", "-", sans_accents(texte).lower()).strip("-")


MOTS_VIDES = set("""
de des du la le les et en a au aux l d un une pour par sur avec ou dans option options parcours mention
specialite specialites formation formations diplome bac bts but brevet technicien superieur bachelor
universitaire technologie licence pro professionnelle prepa classe preparatoire cycle annee ecole
mention double portail
""".split())


def mots(libelle: str | None) -> set[str]:
    return {m for m in re.findall(r"[a-z0-9]+", sans_accents(libelle or "").lower())
            if m not in MOTS_VIDES and len(m) > 1}


def nom_formation(libelle: str) -> str:
    """« master mention informatique parcours IA » → « Master Informatique - IA », comme les masters de Mon Master ;
    les autres intitulés ONISEP restent tels quels."""
    nom = propre(libelle)
    ms = re.match(r"mastère spé\. (.+)$", nom, re.I)
    if ms:
        return f"Mastère spécialisé {ms.group(1)[:1].upper()}{ms.group(1)[1:]}"
    m = re.match(r"master mention (.+?)(?: parcours (.+))?$", nom, re.I)
    if not m:
        return nom
    mention, parcours = m.group(1), m.group(2)
    return f"Master {mention[:1].upper()}{mention[1:]}" + (f" - {parcours[:1].upper()}{parcours[1:]}" if parcours else "")


def parcours_de(a: dict) -> list[str]:
    """Parcours d'une fiche ONISEP, tirés de ses éléments d'enseignement (« parcours X | parcours Y »)."""
    elements = (a.get("af_elements_denseignement") or "").split("|")
    return [e.strip() for e in elements if e.strip().lower().startswith("parcours ")]


def libelle_m2(a: dict) -> str:
    """Intitulé d'un M2 ONISEP avec son parcours quand il n'en a qu'un : « master mention génie civil » + « parcours
    architecture bois construction » → nom_formation en fait « Master Génie civil - Architecture bois construction »."""
    libelle, parcours = a["formation_for_libelle"], parcours_de(a)
    return f"{libelle} {parcours[0]}" if len(parcours) == 1 and " parcours " not in libelle else libelle


def niveau_entree(p: dict) -> int | None:
    """Niveau minimal pour entrer, en années après le bac (C2 v1.2). Parcoursup : après le bac ; Mon Master : M1, après
    une licence ; spécialisation : niveau de sortie moins durée (mastère spécialisé bac + 6 en 1 an → bac + 5) ;
    master ONISEP d'1 an : c'est un M2, donc après un bac + 4 (T-DAT-20) ;
    BTS, BUT, DN MADE, DEUST : après le bac ; licence pro : après un bac + 2 ; diplôme d'une ENS : après une prépa ;
    diplôme d'ingénieur de l'ONISEP : niveau de sortie moins durée (3 ans jusqu'à bac + 5 → après une prépa ; prépa
    intégrée de 2 ans → après le bac ; Q-REC-12), sauf en 1 an (ambigu) et pour l'ESPCI (4 ans, mais après une prépa).
    Le reste (licences et masters de l'ONISEP en 2 ans) est inconnu."""
    sortie, duree = p.get("level_after_bac"), p.get("duration_years")
    if p["id"].startswith("psup-"):
        e = 0
    elif p["id"].startswith("mm-"):
        e = 3
    elif p["degree_type"] in TYPES_SPECIALISES:
        e = int(sortie - float(duree)) if sortie is not None and duree else None
    elif p["id"] in ENTREE_INGENIEUR_MANUELLE:
        e = ENTREE_INGENIEUR_MANUELLE[p["id"]]
    elif p["degree_type"] == "engineering_degree" and sortie is not None and duree and float(duree) > 1:
        e = int(sortie - float(duree))
    elif p["degree_type"] == "master" and p["id"].startswith("onisep-") and sortie is not None and duree and float(duree) == 1:
        e = sortie - 1
    elif p["degree_type"] in ("bts", "but", "dn_made", "deust"):
        e = 0
    elif p["degree_type"] == "licence_pro":
        e = 2
    elif p["id"] in {"onisep-" + c.replace(".", "").lower() for c in DIPLOMES_ENS}:
        e = 2
    else:
        e = None
    return e if e is not None and (sortie is None or 0 <= e < sortie) else None


def jaccard(a: set[str], b: set[str]) -> float:
    return len(a & b) / len(a | b) if a | b else 0.0


def niveau_onisep(texte: str | None) -> int | None:
    m = re.search(r"bac \+ (\d)", texte or "")
    return min(int(m.group(1)), 8) if m else None


def duree_onisep(texte: str | None) -> int | None:
    m = re.match(r"(\d+) ans?", texte or "")
    return int(m.group(1)) if m else None


def sous_domaines(indexation: str | None) -> list[tuple[str, str]]:
    """« informatique, Internet/bases de données| sciences/mathématiques » → [(domaine, sous-domaine)…]."""
    resultat = []
    for morceau in (indexation or "").split("|"):
        if "/" in morceau:
            d, s = morceau.split("/", 1)
            resultat.append((d.strip(), s.strip()))
    return resultat


def uai_rattachement(texte: str | None) -> str | None:
    m = re.search(r"\((\d{7}[A-Z])\)", texte or "")
    return m.group(1) if m else None


def charger_onisep(nom: str) -> list[dict]:
    i = JEUX_ONISEP[nom]
    return telecharger_json(f"https://data.onisep.fr/api/v1/downloads/{i}/{i}.json", f"onisep/{nom}")


# Prépas : Parcoursup ne connaît que la 1re année (« CPGE - MPSI ») ; l'ONISEP décrit chaque classe, 1re et
# 2e année (« … (MP*), 2e année »). Une classe de 2e année est la suite d'une ou plusieurs filières de 1re année.
SIGLES_CPGE = re.compile(r"\b(MPSI|MP2I|MPI|MP|PCSI|PC|PSI|PTSI|PT|BCPST|TSI|TB|TPC|ECG|ECT|ATS)\b")
SUITE_CPGE = {"MP": {"MPSI", "MP2I"}, "MPI": {"MP2I"}, "PSI": {"MPSI", "PCSI", "PTSI"}, "PC": {"PCSI"}, "PT": {"PTSI"}}


def filieres_cpge(libelle: str | None) -> set[str]:
    """Filières de 1re année auxquelles une classe prépa se rattache : « CPGE - MPSI » → {MPSI} ;
    « classe préparatoire physique et sciences de l'ingénieur (PSI*), 2e année » → {MPSI, PCSI, PTSI}."""
    texte = sans_accents(libelle or "").lower()
    cles: set[str] = set()
    for sigle in SIGLES_CPGE.findall(libelle or ""):
        cles |= SUITE_CPGE.get(sigle, {sigle})
    if "economique et commerciale generale" in texte:
        cles.add("ECG")
    if re.search(r"economique et commerciale (option )?technologique", texte):
        cles.add("ECT")
    if re.search(r"\bd1\b", texte):  # ENS Rennes D1 (économie, droit et gestion)
        cles.add("D1")
    if re.search(r"\bd2\b", texte):  # ENS Paris-Saclay (ex-Cachan) D2 (économie, méthodes quantitatives et gestion)
        cles.add("D2")
    if "b/l" in texte or "lettres et sciences sociales" in texte:
        cles.add("B/L")
    elif re.search(r"classe preparatoire de lettres|^cpge - lettres", texte):
        cles.add("Lettres")
    return cles


# Règle C (Q-REC-09) : diplômes nationaux dont la mention suffit à dire les domaines. Une formation sans fiche
# ONISEP reçoit les étiquettes que partagent au moins la moitié des formations de même diplôme et même mention.
TYPES_PAR_MENTION = {"master", "licence", "licence_pro", "but", "bts", "dn_made", "deust"}

# Étiquettes corrigées à la main pour toute une mention, à la demande de reco : source « manual », poids 1.
# Le chargement (--sync) ne purge jamais un lien « manual », et il retire les liens ONISEP enlevés ici.
# Q-REC-11 (reco, 28/11) : l'ONISEP indexe la mention « Mathématiques appliquées, statistique » en « fabrication,
# industries » (fonction production), et ni en informatique ni en économie, alors que ses parcours sont de la science
# des données, de la statistique et de l'économétrie (master de la démo : mm-1701347rrjgm).
CORRECTIONS_PAR_MENTION = [
    ("master", "Mathématiques appliquées, statistique",
     {"mat.fonction-production-generalites", "dom.matieres-premieres-fabrication-industries"},
     ["dom.informatique-internet", "mat.informatique-generalites", "dom.economie-droit-politique",
      "mat.sciences-economiques"]),
]


def cle_mention(p: dict) -> tuple[str, str] | None:
    """(« master », « informatique ») pour « Master Informatique - Parcours X » ; (« but », « informatique ») pour
    « BUT - Informatique » ; PASS compris. None pour les intitulés génériques (écoles d'ingénieurs, de commerce…)."""
    nom = p["name"] or ""
    if p["degree_type"] == "master":
        reste = nom.removeprefix("Master ").split(" - ")[0]
    else:
        reste = nom.split(" - ", 1)[1] if " - " in nom else nom
    m = mots(reste)
    if p["degree_type"] in TYPES_PAR_MENTION or "pass" in m:
        return (p["degree_type"], " ".join(sorted(m))) if m else None
    return None


# --- Enrichissement -----------------------------------------------------------------------

def enrichir(tables: dict[str, list[dict]]) -> dict[str, list[dict]]:
    """Complète les tables C1/C2/C4 et ajoute tags, program_tags (C3) et couverture_domaines."""
    institutions = {i["id"]: i for i in tables["institutions"]}
    programmes = {p["id"]: p for p in tables["programs"]}
    identifiants = {(r["scheme"], r["value"]): r["institution_id"] for r in tables["institution_identifiers"]}
    structures = {s["code_uai"].upper(): s for s in charger_onisep("structures-sup") if s.get("code_uai")}

    # UAI → id C1 : en général « uai-<uai> », mais une UAI déjà rattachée à un établissement (ENSAI et ENSAE,
    # connues d'abord par ROR) garde l'id publié.
    canon = {v: i for (sch, v), i in identifiants.items() if sch == "uai"}

    def iid_de(uai: str) -> str:
        return canon.get(uai.upper(), f"uai-{uai.lower()}")

    toutes = [a for a in charger_onisep("actions-sup") if a.get("ens_code_uai")]
    # Périmètre ajouté et mesuré : post-bac jusqu'à bac + 5, hors masters.
    actions = [a for a in toutes if a.get("for_type", "").strip() not in TYPES_EXCLUS
               and (niveau_onisep(a.get("for_niveau_de_sortie")) or 0) <= NIVEAU_MAX]
    # Fiches master de l'ONISEP : servent seulement à relier les masters de Mon Master (domaines), jamais ajoutées.
    masters_onisep = [a for a in toutes if a.get("for_type", "").strip() in TYPES_MASTER]

    # Familles d'établissements : une université, ses UFR et ses IUT. Parcoursup et l'ONISEP ne rangent
    # pas toujours une même formation sous la même UAI (université d'un côté, UFR de l'autre).
    racine = {iid_de(u): iid_de(uai_rattachement(s.get('universite_de_rattachement_libelle_et_uai')) or u)
              for u, s in structures.items()}
    famille: dict[str, set[str]] = defaultdict(set)
    for iid, r in racine.items():
        famille[r] |= {iid, r}

    def proches(iid: str) -> set[str]:
        return famille.get(racine.get(iid, iid), set()) | {iid}

    # 1. Rapprochement Parcoursup ↔ ONISEP, dans la famille de l'établissement.
    psup_par_uai: dict[str, list[dict]] = defaultdict(list)
    for p in programmes.values():
        if p["id"].startswith(("psup-", "mm-")):
            psup_par_uai[p["institution_id"]].append(p)
    actions_par_uai: dict[str, list[dict]] = defaultdict(list)
    for a in actions + masters_onisep:
        actions_par_uai[iid_de(a['ens_code_uai'])].append(a)

    def type_action(a: dict) -> str:
        return TYPES_DIPLOME_ONISEP.get(a["for_type"].strip(), "other")

    def compatibles(p: dict, a: dict) -> bool:
        tp, ta = p["degree_type"], type_action(a)
        if "master" in (tp, ta):  # un master ne se relie qu'à un master
            return tp == ta
        return tp == ta or "other" in (tp, ta) or "school_degree" in (tp, ta)

    lien_action: dict[str, list[dict]] = defaultdict(list)  # program_id → actions ONISEP
    actions_reliees: set[str] = set()
    for iid, siens in psup_par_uai.items():
        meme_lieu = actions_par_uai.get(iid, [])
        voisines = [a for j in sorted(proches(iid) - {iid}) for a in actions_par_uai.get(j, [])]
        for p in siens:
            if p["degree_type"] == "cpge" and (fp := filieres_cpge(p["name"])):
                # Prépa : toutes les classes de la même filière dans le même lycée (1re et 2e année).
                classes = [a for a in meme_lieu if type_action(a) == "cpge" and filieres_cpge(a["formation_for_libelle"]) & fp]
                if classes:
                    for a in sorted(classes, key=lambda x: x["action_de_formation_af_identifiant_onisep"]):
                        lien_action[p["id"]].append(a)
                        actions_reliees.add(a["action_de_formation_af_identifiant_onisep"])
                    continue
            mp = mots(p["name"])
            notes = []
            for a, bonus in [(a, 0.05) for a in meme_lieu] + [(a, 0.0) for a in voisines]:
                if not compatibles(p, a):
                    continue
                libelle = a["formation_for_libelle"] or ""
                # « BUT informatique parcours réalisation d'applications… » : on compare aussi la partie avant
                # « parcours », sinon un intitulé court (« BUT - Informatique ») ne ressemble à aucune fiche (Q-REC-09).
                score = max(jaccard(mp, mots(libelle)), jaccard(mp, mots(re.split(r" parcours ", libelle, flags=re.I)[0]))) + bonus
                notes.append((score, a))
            if not notes:
                continue
            # Départage stable à score égal (identifiant ONISEP) : la construction doit être reproductible.
            notes.sort(key=lambda x: (-x[0], x[1]["action_de_formation_af_identifiant_onisep"]))
            meilleur, a = notes[0]
            seul_du_type = sum(type_action(x) == p["degree_type"] for _, x in notes) == 1
            if meilleur >= 0.3 or (seul_du_type and type_action(a) == p["degree_type"] and meilleur >= 0.1):
                lien_action[p["id"]].append(a)
                actions_reliees.add(a["action_de_formation_af_identifiant_onisep"])
                # L'ONISEP fait une fiche par parcours (« BUT informatique parcours … »). Si Parcoursup ne
                # précise pas le parcours, la formation les couvre tous : on relie les fiches sœurs du même lieu.
                tronc = (a["formation_for_libelle"] or "").lower().split(" parcours ")[0].strip()
                if " parcours " in (a["formation_for_libelle"] or "").lower() and " parcours " not in p["name"].lower():
                    for _, x in notes[1:]:
                        if (x["ens_code_uai"] == a["ens_code_uai"] and type_action(x) == type_action(a)
                                and (x["formation_for_libelle"] or "").lower().split(" parcours ")[0].strip() == tronc):
                            lien_action[p["id"]].append(x)
                            actions_reliees.add(x["action_de_formation_af_identifiant_onisep"])

    # Écoles d'ingénieurs : intitulé Parcoursup générique (« Formation d'ingénieur Bac + 5 - Bac général »), qui
    # ne ressemble à aucune fiche. L'entrée post-bac mène aux spécialités de l'école : on relie toutes ses fiches
    # « diplôme d'ingénieur » et « cycle préparatoire intégré » du même lieu (Q-REC-09). Seulement les fiches d'un
    # seul site : une fiche multisite (3iL : Limoges, Nantes, Rodez) reliée ici ne serait plus ajoutée ailleurs, et
    # l'établissement de l'autre site disparaîtrait (garantie C1).
    sites_de: dict[str, set[str]] = defaultdict(set)
    for a in actions:
        sites_de[a["action_de_formation_af_identifiant_onisep"]].add(a["ens_code_uai"].upper())
    for iid, siens in psup_par_uai.items():
        for p in siens:
            if p["degree_type"] == "engineering_degree" and not lien_action.get(p["id"]):
                fiches = sorted((a for a in actions_par_uai.get(iid, []) if type_action(a) == "engineering_degree"
                                 and len(sites_de[a["action_de_formation_af_identifiant_onisep"]]) == 1),
                                key=lambda x: x["action_de_formation_af_identifiant_onisep"])
                for a in fiches:
                    lien_action[p["id"]].append(a)
                    actions_reliees.add(a["action_de_formation_af_identifiant_onisep"])

    # 2. Formations ONISEP absentes de Parcoursup.
    # ENS : ni sur Parcoursup (concours après une prépa) ni dans la liste du ministère (sauf Lyon), et Mon Master
    # range leurs masters sous l'université qui délivre le diplôme (PSL, Paris-Saclay). Pour une ENS qui n'a aucun
    # master Mon Master à son nom, on ajoute ses fiches ONISEP sous l'ENS, masters compris (agrégation exclue).
    uais_ens = {u for u, st in structures.items() if "ecole normale superieure" in sans_accents(st.get("nom") or "").lower()}
    ens_ajoutees = {u for u in uais_ens if not any(p["id"].startswith("mm-") for p in psup_par_uai.get(iid_de(u), []))}
    types_psup_par_uai = {iid: {p["degree_type"] for p in siens} for iid, siens in psup_par_uai.items()}
    nouvelles: list[dict] = []
    ecartees: list[dict] = []  # ni reliées ni ajoutées (probable doublon d'une formation Parcoursup)
    for a in actions + [m for m in masters_onisep if m["ens_code_uai"].upper() in ens_ajoutees]:
        af = a["action_de_formation_af_identifiant_onisep"]
        iid = iid_de(a['ens_code_uai'])
        diplome = type_action(a)
        if af in actions_reliees:
            continue
        if a["ens_code_uai"].upper() in ens_ajoutees:
            nouvelles.append(a)
            continue
        # Même famille d'établissements et même type qu'une formation Parcoursup non reliée :
        # probable doublon, on s'abstient.
        types_famille = set().union(*(types_psup_par_uai.get(j, set()) for j in proches(iid)))
        if diplome in types_famille and diplome not in ("other", "school_degree"):
            ecartees.append(a)
            continue
        nouvelles.append(a)

    deja = {a["action_de_formation_af_identifiant_onisep"] for a in nouvelles}
    for a in toutes:
        af = a["action_de_formation_af_identifiant_onisep"]
        if (a.get("for_type") or "").strip() in TYPES_SPECIALISATION and af not in actions_reliees and af not in deja:
            nouvelles.append(a)
            deja.add(af)

    # T-DAT-20 : M2 à entrée directe. Une fiche master de l'ONISEP d'1 an ne peut être qu'une 2e année. Mon Master ne
    # recrute qu'en 1re année : elle n'y figure donc jamais (Master ABC de l'ENSTIB, M2 des écoles d'ingénieurs…).
    # Candidature auprès de l'établissement, entrée après un bac + 4 (niveau_entree). Une fiche déjà reliée à un master
    # de Mon Master n'est pas ajoutée (doublon possible).
    m2_directs: set[str] = set()
    for a in masters_onisep:
        af = a["action_de_formation_af_identifiant_onisep"]
        if (M2_DIRECTS_ACTIFS and (a.get("for_type") or "").strip() == "master"
                and (a.get("af_duree_cycle_standard") or "").strip() == "1 an"
                and af not in actions_reliees and af not in deja):
            nouvelles.append(a)
            deja.add(af)
            m2_directs.add(af)

    for a in nouvelles:
        uai = a["ens_code_uai"].upper()
        iid = iid_de(uai)
        if iid not in institutions:
            s = structures.get(uai, {})
            lat, lon = s.get("latitude_y") or a.get("ens_latitude"), s.get("longitude_x") or a.get("ens_longitude")
            institutions[iid] = {
                "id": iid,
                "name": propre(s.get("nom") or a["lieu_denseignement_ens_libelle"]),
                "short_name": SIGLES_ONISEP.get(uai, s.get("sigle") or None),
                "country_code": "FR",
                "city": propre(s.get("commune") or a.get("ens_commune")),
                "region": s.get("region") or a.get("ens_region"),
                "latitude": float(lat) if lat not in (None, "") else None,
                "longitude": float(lon) if lon not in (None, "") else None,
                "kind": "other",
                "sector": "public" if (s.get("statut") or a.get("ens_statut") or "").startswith("public") else
                          "private" if (s.get("statut") or a.get("ens_statut") or "").startswith("priv") else None,
                "website": None,
                "parent_id": None,
                "source": "onisep",
                "license": LICENCE_ODBL,
                "imported_at": AUJOURDHUI,
                "is_demo": False,
            }
            identifiants.setdefault(("uai", uai), iid)
        af = a["action_de_formation_af_identifiant_onisep"]
        pid = "onisep-" + re.sub(r"[^a-z0-9]", "", af.lower())
        modalites = (a.get("af_modalites_scolarite") or "").lower()
        m2 = af in m2_directs
        # Un master d'1 an est un M2 : jamais sur Mon Master (1re année seulement), même pour une ENS.
        un_an = type_action(a) == "master" and (a.get("af_duree_cycle_standard") or "").strip() == "1 an"
        plusieurs = parcours_de(a) if m2 and len(parcours_de(a)) > 1 else []
        programmes[pid] = {
            "id": pid,
            "institution_id": iid,
            "name": nom_formation(libelle_m2(a) if m2 else a["formation_for_libelle"]),
            "degree_type": type_action(a),
            "level_after_bac": niveau_onisep(a.get("for_niveau_de_sortie")),
            "duration_years": duree_onisep(a.get("af_duree_cycle_standard")),
            # Un master se candidate sur Mon Master (1re année), même quand sa fiche vient de l'ONISEP (masters des
            # ENS) ; un M2 à entrée directe, auprès de l'établissement.
            "admission_platform": "direct" if m2 or un_an else "monmaster" if type_action(a) == "master" else "direct",
            "is_selective": True if type_action(a) == "master" else None,
            "capacity": None,
            "applicants": None,
            "access_rate": None,
            "apprenticeship": True if ("alternance" in modalites or "apprentissage" in modalites) else None,
            "url": a.get("af_page_web") or a.get("for_url_et_id_onisep"),
            "description": (" · ".join(["Entrée directe en 2e année de master (M2), candidature auprès de l'établissement"]
                                       + (["Parcours : " + ", ".join(x.removeprefix("parcours ") for x in plusieurs)]
                                          if plusieurs else []))
                            if m2 else None),
            "source": "onisep",
            "license": LICENCE_ODBL,
            "imported_at": AUJOURDHUI,
            "is_demo": False,
        }
        lien_action[pid].append(a)

    # Diplôme de chaque ENS (« diplôme de l'École normale supérieure de Rennes », 4 ans, bac + 5) : ce que vise un
    # élève de prépa ; sans lui, une ENS n'avait que des masters et disparaissait d'une recherche au niveau prépa.
    for f in charger_onisep("formations"):
        code = re.search(r"FOR\.\d+", f.get("url_et_id_onisep") or "")
        if not code or code.group(0) not in DIPLOMES_ENS or iid_de(DIPLOMES_ENS[code.group(0)]) not in institutions:
            continue
        pid = "onisep-" + code.group(0).replace(".", "").lower()  # « onisep-for12297 »
        nom = propre(f["libelle_formation_principal"])
        programmes[pid] = {
            "id": pid, "institution_id": iid_de(DIPLOMES_ENS[code.group(0)]), "name": nom[:1].upper() + nom[1:],
            "degree_type": "school_degree", "level_after_bac": niveau_onisep(f.get("niveau_de_sortie_indicatif")),
            "duration_years": duree_onisep(f.get("duree")), "admission_platform": "direct", "is_selective": None,
            "capacity": None, "applicants": None, "access_rate": None, "apprenticeship": None,
            "url": f.get("url_et_id_onisep"), "description": None, "source": "onisep", "license": LICENCE_ODBL,
            "imported_at": AUJOURDHUI, "is_demo": False,
        }
        # Même forme qu'une action de formation, pour que l'étape 4 lui donne ses étiquettes ONISEP.
        lien_action[pid].append({"action_de_formation_af_identifiant_onisep": code.group(0), "ens_code_uai": DIPLOMES_ENS[code.group(0)],
                                 "for_indexation_domaine_web_onisep": f.get("domainesous-domaine"),
                                 "for_niveau_de_sortie": f.get("niveau_de_sortie_indicatif"), "formation_for_libelle": nom})

    # Même trou pour d'autres écoles visées après une prépa (ENSIIE, ENSAIT, Télécom SudParis…) : leur diplôme est
    # dans le catalogue national, sans lieu. Il est rattaché à une école qui n'a encore aucun diplôme d'ingénieur ni
    # d'école chez nous, seulement si son nom complet (ou son sigle, s'il est distinctif) figure dans l'intitulé et
    # si l'intitulé ne désigne qu'une seule de ces écoles. Sinon on s'abstient.
    sans_diplome = {iid for iid, inst in institutions.items()
                    if inst["kind"] in ("engineering_school", "business_school", "art_school", "other")
                    and not any(p["institution_id"] == iid and p["degree_type"] in ("engineering_degree", "school_degree")
                                for p in programmes.values())}
    def forme(t: str | None) -> str:
        return " " + " ".join(re.findall(r"[a-z0-9]+", sans_accents(t or "").lower())) + " "
    reperes: dict[str, tuple[list[str], list[str], list[str]]] = {}
    def base(nom: str | None) -> str:
        return re.split(r" - site | site de | - campus ", nom or "", flags=re.I)[0]
    # Un nom porté par plusieurs établissements (sites de l'ENSAM…) ne désigne aucun d'eux en particulier.
    portes = Counter(forme(base(i["name"])) for i in institutions.values())
    for iid in sans_diplome:
        inst = institutions[iid]
        nom = base(inst["name"])
        if portes[forme(nom)] > 1:
            continue
        cles = [forme(x) for x in (nom, NOMS_OFFICIELS.get(iid, "")) if len(forme(x).split()) >= 2]
        # « … de ses applications de Cergy » : l'intitulé ne cite pas la ville. Sans la ville, le nom n'accepte plus de
        # suite en « de … » : « École nationale supérieure des mines » (Nancy) ne nomme pas celle de Saint-Étienne.
        sans_ville = []
        ville = forme(inst.get("city"))
        if ville.strip() and forme(nom).endswith(ville):
            sans_ville = [forme(re.sub(r"\s+(de|d'|à)?\s*" + re.escape(inst["city"]) + r"\s*$", "", nom, flags=re.I))]
        sigle = (inst.get("short_name") or "").strip()
        sigles = [forme(sigle)] if len(re.sub(r"[^A-Za-z]", "", sigle)) >= 4 and " " not in sigle else []
        if cles or sans_ville or sigles:
            reperes[iid] = (cles, sans_ville, sigles)
    # L'école doit être le premier établissement cité : « …de l'École nationale supérieure d'informatique et de
    # mathématiques appliquées de l'Institut polytechnique de Grenoble » appartient à l'école, pas au groupe.
    MARQUES = r" (ecole|institut|universite|centre|telecom|conservatoire|faculte|academie) "
    def nomme_strict(debut: str, cle: str) -> bool:
        return debut.startswith(cle) and (len(debut) == len(cle)
                                          or re.match(r"(specialite|en|parcours|option|avec) ", debut[len(cle):]) is not None)

    def nomme(debut: str, cle: str) -> bool:
        """Le nom doit être complet : « École nationale vétérinaire » ne nomme pas « École nationale vétérinaire,
        agroalimentaire et de l'alimentation » (Oniris). Après lui, l'intitulé s'arrête ou continue par « de l'… »,
        « spécialité … »."""
        return debut.startswith(cle) and (len(debut) == len(cle)
                                          or re.match(r"(de|du|des|specialite|en|parcours|option|avec) ", debut[len(cle):]) is not None)

    def premier_etablissement(libelle: str) -> str:
        m = re.search(MARQUES, libelle)
        return libelle[m.start():] if m else ""
    for f in charger_onisep("formations"):
        type_f = (f.get("libelle_type_formation") or "").strip()
        code = re.search(r"FOR\.\d+", f.get("url_et_id_onisep") or "")
        if not code or code.group(0) in DIPLOMES_ENS or not type_f.startswith(("diplôme d'ingénieur", "diplôme d'école", "autre diplôme d'État", "diplôme visé")):
            continue
        libelle = forme(f["libelle_formation_principal"])
        debut = premier_etablissement(libelle)
        ecoles = [iid for iid, (cles, sans_ville, sigles) in reperes.items()
                  if any(nomme(debut, c) for c in cles) or any(nomme_strict(debut, c) for c in sans_ville)
                  or any(sg in libelle for sg in sigles)]
        if len(ecoles) != 1:
            continue
        pid = "onisep-" + code.group(0).replace(".", "").lower()
        nom = propre(f["libelle_formation_principal"])
        programmes[pid] = {
            "id": pid, "institution_id": ecoles[0], "name": nom[:1].upper() + nom[1:],
            "degree_type": ("specialized_engineering_degree" if type_f.startswith("diplôme d'ingénieur spécialisé")
                            else "engineering_degree" if type_f.startswith("diplôme d'ingénieur") else "school_degree"),
            "level_after_bac": niveau_onisep(f.get("niveau_de_sortie_indicatif")), "duration_years": duree_onisep(f.get("duree")),
            "admission_platform": "direct", "is_selective": None, "capacity": None, "applicants": None, "access_rate": None,
            "apprenticeship": True if "apprentissage" in nom.lower() or "itii" in nom.lower() else None,
            "url": f.get("url_et_id_onisep"), "description": None, "source": "onisep", "license": LICENCE_ODBL,
            "imported_at": AUJOURDHUI, "is_demo": False,
        }
        lien_action[pid].append({"action_de_formation_af_identifiant_onisep": code.group(0), "ens_code_uai": "",
                                 "for_indexation_domaine_web_onisep": f.get("domainesous-domaine"),
                                 "for_niveau_de_sortie": f.get("niveau_de_sortie_indicatif"), "formation_for_libelle": nom})

    # 3. Établissements : type, université de rattachement, identifiant et site web ONISEP.
    sites: dict[str, str] = {}
    for a in actions:
        if a.get("ens_site_web"):
            sites.setdefault(iid_de(a['ens_code_uai']), a["ens_site_web"])
    for uai, s in structures.items():
        iid = iid_de(uai)
        inst = institutions.get(iid)
        if not inst:
            continue
        kind = next((k for debut, k in TYPES_ETABLISSEMENT_ONISEP if (s.get("type_detablissement") or "").startswith(debut)), None)
        if kind:
            inst["kind"] = kind
        parent = uai_rattachement(s.get("universite_de_rattachement_libelle_et_uai"))
        if parent and iid_de(parent) in institutions and iid_de(parent) != iid:
            inst["parent_id"] = iid_de(parent)
        ens = re.search(r"(ENS\.\d+)", s.get("url_et_id_onisep") or "")
        if ens:
            identifiants.setdefault(("onisep", ens.group(1)), iid)
        if not inst["website"] and sites.get(iid):
            inst["website"] = sites[iid]

    # Domaines e-mail : sites web propres à un seul établissement d'enseignement supérieur identifié
    # (université, UFR, IUT, école). Pas les lycées, ni les IFSI, MFR, CFA ou associations dont le site est
    # souvent celui d'un hôpital, d'une fédération ou d'un réseau : un faux « étudiant vérifié » coûterait
    # plus cher qu'un domaine manquant (repli : vérification manuelle de social).
    partage: dict[str, list[str]] = defaultdict(list)
    for iid, i in sorted(institutions.items()):
        h = domaine_du_site(i["website"])
        if h:
            partage[h].append(iid)

    def porteur(ids: list[str]) -> str | None:
        """Établissement qui reçoit un site partagé : le seul, sinon la seule fiche officielle (liste du
        ministère, Mon Master) parmi ses antennes, sinon la maison mère de tous les autres ; à défaut, personne."""
        if len(ids) == 1:
            return ids[0]
        officiels = [i for i in ids if re.search(r"mesr|monmaster", institutions[i]["source"])]
        if len(officiels) == 1:
            return officiels[0]
        meres = [i for i in ids if all(institutions[j]["parent_id"] == i for j in ids if j != i)]
        return meres[0] if len(meres) == 1 else None

    domaines = {d["domain"]: d for d in tables["institution_email_domains"]}
    sup = {"university", "ufr", "iut", "engineering_school", "business_school", "art_school"}
    for h, ids in sorted(partage.items()):
        iid = porteur(ids)
        if (iid and h not in domaines and not DOMAINES_PARTAGES.search(h) and not DOMAINES_EXCLUS.search(h)
                and institutions[iid]["kind"] in sup):
            domaines[h] = {"domain": h, "institution_id": iid, "includes_subdomains": True,
                           "audience": "all", "source": "site-web-onisep"}

    # 4. Taxonomie C3 (étiquettes ONISEP, définies avec reco) et liens formation → sous-domaine.
    nomenclature = [(r["domaine_onisep"].strip(), r["sous-domaine_onisep"].strip()) for r in charger_onisep("domaines")]
    vus_dans_actions = {ds for a in actions for ds in sous_domaines(a.get("for_indexation_domaine_web_onisep"))}
    couples = sorted(set(nomenclature) | vus_dans_actions)
    tags: dict[str, dict] = {}
    id_sous_domaine: dict[tuple[str, str], str] = {}
    for d, _ in couples:
        tid = f"dom.{slug(d)}"
        tags.setdefault(tid, {"id": tid, "level": "domain", "label": d[:1].upper() + d[1:], "parent_id": "",
                              "onisep_code": d, "source": "onisep", "license": LICENCE_ODBL})
    compte_slug = Counter(slug(s) for _, s in couples)
    for d, s in couples:
        base = slug(s) if compte_slug[slug(s)] == 1 else f"{slug(s)}-{slug(d)}"
        tid = f"mat.{base}"
        id_sous_domaine[(d, s)] = tid
        tags.setdefault(tid, {"id": tid, "level": "subject", "label": s[:1].upper() + s[1:],
                              "parent_id": f"dom.{slug(d)}", "onisep_code": f"{d}/{s}", "source": "onisep",
                              "license": LICENCE_ODBL})

    # Métiers ONISEP (Idéo-Métiers, C3 v1.1, T-DAT-15) : une étiquette « met.onisep-<numéro> » par métier, libellé
    # ONISEP tel quel, et son indexation par domaine et sous-domaine dans job_tags. Un métier sans indexation
    # reconnue n'est pas chargé. Un métier revient une fois par publication ONISEP : on fusionne ses lignes.
    job_tags: dict[tuple[str, str], dict] = {}
    for r in sorted(charger_onisep("metiers"), key=lambda x: (x.get("lien_site_onisepfr") or "", x.get("nom_publication") or "")):
        numero = re.search(r"MET\.(\d+)", r.get("lien_site_onisepfr") or "")
        if not numero:
            continue
        jid = f"met.onisep-{numero.group(1)}"
        cibles = set()
        for d, sd in sous_domaines(r.get("domainesous-domaine")):
            if (d, sd) in id_sous_domaine:
                cibles.add(id_sous_domaine[(d, sd)])
            if f"dom.{slug(d)}" in tags:
                cibles.add(f"dom.{slug(d)}")
        if not cibles:
            continue
        tags.setdefault(jid, {"id": jid, "level": "job", "label": propre(r["libelle_metier"]), "parent_id": "",
                              "onisep_code": f"MET.{numero.group(1)}", "source": "onisep", "license": LICENCE_ODBL})
        for t in cibles:
            job_tags[(jid, t)] = {"job_id": jid, "tag_id": t, "source": "onisep"}

    liens: dict[tuple[str, str], dict] = {}
    etiquettes_de: dict[str, set[tuple[str, str]]] = {}
    for pid, siennes in lien_action.items():
        etiquettes = {ds for a in siennes for ds in sous_domaines(a.get("for_indexation_domaine_web_onisep"))}
        etiquettes_de[pid] = etiquettes
        for d, s in etiquettes:
            for tid in (id_sous_domaine[(d, s)], f"dom.{slug(d)}"):
                liens[(pid, tid)] = {"program_id": pid, "tag_id": tid, "weight": 1.0, "source": "onisep"}
        p = programmes[pid]
        if p["level_after_bac"] is None:
            p["level_after_bac"] = niveau_onisep(siennes[0].get("for_niveau_de_sortie"))
        textes = sorted({s for _, s in etiquettes})
        if textes:
            p["description"] = " · ".join(x for x in [p["description"], "Domaines ONISEP : " + ", ".join(textes)] if x)

    # Règle C : formation sans fiche ONISEP → étiquettes que partagent au moins la moitié des formations de même
    # diplôme et même mention ailleurs. Déduites, donc poids 0,8 au lieu de 1 (source : ONISEP).
    donneurs: dict[tuple[str, str], list[set]] = defaultdict(list)
    for pid, etiquettes in sorted(etiquettes_de.items()):
        k = cle_mention(programmes[pid])
        if etiquettes and k:
            donneurs[k].append(etiquettes)
    deduites = 0
    for pid, p in sorted(programmes.items()):
        k = cle_mention(p)
        if etiquettes_de.get(pid) or not k or k not in donneurs:
            continue
        compte = Counter(ds for e in donneurs[k] for ds in e)
        garde = sorted(ds for ds, n in compte.items() if 2 * n >= len(donneurs[k]))
        if not garde:
            continue
        deduites += 1
        for d, s in garde:
            for tid in (id_sous_domaine[(d, s)], f"dom.{slug(d)}"):
                liens.setdefault((pid, tid), {"program_id": pid, "tag_id": tid, "weight": 0.8, "source": "onisep"})
        textes = sorted({s for _, s in garde})
        p["description"] = " · ".join(x for x in [p["description"], "Domaines ONISEP de la même mention : " + ", ".join(textes)] if x)

    # Corrections manuelles par mention (CORRECTIONS_PAR_MENTION), après toutes les règles automatiques.
    corrigees: Counter = Counter()
    for diplome, mention, retirer, ajouter in CORRECTIONS_PAR_MENTION:
        cle = cle_mention({"name": f"Master {mention}" if diplome == "master" else f"- {mention}", "degree_type": diplome})
        inconnues = [t for t in [*retirer, *ajouter] if t not in tags]
        if inconnues:
            raise SystemExit(f"Correction « {mention} » : étiquettes inconnues {inconnues}")
        for pid, p in sorted(programmes.items()):
            if cle_mention(p) != cle:
                continue
            corrigees[mention] += 1
            for tid in retirer:
                liens.pop((pid, tid), None)
            for tid in ajouter:
                liens[(pid, tid)] = {"program_id": pid, "tag_id": tid, "weight": 1.0, "source": "manual"}

    # 5. Couverture par domaine : formations ONISEP du périmètre, couvertes par Parcoursup seul puis par nous.
    couverture = []
    par_domaine: dict[str, list[dict]] = defaultdict(list)
    for a in actions:
        for d in {d for d, _ in sous_domaines(a.get("for_indexation_domaine_web_onisep"))}:
            par_domaine[d].append(a)
    nouvelles_ids = {a["action_de_formation_af_identifiant_onisep"] for a in nouvelles}
    for d, siennes in sorted(par_domaine.items()):
        ids = {a["action_de_formation_af_identifiant_onisep"] for a in siennes}
        psup, nous = len(ids & actions_reliees), len(ids & (actions_reliees | nouvelles_ids))
        couverture.append({"domain": d, "onisep_programs": len(ids),
                           "parcoursup_share": round(100 * psup / len(ids)), "our_share": round(100 * nous / len(ids))})

    # Niveau d'entrée (C2 v1.2), seulement quand il est sûr ; sinon null, jamais deviné.
    for p in programmes.values():
        p["entry_level"] = niveau_entree(p)

    return {
        "institutions": list(institutions.values()),
        "institution_identifiers": [{"institution_id": i, "scheme": s, "value": v}
                                    for (s, v), i in sorted(identifiants.items(), key=lambda x: (x[1], x[0]))],
        "programs": list(programmes.values()),
        "institution_email_domains": sorted(domaines.values(), key=lambda d: d["domain"]),
        "tags": sorted(tags.values(), key=lambda t: t["id"]),
        "program_tags": sorted(liens.values(), key=lambda l: (l["program_id"], l["tag_id"])),
        "job_tags": sorted(job_tags.values(), key=lambda l: (l["job_id"], l["tag_id"])),
        "couverture_domaines": couverture,
        "_ecartees": ecartees,  # pour l'analyse de la couverture (T-DAT-14), jamais écrit
        "_stats": [{"psup_relies": sum(1 for pid in lien_action if pid.startswith("psup-")),
                    "psup_total": sum(1 for pid in programmes if pid.startswith("psup-")),
                    "mm_relies": sum(1 for pid in lien_action if pid.startswith("mm-")),
                    "mm_total": sum(1 for pid in programmes if pid.startswith("mm-")),
                    "onisep_ajoutees": len(nouvelles), "actions_perimetre": len(actions),
                    "etiquettes_deduites": deduites, "corrections_mentions": dict(corrigees),
                    "m2_directs": len(m2_directs),
                    "m2_candidats": sum(1 for a in masters_onisep if (a.get("for_type") or "").strip() == "master"
                                        and (a.get("af_duree_cycle_standard") or "").strip() == "1 an")}],
    }

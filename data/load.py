"""Charge les CSV de supabase/seed/ dans la base Supabase (upsert : relançable sans doublon).

La chaîne de connexion est lue dans data/.env (ignoré par Git) :
    DATABASE_URL=postgresql://postgres.<ref>:<mot de passe>@aws-0-eu-west-3.pooler.supabase.com:5432/postgres
À prendre dans Supabase → bouton « Connect » → « Session pooler ».

Lancer depuis la racine du dépôt :
    uv run --project data data/load.py                                 # échantillon (supabase/seed/)
    uv run --project data data/load.py data/cache/referentiel          # France entière
    uv run --project data data/load.py data/cache/referentiel --sync   # … et supprime les lignes périmées

--sync supprime, dans la même transaction, les lignes absentes des CSV (formations retirées, doublons
fusionnés). À n'utiliser qu'avec le référentiel complet, jamais avec l'échantillon. Si une autre table
(un canal de social, par exemple) pointe encore vers un établissement à supprimer, la base refuse et
rien n'est modifié. Taxonomie C3 : une étiquette n'est jamais supprimée (garantie de C3) ; une étiquette
ONISEP absente du CSV (métiers compris) passe is_obsolete. Seuls les liens program_tags et job_tags de source « onisep » sont purgés :
ceux du LLM ou manuels ne le sont pas. Les tables dont le CSV manque (C3 dans l'échantillon) ou absentes de la base
(migration pas encore appliquée) sont sautées.
"""

from __future__ import annotations

import os
import sys
from pathlib import Path

import psycopg
from psycopg import sql

RACINE = Path(__file__).resolve().parent.parent
SEED = RACINE / "supabase" / "seed"

# Ordre de chargement (les clés étrangères d'abord) et clé de chaque table.
TABLES = [
    ("institutions", ["id"]),
    ("institution_identifiers", ["scheme", "value"]),
    ("programs", ["id"]),
    ("institution_email_domains", ["domain"]),
    ("institution_media", ["institution_id", "kind"]),
    ("tags", ["id"]),
    ("program_tags", ["program_id", "tag_id"]),
    ("job_tags", ["job_id", "tag_id"]),
    ("program_outcomes", ["program_id", "months_after"]),
]
# Tables qui pointent vers elles-mêmes : on insère sans parent, puis on pose les liens.
AUTO_REFERENCE = {"institutions": "parent_id", "tags": "parent_id"}


def lire_env() -> str:
    env = RACINE / "data" / ".env"
    if env.exists():
        for ligne in env.read_text(encoding="utf-8").splitlines():
            if "=" in ligne and not ligne.lstrip().startswith("#"):
                cle, valeur = ligne.split("=", 1)
                os.environ.setdefault(cle.strip(), valeur.strip().strip('"').strip("'"))
    url = os.environ.get("DATABASE_URL")
    if not url:
        sys.exit("DATABASE_URL manquant : ajoute-le dans data/.env (voir l'en-tête de ce script).")
    return url


def charger(cur: psycopg.Cursor, dossier: Path, table: str, cles: list[str]) -> int:
    chemin = dossier / f"{table}.csv"
    colonnes = chemin.read_text(encoding="utf-8").splitlines()[0].split(",")
    tmp = sql.Identifier(f"tmp_{table}")
    cible = sql.Identifier("public", table)
    cols = sql.SQL(", ").join(map(sql.Identifier, colonnes))

    cur.execute(sql.SQL("create temp table {} (like {} including defaults) on commit drop").format(tmp, cible))
    with chemin.open("rb") as fichier, cur.copy(
        sql.SQL("copy {} ({}) from stdin with (format csv, header true)").format(tmp, cols)
    ) as copie:
        while bloc := fichier.read(1 << 16):
            copie.write(bloc)

    parent = AUTO_REFERENCE.get(table)
    selection = [sql.SQL("null") if c == parent else sql.Identifier(c) for c in colonnes]
    maj = [c for c in colonnes if c not in cles and c != parent]
    conflit = sql.SQL("do nothing") if not maj else sql.SQL("do update set {}").format(
        sql.SQL(", ").join(sql.SQL("{0} = excluded.{0}").format(sql.Identifier(c)) for c in maj))
    cur.execute(sql.SQL("insert into {} ({}) select {} from {} on conflict ({}) {}").format(
        cible, cols, sql.SQL(", ").join(selection), tmp,
        sql.SQL(", ").join(map(sql.Identifier, cles)), conflit))
    n = cur.rowcount

    if parent:
        cur.execute(sql.SQL("update {} i set {p} = t.{p} from {} t where i.id = t.id").format(
            cible, tmp, p=sql.Identifier(parent)))
    return n


def purger(cur: psycopg.Cursor, table: str, cles: list[str]) -> None:
    """Supprime les lignes de la table absentes du CSV chargé (table temporaire tmp_<table>).

    tags : rien n'est supprimé, les étiquettes ONISEP absentes passent is_obsolete (et redeviennent
    actives si elles reviennent). program_tags : seuls les liens de source « onisep » sont purgés.
    """
    egal = sql.SQL(" and ").join(sql.SQL("t.{0} = c.{0}").format(sql.Identifier(k)) for k in cles)
    absente = sql.SQL("not exists (select 1 from {} t where {})").format(sql.Identifier(f"tmp_{table}"), egal)
    cible = sql.Identifier("public", table)
    if table == "tags":
        cur.execute(sql.SQL("update {} c set is_obsolete = {} where c.source = 'onisep' "
                            "and c.is_obsolete is distinct from {} returning c.id").format(cible, absente, absente))
        changees = [r[0] for r in cur.fetchall()]
        print(f"tags : {len(changees)} étiquettes passées obsolètes ou réactivées" + (f" ({', '.join(changees[:15])})" if changees else ""))
        return
    filtre = sql.SQL(" and c.source = 'onisep'") if table in ("program_tags", "job_tags") else sql.SQL("")
    cur.execute(sql.SQL("delete from {} c where {}{} returning {}").format(
        cible, absente, filtre, sql.SQL(", ").join(sql.SQL("c.{}").format(sql.Identifier(k)) for k in cles)))
    supprimees = [" / ".join(x.decode() if isinstance(x, bytes) else str(x) for x in r) for r in cur.fetchall()]
    apercu = ", ".join(supprimees[:15]) + (" …" if len(supprimees) > 15 else "")
    print(f"{table} : {len(supprimees)} lignes périmées supprimées" + (f" ({apercu})" if supprimees else ""))


def main() -> None:
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    sync = "--sync" in sys.argv[1:]
    dossier = (RACINE / args[0]).resolve() if args else SEED
    if not (dossier / "institutions.csv").exists():
        sys.exit(f"Pas de CSV dans {dossier} : lance d'abord data/echantillon.py ou data/referentiel.py.")
    if sync and dossier == SEED:
        sys.exit("--sync supprimerait tout ce qui n'est pas dans l'échantillon : à n'utiliser qu'avec le référentiel complet.")
    print(f"Chargement de {dossier.relative_to(RACINE)}/")
    with psycopg.connect(lire_env()) as conn, conn.cursor() as cur:
        # Une table dont le CSV manque (C3 dans l'échantillon) ou dont la migration n'est pas encore appliquée
        # (job_tags avant la fusion de reco) est sautée, au lieu de faire échouer tout le chargement.
        cur.execute("select table_name from information_schema.tables where table_schema = 'public'")
        en_base = {r[0] for r in cur.fetchall()}
        presentes = [(t, c) for t, c in TABLES if (dossier / f"{t}.csv").exists() and t in en_base]
        for table, cles in TABLES:
            if (table, cles) not in presentes:
                raison = f"pas de {table}.csv" if not (dossier / f"{table}.csv").exists() else "table absente de la base (migration pas encore appliquée)"
                print(f"{table} : {raison}, table sautée")
                continue
            print(f"{table} : {charger(cur, dossier, table, cles)} lignes")
        if sync:
            for table, cles in reversed(presentes):  # les tables qui pointent vers les autres d'abord
                purger(cur, table, cles)
        conn.commit()
    print("Chargement terminé.")


if __name__ == "__main__":
    main()

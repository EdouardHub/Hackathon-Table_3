"""Charge les CSV de supabase/seed/ dans la base Supabase (upsert : relançable sans doublon).

La chaîne de connexion est lue dans data/.env (ignoré par Git) :
    DATABASE_URL=postgresql://postgres.<ref>:<mot de passe>@aws-0-eu-west-3.pooler.supabase.com:5432/postgres
À prendre dans Supabase → bouton « Connect » → « Session pooler ».

Lancer depuis la racine du dépôt :
    uv run --project data data/load.py                          # échantillon (supabase/seed/)
    uv run --project data data/load.py data/cache/referentiel   # France entière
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
]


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

    # Les établissements peuvent pointer les uns vers les autres (parent_id) :
    # on les insère d'abord sans parent, puis on pose les liens.
    selection = [sql.SQL("null") if (table == "institutions" and c == "parent_id") else sql.Identifier(c)
                 for c in colonnes]
    maj = [c for c in colonnes if c not in cles and not (table == "institutions" and c == "parent_id")]
    conflit = sql.SQL("do nothing") if not maj else sql.SQL("do update set {}").format(
        sql.SQL(", ").join(sql.SQL("{0} = excluded.{0}").format(sql.Identifier(c)) for c in maj))
    cur.execute(sql.SQL("insert into {} ({}) select {} from {} on conflict ({}) {}").format(
        cible, cols, sql.SQL(", ").join(selection), tmp,
        sql.SQL(", ").join(map(sql.Identifier, cles)), conflit))
    n = cur.rowcount

    if table == "institutions":
        cur.execute(sql.SQL("update {} i set parent_id = t.parent_id from {} t where i.id = t.id").format(cible, tmp))
    return n


def main() -> None:
    dossier = (RACINE / sys.argv[1]).resolve() if len(sys.argv) > 1 else SEED
    if not (dossier / "institutions.csv").exists():
        sys.exit(f"Pas de CSV dans {dossier} : lance d'abord data/echantillon.py ou data/referentiel.py.")
    print(f"Chargement de {dossier.relative_to(RACINE)}/")
    with psycopg.connect(lire_env()) as conn, conn.cursor() as cur:
        for table, cles in TABLES:
            print(f"{table} : {charger(cur, dossier, table, cles)} lignes")
        conn.commit()
    print("Chargement terminé.")


if __name__ == "__main__":
    main()

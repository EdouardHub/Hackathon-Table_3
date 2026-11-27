"""Échantillon versionné du référentiel (T-DAT-05) : supabase/seed/*.csv.

Formations Parcoursup 2025 du parcours de démo (data, statistiques, MIASHS, maths en Bretagne
et en Île-de-France) et d'une filière discrète (cinéma, audiovisuel), leurs établissements,
plus ENSAI et ENSAE (ROR). Sert de maquette légère ; la France entière est dans referentiel.py.

Lancer depuis la racine du dépôt :  python3 data/echantillon.py
"""

from commun import JEU_PARCOURSUP, RACINE, construire, ecrire, enregistrements_mesr

# Sélections Parcoursup (syntaxe ODSQL de l'API du ministère).
SELECTIONS = {
    "data-stats": 'search(lib_for_voe_ins,"science des données") or search(lib_for_voe_ins,"MIASHS")'
                  ' or search(lib_for_voe_ins,"statistique")',
    "maths": 'fili="Licence" and search(lib_for_voe_ins,"mathématiques")'
             ' and (region_etab_aff="Bretagne" or region_etab_aff="Ile-de-France")',
    "cinema": 'search(lib_for_voe_ins,"audiovisuel") or search(lib_for_voe_ins,"cinéma")',
}

if __name__ == "__main__":
    formations = [f for nom, where in SELECTIONS.items()
                  for f in enregistrements_mesr(JEU_PARCOURSUP, where, f"psup-{nom}")]
    ecrire(RACINE / "supabase" / "seed", construire(formations))

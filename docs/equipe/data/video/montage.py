"""Montage de la vidéo de démo : rééchantillonne chaque prise à 30 images/s en appliquant ses segments
(vitesse 1, accélérée, ou coupée), met les deux fenêtres du Canal côte à côte, puis assemble les 5 plans.

Usage : uv run --with imageio-ffmpeg python montage.py <dossier des prises> <fichier de sortie .mp4>
"""
import json
import subprocess
import sys
from bisect import bisect_right
from pathlib import Path

import imageio_ffmpeg

FFMPEG = imageio_ffmpeg.get_ffmpeg_exe()
FPS = 30
DOSSIER = Path(sys.argv[1])
SORTIE = Path(sys.argv[2])


# Accélération globale par plan, pour caler chaque plan sur le commentaire d'Edouard (tournage.md).
FACTEUR = {"v0": 1.3, "v1": 1.0, "v2": 1.35, "v3": 1.2, "v4": 1.75}
PLAN_COURANT = ["v1"]


def timeline(prise: dict, segments: list[dict]) -> list[str]:
    """Liste des images à montrer, une par image de sortie (30 par seconde)."""
    images = prise["images"]
    temps = [i["t"] for i in images]
    sortie = []
    for seg, suivant in zip(segments, segments[1:]):
        v = seg["vitesse"]
        if v <= 0:
            continue
        v *= FACTEUR.get(PLAN_COURANT[0], 1.0)
        t = seg["t"]
        while t < suivant["t"]:
            k = bisect_right(temps, t) - 1
            sortie.append(images[max(k, 0)]["fichier"])
            t += v / FPS
    return sortie


def ecrire_concat(dossier: Path, images: list[str], fichier: Path) -> None:
    lignes = ["ffconcat version 1.0"]
    for im in images:
        lignes += [f"file '{(dossier / im).as_posix()}'", f"duration {1 / FPS:.6f}"]
    lignes.append(f"file '{(dossier / images[-1]).as_posix()}'")
    fichier.write_text("\n".join(lignes) + "\n")


def encoder(entrees: list[Path], filtre: str, sortie: Path) -> None:
    cmd = [FFMPEG, "-y", "-loglevel", "error"]
    for e in entrees:
        cmd += ["-f", "concat", "-safe", "0", "-i", str(e)]
    cmd += ["-filter_complex", filtre, "-map", "[v]", "-r", str(FPS), "-c:v", "libx264", "-preset", "medium",
            "-crf", "18", "-pix_fmt", "yuv420p", "-an", str(sortie)]
    subprocess.run(cmd, check=True)


ECHELLE = "scale=1920:1080:force_original_aspect_ratio=decrease,pad=1920:1080:(ow-iw)/2:(oh-ih)/2:color=0xF5F7FA,setsar=1"
morceaux = []
for plan in ["v0", "v1", "v2", "v3", "v4"]:
    PLAN_COURANT[0] = plan
    if plan == "v4":
        gauche, droite = DOSSIER / "v4-lea", DOSSIER / "v4-hugo"
        if not gauche.exists():
            continue
        pg, pd = (json.loads((d / "prise.json").read_text()) for d in (gauche, droite))
        segs = pg["segments"]
        ig, id_ = timeline(pg, segs), timeline(pd, segs)
        n = min(len(ig), len(id_))
        ecrire_concat(gauche, ig[:n], DOSSIER / "v4-lea.ffconcat")
        ecrire_concat(droite, id_[:n], DOSSIER / "v4-hugo.ffconcat")
        filtre = ("[0:v]scale=956:1080:force_original_aspect_ratio=decrease,pad=956:1080:(ow-iw)/2:0:color=0xF5F7FA[g];"
                  "[1:v]scale=956:1080:force_original_aspect_ratio=decrease,pad=956:1080:(ow-iw)/2:0:color=0xF5F7FA[d];"
                  "color=c=0xD5DEE8:s=8x1080:r=30[sep];[g][sep][d]hstack=inputs=3:shortest=1,setsar=1[v]")
        sortie = DOSSIER / "v4.mp4"
        encoder([DOSSIER / "v4-lea.ffconcat", DOSSIER / "v4-hugo.ffconcat"], filtre, sortie)
        duree = n / FPS
    else:
        d = DOSSIER / plan
        if not d.exists():
            continue
        prise = json.loads((d / "prise.json").read_text())
        images = timeline(prise, prise["segments"])
        ecrire_concat(d, images, DOSSIER / f"{plan}.ffconcat")
        sortie = DOSSIER / f"{plan}.mp4"
        encoder([DOSSIER / f"{plan}.ffconcat"], f"[0:v]{ECHELLE}[v]", sortie)
        duree = len(images) / FPS
    morceaux.append(sortie)
    print(f"{plan} : {duree:.1f} s")

liste = DOSSIER / "plans.txt"
liste.write_text("".join(f"file '{m.as_posix()}'\n" for m in morceaux))
subprocess.run([FFMPEG, "-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", str(liste),
                "-c", "copy", "-movflags", "+faststart", str(SORTIE)], check=True)
total = subprocess.run([FFMPEG, "-i", str(SORTIE)], capture_output=True, text=True).stderr
print([l.strip() for l in total.splitlines() if "Duration" in l][0])

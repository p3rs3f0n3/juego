"""Comprime la música del juego para la web.

Lee los originales de musica/*.mp3 (192 kbps, tal como salen de ElevenLabs) y escribe en musica/web/
copias a 96 kbps, que pesan la mitad y en chiptune no se nota la diferencia. El juego carga musica/web/.

Uso:  cd scripts && python preparar_musica.py      (necesita ffmpeg: winget install Gyan.FFmpeg)
"""
import pathlib
import shutil
import subprocess
import sys

RAIZ = pathlib.Path(__file__).resolve().parent.parent
ORIGEN = RAIZ / "musica"
DESTINO = ORIGEN / "web"


def main():
    ffmpeg = shutil.which("ffmpeg")
    if not ffmpeg:
        sys.exit("Falta ffmpeg (winget install Gyan.FFmpeg).")
    DESTINO.mkdir(exist_ok=True)
    antes = despues = 0
    for mp3 in sorted(ORIGEN.glob("*.mp3")):
        salida = DESTINO / mp3.name
        subprocess.run([ffmpeg, "-v", "error", "-y", "-i", str(mp3), "-map_metadata", "-1",
                        "-ar", "44100", "-ac", "2", "-b:a", "96k", str(salida)], check=True)
        antes += mp3.stat().st_size
        despues += salida.stat().st_size
        print(f"{mp3.name:34s} {mp3.stat().st_size // 1024:5d} KB -> {salida.stat().st_size // 1024:5d} KB")
    print(f"Total: {antes / 1e6:.1f} MB -> {despues / 1e6:.1f} MB")


if __name__ == "__main__":
    main()

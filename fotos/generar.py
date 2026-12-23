"""Genera las versiones livianas (AVIF) de cada foto y las vistas previas borrosas.
Uso, desde la carpeta web:  python fotos/generar.py [ID ...]      (necesita Pillow 11.3 o posterior)
Toma fotos/ID.jpg (1600 px) y, si existe, fotos/g/ID.jpg (2400 px, solo portada)."""
import base64, io, json, pathlib, sys
from concurrent.futures import ProcessPoolExecutor
from PIL import Image

aqui = pathlib.Path(__file__).resolve().parent
sal, js = aqui / "web", aqui.parent / "js" / "previas.js"

def una(nombre):
    im = Image.open(aqui / f"{nombre}.jpg").convert("RGB")
    def guardar(x, w):
        c = x.resize((w, round(x.height * w / x.width)), Image.LANCZOS) if w != x.width else x
        c.save(sal / f"{nombre}-{w}.avif", quality=50, speed=7, max_threads=2)
    for w in (480, 800, 1200, 1600):
        guardar(im, w)
    if (aqui / "g" / f"{nombre}.jpg").exists():
        guardar(Image.open(aqui / "g" / f"{nombre}.jpg").convert("RGB"), 2400)
    b = io.BytesIO()
    im.resize((20, max(1, round(20 * im.height / im.width))), Image.LANCZOS).save(b, "WEBP", quality=40, method=6)
    return nombre, base64.b64encode(b.getvalue()).decode()

if __name__ == "__main__":
    sal.mkdir(exist_ok=True)
    ids = sys.argv[1:] or sorted(f.stem for f in aqui.glob("*.jpg"))
    previas = json.loads(js.read_text(encoding="utf-8").split("PREVIAS = ")[1].rstrip(";\n")) if sys.argv[1:] and js.exists() else {}
    with ProcessPoolExecutor(3) as p:
        previas.update(p.map(una, ids))
    js.write_text("// Generado por fotos/generar.py: miniaturas borrosas que se ven mientras carga cada foto.\nexport const PREVIAS = " + json.dumps(previas) + ";\n", encoding="utf-8")
    print(len(ids), "fotos")

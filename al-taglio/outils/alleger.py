# Versions légères des images, pour index.html (démonstration en un fichier). Les sites à publier gardent les originaux.
import glob, os
from PIL import Image
S = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'source'); total = 0
for f in glob.glob(S + '/img/**/*.webp', recursive=True):
    r = os.path.relpath(f, S + '/img'); i = Image.open(f); i.load()
    cote, q = (320, 68) if r.startswith('pizzas/') else (1152, 62) if r == 'relief/ingredients.webp' else (460, 58) if r.startswith('relief/') and r.endswith('-c.webp') else (640, 60) if r.startswith('relief/') else (820, 62) if r.startswith('photos/') else (760, 68) if r in ('pizza.webp', 'planche.webp') else (560, 66)
    if max(i.size) > cote: k = cote / max(i.size); i = i.resize((round(i.width * k), round(i.height * k)), Image.LANCZOS)
    o = os.path.join(S, 'leger', r); os.makedirs(os.path.dirname(o), exist_ok=True); i.save(o, 'WEBP', quality=q, method=6, alpha_quality=70)
    if os.path.getsize(o) > os.path.getsize(f): open(o, 'wb').write(open(f, 'rb').read())
    total += os.path.getsize(o)
print(round(total / 1024), 'Ko')

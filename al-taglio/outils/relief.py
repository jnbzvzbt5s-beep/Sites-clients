"""Matières 3D du Sur-mesure, tirées du même moteur que les illustrations (pizzas.py) :
  relief/<pizza>-c.webp   couleur sans lumière (transparence au bord)
  relief/<pizza>-r.webp   planche grise 2x2 : pente x | pente y / brillance | hauteur
  relief/_<couche>-*.webp pâte, sauce, mozzarella, crème, crème au safran
  relief/ingredients.webp une planche d'ingrédients détourés, 3 variantes chacun
  relief/poses.json       où tombe chaque morceau, pizza par pizza
Usage : python3 relief.py <dossier>"""
import sys, os, json, zlib, numpy as np, cv2
from multiprocessing import Pool
import pizzas as P
from pizzas import Pizza, N, RAD, C, RR, smooth
TC, TR, CASE, VAR = 880, 640, 192, 3
FINS = {'origan': 46, 'poivre': 40, 'pistache': 60, 'rape': 46}          # semis : quelques grains suffisent
NOMS = ['basilic', 'ail', 'anchois', 'champignon', 'cepes', 'jambon', 'olives', 'artichaut', 'scamorza', 'chevre', 'gorgonzola', 'ricotta', 'burrata', 'salami', 'wurstel', 'thon', 'oignon', 'crevette', 'courgette', 'aubergine', 'poivrons', 'cerises', 'saucisse', 'patates', 'romarin', 'copeaux', 'parme', 'roquette', 'mortadelle', 'pesto', 'bacon', 'saumon', 'moules', 'calamars', 'noix', 'truffe', 'carbonara', 'origan', 'poivre', 'pistache', 'rape']
class Suivi(Pizza):
    def __init__(s, seed): super().__init__(seed); s.cur = None; s.poses = []; s.vig = {}; s.n = {}
    def pose(s, x, y, size, rot, f, suit=.75):
        if s.cur:
            k = s.n.get(s.cur, 0); s.n[s.cur] = k + 1; fin = size < .02
            if k < VAR and not (fin and s.cur not in FINS):            # vignette, sans déranger le hasard de la recette
                e = s.r.bit_generator.state; g = np.linspace(-1.62, 1.62, 320, dtype=np.float32); u, v = np.meshgrid(g, g)
                s.vig.setdefault(s.cur, []).append([np.array(q, np.float32) if np.ndim(q) else q for q in f(u, v)] + [size]); s.r.bit_generator.state = e
            if not fin or (s.cur in FINS and k < FINS[s.cur]): s.poses.append((s.cur, round(x, 3), round(y, 3), round(size, 3), round(float(rot) % 6.283, 2), k % VAR))
        super().pose(x, y, size, rot, f, suit)
def suivre(nom):
    o = getattr(Pizza, nom)
    def g(s, *a, **k):
        av = s.cur; s.cur = av or nom; r = o(s, *a, **k); s.cur = av; return r
    return g
for n in NOMS: setattr(Suivi, n, suivre(n))
def ombre(H): return 1 - (np.clip((cv2.GaussianBlur(H, (0, 0), 9) - H) / 16, 0, 1) * .5 + np.clip((cv2.GaussianBlur(H, (0, 0), 28) - H) / 26, 0, 1) * .28)
def ecrire(d, nom, A, H, G, al):
    H = cv2.GaussianBlur(H, (0, 0), .9) * (.35 + .65 * al); gx, gy = cv2.Sobel(H, cv2.CV_32F, 1, 0, ksize=3) / 8, cv2.Sobel(H, cv2.CV_32F, 0, 1, ksize=3) / 8
    nz = 1 / np.sqrt(1 + (gx * .95) ** 2 + (gy * .95) ** 2); col = np.clip(np.power(np.clip(A / 255, 0, 1), 2.2) * ombre(H)[..., None], 0, 1) ** (1 / 2.2) * 255
    pre = np.dstack([col[..., ::-1] * al[..., None], al * 255]).astype(np.float32); c = cv2.resize(pre, (TC, TC), interpolation=cv2.INTER_AREA); a = np.maximum(c[..., 3:] / 255, 1e-3); c[..., :3] /= a
    vide = c[..., 3] < 2; c[vide, :3] = np.array([120, 170, 214]); cv2.imwrite(f'{d}/{nom}-c.webp', np.clip(c, 0, 255).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 80])
    r = lambda q: cv2.resize(q.astype(np.float32), (TR, TR), interpolation=cv2.INTER_AREA)
    pl = np.vstack([np.hstack([r(-gx * .95 * nz) * .5 + .5, r(-gy * .95 * nz) * .5 + .5]), np.hstack([r(G), r(H) / 100])]); cv2.imwrite(f'{d}/{nom}-r.webp', cv2.cvtColor((np.clip(pl, 0, 1) * 255).astype(np.uint8), cv2.COLOR_GRAY2BGR), [cv2.IMWRITE_WEBP_QUALITY, 78])
def pizza(a):
    nom, d = a; p = Suivi(zlib.crc32(nom.encode())); p.pate(); P.R[nom](p); ecrire(d, nom, p.A, p.H, p.G, p.alpha); return nom, p.poses, p.vig
def couche(a):
    nom, d = a; p = Suivi(77); p.pate()
    if nom == '_pate': ecrire(d, nom, p.A, p.H, p.G, p.alpha); return
    H0, A0 = p.H.copy(), p.A.copy(); p.H[:] = 0
    {'_sauce': p.tomate, '_mozza': lambda: p.mozza(.56, None, .35), '_creme': lambda: p.creme(None, .45), '_safran': lambda: p.creme(P.SAFRAN, .4)}[nom]()
    al = p.zone(1.02) if nom == '_sauce' else np.clip(p.H / 5, 0, 1) if nom == '_mozza' else p.zone(1.0, .07, .034); al = smooth(.2, .8, al); ecrire(d, nom, p.A, p.H + 6 * al, p.G, al)
def vignette(q):
    m, h, col, g, size = q; m = np.clip(m, 0, 1); k = size * RAD * 3.24 / 320; H = cv2.GaussianBlur((h * m / k).astype(np.float32), (0, 0), 1.6); gx, gy = cv2.Sobel(H, cv2.CV_32F, 1, 0, ksize=3) / 8, cv2.Sobel(H, cv2.CV_32F, 0, 1, ksize=3) / 8
    nz = 1 / np.sqrt(1 + gx * gx + gy * gy); nx, ny = -gx * nz, -gy * nz; L = np.array([-.34, -.46, .82]); L /= np.linalg.norm(L); dif = np.clip(nx * L[0] + ny * L[1] + nz * L[2], 0, 1); hv = L + [0, 0, 1]; hv = hv / np.linalg.norm(hv); sp = np.clip(nx * hv[0] + ny * hv[1] + nz * hv[2], 0, 1) ** 60
    c = np.power(np.clip(np.broadcast_to(col, m.shape + (3,)) / 255, 0, 1), 2.2) * (.34 + .92 * dif)[..., None] + (sp * g * .4)[..., None]; c = np.clip(c, 0, 1) ** (1 / 2.2) * 255
    o = cv2.resize(np.dstack([c[..., ::-1] * m[..., None], m * 255]).astype(np.float32), (CASE - 8,) * 2, interpolation=cv2.INTER_AREA); al = np.maximum(o[..., 3:] / 255, 1e-3); o[..., :3] /= al
    if (o[..., 3] > 128).any(): o[o[..., 3] < 2, :3] = o[o[..., 3] > 128, :3].mean(0)
    return np.clip(o, 0, 255).astype(np.uint8)
if __name__ == '__main__':
    d = sys.argv[1]; os.makedirs(d, exist_ok=True); cv2.setNumThreads(1); poses, vig = {}, {}
    with Pool(4) as q:
        t = q.map_async(couche, [(n, d) for n in ('_pate', '_sauce', '_mozza', '_creme', '_safran')])
        for nom, po, vi in q.imap_unordered(pizza, [(n, d) for n in P.R]):
            poses[nom] = [[NOMS.index(a), *r] for a, *r in po]
            for k, l in vi.items():
                if len(vig.get(k, [])) < len(l): vig[k] = l
        t.get()
    cols = 12; lig = -(-len(NOMS) * VAR // cols); pl = np.zeros((lig * CASE, cols * CASE, 4), np.uint8)
    for i, n in enumerate(NOMS):
        for j in range(VAR):
            k = i * VAR + j; o = vignette(vig[n][j % len(vig[n])]); y, x = k // cols * CASE + 4, k % cols * CASE + 4; pl[y:y + o.shape[0], x:x + o.shape[1]] = o
    cv2.imwrite(f'{d}/ingredients.webp', pl, [cv2.IMWRITE_WEBP_QUALITY, 82])
    json.dump({'noms': NOMS, 'var': VAR, 'cols': cols, 'lig': lig, 'poses': {k: poses[k] for k in P.R}}, open(f'{d}/poses.json', 'w'), separators=(',', ':')); print(pl.shape, sum(map(len, poses.values())))

"""Rendu des 25 pizzas de la carte à partir de leurs ingrédients.
Chaque pizza est un relief (hauteur + couleur + brillance) éclairé une seule fois à la fin.
Usage : python3 pizzas.py <dossier_sortie> [nom ...]
"""
import sys, os, zlib
import numpy as np, cv2
from multiprocessing import Pool

N = 1000            # taille de travail
OUT = 620           # taille livrée
C = N / 2
RAD = N * .485
yy, xx = np.mgrid[0:N, 0:N].astype(np.float32)
U, V = (xx - C) / RAD, (yy - C) / RAD
RR, TH = np.hypot(U, V), np.arctan2(V, U)
def rgb(*c): return np.array(c, np.float32)
def smooth(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def mix(a, b, t): return a + (b - a) * (t[..., None] if np.ndim(t) else t)

class Pizza:
    def __init__(s, seed):
        s.r = np.random.default_rng(seed); s.H = np.zeros((N, N), np.float32)
        s.A = np.zeros((N, N, 3), np.float32); s.G = np.zeros((N, N), np.float32); s.pts = []
    # --- bruit ---
    def noise(s, f, o=4, n=N, gain=.5):
        out = np.zeros((n, n), np.float32); a = 1; t = 0
        for i in range(o):
            k = int(f * 2 ** i) + 3
            out += a * cv2.resize(s.r.random((k, k), dtype=np.float32), (n, n), interpolation=cv2.INTER_CUBIC); t += a; a *= gain
        return out / t
    def ring(s, k, amp):
        p = s.r.random(6) * 6.28; q = np.zeros_like(TH)
        for i, m in enumerate(k): q += np.sin(TH * m + p[i]) * amp / (1 + i * .6)
        return q
    # --- pâte ---
    def pate(s):
        n1, n2, n3 = s.noise(9), s.noise(26), s.noise(80, 3)
        R = .962 + s.ring((3, 5, 9, 14), .0052) + (n1 - .5) * .026
        w = .084 + s.ring((4, 7, 11), .008) + (n1 - .5) * .045
        c = R - w; d = (RR - c) / w
        dome = np.sqrt(np.clip(1 - d * d, 0, 1)); s.rim = dome
        inner = smooth(.0, -.12, RR - (c - w * .5)); s.R, s.edge = R, c - w * .5
        s.H = 42 * dome * (.66 + .62 * n1) + (n2 - .5) * 9 * dome + 5 * inner + (n3 - .5) * 2.4
        bake = np.clip(.18 + .62 * dome * (n1 * 1.5 - .15) + (n2 - .5) * .9, 0, 1)
        A = mix(rgb(240, 213, 164), rgb(222, 168, 100), smooth(.12, .55, bake)); A = mix(A, rgb(176, 108, 54), smooth(.5, .95, bake))
        A = mix(A, rgb(250, 236, 208), smooth(.56, .8, n2) * .55 * (1 - smooth(.4, .8, bake)))
        for _ in range(int(s.r.integers(46, 62))):            # taches de cuisson
            t = s.r.random() * 6.283; q = s.r.normal(.02, .42); sz = s.r.gamma(2.2, .0085) + .006
            ix = int((t + np.pi) / 6.2832 * N) % N
            rc = .955 - .078 + q * .07; x, y = C + RAD * rc * np.cos(t), C + RAD * rc * np.sin(t)
            g = ((xx - x) * np.cos(t) + (yy - y) * np.sin(t)) / (sz * RAD * .8); h = (-(xx - x) * np.sin(t) + (yy - y) * np.cos(t)) / (sz * RAD * 1.35)
            m = smooth(1.15, .25, np.hypot(g, h) + (n2 - .5) * 1.3) * (RR < R) * (RR > c - w * .85)
            A = mix(A, rgb(104, 58, 30), m * .8); A = mix(A, rgb(48, 29, 20), smooth(.62, 1, m) * s.r.uniform(.25, .95)); s.H += m * 3.2
        s.A = A; s.G[:] = .07; s.alpha = smooth(R + .004, R - .005, RR); s.n1, s.n2, s.n3 = n1, n2, n3
    def zone(s, f=1.0, wob=.06, d=.012): return smooth(d, -d * 1.7, RR - s.edge * f - (s.n1 - .5) * wob - (s.n2 - .5) * .05)
    def tomate(s):
        z = s.zone(1.02); a, b = s.noise(16), s.noise(60, 3)
        A = mix(rgb(150, 24, 12), rgb(214, 58, 24), smooth(.3, .72, a)); A = mix(A, rgb(232, 98, 38), smooth(.58, .85, b) * .5)
        s.A = mix(s.A, A, z); s.H += z * (3 + 5 * (b - .5)); s.G = np.maximum(s.G, z * .55)
    def mozza(s, cover=.55, teinte=None, dore=1.0):
        z = s.zone(.97, .09); a, b, c = s.noise(8, 5), s.noise(30, 4), s.noise(14, 4)
        th = np.quantile(a[RR < .75], 1 - cover); m = smooth(th - .035, th + .035, a) * z; hal = smooth(th - .11, th + .02, a) * z
        s.A = mix(s.A, rgb(233, 142, 66), hal * .55)
        A = mix(rgb(250, 233, 190), rgb(245, 214, 146), smooth(.35, .7, b)); A = mix(A, rgb(226, 158, 78), smooth(.56, .74, c) * .75 * dore)
        if teinte is not None: A = mix(A, teinte, .55 + .25 * (b - .5))
        q = s.noise(30, 4); spots = smooth(.60, .80, q) * dore; A = mix(A, rgb(222, 146, 66), smooth(.54, .72, q) * .7 * dore); A = mix(A, rgb(150, 78, 32), spots * .85)
        s.A = mix(s.A, A, m); s.H += m * (5 + 8 * b + 5 * spots); s.G = np.where(m > .3, .34, s.G)
    def creme(s, teinte=None, dore=1.0):
        z = s.zone(1.0, .07, .034); a, b, c = s.noise(10, 5), s.noise(30, 4), s.noise(15, 4)
        A = mix(rgb(252, 240, 208), rgb(246, 220, 156), smooth(.36, .66, a)); A = mix(A, rgb(232, 172, 88), smooth(.55, .75, c) * .8 * dore)
        if teinte is not None: A = mix(A, mix(teinte, rgb(226, 138, 22), smooth(.4, .72, s.noise(12, 4))), .74 + .3 * (b - .5))
        q = s.noise(27, 4); spots = smooth(.61, .82, q) * dore; A = mix(A, rgb(228, 160, 76), smooth(.54, .72, q) * .75 * dore); A = mix(A, rgb(156, 84, 34), spots * .85)
        s.A = mix(s.A, A, z); s.H += z * (1 + 13 * a + 6 * b + 3 * spots); s.G = np.where(z > .4, .36, s.G)
    # --- pose des ingrédients ---
    def lieux(s, n, lo=0., hi=.76, gap=1.0, neuf=False):
        """n points bien répartis (meilleur candidat)"""
        out = []; av = [] if neuf else s.pts
        for _ in range(n):
            best, bd = None, -1
            for _ in range(26):
                r = np.sqrt(s.r.uniform(lo * lo, hi * hi)); t = s.r.random() * 6.2832; p = (r * np.cos(t), r * np.sin(t))
                d = min([np.hypot(p[0] - q[0], p[1] - q[1]) for q in out] + [.55 * gap + .45 * np.hypot(p[0] - q[0], p[1] - q[1]) for q in av[-40:]] + [9])
                if d > bd: best, bd = p, d
            out.append(best)
        s.pts += out; return out
    def pose(s, x, y, size, rot, f, suit=.75):
        px, py = C + x * RAD, C + y * RAD; L = int(size * RAD * 1.5) + 3
        x0, x1, y0, y1 = max(0, int(px) - L), min(N, int(px) + L), max(0, int(py) - L), min(N, int(py) + L)
        if x1 - x0 < 3 or y1 - y0 < 3: return
        X, Y = xx[y0:y1, x0:x1] - px, yy[y0:y1, x0:x1] - py; k = size * RAD; c_, s_ = np.cos(rot), np.sin(rot)
        u, v = (X * c_ + Y * s_) / k, (-X * s_ + Y * c_) / k
        m, h, col, g = f(u, v); m = np.clip(m, 0, 1).astype(np.float32); H = s.H[y0:y1, x0:x1]
        kz = max(3, int(k * .7) | 1); base = cv2.GaussianBlur(H, (kz | 1, kz | 1), 0) * suit + H * (1 - suit)
        s.H[y0:y1, x0:x1] = H * (1 - m) + (base + h) * m
        s.A[y0:y1, x0:x1] = s.A[y0:y1, x0:x1] * (1 - m[..., None]) + np.broadcast_to(col, m.shape + (3,)) * m[..., None]
        s.G[y0:y1, x0:x1] = s.G[y0:y1, x0:x1] * (1 - m) + g * m
    def semis(s, n, size, cols, h=3, g=.1, hi=.78, lo=0, allonge=1.0):
        for _ in range(n):
            r = np.sqrt(s.r.uniform(lo * lo, hi * hi)); t = s.r.random() * 6.2832; col = rgb(*cols[s.r.integers(len(cols))]) * s.r.uniform(.82, 1.12); a = s.r.random(3) * 6.28
            def f(u, v, a=a, col=col):
                q = np.arctan2(v, u); R = 1 + .28 * np.sin(q * 2 + a[0]) + .16 * np.sin(q * 3 + a[1]); d = np.hypot(u / allonge, v) / R
                return smooth(1.05, .7, d), h * np.sqrt(np.clip(1 - d * d, 0, 1)), col, g
            s.pose(r * np.cos(t), r * np.sin(t), size * s.r.uniform(.6, 1.35), s.r.random() * 6.28, f, .5)
    def bruit_local(s, shape, f=6, o=3):
        n = max(shape); out = np.zeros((n, n), np.float32); a = 1; t = 0
        for i in range(o): k = f * 2 ** i + 2; out += a * cv2.resize(s.r.random((k, k), dtype=np.float32), (n, n), interpolation=cv2.INTER_CUBIC); t += a; a *= .5
        return (out / t)[:shape[0], :shape[1]]
    def tache(s, u, v, irr=.25):
        q = np.arctan2(v, u); a = s.r.random(4) * 6.28
        return np.hypot(u, v) / (1 + irr * (np.sin(2 * q + a[0]) * .5 + np.sin(3 * q + a[1]) * .4 + np.sin(5 * q + a[2]) * .25 + np.sin(9 * q + a[3]) * .12))
    def pose_n(s, n, size, f, lo=0, hi=.74, gap=1., var=.16, neuf=False, suit=.75, rot=None):
        for x, y in s.lieux(n, lo, hi, gap, neuf): s.pose(x, y, size * s.r.uniform(1 - var, 1 + var), s.r.random() * 6.28 if rot is None else rot(x, y), f, suit)

    # --- ingrédients ---
    def basilic(s, n=9):
        def f(u, v):
            w = .52 * np.power(np.clip(1 - u * u, 0, 1), .62) * (1 - .18 * u); d = np.abs(v) / np.maximum(w, 1e-3); m = smooth(1.02, .92, d) * (np.abs(u) < 1)
            ner = smooth(.05, .0, np.abs(v)) + .45 * smooth(.35, .0, np.abs(np.sin((np.abs(v) * 1.3 - u) * 9))) * (d < .95)
            col = mix(rgb(46, 104, 34), rgb(104, 158, 62), np.clip(ner, 0, 1) * .6 + .22 * (v > 0)); return m, 12 + 9 * (1 - d * d) - 9 * smooth(.16, 0, np.abs(v)) + 4 * u, col, .32
        s.pose_n(n, .125, f, hi=.66)
    def flecks(s, n, cols, size=.008, **k): s.semis(n, size, cols, **k)
    def origan(s, n=230): s.semis(n, .0075, [(78, 92, 40), (104, 112, 56), (62, 70, 34)], h=2, allonge=1.7)
    def poivre(s, n=170): s.semis(n, .0058, [(44, 34, 28), (74, 58, 44), (96, 78, 60)], h=2)
    def pistache(s, n=230): s.semis(n, .0135, [(138, 158, 66), (112, 134, 50), (164, 172, 92), (120, 96, 60)], h=6, g=.12)
    def ail(s, n=16):
        def f(u, v): d = s.tache(u * 1.0, v * 1.6, .1); return smooth(1, .88, d), 5 * (1 - d * d * .5), mix(rgb(250, 236, 196), rgb(216, 164, 92), smooth(.6, 1, d)), .3
        s.pose_n(n, .036, f)
    def anchois(s, n=9):
        def f(u, v):
            c = .16 * np.sin(u * 2.4); w = .15 * np.power(np.clip(1 - u * u, 0, 1), .5); d = np.abs(v - c) / np.maximum(w, 1e-3); m = smooth(1.05, .85, d) * (np.abs(u) < 1)
            col = mix(rgb(120, 72, 52), rgb(196, 160, 140), smooth(.5, .0, d) * .8); col = mix(col, rgb(82, 48, 38), smooth(.12, 0, np.abs(v - c - .05)) * .6); return m, 9 * np.sqrt(np.clip(1 - d * d, 0, 1)) + 2, col, .75
        s.pose_n(n, .19, f)
    def champignon(s, n=20, size=.088, chap=(214, 188, 154), chair=(238, 222, 196), lam=(132, 98, 72)):
        def f(u, v):
            cap = np.maximum(np.hypot(u / .95, (v + .12) / .72), 0); dcap = np.where(v < .16, cap, 9); pied = np.maximum(np.abs(u) / .23, np.abs(v - .42) / .46); d = np.minimum(dcap, np.power(pied, 1.0)); m = smooth(1.03, .93, d)
            col = mix(rgb(*chair), rgb(*chap), smooth(.72, .98, dcap * (dcap < 5) + 0)); g = smooth(.09, .02, np.abs(np.hypot(u / .66, (v - .1) / .3) - .92)) * (v < .16) * (np.abs(u) > .2); col = mix(col, rgb(*lam), g * .85); col = mix(col, rgb(150, 112, 80), smooth(.9, 1, d) * .6)
            return m, 8 + 3 * (1 - np.minimum(d, 1)), col, .22
        s.pose_n(n, size, f)
    def cepes(s, n=13): s.champignon(n, .118, (138, 84, 46), (226, 200, 158), (178, 146, 96))
    def jambon(s, n=11):
        def f(u, v):
            d = s.tache(u, v * 1.25, .42); b = s.bruit_local(u.shape, 4); m = smooth(1.02, .95, d); pli = np.sin(u * 5 + b * 7); col = mix(rgb(238, 156, 146), rgb(216, 112, 106), smooth(.4, .7, b)); col = mix(col, rgb(248, 200, 186), smooth(.4, 1, pli) * .5); col = mix(col, rgb(250, 224, 206), smooth(.9, 1, d) * .7)
            return m, 8 + 5 * pli + 6 * b, col, .4
        s.pose_n(n, .15, f)
    def olives(s, n=16):
        def f(u, v): d = np.hypot(u, v * 1.06); t = np.abs(d - .68) / .33; m = smooth(1.05, .88, t); return m, 13 * np.sqrt(np.clip(1 - t * t, 0, 1)) + 2, mix(rgb(34, 24, 30), rgb(78, 52, 58), smooth(.5, .3, d)), .95
        s.pose_n(n, .043, f)
    def artichaut(s, n=9):
        def f(u, v):
            m = np.zeros_like(u); h = np.zeros_like(u); col = np.zeros(u.shape + (3,), np.float32)
            for k, (a, L, w) in enumerate(((-.62, 1.0, .27), (.62, 1.0, .27), (-.34, 1.32, .27), (.34, 1.32, .27), (0, 1.5, .3))):   # feuilles, de l'extérieur vers le coeur
                x, y = (u + .78) * np.cos(a) + v * np.sin(a), -(u + .78) * np.sin(a) + v * np.cos(a); t = x / L; b = w * np.sin(np.clip(t, 0, 1) ** .72 * np.pi) ** .7 + .04
                d = np.abs(y) / b; k_ = smooth(1.05, .9, d) * (t > .02) * (t < 1); c = mix(rgb(238, 226, 168), rgb(168, 166, 92), smooth(.35, .95, t)); c = mix(c, rgb(140, 92, 50), smooth(.84, 1, t) * .7); c = c * (1 - .28 * smooth(.6, 1, d))[..., None]
                col = col * (1 - k_[..., None]) + c * k_[..., None]; h = h * (1 - k_) + (8 + 2.2 * k + 6 * np.sqrt(np.clip(1 - d * d, 0, 1))) * k_; m = np.maximum(m, k_)
            return m, h, col, .35
        for x, y in s.lieux(n, 0, .7): s.pose_col(x, y, .098 * s.r.uniform(.85, 1.15), s.r.random() * 6.28, f)
    def fromage(s, n, size, a, b, h=7, g=.3, veine=None, irr=.34, brun=0):
        def f(u, v):
            d = s.tache(u, v, irr); k = s.bruit_local(u.shape, 5); m = smooth(1.03, .86, d + (k - .5) * .2); col = mix(rgb(*a), rgb(*b), smooth(.35, .7, k))
            if veine: j = s.bruit_local(u.shape, 7); col = mix(col, rgb(*veine), smooth(.56, .68, j) * .85)
            if brun: col = mix(col, rgb(150, 78, 30), smooth(.6, .74, s.bruit_local(u.shape, 9)) * brun)
            return m, h * (.6 + k) * np.sqrt(np.clip(1.15 - d * d, 0, 1)), col, g
        s.pose_n(n, size, f)
    def scamorza(s, n=9): s.fromage(n, .115, (238, 188, 104), (214, 144, 62), 6, .4, brun=.9)
    def chevre(s, n=13): s.fromage(n, .062, (255, 252, 242), (244, 232, 208), 15, .1)
    def gorgonzola(s, n=13): s.fromage(n, .078, (250, 240, 208), (238, 222, 172), 9, .4, veine=(84, 116, 110))
    def ricotta(s, n=12): s.fromage(n, .068, (255, 253, 248), (246, 240, 226), 18, .16)
    def burrata(s, n=8, size=.12):
        def f(u, v):
            k, j = s.bruit_local(u.shape, 5, 4), s.bruit_local(u.shape, 11, 3); d = s.tache(u, v * 1.15, .5) + (k - .5) * .6; m = smooth(1.02, .82, d)
            return m, 15 * np.sqrt(np.clip(1.1 - d, 0, 1)) + 12 * k + 6 * j, mix(rgb(255, 254, 248), rgb(240, 232, 214), smooth(.55, .3, k)), .5
        s.pose_n(n, size, f, hi=.62)
    def salami(s, n=17):
        def f(u, v):
            d = np.hypot(u, v) * (1 + .02 * np.sin(np.arctan2(v, u) * 7)); k = s.bruit_local(u.shape, 13, 2); j = s.bruit_local(u.shape, 6); m = smooth(1.01, .95, d)
            col = mix(rgb(186, 44, 24), rgb(150, 26, 16), smooth(.4, .7, j)); col = mix(col, rgb(240, 172, 130), smooth(.62, .74, k) * .8); col = mix(col, rgb(108, 22, 14), smooth(.84, 1, d) * .75); return m, 7 + 9 * smooth(.6, 1, d) + 2 * j, col, .8
        s.pose_n(n, .096, f)
    def wurstel(s, n=24):
        def f(u, v): d = np.hypot(u, v * 1.12); m = smooth(1.02, .93, d); k = s.bruit_local(u.shape, 7); return m, 14 * np.power(np.clip(1.06 - d * d, 0, 1), .35), mix(mix(rgb(242, 172, 136), rgb(228, 146, 108), k), rgb(172, 74, 36), smooth(.78, .98, d)), .6
        s.pose_n(n, .05, f)
    def thon(s, n=24):
        def f(u, v): d = s.tache(u, v * 1.4, .5); k = np.sin(v * 17 + s.bruit_local(u.shape, 5) * 6); m = smooth(1.03, .88, d); return m, 13 * np.sqrt(np.clip(1.05 - d * d, 0, 1)) + 2.5 * k, mix(rgb(226, 184, 150), rgb(184, 128, 94), smooth(-.4, .9, k) * .7), .25
        s.pose_n(n, .062, f)
    def oignon(s, n=17, size=.082):
        def f(u, v):
            m = np.zeros_like(u); h = np.zeros_like(u); col = np.zeros(u.shape + (3,), np.float32); q = np.arctan2(v, u); a0 = s.r.random() * 6.28
            ox, oy = s.r.uniform(-.16, .16, 2)
            for R, ex, ey in ((1.0, 0, 0), (.62, ox, oy), (.3, -oy * .8, ox * .8)):
                rr = np.hypot(u - ex, (v - ey) * 1.12) * (1 + .045 * np.sin(q * 2 + a0 + R * 5)); t = np.abs(rr - R) / .1; k = smooth(1.05, .7, t)
                c = mix(rgb(232, 190, 214), rgb(142, 40, 98), smooth(-.05, .06, rr - R + .01)); col = col * (1 - k[..., None]) + c * k[..., None]; h = np.maximum(h, k * 9); m = np.maximum(m, k)
            return m, h, col, .45
        for x, y in s.lieux(n, 0, .74, .6):
            s.pose_col(x, y, size * s.r.uniform(.7, 1.2), s.r.random() * 6.28, f)
    def pose_col(s, x, y, size, rot, f):
        def g(u, v): m, h, col, gl = f(u, v); return m, h, col / np.maximum(m, .02)[..., None], gl
        s.pose(x, y, size, rot, g, .6)
    def crevette(s, n=15, size=.088):
        def f(u, v):
            q = np.arctan2(v, u); r = np.hypot(u, v); w = .3 * (1 - .24 * (q + 2.2) / 4.4); inn = np.abs(q) < 2.25; t = np.abs(r - .68) / np.maximum(w, .06); m = smooth(1.04, .9, t) * smooth(2.3, 2.2, np.abs(q)); st = np.sin(q * 9.5)
            queue = smooth(1.0, .8, np.hypot((u + .62) / .34, (v + .62) / .2)); col = mix(rgb(252, 190, 156), rgb(240, 118, 76), smooth(.1, .9, st) * .85); col = mix(col, rgb(222, 72, 40), queue * .9); m = np.maximum(m, queue)
            return m, 15 * np.sqrt(np.clip(1.05 - t * t, 0, 1)) * inn + 1.6 * st + 4 * queue, col, .6
        s.pose_n(n, size, f)
    def courgette(s, n=18):
        def f(u, v): d = np.hypot(u, v * 1.08); m = smooth(1.01, .95, d); q = np.arctan2(v, u); gr = smooth(.09, .02, np.abs(np.hypot(u, v) - .42)) * smooth(.2, .8, np.sin(q * 9)); k = s.bruit_local(u.shape, 6); col = mix(rgb(226, 226, 158), rgb(196, 204, 116), smooth(.4, .9, d)); col = mix(col, rgb(246, 240, 196), gr * .8); col = mix(col, rgb(168, 118, 50), smooth(.56, .72, k) * .55); return m, 7 + 2 * (d > .85), mix(col, rgb(62, 104, 38), smooth(.84, .93, d)), .4
        s.pose_n(n, .078, f)
    def aubergine(s, n=9):
        def f(u, v): d = np.hypot(u, v * 1.2) * (1 + .03 * np.sin(5 * np.arctan2(v, u))); m = smooth(1.01, .95, d); k = s.bruit_local(u.shape, 6); gr = smooth(.35, .8, np.sin(u * 8)); col = mix(rgb(208, 170, 110), rgb(150, 104, 60), smooth(.35, .7, k)); col = mix(col, rgb(70, 40, 26), gr * .6); return m, 6 + 3 * k, mix(col, rgb(62, 28, 56), smooth(.86, .95, d)), .4
        s.pose_n(n, .102, f)
    def poivrons(s, n=22, cols=((212, 38, 20), (242, 176, 28), (196, 28, 18))):
        for x, y in s.lieux(n, 0, .74, .8):
            base = rgb(*cols[s.r.integers(len(cols))]); cu = s.r.uniform(.25, .7) * s.r.choice([-1, 1])
            def f(u, v, base=base, cu=cu): c = cu * (u * u - .35); d = np.abs(v - c) / .17; m = smooth(1.05, .85, d) * smooth(1, .93, np.abs(u)); return m, 12 * np.sqrt(np.clip(1.02 - d * d * .8, 0, 1)), mix(base, base * .62, smooth(.4, 1, d) * .7), .95
            s.pose(x, y, .098 * s.r.uniform(.75, 1.2), s.r.random() * 6.28, f, .7)
    def cerises(s, n=12):
        def f(u, v): d = np.hypot(u, v); m = smooth(1.02, .94, d); q = np.arctan2(v, u); lo = smooth(.62, .5, d) * smooth(.0, .5, np.abs(np.sin(q * 1.5 + .4))); col = mix(rgb(214, 34, 16), rgb(240, 120, 56), lo * .7); gr = smooth(.62, .8, s.bruit_local(u.shape, 14, 1)) * lo; return m, 15 * np.power(np.clip(1.03 - d * d, 0, 1), .4) - 4 * lo, mix(col, rgb(248, 214, 130), gr), .9
        s.pose_n(n, .057, f)
    def saucisse(s, n=26):
        def f(u, v): k = s.bruit_local(u.shape, 6, 4); d = s.tache(u, v * 1.15, .4) + (k - .5) * .35; m = smooth(1.02, .88, d); col = mix(rgb(196, 118, 92), rgb(142, 74, 50), smooth(.35, .65, k)); col = mix(col, rgb(236, 186, 154), smooth(.68, .8, s.bruit_local(u.shape, 10, 2)) * .6); return m, 17 * np.sqrt(np.clip(1.05 - d * d, 0, 1)) + 7 * k, col, .4
        s.pose_n(n, .05, f, var=.35)
    def patates(s, n=19):
        def f(u, v): d = np.hypot(u, v * 1.1) * (1 + .04 * np.sin(4 * np.arctan2(v, u) + 1)); m = smooth(1.01, .95, d); k = s.bruit_local(u.shape, 6); col = mix(rgb(250, 226, 138), rgb(240, 200, 98), smooth(.3, .7, k)); col = mix(col, rgb(186, 112, 44), np.clip(smooth(.78, 1, d) * .7 + smooth(.6, .74, k) * .6, 0, 1)); return m, 8 + 3 * k, col, .42
        s.pose_n(n, .096, f)
    def romarin(s, n=64):
        def f(u, v): d = np.abs(v + .12 * u * u) / .085; m = smooth(1.1, .7, d) * smooth(1, .9, np.abs(u)); return m, 7, mix(rgb(70, 98, 50), rgb(128, 146, 92), smooth(.5, 0, d) * .5), .2
        s.pose_n(n, .042, f, neuf=True, hi=.76)
    def copeaux(s, n=18, col=(250, 235, 188), size=.075):
        for x, y in s.lieux(n, 0, .68, neuf=True):
            q = np.sort(s.r.random(5) * 6.28); q = q + np.arange(5) * .02; dd = s.r.uniform(.5, .95, 5); tl = s.r.uniform(-5, 5, 2)
            def f(u, v, q=q, dd=dd, tl=tl):
                e = np.max(np.stack([(u * np.cos(a) + v * 1.45 * np.sin(a)) / b for a, b in zip(q, dd)] + [np.abs(u) / 1.0, np.abs(v) / .72]), 0); k = s.bruit_local(u.shape, 9, 3); m = smooth(1.0, .95, e + (k - .5) * .12)
                return m, 15 + tl[0] * u + tl[1] * v + 2 * k, mix(rgb(*col), rgb(*col) * rgb(.94, .89, .76), smooth(.35, .7, k)), .2
            s.pose(x, y, size * s.r.uniform(.6, 1.25), s.r.random() * 6.28, f, .85)
    def rape(s, n=90, col=((252, 240, 204), (244, 224, 170))): s.semis(n, .013, list(col), h=5, allonge=2.4, g=.15)
    def parme(s, n=9):
        def f(u, v):
            k = s.bruit_local(u.shape, 4); d = s.tache(u, v * 1.35, .4) + (k - .5) * .18; m = smooth(1.02, .96, d); pli = np.sin(v * 7 + 2.2 * np.sin(u * 2.4) + k * 5); col = mix(rgb(176, 66, 62), rgb(206, 104, 90), smooth(-.6, .8, pli)); col = mix(col, rgb(138, 44, 46), smooth(.6, .8, k) * .5); gras = smooth(.80, .93, d + .1 * np.sin(u * 4)); col = mix(col, rgb(248, 224, 206), gras * .85 + smooth(.93, 1, np.sin(u * 3.3 + k * 9)) * .35 * (1 - gras))
            return m, 11 + 8 * pli + 7 * k, col, .5
        s.pose_n(n, .165, f, hi=.6)
    def roquette(s, n=62, size=.125):
        def f(u, v):
            lob = .15 + .2 * np.abs(np.sin((u + .1) * 5.4)) * smooth(-.6, .1, u) + .13 * smooth(.2, .75, u); lob = np.where(u < -.35, .028, lob) * np.sqrt(np.clip(1.04 - u * u, 0, 1)); cc = .16 * np.sin(u * 2.2); d = np.abs(v - cc) / np.maximum(lob, .01); m = smooth(1.05, .85, d) * (np.abs(u) < 1)
            ner = smooth(.035, .0, np.abs(v - cc)); t = s.r.uniform(.78, 1.16); col = mix(rgb(66, 116, 34) * t, rgb(156, 188, 92), ner * .75); return m, 17 + 7 * (1 - np.minimum(d, 1)) + 7 * u * s.r.uniform(-1, 1), col, .28
        s.pose_n(n, size, f, neuf=True, var=.3, hi=.6, suit=.85)
    def mortadelle(s, n=8):
        pts = s.lieux(n, 0, .58)
        for x, y in pts:
            k0 = s.r.random(3) * 6.28
            def f(u, v):
                d = np.hypot(u, v * 1.06) * (1 + .03 * np.sin(4 * np.arctan2(v, u) + k0[1])); m = smooth(1.01, .97, d); b = s.bruit_local(u.shape, 4); pli = np.sin(u * 3.6 + b * 6 + k0[0]); col = mix(rgb(244, 184, 172), rgb(228, 146, 136), smooth(-.5, .9, pli) * .8)
                j = s.bruit_local(u.shape, 15, 1); col = mix(col, rgb(255, 236, 224), smooth(.78, .86, j)); j2 = s.bruit_local(u.shape, 11, 1); col = mix(col, rgb(142, 152, 74), smooth(.9, .95, j2)); col = mix(col, rgb(206, 116, 104), smooth(.93, 1, d) * .7); return m, 10 + 9 * pli + 6 * b, col, .42
            s.pose(x, y, .215 * s.r.uniform(.88, 1.1), k0[2], f, .8)
    def pesto(s, n=7, col=(140, 156, 62)):
        def f(u, v): k = s.bruit_local(u.shape, 6, 4); d = s.tache(u, v * 1.3, .5) + (k - .5) * .7; m = smooth(1.0, .8, d); return m * .95, 4 + 9 * k, mix(rgb(*col), rgb(*col) * rgb(.68, .72, .5), smooth(.35, .7, k)), .5
        s.pose_n(n, .17, f, neuf=True, hi=.66)
        s.semis(260, .010, [(118, 136, 50), (164, 178, 92), (142, 156, 66)], h=4)
    def bacon(s, n=15):
        for x, y in s.lieux(n, 0, .72):
            p = s.r.random() * 6.28
            def f(u, v): c = .1 * np.sin(u * 5 + p); d = np.abs(v - c) / .27; m = smooth(1.03, .92, d) * smooth(1, .95, np.abs(u) + .04 * np.sin(v * 20)); st = np.sin((v - c) * 15 + .8 * np.sin(u * 3)); col = mix(rgb(176, 62, 48), rgb(246, 200, 168), smooth(.0, .7, st)); k = s.bruit_local(u.shape, 7); col = mix(col, rgb(112, 46, 24), smooth(.55, .72, k) * .55); return m, 10 + 7 * np.sin(u * 5 + p) + 3 * st, col, .65
            s.pose(x, y, .125 * s.r.uniform(.75, 1.15), s.r.random() * 6.28, f, .7)
    def saumon(s, n=10):
        for x, y in s.lieux(n, 0, .66):
            p = s.r.random(3) * 6.28
            def f(u, v): k = s.bruit_local(u.shape, 4); d = s.tache(u, v * 1.55, .34) + (k - .5) * .12; m = smooth(1.02, .95, d); st = np.sin(u * 12 + v * 5 + 1.5 * np.sin(v * 4 + p[0])); col = mix(rgb(244, 118, 64), rgb(228, 90, 46), smooth(.35, .7, k)); col = mix(col, rgb(255, 204, 168), smooth(.8, 1, st) * .5); col = mix(col, rgb(196, 78, 48), smooth(.9, 1, d) * .5); return m, 11 + 8 * np.sin(v * 5 + p[1] + u * 1.5) + 4 * k, col, .62
            s.pose(x, y, .165 * s.r.uniform(.8, 1.12), p[2], f, .8)
    def moules(s, n=9):
        def f(u, v): d = np.hypot(u, v / (.52 * (1.05 - .3 * u))); m = smooth(1.02, .95, d); e = np.hypot((u + .05) / .7, v / .3); ch = smooth(1.05, .85, e); col = mix(rgb(34, 34, 52), rgb(96, 100, 128), smooth(.75, 1, d)); col = mix(col, rgb(236, 148, 58), ch); return m, 12 + 6 * smooth(.7, 1, d) + 8 * ch * (1 - e * .5), col, .95
        s.pose_n(n, .085, f)
    def calamars(s, n=12):
        def f(u, v): d = np.hypot(u, v * 1.12); t = np.abs(d - .72) / .26; m = smooth(1.05, .88, t); return m, 13 * np.sqrt(np.clip(1.04 - t * t, 0, 1)), mix(rgb(252, 240, 224), rgb(236, 196, 172), smooth(.7, 1, d)), .6
        s.pose_n(n, .07, f, var=.25)
    def noix(s, n=17):
        def f(u, v): k = np.sin(u * 11 + 3 * np.sin(v * 6)) * np.sin(v * 9 + 2 * np.sin(u * 5)); d = s.tache(u, v * 1.2, .22) - .05 * k; m = smooth(1.02, .92, d); fente = smooth(.1, 0, np.abs(v)); return m, 17 * np.sqrt(np.clip(1.05 - d * d, 0, 1)) + 5 * k - 6 * fente, mix(rgb(214, 160, 100), rgb(146, 92, 48), np.clip(smooth(.3, -.8, k) + fente * .5, 0, 1)), .25
        s.pose_n(n, .054, f)
    def truffe(s, n=8): s.pesto_truffe(n)
    def pesto_truffe(s, n):
        def f(u, v): k = s.bruit_local(u.shape, 6, 4); d = s.tache(u, v * 1.4, .5) + (k - .5) * .8; m = smooth(1, .72, d) * .8; return m, 3 + 5 * k, mix(rgb(112, 84, 56), rgb(66, 46, 32), smooth(.4, .7, k)), .6
        s.pose_n(n, .13, f, neuf=True, hi=.66); s.semis(170, .011, [(48, 34, 26), (76, 56, 40), (34, 26, 22)], h=4, g=.3)
    def carbonara(s, n=11):
        def f(u, v): k = s.bruit_local(u.shape, 4); d = s.tache(u, v * 1.1, .5) + (k - .5) * .3; m = smooth(1.02, .85, d); return m, 7 * np.sqrt(np.clip(1.08 - d * d, 0, 1)) + 2 * k, mix(rgb(255, 220, 104), rgb(248, 192, 62), smooth(.3, .7, k)), .85
        s.pose_n(n, .135, f, neuf=True, hi=.66)
    # --- lumière ---
    def rendu(s):
        lin = lambda a: np.power(np.clip(a / 255., 0, 1), 2.2)
        H = cv2.GaussianBlur(s.H, (0, 0), .9); H = np.where(s.alpha > .02, H, 0) * (.35 + .65 * s.alpha)
        gx, gy = cv2.Sobel(H, cv2.CV_32F, 1, 0, ksize=3) / 8, cv2.Sobel(H, cv2.CV_32F, 0, 1, ksize=3) / 8
        k = .95; nz = 1 / np.sqrt(1 + (gx * k) ** 2 + (gy * k) ** 2); nx, ny = -gx * k * nz, -gy * k * nz
        L = np.array([-.50, -.58, .64]); L = L / np.linalg.norm(L); dif = np.clip(nx * L[0] + ny * L[1] + nz * L[2], 0, 1)
        sh = np.zeros_like(H)
        for d in range(2, 34, 2):
            M = np.float32([[1, 0, d * .65], [0, 1, d * .76]]); sh = np.maximum(sh, cv2.warpAffine(H, M, (N, N)) - H - d * 1.0)
        sh = cv2.GaussianBlur(smooth(0, 9, sh), (0, 0), 1.6)
        ao = np.clip((cv2.GaussianBlur(H, (0, 0), 9) - H) / 16, 0, 1) * .5 + np.clip((cv2.GaussianBlur(H, (0, 0), 28) - H) / 26, 0, 1) * .28
        hv = L + np.array([0, 0, 1]); hv /= np.linalg.norm(hv); sp = np.clip(nx * hv[0] + ny * hv[1] + nz * hv[2], 0, 1); spec = (np.power(sp, 46) * .5 + np.power(sp, 160) * .7) * s.G * (1 - sh)
        lum = (.34 + 1.02 * dif * (1 - .62 * sh)) * (1 - ao)
        col = lin(s.A) * lum[..., None] * np.array([1.05, 1.0, .93]) + spec[..., None] * np.array([1, .97, .9]) * .62
        col = col * 1.13; col = col / (1 + np.clip(col - .72, 0, 9) * .75)
        o = np.power(np.clip(col, 0, 1), 1 / 2.2); g = o.mean(-1, keepdims=True); o = np.clip(g + (o - g) * 1.08, 0, 1) * 255
        im = np.dstack([o[..., ::-1], s.alpha * 255]).astype(np.float32); pre = im.copy(); pre[..., :3] *= s.alpha[..., None]
        sm = cv2.resize(pre, (OUT, OUT), interpolation=cv2.INTER_AREA); a = np.maximum(sm[..., 3:] / 255, 1e-3); sm[..., :3] /= a
        bl = cv2.GaussianBlur(sm[..., :3], (0, 0), 1.0); sm[..., :3] += (sm[..., :3] - bl) * .35
        return np.clip(sm, 0, 255).astype(np.uint8)

SAFRAN = rgb(249, 190, 58)
R = {
 'margherita': lambda p: (p.tomate(), p.mozza(.52), p.basilic(9)),
 'marinara': lambda p: (p.tomate(), p.ail(20), p.anchois(10), p.origan(300)),
 'prosciutto-funghi': lambda p: (p.tomate(), p.mozza(.62), p.jambon(12), p.champignon(19)),
 '4-stagioni': lambda p: (p.tomate(), p.mozza(.6), p.jambon(9), p.champignon(12), p.artichaut(8), p.olives(14)),
 '4-formaggi': lambda p: (p.creme(), p.scamorza(9), p.gorgonzola(13), p.chevre(15)),
 'diavola': lambda p: (p.tomate(), p.mozza(.58), p.salami(19)),
 'tonno': lambda p: (p.tomate(), p.mozza(.58), p.thon(26), p.artichaut(8), p.oignon(17)),
 'gamberetti-zucchine': lambda p: (p.creme(), p.courgette(19), p.crevette(16)),
 'patate-salsiccia': lambda p: (p.creme(), p.patates(18), p.saucisse(22), p.rape(70), p.romarin(60)),
 'vegetariana': lambda p: (p.tomate(), p.mozza(.52), p.aubergine(8), p.courgette(11), p.champignon(9), p.poivrons(15), p.cerises(10), p.oignon(9, .07)),
 'parma': lambda p: (p.creme(), p.roquette(54), p.parme(10), p.roquette(26, .1), p.copeaux(20)),
 'mortadella': lambda p: (p.creme(), p.mortadelle(8), p.pesto(4), p.burrata(8), p.pistache(200)),
 'patate-wurstel': lambda p: (p.tomate(), p.mozza(.62), p.patates(17), p.wurstel(23), p.romarin(60)),
 'capricciosa': lambda p: (p.tomate(), p.mozza(.6), p.champignon(15), p.jambon(9), p.artichaut(9), p.olives(17)),
 'anconetana': lambda p: (p.creme(), p.scamorza(8), p.patates(15), p.bacon(14), p.rape(70)),
 'evandro': lambda p: (p.creme(SAFRAN, .6), p.champignon(19), p.saucisse(24), p.rape(80)),
 'numana': lambda p: (p.creme(SAFRAN, .6), p.saumon(13), p.pistache(260)),
 'sirolo': lambda p: (p.tomate(), p.mozza(.55), p.poivrons(16), p.saumon(8), p.ricotta(11), p.pistache(170)),
 'loreto': lambda p: (p.tomate(), p.mozza(.6), p.poivrons(23), p.saucisse(24)),
 'due-sorelle': lambda p: (p.tomate(), p.calamars(12), p.moules(9), p.crevette(10, .08), p.origan(230)),
 'monte-conero': lambda p: (p.creme(), p.cepes(13), p.saucisse(17), p.noix(16), p.copeaux(12)),
 'castelfidardo': lambda p: (p.creme(None, .7), p.pesto(10), p.saucisse(22), p.burrata(9, .11)),
 'azzurra': lambda p: (p.creme(), p.pesto(8), p.gorgonzola(12), p.bacon(14)),
 'norcina': lambda p: (p.creme(), p.truffe(9), p.champignon(16), p.saucisse(20), p.copeaux(11), p.poivre(120)),
 'carbonara': lambda p: (p.creme(), p.carbonara(12), p.bacon(16), p.poivre(230)),
}
def fais(a):
    nom, d = a; p = Pizza(zlib.crc32(nom.encode())); p.pate(); R[nom](p); im = p.rendu(); cv2.imwrite(f'{d}/{nom}.png', im); return nom
if __name__ == '__main__':
    d = sys.argv[1]; os.makedirs(d, exist_ok=True); noms = sys.argv[2:] or list(R); cv2.setNumThreads(1)
    with Pool(4) as q:
        for n in q.imap_unordered(fais, [(n, d) for n in noms]): print(n, end=' ', flush=True)

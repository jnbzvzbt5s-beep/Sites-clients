"""Redessine le logo en tracés vectoriels à partir de l'image d'origine (607 x 300) : logo/logo.json
Contour au centième de point, angles vifs retrouvés par intersection, longues courbes de Bézier, orbite = vraie ellipse."""
import json, numpy as np
from PIL import Image
im = Image.open('/home/user/sm/logo/complet.webp').convert('RGBA')
a = np.asarray(im).astype(float); al = a[..., 3] / 255
M = np.maximum(1, np.maximum(a[..., 0], a[..., 1])); sat = (M - a[..., 2]) / M
wo = np.clip((sat - .35) / .3, 0, 1); creme = al * (1 - wo); orr = al * wo
# l'orbite passe devant le M : on rebouche le jambage
creme[104:132, 338:352] = np.maximum(creme[104:132, 338:352], al[104:132, 338:352])
K = 4
def grand(m):
    p = np.pad(m, 2).astype('float32'); i = Image.fromarray(p, 'F')
    return np.asarray(i.resize((i.width * K, i.height * K), Image.BICUBIC)).astype(float)
def contours(m, niv=.5):
    G = grand(m); H, W = G.shape; seg = {}
    B = G > niv; ys, xs = np.nonzero((B[:-1, :-1] != B[1:, :-1]) | (B[:-1, :-1] != B[:-1, 1:]) | (B[:-1, :-1] != B[1:, 1:]))
    def P(y, x, y2, x2): t = (niv - G[y, x]) / (G[y2, x2] - G[y, x]); return ((x + t * (x2 - x) + .5) / K - 2, (y + t * (y2 - y) + .5) / K - 2)
    for y, x in zip(ys, xs):
        c = [B[y, x], B[y, x + 1], B[y + 1, x + 1], B[y + 1, x]]
        e = [((y, x), (y, x + 1)), ((y, x + 1), (y + 1, x + 1)), ((y + 1, x + 1), (y + 1, x)), ((y + 1, x), (y, x))]
        ent = [i for i in range(4) if not c[i] and c[(i + 1) % 4]]; sor = [i for i in range(4) if c[i] and not c[(i + 1) % 4]]
        for i in ent:
            j = min(sor, key=lambda s: (s - i) % 4); k1 = tuple(sorted(e[i])); k2 = tuple(sorted(e[j])); seg[k1] = (k2, P(*k1[0], *k1[1]))
    out = []
    while seg:
        k0 = k = next(iter(seg)); l = []
        while k in seg: k2, p = seg.pop(k); l.append(p); k = k2
        if len(l) > 40: out.append(np.array(l))
    return out
def reech(P, pas=.25):
    Q = np.vstack([P, P[:1]]); d = np.hypot(*np.diff(Q, axis=0).T); s = np.r_[0, np.cumsum(d)]; n = int(s[-1] / pas); t = np.arange(n) * s[-1] / n
    return np.c_[np.interp(t, s, Q[:, 0]), np.interp(t, s, Q[:, 1])]
def lisse(P, s, ferme=True):
    n = int(3 * s) + 1; x = np.arange(-n, n + 1); k = np.exp(-x * x / (2. * s * s)); k /= k.sum()
    Q = np.vstack([P[-n:], P, P[:n]]) if ferme else np.vstack([np.repeat(P[:1], n, 0), P, np.repeat(P[-1:], n, 0)])
    return np.c_[np.convolve(Q[:, 0], k, 'valid'), np.convolve(Q[:, 1], k, 'valid')]
bez = lambda c, t: ((1 - t) ** 3)[:, None] * c[0] + (3 * t * (1 - t) ** 2)[:, None] * c[1] + (3 * t * t * (1 - t))[:, None] * c[2] + (t ** 3)[:, None] * c[3]
u = lambda v: v / max(1e-9, np.hypot(*v))
def ajuste(P, t1, t2, tol):
    n = len(P); d = np.r_[0, np.cumsum(np.hypot(*np.diff(P, axis=0).T))]
    if n < 3 or d[-1] < .6: L = d[-1] / 3; return [[P[0], P[0] + t1 * L, P[-1] + t2 * L, P[-1]]]
    t = d / d[-1]
    for it in range(12):
        b0, b1, b2, b3 = (1 - t) ** 3, 3 * t * (1 - t) ** 2, 3 * t * t * (1 - t), t ** 3
        A1, A2 = b1[:, None] * t1, b2[:, None] * t2; R = P - (b0 + b1)[:, None] * P[0] - (b2 + b3)[:, None] * P[-1]
        C = np.array([[np.sum(A1 * A1), np.sum(A1 * A2)], [np.sum(A1 * A2), np.sum(A2 * A2)]]); X = np.array([np.sum(A1 * R), np.sum(A2 * R)])
        L = d[-1]
        try: al1, al2 = np.linalg.solve(C, X)
        except np.linalg.LinAlgError: al1 = al2 = L / 3
        if al1 < L * .04 or al2 < L * .04 or al1 > 2 * L or al2 > 2 * L: al1 = al2 = L / 3
        c = np.array([P[0], P[0] + t1 * al1, P[-1] + t2 * al2, P[-1]]); q = bez(c, t); e = np.hypot(*(q - P).T)
        if e.max() < tol: return [c]
        d1 = 3 * (((1 - t) ** 2)[:, None] * (c[1] - c[0]) + (2 * t * (1 - t))[:, None] * (c[2] - c[1]) + (t * t)[:, None] * (c[3] - c[2]))
        t = np.clip(t - np.sum((q - P) * d1, 1) / np.maximum(1e-9, np.sum(d1 * d1, 1)), 0, 1); t = np.maximum.accumulate(t)
    k = int(np.clip(e.argmax(), 3, n - 4)) if n > 8 else n // 2; w = min(8, k, n - 1 - k); tg = u(P[k - w] - P[k + w])
    return ajuste(P[:k + 1], t1, tg, tol) + ajuste(P[k:], -tg, t2, tol)
def une(P, t1, t2):
    n = len(P); d = np.r_[0, np.cumsum(np.hypot(*np.diff(P, axis=0).T))]; L = d[-1]
    ch = u(P[-1] - P[0]); no = np.array([-ch[1], ch[0]]); e = np.abs((P - P[0]) @ no).max()
    if e < .3 and np.dot(ch, t1) > .985 and np.dot(-ch, t2) > .985: return np.array([P[0], P[0] + ch * L / 3, P[-1] - ch * L / 3, P[-1]]), e * .6
    t = d / L; c = None
    for it in range(7):
        b0, b1, b2, b3 = (1 - t) ** 3, 3 * t * (1 - t) ** 2, 3 * t * t * (1 - t), t ** 3; A1, A2 = b1[:, None] * t1, b2[:, None] * t2; R = P - (b0 + b1)[:, None] * P[0] - (b2 + b3)[:, None] * P[-1]
        C = np.array([[np.sum(A1 * A1), np.sum(A1 * A2)], [np.sum(A1 * A2), np.sum(A2 * A2)]]); X = np.array([np.sum(A1 * R), np.sum(A2 * R)])
        al1 = al2 = L / 3
        if abs(np.linalg.det(C)) > 1e-9:
            x = np.linalg.solve(C, X)
            if L * .05 < x[0] < L * 1.2 and L * .05 < x[1] < L * 1.2: al1, al2 = x
        c = np.array([P[0], P[0] + t1 * al1, P[-1] + t2 * al2, P[-1]]); q = bez(c, t); d1 = 3 * (((1 - t) ** 2)[:, None] * (c[1] - c[0]) + (2 * t * (1 - t))[:, None] * (c[2] - c[1]) + (t * t)[:, None] * (c[3] - c[2]))
        t = np.maximum.accumulate(np.clip(t - np.sum((q - P) * d1, 1) / np.maximum(1e-9, np.sum(d1 * d1, 1)), 0, 1))
    return c, np.hypot(*(bez(c, t) - P).T).max()
def mini(Q, t1, t2, tol):
    """le moins de courbes possible, tangentes continues aux raccords"""
    n = len(Q); pas = 6; ks = sorted(set([0, n - 1] + list(range(pas, n - pas, pas)))); m = len(ks)
    if m < 3: return [une(Q, t1, t2)[0]]
    tg = [t1] + [u(Q[min(n - 1, k + 14)] - Q[max(0, k - 14)]) for k in ks[1:-1]] + [-t2]
    best = [(1e9, None, None)] * m; best[0] = (0, None, None)
    for j in range(1, m):
        for i in range(j - 1, -1, -1):
            if best[i][0] >= 1e9 or ks[j] - ks[i] > 260: continue
            c, e = une(Q[ks[i]:ks[j] + 1], tg[i], -tg[j])
            if e > tol and j - i > 1: continue
            v = best[i][0] + 1 + e * 1.2 + (4 if e > tol else 0)
            if v < best[j][0]: best[j] = (v, i, c)
    o = []; j = m - 1
    while j: o.append(best[j][2]); j = best[j][1]
    return o[::-1]
def trace(P, tol=.3, coin=48):
    P = reech(P); n = len(P); S = lisse(P, 1.6); W = 7
    v1 = S - np.roll(S, W, 0); v2 = np.roll(S, -W, 0) - S; an = np.degrees(np.abs(np.arctan2(v1[:, 0] * v2[:, 1] - v1[:, 1] * v2[:, 0], np.sum(v1 * v2, 1))))
    cs = [i for i in range(n) if an[i] > coin and an[i] == max(an[(i + np.arange(-6, 7)) % n])]
    c2 = []
    for i in cs:
        if not c2 or i - c2[-1] > 4: c2.append(i)
    cs = c2
    # angle vif : intersection des deux côtés, pris au‑delà de l'arrondi de l'anticrénelage
    vifs = {}
    for i in cs:
        def droite(sens):
            Q = P[(i + sens * np.arange(5, 13)) % n]; c = Q.mean(0); _, _, V = np.linalg.svd(Q - c); return c, V[0]
        (p, d), (q, f) = droite(-1), droite(1); D = d[0] * f[1] - d[1] * f[0]
        if abs(D) > .25:
            t = ((q - p)[0] * f[1] - (q - p)[1] * f[0]) / D; X = p + t * d
            if np.hypot(*(X - P[i])) < 1.5: vifs[i] = X
        vifs.setdefault(i, P[i])
    if not cs: cs = [0]; vifs[0] = None
    res = []
    for a_, b_ in zip(cs, cs[1:] + [cs[0] + n]):
        idx = np.arange(a_, b_ + 1) % n; Q = lisse(P[idx], 2.6, False) if len(idx) > 18 else P[idx].copy()
        v0, v1_ = vifs[a_], vifs[b_ % n]
        if v0 is not None:
            m = max(1, min(4, len(Q) // 3)); Q = np.vstack([v0, Q[m:-m], v1_])
            w = min(6, len(Q) - 1); t1, t2 = u(Q[w] - Q[0]), u(Q[-1 - w] - Q[-1])
        else:
            Q = lisse(P, 2.6); Q = np.vstack([Q, Q[:1]]); t1 = u(Q[4] - Q[-5]); t2 = -t1
        res += mini(Q, t1, t2, tol)
    return res
f = lambda p: ('%.2f' % p[0]).rstrip('0').rstrip('.') + ' ' + ('%.2f' % p[1]).rstrip('0').rstrip('.')
def ecrit(res):
    d = 'M' + f(res[0][0])
    for c in res:
        L = np.hypot(*(c[3] - c[0])); n = np.array([-(c[3] - c[0])[1], (c[3] - c[0])[0]]) / max(L, 1e-9); h = max(abs(np.dot(c[1] - c[0], n)), abs(np.dot(c[2] - c[0], n)))
        d += 'L' + f(c[3]) if h < .09 else 'C' + f(c[1]) + ' ' + f(c[2]) + ' ' + f(c[3])
    return (d + 'z').replace(' -', '-')
sortie = {'sm': '', 'mot': '', 'creme_n': 0}
import os, sys
vieux = json.load(open('/home/user/sm/logo/logo.json')) if os.path.exists('/home/user/sm/logo/logo.json') and '--lettres' not in sys.argv else None
if vieux: sortie['sm'], sortie['mot'] = vieux['sm'], vieux['mot']
for P in ([] if vieux else contours(creme)):
    r = trace(P); d = ecrit(r); sortie['sm' if P[:, 1].max() < 150 else 'mot'] += d
    print([round(float(v)) for v in (*P.min(0), *P.max(0))], len(r), len(d))
# orbite : ellipse ajustée sur l'axe du trait, épaisseur variable
O = orr.copy(); O[:, 370:] *= 1; ys, xs = np.nonzero(O > .3); ok = (ys < 160) & ~((xs > 372) & (ys < 56)); xs, ys = xs[ok] + .5, ys[ok] + .5; w = O[(ys - .5).astype(int), (xs - .5).astype(int)]
cx, cy = xs.mean(), ys.mean(); X, Y = (xs - cx) / 100, (ys - cy) / 100
for tour in range(8):
    A = np.c_[X * X, X * Y, Y * Y, X, Y, np.ones_like(X)] * w[:, None]; _, _, V = np.linalg.svd(A, full_matrices=False); a_, b_, c_, d_, e_, f_ = V[-1]
    Mx = np.array([[a_, b_ / 2], [b_ / 2, c_]]); ce = np.linalg.solve(-2 * Mx, [d_, e_]); k = -(f_ + .5 * (d_ * ce[0] + e_ * ce[1])); va, ve = np.linalg.eigh(Mx / k); ra = 1 / np.sqrt(va)
    break
ce = ce * 100 + [cx, cy]; R = ra * 100; print('ellipse centre', ce, 'rayons', R, 'angle', np.degrees(np.arctan2(ve[1, 0], ve[0, 0])))
E = lambda t: ce + R[0] * np.cos(t)[:, None] * ve[:, 0] + R[1] * np.sin(t)[:, None] * ve[:, 1]
t = np.linspace(0, 2 * np.pi, 1441)[:-1]; C = E(t); T = np.roll(C, -1, 0) - np.roll(C, 1, 0); N = np.c_[-T[:, 1], T[:, 0]] / np.hypot(*T.T)[:, None]
S = np.arange(-7.5, 7.51, .1); o2 = orr.copy(); o2[20:56, 371:403] = 0; G = np.pad(o2, 4)
def bil(p):
    x, y = p[..., 0] - .5 + 4, p[..., 1] - .5 + 4; i, j = np.floor(x).astype(int), np.floor(y).astype(int); fx, fy = x - i; return 0
prof = np.zeros((len(t), len(S)))
for q, s in enumerate(S):
    p = C + N * s; x, y = p[:, 0] + 3.5, p[:, 1] + 3.5; i, j = np.floor(x).astype(int), np.floor(y).astype(int); fx, fy = x - i, y - j; i = np.clip(i, 0, G.shape[1] - 2); j = np.clip(j, 0, G.shape[0] - 2)
    prof[:, q] = G[j, i] * (1 - fx) * (1 - fy) + G[j, i + 1] * fx * (1 - fy) + G[j + 1, i] * (1 - fx) * fy + G[j + 1, i + 1] * fx * fy
large = prof.sum(1) * .1; dec = (prof * S).sum(1) / np.maximum(1e-6, prof.sum(1)); print('écart à l\'ellipse', np.round(np.percentile(np.abs(dec[large > .6]), [50, 90, 99]), 2))
# deux arcs, axe et épaisseur lissés le long du trait, pointes effilées
def arc(i0, i1, deg):
    k = np.arange(i0, i1) % len(t); ax = C[k] + N[k] * dec[k][:, None]; g = lambda v, s: lisse(np.c_[v, v], s, False)[:, 0]
    # le lissage ne doit pas raccourcir : on ajuste un polynôme aux extrémités
    q = np.linspace(-1, 1, len(k)); W = np.clip(large[k], .05, 1) ** 2; ax = np.c_[[np.polynomial.chebyshev.chebval(q, np.polynomial.chebyshev.chebfit(q, ax[:, j], deg, w=W)) for j in (0, 1)]].T
    l = np.maximum(0, g(large[k], 14)); T = np.gradient(ax, axis=0); n_ = np.c_[-T[:, 1], T[:, 0]] / np.hypot(*T.T)[:, None]
    m = np.r_[0, np.cumsum(np.hypot(*np.diff(ax, axis=0).T))]; pt = np.minimum(1, np.minimum(m, m[-1] - m) / 16) ** .6; l = np.minimum(l, 2.75 * pt + .02)
    a1, a2 = ax + n_ * l[:, None] / 2, ax - n_ * l[:, None] / 2; res = []
    for Q in (a1, a2[::-1]):
        Q = np.vstack([ax[0], Q[1:-1], ax[-1]]) if Q is a1 else np.vstack([ax[-1], Q[1:-1], ax[0]]); Q = Q[::3] if (len(Q) - 1) % 3 == 0 else np.vstack([Q[::3], Q[-1:]])
        res += ajuste(Q, u(Q[2] - Q[0]), u(Q[-3] - Q[-1]), .07)
    return ecrit(res), len(res)
print([(round(np.degrees(t[i])), round(large[i],1), round(dec[i],1)) for i in range(205*4, 305*4, 12)])
A1, n1 = arc(300 * 4, 360 * 4 + 184 * 4, 8); B1, n2 = arc(217 * 4, 277 * 4, 4); print('arcs', n1, n2, len(A1), len(B1))
def etoile(cx, cy, rx, ry, k=.17):
    p = lambda x, y: '%g %g' % (round(cx + x, 2), round(cy + y, 2)); return 'M' + p(0, -ry) + ''.join('C' + p(sx1 * rx * k * .55, sy1 * ry * k * 1.55) + ' ' + p(sx2, sy2) + ' ' + p(x, y) for sx1, sy1, sx2, sy2, x, y in [(1, -1, rx * k * 1.55, -ry * k * .55, rx, 0)]) 
def etoile(cx, cy, rx, ry, k=.2):
    p = lambda x, y: '%g %g' % (round(cx + x, 2), round(cy + y, 2)); q = [(0, -ry), (rx, 0), (0, ry), (-rx, 0)]; d = 'M' + p(*q[0])
    for i in range(4):
        a0, b0 = q[i], q[(i + 1) % 4]; d += 'C' + p(a0[0] * (1 - .62) + b0[0] * k * .55, a0[1] * (1 - .62) + b0[1] * k * .55) + ' ' + p(b0[0] * (1 - .62) + a0[0] * k * .55, b0[1] * (1 - .62) + a0[1] * k * .55) + ' ' + p(*b0)
    return d + 'z'
def boite(x0, y0, x1, y1):
    s_ = orr[y0:y1, x0:x1]; ys, xs = np.nonzero(s_ > .5); py = s_.sum(1); px = s_.sum(0); cy = (py * (np.arange(y0, y1) + .5)).sum() / py.sum(); cx = (px * (np.arange(x0, x1) + .5)).sum() / px.sum(); return cx, cy, px, py, s_.sum()
e1 = boite(370, 20, 402, 56); e2 = boite(286, 256, 322, 296); 0 and print('étoiles', e1[:2], e1[4], [round(v, 2) for v in e1[2]], [round(v, 2) for v in e1[3]]); 0 and print(e2[:2], e2[4], [round(v, 2) for v in e2[2]], [round(v, 2) for v in e2[3]])
l1 = boite(130, 268, 284, 288); l2 = boite(324, 268, 476, 288); print('filets', l1[1], l1[2].max(), l2[1], l2[2].max(), np.nonzero(l1[2] > 1)[0][[0, -1]] + 130, np.nonzero(l2[2] > 1)[0][[0, -1]] + 324)
sortie['orbite'] = A1 + B1; sortie['etoile1'] = [float(v) for v in e1[:2]]; sortie['etoile2'] = [float(v) for v in e2[:2]]
sortie['e1'] = etoile(e1[0], e1[1], 13.3, 14.6); sortie['e2'] = etoile(e2[0], e2[1], 15.3, 16.6)
json.dump(sortie, open('/home/user/sm/logo/logo.json', 'w')); print(len(sortie['sm']), len(sortie['mot']))

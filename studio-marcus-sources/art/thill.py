"""Maison Thill : la bague. Les reflets de l'or et chaque facette des pierres sont calculés ici, à la fabrication ;
la page ne reçoit que des tracés. Rien n'est calculé en trois dimensions chez le visiteur."""
import math
from .base import *
R_ = math.pi / 180
def dot(a, b): return a[0]*b[0]+a[1]*b[1]+a[2]*b[2]
def add(a, b, k=1): return (a[0]+b[0]*k, a[1]+b[1]*k, a[2]+b[2]*k)
def mul(a, k): return (a[0]*k, a[1]*k, a[2]*k)
def cro(a, b): return (a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0])
def nor(a): l = math.sqrt(dot(a, a)) or 1; return mul(a, 1/l)

# ---------- les tailles : chaque facette est un plan ----------
def plans(k):
    l = []
    def p(az, inc, r, y, bas=0):
        s, c = math.sin(inc*R_), math.cos(inc*R_)*(-1 if bas else 1); l.append(((s*math.cos(az*R_), c, s*math.sin(az*R_)), s*r+c*y))
    if k == 'rond':
        l.append(((0, 1, 0), .335))
        for i in range(8): p(i*45, 34.5, 1, .03)
        for i in range(8): p(i*45+22.5, 20, .585, .335)
        for i in range(16): p(i*22.5+11.25, 41, 1, .03)
        for i in range(8): p(i*45, 40.8, 1, -.03, 1)
        for i in range(16): p(i*22.5+11.25, 42.4, 1, -.03, 1)
    elif k == 'emeraude':
        l.append(((0, 1, 0), .36))
        for a, r in ((0, 1.02), (90, .72), (180, 1.02), (270, .72), (35.2, 1.02), (144.8, 1.02), (215.2, 1.02), (324.8, 1.02)):
            p(a, 62, r, .05); p(a, 45, r-.02, .09); p(a, 30, r-.13, .2); p(a, 64, r, -.05, 1); p(a, 48, r-.05, -.16, 1); p(a, 36, r-.26, -.4, 1)
    else:
        l.append(((0, 1, 0), .3))
        for i in range(4):
            a = i*90; p(a, 37, .86, .04); p(a, 22, .6, .24); p(a+45, 30, 1.12, .04)
            for o, c, r in ((-24, 49, .93), (-15, 46, .9), (-7, 43, .87), (7, 43, .87), (15, 46, .9), (24, 49, .93)): p(a+o, c, r, -.04, 1)
            p(a+45, 26, 1.1, .1)
    return l
def coupe3(P, nn, d):
    """garde la partie du polygone où n.x <= d"""
    o = []
    for i in range(len(P)):
        a, b = P[i], P[(i+1) % len(P)]; da, db = dot(nn, a)-d, dot(nn, b)-d
        if da <= 1e-9: o.append(a)
        if (da < -1e-9 and db > 1e-9) or (da > 1e-9 and db < -1e-9): t = da/(da-db); o.append(add(a, add(b, a, -1), t))
    return o
def facettes(k):
    L = plans(k); F = []
    for i, (nn, d) in enumerate(L):
        u = nor(cro(nn, (0, 0, 1) if abs(nn[2]) < .9 else (1, 0, 0))); v = cro(nn, u); c = mul(nn, d)
        P = [add(add(c, u, a*4), v, b*4) for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
        for j, (m, e) in enumerate(L):
            if j != i: P = coupe3(P, m, e)
            if len(P) < 3: break
        if len(P) > 2: F.append((nn, d, P))
    return F
def refr(i, nn, eta):
    c = -dot(i, nn); s = eta*eta*(1-c*c)
    if s > 1: return None
    return nor(add(mul(i, eta), nn, eta*c-math.sqrt(1-s)))
GR = [1.3]
def bruit(d, k): return .5+.5*math.sin(d[0]*k*1.7+d[2]*k*2.3+GR[0])*math.sin(d[1]*k*2.1-d[0]*k*.9+.4)
def ciel(d, vue, L=None):
    """le studio autour de la pierre : plafonnier, fenêtres, silhouette sombre de celui qui regarde"""
    if L: return max(0, dot(d, L))**22
    v = .26+.55*max(0, d[1])**.8+.62*(bruit(d, 4.2) > .56)*(d[1] > .02)+.2*(bruit(d, 9) > .7)
    if dot(d, vue) > .9: v *= .25
    if d[1] < 0: v = .1+.42*bruit(d, 3)
    return min(1, v)
def pierre(k, E=58, fin=.02):
    """mosaïque de la pierre vue d'une hauteur E : [(polygone 2D, clarté, [éclats par lumière])]"""
    N = 2.42; F = facettes(k); vue = (0, math.sin(E*R_), math.cos(E*R_)); i0 = mul(vue, -1); haut = nor(add((0, 1, 0), vue, -vue[1])); dr = (1, 0, 0)
    LUM = [nor((math.sin(a)*.62, .74, math.cos(a)*.62)) for a in (x/6*6.2832 for x in range(6))]
    PAV = [f for f in F if f[0][1] < .2]; COU = [f for f in F if dot(f[0], vue) > .02]
    def trace(p, d):
        T = 1
        for b in range(9):
            t = 1e9; h = None
            for nn, e, _ in F:
                q = dot(nn, d)
                if q > 1e-6:
                    x = (e-dot(nn, p))/q
                    if 1e-6 < x < t: t, h = x, nn
            if not h: return None
            p = add(p, d, t*.99999); T += t; o = refr(d, mul(h, -1), N)
            if o and dot(o, o) > 0:
                c = dot(d, h); r0 = ((N-1)/(N+1))**2; fr = r0+(1-r0)*(1-min(1, dot(o, h)))**5
                if fr < .7 or b > 6: return o, T, 1-fr
            d = nor(add(d, h, -2*dot(d, h)))
        return None
    S = []
    for nn, e, P in COU:
        d = refr(i0, nn, 1/N)
        for m, g, Q in PAV+[f for f in COU if f[0] != nn]:
            den = dot(nn, d)
            if dot(m, d) < 1e-6: continue
            W = [add(q, d, (e-dot(nn, q))/den) for q in Q]       # facette du fond vue à travers la vitre
            ce = nor(cro(add(W[1], W[0], -1), add(W[2], W[0], -1)))
            if dot(ce, nn) < 0: W = W[::-1]
            for a, b in zip(P, P[1:]+P[:1]):
                ar = cro(add(b, a, -1), nn)
                if dot(ar, add(P[0], a, -1))+dot(ar, add(P[-1], a, -1))+dot(ar, add(P[len(P)//2], a, -1)) > 0: ar = mul(ar, -1)
                W = coupe3(W, ar, dot(ar, a))
                if len(W) < 3: break
            if len(W) < 3: continue
            pl = [(dot(q, dr), -dot(q, haut)) for q in W]; A = abs(sum(x0*y1-x1*y0 for (x0, y0), (x1, y1) in zip(pl, pl[1:]+pl[:1])))/2
            if A < .0017: continue
            re = add(mul(nn, 2*dot(nn, vue)), vue, -1)
            def ton(W):
                c = mul((sum(q[0] for q in W), sum(q[1] for q in W), sum(q[2] for q in W)), 1/len(W)); r = trace(add(c, d, 1e-4), d)
                if r: v = ciel(r[0], vue)*r[2]; fl = [ciel(r[0], vue, l) for l in LUM]
                else: v = .05; fl = [0]*6
                return min(1, v*.92+.10*ciel(re, vue)), [f+.6*ciel(re, vue, l) for f, l in zip(fl, LUM)]
            S.append((pl, *ton(W), A))
            if A < fin: continue
            # second rebond : la facette du fond reflète à son tour les autres
            d2 = nor(add(d, m, -2*dot(d, m))); WM = [add(q, d, (g-dot(m, q))/dot(m, d)) for q in W]
            for m2, g2, Q2 in F:
                if m2 == m or dot(m2, d2) < 1e-6: continue
                V = [add(q, d2, (g-dot(m, q))/dot(m, d2)) for q in Q2]; V = [add(q, d, (e-dot(nn, q))/den) for q in V]
                cw = add((0, 0, 0), mul((sum(q[0] for q in W), sum(q[1] for q in W), sum(q[2] for q in W)), 1/len(W)))
                for a, b in zip(W, W[1:]+W[:1]):
                    ar = cro(add(b, a, -1), nn)
                    if dot(ar, add(cw, a, -1)) > 0: ar = mul(ar, -1)
                    V = coupe3(V, ar, dot(ar, a))
                    if len(V) < 3: break
                if len(V) < 3: continue
                p2 = [(dot(q, dr), -dot(q, haut)) for q in V]; A2 = abs(sum(x0*y1-x1*y0 for (x0, y0), (x1, y1) in zip(p2, p2[1:]+p2[:1])))/2
                if A2 > .009: S.append((p2, *ton(V), A2))
    co = [[(dot(q, dr), -dot(q, haut)) for q in P] for nn, e, P in COU]
    return S, co
def contour(co):
    P = sorted(set((round(x, 3), round(y, 3)) for c in co for x, y in c)); b = []; h = []
    for p in P:
        while len(b) > 1 and (b[-1][0]-b[-2][0])*(p[1]-b[-2][1])-(b[-1][1]-b[-2][1])*(p[0]-b[-2][0]) <= 0: b.pop()
        b.append(p)
    for p in P[::-1]:
        while len(h) > 1 and (h[-1][0]-h[-2][0])*(p[1]-h[-2][1])-(h[-1][1]-h[-2][1])*(p[0]-h[-2][0]) <= 0: h.pop()
        h.append(p)
    return b[:-1]+h[:-1]
def chemin(P, k):
    q = []
    for x, y in P:
        c = (round(x*k), round(y*k))
        if not q or c != q[-1]: q.append(c)
    if len(q) < 3: return ''
    o = f'M{q[0][0]} {q[0][1]}l'; m = []
    for a, b in zip(q, q[1:]): m.append(f'{b[0]-a[0]}{"" if b[1]-a[1] < 0 else " "}{b[1]-a[1]}')
    return o+' '.join(m).replace(' -', '-')+'z'
NT = 9
def gemme(k, E=58):
    """un groupe prêt à poser, rayon 100 : tons --g0..--g8 et six jeux d'éclats"""
    GR[0] = {'princesse': 3.5}.get(k, 1.3); S, co = pierre(k, E); K = 100; T = {}; FL = {}
    for pl, v, fl, A in S:
        t = min(NT-1, int(v**.85*NT)); T.setdefault(t, []).append(chemin(pl, K))
        m = max(fl)
        if m > .3 and A > .012: FL.setdefault(fl.index(m), []).append(chemin(pl, K))
    ct = contour(co)
    o = f'<g id="j-{k}-b"><path d="{chemin(ct, K*1.01)}" fill="var(--g3)"/>'+''.join(f'<path d="{"".join(T[t])}" fill="var(--g{t})"/>' for t in sorted(T))
    ar = ''.join(chemin(c, K) for c in co)
    o += f'<path d="{ar}" fill="none" stroke="var(--ga)" stroke-width=".9" stroke-linejoin="round" opacity=".55"/><path d="{chemin(ct, K)}" fill="none" stroke="var(--ga)" stroke-width="2.2" stroke-linejoin="round" opacity=".8"/></g><g fill="var(--gf)">'+''.join(f'<path class="j-fx" id="j-{k}-{i}" style="opacity:var(--f{i},{".5" if i in (1, 4) else 0})" d="{"".join(FL[i])}"/>' for i in sorted(FL))+'</g>'
    return f'<g id="j-{k}">{o}</g>'

# ---------- l'anneau ----------
TH = 46*R_; ST, CT = math.sin(TH), math.cos(TH); VUE = (0, ST, CT); RI, LARG = 100, 46
OX, OY = 200, 262
def pro(p): return (OX+p[0], OY-(p[1]*CT-p[2]*ST))
def profil(m=6):
    """section de l'anneau, de l'intérieur arrière vers l'avant puis l'extérieur : (rayon, z, normale radiale, normale z)"""
    h, w = 15, LARG/2; P = []
    for a in range(-90, 271, 9):                                 # superellipse : intérieur presque plat, extérieur bombé
        c, s = math.cos(a*R_), math.sin(a*R_); e = .42; P.append((RI+h/2-h/2*abs(c)**e*(1 if c > 0 else -1)*(1 if c > 0 else 1), w*abs(s)**.62*(1 if s > 0 else -1)))
    return P
def studio(r):
    """ce que l'or voit autour de lui"""
    x, y, z = r; v = .34+.30*max(0, y)
    v += .62*math.exp(-((y-.80)/.16)**2)*math.exp(-((x+.25)/.55)**2)      # boîte à lumière
    v += .55*math.exp(-((x-.74)/.12)**2)*(y > -.55)                        # fenêtre
    v += .34*math.exp(-((x+.86)/.10)**2)
    v -= .30*math.exp(-((y-.12)/.16)**2)                                   # horizon
    v += .24*math.exp(-((y+.72)/.26)**2)
    return max(.02, min(1, v))
NM = 9
f2 = lambda v: f"{v:.2f}".lstrip("0") if 0 < v < 1 else f"{v:.0f}"
def anneau(pre='jm', ton=None, fin=1):
    """renvoie (dégradés, tracés) ; ton(i) = couleur du ton i, variable CSS par défaut"""
    ton = ton or (lambda i: f'var(--m{i})'); P = profil(); G = []; O = {'int': [], 'ext': [], 'av': []}; k = 0
    # regroupe la section en bandes d'orientation proche
    B = []; i = 0; nor2 = lambda a, b: math.degrees(math.atan2(b[1]-a[1], b[0]-a[0]))
    while i < len(P)-1:
        j = i+1
        while j < len(P)-1 and abs((nor2(P[j], P[j+1])-nor2(P[i], P[i+1])+180) % 360-180) < (12 if fin else 19) and math.dist(P[i], P[j]) < (10 if fin else 15): j += 1
        B.append((P[i], P[j])); i = j
    for (r0, z0), (r1, z1) in B:
        dr, dz = r1-r0, z1-z0; l = math.hypot(dr, dz) or 1; nr, nz = dz/l, -dr/l
        cm, zm = (r0+r1)/2-(RI+7.5), (z0+z1)/2
        if nr*cm+nz*zm < 0: nr, nz = -nr, -nz
        vis = lambda f: nr*math.sin(f)*ST+nz*CT > .004
        for haut in (1, 0):
            A = [f*R_ for f in range(0, 181, 3)] if haut else [f*R_ for f in range(180, 361, 3)]; A = [f for f in A if vis(f)]
            if len(A) < 3: continue
            q = [pro((r0*math.cos(f), r0*math.sin(f), z0)) for f in A]+[pro((r1*math.cos(f), r1*math.sin(f), z1)) for f in A[::-1]]
            if max(y for x, y in q)-min(y for x, y in q) < 1: continue
            T = []
            for f in A:
                nn = nor((nr*math.cos(f), nr*math.sin(f), nz)); rf = add(mul(nn, 2*dot(nn, VUE)), VUE, -1); v = studio(rf)+(.10*math.sin(f*2+1.1)+.06*math.sin(f*5) if nz > .6 else 0)
                if nr < -.5: v = v*.62+.05
                T.append((pro(((r0+r1)/2*math.cos(f), 0, 0))[0], v))
            T.sort(); x0, x1 = T[0][0], T[-1][0]; S = [T[0]]
            for a, b, c in zip(T, T[1:], T[2:]):
                m = S[-1]; e = m[1]+(c[1]-m[1])*(b[0]-m[0])/((c[0]-m[0]) or 1)
                if abs(e-b[1]) > (.05 if fin else .10): S.append(b)
            S.append(T[-1]); id_ = f'{pre}{k}'; k += 1
            qx = [x for x, y in q]; bx0, bx1 = min(qx), max(qx); of = lambda x: f2(max(0, min(1, (x-bx0)/((bx1-bx0) or 1))))
            G.append(f'<linearGradient id="{id_}">'+''.join(f'<stop offset="{of(x)}" class="or{min(NM-1, int(v*NM))}"/>' for x, v in S)+'</linearGradient>')
            def arc(r, z, A): 
                a, b = pro((r*math.cos(A[0]), r*math.sin(A[0]), z)), pro((r*math.cos(A[-1]), r*math.sin(A[-1]), z)); s = 0 if A[-1] > A[0] else 1
                return a, f'A{n(r)} {n(r*CT)} 0 0 {s} {n(b[0])} {n(b[1])}'
            a, d1 = arc(r0, z0, A); b, d2 = arc(r1, z1, A[::-1])
            w = 'int' if nr < -.5 and not haut else 'av' if nz > .35 else 'ext'
            O[w].append(((z0+z1)/2 if w != 'av' else -nz, f'<path d="M{n(a[0])} {n(a[1])}{d1}L{n(b[0])} {n(b[1])}{d2}z" fill="url(#{id_})" stroke="url(#{id_})" stroke-width=".8"/>'))
    r = {w: ''.join(x for _, x in sorted(O[w], key=lambda q: q[0])) for w in O}
    return ''.join(G), r
def rampe(c):
    """neuf tons d'un métal, du creux au reflet"""
    cl = [(0, c[0]), (.3, c[1]), (.55, c[2]), (.8, c[3]), (1, '#FFFFFF')]; o = []
    for i in range(NM):
        t = i/(NM-1)
        for (a, x), (b, y) in zip(cl, cl[1:]):
            if t <= b+1e-9: o.append(mel(x, y, (t-a)/(b-a))); break
    return o
METAUX = {'jaune': rampe(['#4A2C08', '#9A6A1C', '#DDAF52', '#FCE6A8']), 'rose': rampe(['#4E2214', '#A8604A', '#E2A488', '#FBDCCB']), 'blanc': rampe(['#38342E', '#837D74', '#C2BDB5', '#EFECE7'])}
PIERRES = {'diamant': ['#5A5048', '#8A8076', '#AFA59B', '#CBC3BB', '#DDD7D0', '#EAE6E1', '#F4F1EE', '#FBFAF8', '#FFFFFF'],
           'rubis': ['#2A020C', '#4E061A', '#740A28', '#960F33', '#B3173F', '#CC2A50', '#E24A6C', '#F48CA3', '#FFE0E7'],
           'emeraude': ['#021A11', '#06301F', '#0B4A2F', '#11643F', '#1A7E51', '#2D9A68', '#58B788', '#9ADABA', '#E6FAEF'],
           'morganite': ['#6E3428', '#9A5546', '#BE7767', '#D69384', '#E6AC9E', '#F1C3B7', '#F8D8CF', '#FDEBE5', '#FFFFFF']}
GRIF = {'rond': [(.72, .72), (-.72, .72), (.72, -.72), (-.72, -.72)], 'emeraude': [(.88, .56), (-.88, .56), (.88, -.56), (-.88, -.56)], 'princesse': [(.80, .80), (-.80, .80), (.80, -.80), (-.80, -.80)]}
SE = math.sin(58*R_); RS = 47; PY = 55                              # rayon d'une pierre de 0,8 ct, hauteur du chaton
CXP, CYP = pro((0, RI+15, 0)); CYP -= PY
def griffe(x, z, av, M, e=1):
    """une griffe : du chaton à la ceinture de la pierre"""
    X, Y = CXP+x*RS*e, CYP+z*RS*e*SE; bx, by = CXP+x*17, CYP+PY+z*9
    d = f'M{n(bx)} {n(by)}C{n(bx+x*9)} {n(by-9)} {n(X)} {n(Y+16)} {n(X)} {n(Y)}'
    o = f'<path d="{d}" stroke="{M(1)}" stroke-width="6.4"/><path d="{d}" stroke="{M(4)}" stroke-width="4.2"/><path d="{d}" transform="translate(-.9)" stroke="{M(8)}" stroke-width="1.2"/>'
    if av: o += f'<ellipse cx="{n(X-x*1.5)}" cy="{n(Y-2)}" rx="4.4" ry="5.2" fill="{M(5)}" stroke="{M(1)}" stroke-width=".8"/><ellipse cx="{n(X-x*1.5-1.2)}" cy="{n(Y-3.6)}" rx="1.5" ry="1.9" fill="{M(8)}"/>'
    else: o += f'<ellipse cx="{n(X-x*1.5)}" cy="{n(Y)}" rx="3.9" ry="4.4" fill="{M(3)}" stroke="{M(1)}" stroke-width=".8"/>'
    return o
def chaton(k, M, corps, e=1):
    ar = ''.join(griffe(x, z, 0, M, e) for x, z in GRIF[k] if z < 0); av = ''.join(griffe(x, z, 1, M, e) for x, z in GRIF[k] if z > 0)
    g = f'<ellipse cx="{n(CXP)}" cy="{n(CYP+PY-12)}" rx="{n(RS*e*.52)}" ry="{n(RS*e*.3)}" fill="none" stroke="{M(1)}" stroke-width="5"/><ellipse cx="{n(CXP)}" cy="{n(CYP+PY-12)}" rx="{n(RS*e*.52)}" ry="{n(RS*e*.3)}" fill="none" stroke="{M(5)}" stroke-width="2.6"/>'
    return f'<g fill="none" stroke-linecap="round" stroke-linejoin="round">{ar}{g}</g>{corps}<g fill="none" stroke-linecap="round" stroke-linejoin="round">{av}</g>'
def pavage():
    o = ''
    for s in (1, -1):
        for k in range(9):
            f = math.pi/2+s*(17+k*7.4)*R_; x, y = pro(((RI+15.4)*math.cos(f), (RI+15.4)*math.sin(f), 0)); o += f'<use href="#j-br" transform="matrix({n(math.sin(f)*6.6*100)/100 if 0 else f2(math.sin(f)*6.6)} {f2(-math.cos(f)*-CT*-6.6)} 0 {f2(ST*6.6)} {n(x)} {n(y)})"/>'
    return o
BR = '<g id="j-br"><circle r="1.16" fill="#3A322C" opacity=".55"/><circle r="1" fill="#F4F0EB"/><path d="M-.4-.9L0-.4 .4-.9zM.9-.4L.4 0 .9.4zM.4.9L0 .4-.4.9zM-.9.4L-.4 0-.9-.4z" fill="#8A8076"/><path d="M0-.55L.4-.4 .55 0 .4.4 0 .55-.4.4-.55 0-.4-.4z" fill="#CBC3BB"/><path d="M0-.55L.4-.4 .55 0 0 0z" fill="#fff"/><path d="M-.4.4L0 0-.55 0z" fill="#fff" opacity=".9"/></g>'
def _arc(r, z): a, b = pro((r*math.cos(205*R_), r*math.sin(205*R_), z)), pro((r*math.cos(335*R_), r*math.sin(335*R_), z)); return f'M{n(a[0])} {n(a[1])}A{r} {n(r*CT)} 0 0 0 {n(b[0])} {n(b[1])}'
OMB = '<radialGradient id="j-om"><stop offset="0" stop-color="#2A1A10" stop-opacity=".5"/><stop offset=".55" stop-color="#2A1A10" stop-opacity=".22"/><stop offset="1" stop-color="#2A1A10" stop-opacity="0"/></radialGradient>'
GEMMES = ('rond', 'emeraude', 'princesse')
def defs():
    """toujours rendu, jamais masqué : dégradés de l'or, pierres, brillants du pavage"""
    G, _ = anneau(); return f'<svg class="defs" aria-hidden="true"><defs>{OMB}{G}<path id="j-arc" d="{_arc(99, 9)}"/></defs>{"".join(gemme(k) for k in GEMMES)}{BR}<g id="j-pav">{pavage()}</g></svg>'
def etoile(x, y, r): return f'<path d="M{x} {y-r}Q{x} {y} {x+r} {y}Q{x} {y} {x} {y+r}Q{x} {y} {x-r} {y}Q{x} {y} {x} {y-r}z"/>'
def grave(t, M, live=0):
    a = ' data-gravure-svg' if live else ''
    return f'<g class="j-gravure" text-anchor="middle"><text transform="translate(0 .9)" fill="{M(8)}"><textPath href="#j-arc" startOffset="50%"{a}>{t}</textPath></text><text fill="{M(0)}"><textPath href="#j-arc" startOffset="50%"{a}>{t}</textPath></text></g>'
def _pose(k): return f'<use href="#j-{k}" transform="translate({n(CXP)} {n(CYP)})scale({RS/100})"/>'
def bague():
    """la bague que le client compose"""
    M = lambda i: f'var(--m{i})'; _, r = anneau()
    V = (60, 58, 280, 312); T = f'translate({n(CXP)} {n(CYP)})scale({RS/100})'; co = lambda f: ''.join(f'<g class="j-co j-co--{k}">{f(k)}</g>' for k in GEMMES)
    # la monture, puis la pierre, puis six jeux de facettes : un calque par direction de lumière, dont seule l'opacité change
    pi = [chaton(k, M, '|').split('|') for k in GEMMES]; bas, hautes = dict(zip(GEMMES, (p[0] for p in pi))), dict(zip(GEMMES, (p[1] for p in pi)))
    P = (128, 84, 144, 126); fx = ''.join(cq(V, P, f'<g style="--f{i}:1">' + co(lambda k: f'<use href="#j-{k}-{i}" fill="var(--gf)" transform="{T}"/>') + '</g>', 'j-feu', f'opacity:{o}') for i, o in enumerate((.75, .2, .1, .35, .1, .6)))
    et = ''.join(cq(V, (x - q, y - q, 2 * q, 2 * q), etoile(x, y, q), 'j-eclat', f'--d:{d}s') for x, y, q, d in ((166, 104, 15, 0), (238, 112, 11, .7), (206, 86, 9, 1.4), (270, 208, 9, 2)))
    return (f'<div class="j-bague" aria-hidden="true"><div class="j-cadre"><svg class="fixe" viewBox="60 58 280 312"><ellipse cx="206" cy="342" rx="150" ry="26" fill="url(#j-om)"/>{r["int"]}{grave("", M, 1)}{r["ext"]}<use class="j-pavage" href="#j-pav"/>{r["av"]}</svg>'
        f'<div class="j-pierre">{cq(V, P, co(lambda k: bas[k] + f'<use href="#j-{k}-b" transform="{T}"/>'))}{fx}{cq(V, P, co(lambda k: hautes[k]))}</div>{et}</div></div>')
def creation(metal, pi, coupe, ct, pave, grav, pre):
    """une création de la maison, figée à la fabrication"""
    M = lambda i: f'var(--m{i})'; G, r = anneau(pre, M, 0); e = {'0.3': .7, '0.5': .85, '0.8': 1, '1': 1.14}[ct]
    s = '' if pi == 'aucune' else f'<g transform="translate({n(CXP)} {n(CYP+PY)})scale({e})translate({n(-CXP)} {n(-CYP-PY)})">{chaton(coupe, M, _pose(coupe))}</g>'
    vb = '58 70 284 262' if pi != 'aucune' else '58 108 284 262'
    return f'<svg viewBox="{vb}" class="or-{metal} pi-{pi}" aria-hidden="true"><defs>{G}</defs><ellipse cx="206" cy="342" rx="150" ry="26" fill="url(#j-om)"/>{r["int"]}{grave(grav, M) if grav else ""}{r["ext"]}{'<use href="#j-pav"/>' if pave else ""}{r["av"]}{s}</svg>'

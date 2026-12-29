"""La rue de l'ouverture : une perspective exacte, calculée puis dessinée à plat."""
import math, random, re
from .base import *

F, CX, CY, OEIL = 880, 1010, 600, 1.7
W, H = 1600, 1000
NUIT = '#150C10'
def P(x, y, z):
    z = max(z, .6); return (CX + F * x / z, CY - F * (y - OEIL) / z)

class Mur:
    """une façade : u le long du mur (de gauche à droite à l'écran), y en hauteur, d vers la rue ; tout en mètres"""
    def __init__(s, a, b):
        s.a, s.b = a, b; dx, dz = b[0] - a[0], b[1] - a[1]; s.L = math.hypot(dx, dz); s.t = (dx / s.L, dz / s.L)
        nn = (-s.t[1], s.t[0]); m = ((a[0] + b[0]) / 2, (a[1] + b[1]) / 2)
        s.n = nn if nn[0] * -m[0] + nn[1] * -m[1] > 0 else (-nn[0], -nn[1])
    def p(s, u, y, d=0):
        return P(s.a[0] + s.t[0] * u + s.n[0] * d, y, s.a[1] + s.t[1] * u + s.n[1] * d)
    def q(s, u0, u1, y0, y1, d=0): return [s.p(u0, y0, d), s.p(u1, y0, d), s.p(u1, y1, d), s.p(u0, y1, d)]
    def ech(s, u=None): 
        u = s.L / 2 if u is None else u; return F / (s.a[1] + s.t[1] * u)
    def rond(s, u, y, r, d=0, k=16): return [s.p(u + math.cos(i / k * 6.2832) * r, y + math.sin(i / k * 6.2832) * r, d) for i in range(k)]
    def forme(s, l, u, y, e=1, d=0): return [s.p(u + a * e, y + b * e, d) for a, b in l]
    def matrice(s, u, y, d=0, axe='u'):
        """matrice affine : unité = 1 m, x vers la droite, y vers le bas"""
        o = s.p(u, y, d); a = s.p(u + .01, y, d) if axe == 'u' else s.p(u, y, d + .01); b = s.p(u, y - .01, d)
        return 'matrix(%s)' % ' '.join('%.3f' % v for v in ((a[0] - o[0]) * 100, (a[1] - o[1]) * 100, (b[0] - o[0]) * 100, (b[1] - o[1]) * 100, o[0], o[1]))

BOUTEILLE = [(-.05, 0), (.05, 0), (.05, .2), (.018, .28), (.018, .38), (-.018, .38), (-.018, .28), (-.05, .2)]
def etalage(m, k, u0, u1, y0, r):
    """la marchandise, en ombres chaudes devant la lumière"""
    o = []; S = '#3A1610'; l = u1 - u0
    if k == 'choco':
        for i, (c, w, hh) in enumerate([(.17, .62, .42), (.5, .86, .52), (.83, .62, .42)]):
            u = u0 + l * c
            for e in range(3 if i == 1 else 2):
                ww = w * (1 - e * .26); o.append(poly(m.q(u - ww / 2, u + ww / 2, y0 + e * hh * .72, y0 + (e + .92) * hh * .72), [S, '#6B2E1C', '#8F4A24'][e])); o.append(poly(m.q(u - .025, u + .025, y0 + e * hh * .72, y0 + (e + .92) * hh * .72), '#F2C063'))
    elif k == 'vin':
        T = [S, '#4B4A1C', '#5A1C26']; co = {t: '' for t in T}
        for i in range(int(l / .26)): co[T[i % 3]] += pts(m.forme(BOUTEILLE, u0 + .15 + i * .26, y0, 1.6)) + 'z'
        for i in range(int(l / .3)): co[T[(i + 2) % 3]] += pts(m.forme(BOUTEILLE, u0 + .18 + i * .3, y0 + .86, 1.5)) + 'z'
        o.append(poly(m.q(u0, u1, y0 + .82, y0 + .86), S) + ''.join(f'<path d="{d}" fill="{c}"/>' for c, d in co.items()))
    elif k == 'biere':
        for c in (.2, .5, .8):
            u = u0 + l * c; o.append(poly(m.q(u - .24, u + .24, y0, y0 + .62), S)); o.append(poly(m.q(u - .26, u + .26, y0 + .12, y0 + .17), '#B4632A')); o.append(poly(m.q(u - .26, u + .26, y0 + .44, y0 + .49), '#B4632A'))
            o.append(poly(m.q(u - .09, u + .09, y0 + .66, y0 + .92), '#D9872B')); o.append(poly(m.q(u - .1, u + .1, y0 + .9, y0 + 1), '#FFF1D2'))
    elif k == 'disque':
        no = ''; co = {}
        for i in range(4):
            for j in range(2):
                u, y = u0 + l * (.14 + .24 * i), y0 + .42 + .8 * j; X, Y = m.p(u, y); c = ['#FF4F8B', '#FFD23F', '#FF6B2C', '#3DDC97'][(i + j * 2) % 4]; rx, ry = abs(m.p(u + .33, y)[0] - m.p(u - .33, y)[0]) / 2, abs(m.p(u, y + .33)[1] - Y)
                no += ovale(X, Y, rx, ry); co[c] = co.get(c, '') + ovale(X, Y, rx * .36, ry * .36)
        o.append(f'<path d="{no}" fill="#1B0F12"/>' + ''.join(f'<path d="{d}" fill="{c}"/>' for c, d in co.items()))
    elif k == 'pizza':
        o.append(poly([m.p(u0 + l / 2 + math.cos(a / 14 * math.pi) * .82, y0 + math.sin(a / 14 * math.pi) * 1.15) for a in range(15)], '#4A1B12'))
        o.append(poly([m.p(u0 + l / 2 + math.cos(a / 14 * math.pi) * .5, y0 + .1 + math.sin(a / 14 * math.pi) * .72) for a in range(15)], '#FF8A2A'))
        o.append(poly(m.forme([(-.34, 0), (-.2, .4), (-.1, .22), (.02, .62), (.14, .26), (.24, .42), (.34, 0)], u0 + l / 2, y0 + .1), '#FFE08A'))
    elif k == 'bague':
        for c, hh in ((.18, .5), (.5, .82), (.82, .5)):
            u = u0 + l * c; o.append(poly(m.forme([(-.2, 0), (.2, 0), (.13, hh), (.05, hh + .1), (.05, hh + .3), (-.05, hh + .3), (-.05, hh + .1), (-.13, hh)], u, y0), '#4A1F2A'))
            o.append(poly(m.forme([(0, hh - .12), (.06, hh - .04), (0, hh + .06), (-.06, hh - .04)], u, y0), '#FFF6DE'))
    else:
        for i in range(3):
            u = u0 + l * (.2 + .3 * i); o.append(poly(m.q(u - .17, u + .17, y0, y0 + .3), ['#7A2E1E', '#A8552A', '#5E7A3A'][i])); o.append(poly(m.rond(u, y0 + .5, .27), ['#6E8B3D', '#C8604E', '#8FA65A'][i]))
    return ''.join(o)

def facade(m, c, k, lum, sombre=0, etages=2, cols=3, store=None, ens=None, devant='#3B1A16', nom=None, i=0, volets=None, seed=1, toit='#3A2028', allume=(), plat=False):
    r = random.Random(seed); L = m.L; o = []; S = lambda x, q=0: mel(x, NUIT, min(.96, sombre + q)); E = m.ech()
    Hm = 3.7 + etages * 2.85
    # toit, lucarnes, cheminée
    o.append(poly([m.p(-.1, Hm, .3), m.p(L + .1, Hm, .3), m.p(L - .2, Hm + 2.5, -3), m.p(.2, Hm + 2.5, -3)], S(toit)))
    o.extend(trait([m.p(-.1 + .05 * q, Hm + .41 * q, .3 - .55 * q), m.p(L + .1 - .05 * q, Hm + .41 * q, .3 - .55 * q)], S(mel(toit, '#000000', .35)), E * .03) for q in range(1, 6) if sombre < .4)
    for q in ([L * .5] if L < 6 else [L * .3, L * .7]):
        a, b, y0, y1 = q - .55, q + .55, Hm + .25, Hm + 1.35
        o.append(poly([m.p(b, y0, 0), m.p(b, y1, 0), m.p(b, y1 + .1, -1.6)], S(toit, .25)))
        o.append(poly(m.q(a, b, y0, y1), S(mel(c, '#FFE2B0', .12)))); o.append(poly([m.p(a - .12, y1, .06), m.p(b + .12, y1, .06), m.p(q, y1 + .62, .06)], S(mel(toit, '#000000', .2))))
        on = r.random() < .6; o.append(poly(m.q(q - .3, q + .3, y0 + .18, y1 - .1), S('#2B1720')) + f'<g class="fen{"" if on else " eteinte"}">' + poly(m.q(q - .3, q + .3, y0 + .18, y1 - .1), 'url(#ru-f)', cl='fl') + '</g>')
    o.append(poly(m.q(L * .82, L * .82 + .7, Hm + 1.6, Hm + 3.3, -1.8), S(mel(c, '#5A2A20', .5), .1))); o.append(poly(m.q(L * .82 - .08, L * .82 + .78, Hm + 3.2, Hm + 3.4, -1.7), S(toit, .2)))
    # mur, chaînes d'angle, corniche
    o.append(poly(m.q(0, L, 0, Hm), S(c)))
    o.append(poly(m.q(0, L, 0, Hm), 'url(#ru-mur)'))
    pierre = mel(c, '#FFE8C4', .34)
    if sombre < .4:
        for a in (.15, L - .15):
            e2 = m.ech(a); x = m.p(a, 3.8); l = abs(m.p(a + .15, 4)[0] - m.p(a - .15, 4)[0]); o.append(f'<path d="M{n(x[0])} {n(x[1])}v{n(-(Hm - 4.2) * e2)}" stroke="{S(pierre, .06)}" stroke-width="{n(l)}" stroke-dasharray="{n(e2 * .4)} {n(e2 * .05)}" opacity=".7"/>')
    o.append(poly(m.q(-.08, L + .08, Hm - .28, Hm, .18), S(pierre))); o.append(poly([*m.q(-.1, L + .1, Hm, Hm, .3)[:2], *m.q(-.08, L + .08, Hm - .06, Hm - .06, .18)[1::-1]], S(pierre, .35))); o.append(poly(m.q(0, L, Hm - .5, Hm - .28), '#1A0B0E', o='.28'))
    o.append(poly(m.q(0, L, 3.62, 3.78, .08), S(pierre)))
    # étages : tout ce qui a la même couleur est réuni
    pas = L / cols; sur = ''; bat = ''; lames = ''; noir = ''; feux = ''; cadres = ''; appuis = ''; bacs = ''; feuil = ([], []); fleurs = ([], [], [])
    for e in range(etages):
        for q in range(cols):
            u, y0 = pas * (q + .5), 4.35 + e * 2.85; l, hh = .52, 1.75 - e * .12
            sur += pts(m.q(u - l - .13, u + l + .13, y0 - .1, y0 + hh + .16)) + 'z'
            if volets:
                for sg in (-1, 1):
                    a, b = sorted((u + sg * (l + .12), u + sg * (l + .58))); bat += pts(m.q(a, b, y0, y0 + hh, .04)) + 'z'
                    e2 = m.ech(a); xa, xb = m.p(a + .07, y0, .05), m.p(b - .07, y0, .05); xm = m.p((a + b) / 2, y0 + .1, .05); lames += f'<path d="M{n(xm[0])} {n(xm[1])}v{n(-(hh - .2) * e2)}" stroke-width="{n(abs(xb[0] - xa[0]))}" stroke-dasharray="{n(e2 * .1)} {n(e2 * .055)}"/>'
            on = (e, q) in allume if allume else r.random() < .55
            v = pts(m.q(u - l, u + l, y0, y0 + hh)) + 'z'; noir += v; g = f'<path d="{v}"/>'
            if on and E > 28:  # rideaux
                g += '<path fill="#B4532E" opacity=".5" d="' + pts([m.p(u - l, y0 + hh), m.p(u - l * .25, y0 + hh), m.p(u - l * .75, y0 + hh * .35), m.p(u - l, y0)]) + 'z' + pts([m.p(u + l, y0 + hh), m.p(u + l * .25, y0 + hh), m.p(u + l * .75, y0 + hh * .35), m.p(u + l, y0)]) + 'z"/>'
            d = r.uniform(.3, 4.6)
            if on: feux += g
            if on and sombre < .4: LOT.append((m.q(u - l, u + l, y0, y0 + hh), v, d))
            cadres += v + pts([m.p(u, y0), m.p(u, y0 + hh)]) + pts([m.p(u - l, y0 + hh * .62), m.p(u + l, y0 + hh * .62)])
            appuis += pts(m.q(u - l - .2, u + l + .2, y0 - .18, y0 - .06, .14)) + 'z'
            if e == 0 and E > 28 and (q + i) % 2 == 0 and sombre < .4:  # jardinière
                bacs += pts(m.q(u - l, u + l, y0 - .06, y0 + .14, .2)) + 'z'
                for b in range(7):
                    x = u - l + .08 + b * (2 * l - .16) / 6; feuil[b % 2].append(m.p(x, y0 + .2 + (b % 2) * .07, .2)); fleurs[b % 3].append(m.p(x + .05, y0 + .27 + ((b + 1) % 2) * .06, .22))
    o.append(f'<path d="{sur}" fill="{S(pierre, .02)}"/>')
    if bat: o.append(f'<path d="{bat}" fill="{S(volets)}"/><g stroke="{S(volets, .32)}">{lames}</g>')
    caches()
    o.append(f'<path d="{noir}" fill="{S("#2A1620")}"/><g fill="url(#ru-f)">{feux}</g><path d="{cadres}" fill="none" stroke="{S(mel(devant, "#FFE8C4", .55))}" stroke-width="{n(E * .055)}"/><path d="{appuis}" fill="{S(pierre)}"/>')
    if bacs:
        o.append(f'<path d="{bacs}" fill="{S("#6B2E1E")}"/>' + points(feuil[0], S('#5E7A34'), E * .25) + points(feuil[1], S('#7C9440'), E * .25) + ''.join(points(fleurs[z], S(c3, -.1 if sombre > .1 else 0), E * .12) for z, c3 in enumerate(('#E8607A', '#FFD27A', '#F2F0DC'))))
    # devanture
    a, b, D = .28, L - .28, .16
    o.append(poly(m.q(a - .1, b + .1, 0, 3.5, D), S(devant))); o.append(poly(m.q(a - .1, b + .1, 3.36, 3.56, D + .12), S(mel(devant, '#FFE0B0', .3)))); 
    o.append(poly(m.q(a - .1, b + .1, 0, .16, D + .04), S(devant, .3)))
    porte = L - 1.55 if i % 2 else .5; v0, v1 = (.55, porte - .25) if i % 2 else (porte + 1.3, L - .55)
    vit = ''
    for x0, x1, y0, y1 in ((v0, v1, .72, 2.62), (porte + .16, porte + .9, .72, 2.35)):
        vit += poly(m.q(x0, x1, y0, y1, D), S('#24121A')) + poly(m.q(x0, x1, y0, y1, D), f'url(#ru-l{lum})')
    if not plat: vit += etalage(m, k, v0 + .06, v1 - .06, .74, r)
    # lampes de la vitrine
    pl = [v0 + (v1 - v0) * (q + .5) / 3 for q in range(3)]
    vit += '<path fill="#3A1610" d="' + ''.join(pts([m.p(u - .02, 2.62, D), m.p(u + .02, 2.62, D), m.p(u + .02, 2.42, D), m.p(u + .13, 2.28, D), m.p(u - .13, 2.28, D), m.p(u - .02, 2.42, D)]) + 'z' for u in pl) + '"/>' + points([m.p(u, 2.25, D) for u in pl], '#FFF9E4', E * .12)
    o.append(vit)
    bo = S(mel(devant, '#FFE0B0', .22))
    o.append(f'<path d="{pts(m.q(v0, v1, .72, 2.62, D + .02))}z{pts([m.p(v0 + (v1 - v0) / 2, .72, D + .02), m.p(v0 + (v1 - v0) / 2, 2.62, D + .02)])}{pts(m.q(porte + .16, porte + .9, .72, 2.35, D + .02))}z" fill="none" stroke="{bo}" stroke-width="{n(E * .07)}"/>')
    for x0, x1 in ((v0 + .08, v0 + (v1 - v0) / 2 - .06), (v0 + (v1 - v0) / 2 + .06, v1 - .08)): o.append(f'<path d="{pts(m.q(x0, x1, .24, .58, D + .02))}z" fill="none" stroke="{bo}" stroke-width="{n(E * .03)}"/>')
    o.append(f'<path d="{pts(m.q(porte, porte + 1.06, .02, 2.52, D + .02))}z{pts(m.q(porte + .2, porte + .86, .14, .56, D + .02))}z" fill="none" stroke="{bo}" stroke-width="{n(E * .045)}"/>'); o.append(poly(m.rond(porte + (.12 if i % 2 else .94), 1.05, .05, D + .05, 8), '#F2C063'))
    # bandeau d'enseigne
    o.append(poly(m.q(a, b, 2.78, 3.34, D + .06), S(mel(devant, '#000000', .25)))); o.append(f'<path d="{pts(m.q(a + .06, b - .06, 2.84, 3.28, D + .07))}z" fill="none" stroke="{S("#D9A24E")}" stroke-width="{n(E * .02)}"/>')
    if nom:
        o.append(f'<text class="ru-n{" ru-toi" if nom == "Votre nom" else ""}" transform="{m.matrice(L / 2, 2.92, D + .08)}" x="0" y="0" text-anchor="middle" font-size=".46" fill="#FFE3A6"{" data-rue-nom" if nom == "Votre nom" else ""} data-l="{L - 1:.1f}">{nom}</text>')
    # store
    if store:
        k2 = int((v1 - v0 + .5) / .34); x0, x1 = v0 - .25, v1 + .25; w = (x1 - x0) / k2; yb, yh, dd = 2.24, 2.76, 1.0
        ba = ['', '']; fe = ['', '']; W2 = lambda v: ' '.join(n(t) for t in v)
        for j in range(k2):
            ba[j % 2] += pts([m.p(x0 + j * w, yh, D + .05), m.p(x0 + (j + 1) * w, yh, D + .05), m.p(x0 + (j + 1) * w, yb, D + dd), m.p(x0 + j * w, yb, D + dd)]) + 'z'
            fe[j % 2] += pts([m.p(x0 + (j + 1) * w, yb, D + dd), m.p(x0 + j * w, yb, D + dd), m.p(x0 + j * w, yb - .16, D + dd)]) + f'Q{W2(m.p(x0 + (j + .5) * w, yb - .32, D + dd))} {W2(m.p(x0 + (j + 1) * w, yb - .16, D + dd))}z'
        o.append(''.join(f'<path d="{ba[z]}" fill="{S(store[z], .02)}"/><path d="{fe[z]}" fill="{S(store[z], .2)}"/>' for z in (0, 1)))
    # enseigne drapeau
    if ens:
        u = ens[1]; x = m
        lb = 2.45 if ens[0] is panonceau else 1.5; o.append(trait([x.p(u, 4.25, 0), x.p(u, 4.25, lb)], '#1E1012', E * .05))
        g, pivot, bt = ens[0](x, u, S)
        if sombre < .4: calque(bt, g, 'ru-ens', f'transform-origin:{(pivot[0] - bt[0]) / bt[2] * 100:.0f}% {(pivot[1] - bt[1]) / bt[3] * 100:.0f}%')
        else: o.append(g)
    return ''.join(o)

def drapeau(forme, coul, dessin):
    def f(m, u, S):
        d0, d1, y0, y1 = .28, 1.42, 3.0, 4.12; c = (d0 + d1) / 2; E = m.ech(u)
        if forme == 'rond': l = [m.p(u, (y0 + y1) / 2 + math.sin(a / 20 * 6.2832) * .56, c + math.cos(a / 20 * 6.2832) * .56) for a in range(20)]; li = [m.p(u, (y0 + y1) / 2 + math.sin(a / 20 * 6.2832) * .47, c + math.cos(a / 20 * 6.2832) * .47) for a in range(20)]
        else: l = [m.p(u, y0, d0), m.p(u, y0, d1), m.p(u, y1, d1), m.p(u, y1, d0)]; li = [m.p(u, y0 + .09, d0 + .09), m.p(u, y0 + .09, d1 - .09), m.p(u, y1 - .09, d1 - .09), m.p(u, y1 - .09, d0 + .09)]
        o = trait([m.p(u, y1, d0 + .15), m.p(u, 4.25, d0 + .15)], '#1E1012', E * .035) + trait([m.p(u, y1, d1 - .15), m.p(u, 4.25, d1 - .15)], '#1E1012', E * .035)
        o += poly(l, S(coul)) + f'<path d="{pts(li)}z" fill="none" stroke="#F2C878" stroke-width="{n(E * .03)}"/>'
        q = lambda a, b: m.p(u, (y0 + y1) / 2 + b, c + a)
        return o + dessin(q), m.p(u, 4.25, c), boite(l + [m.p(u, 4.25, d0), m.p(u, 4.25, d1)], 3)
    return f
def cercle(q, x, y, r, c, k=14): return poly([q(x + math.cos(a / k * 6.2832) * r, y + math.sin(a / k * 6.2832) * r) for a in range(k)], c)
def d_bonbon(q): return poly([q(math.cos(a / 14 * math.pi) * .3, -.14 + math.sin(a / 14 * math.pi) * .34) for a in range(15)], '#F6E3B8') + poly([q(-.34, -.24), q(.34, -.24), q(.34, -.15), q(-.34, -.15)], '#F2C063')
def d_grappe(q): return ''.join(cercle(q, x, y, .1, '#FFD98E', 10) for x, y in ((-.18, .1), (0, .1), (.18, .1), (-.09, -.06), (.09, -.06), (0, -.22))) + poly([q(-.02, .2), q(.02, .2), q(.12, .36), (q(.07, .36))], '#A8C060')
def d_chope(q): return poly([q(-.2, -.3), q(.14, -.3), q(.14, .16), q(-.2, .16)], '#FFC24A') + poly([q(-.24, .12), q(.18, .12), q(.18, .3), q(-.24, .3)], '#FFF4DC') + poly([q(.14, -.18), q(.32, -.18), q(.32, .08), q(.14, .08), q(.14, .0), q(.24, .0), q(.24, -.1), q(.14, -.1)], '#FFC24A')
def d_disque(q): return cercle(q, 0, 0, .36, '#160B10', 20) + cercle(q, 0, 0, .15, '#FF4F8B') + cercle(q, 0, 0, .035, '#FFE3EC', 8)
def d_flamme(q): return poly([q(x, y) for x, y in ((0, .36), (.1, .18), (.22, .04), (.22, -.14), (.1, -.3), (-.1, -.3), (-.22, -.14), (-.2, .02), (-.1, .08), (-.06, .2))], '#FFE08A')
def d_gemme(q): return poly([q(-.3, .08), q(-.16, .24), q(.16, .24), q(.3, .08), q(0, -.3)], '#FFF6E2') + poly([q(-.3, .08), q(.3, .08), q(0, -.3)], '#F2C9B0') + poly([q(-.1, .08), q(.1, .08), q(0, -.3)], '#FFF6E2')

def panonceau(m, u, S):
    """l'enseigne au nom du visiteur : elle fait face, donc le nom se lit"""
    d0, d1, y0, y1 = .25, 2.35, 3.28, 4.08; E = m.ech(u); x0, y = m.p(u, y1, d0); x1, y2 = m.p(u, y0, d1); x0, x1 = min(x0, x1), max(x0, x1); cx, cy = (x0 + x1) / 2, (y + y2) / 2
    o = trait([(x0 + 8, y - 12), (x0 + 8, y)], '#1E1012', 2) + trait([(x1 - 8, y - 12), (x1 - 8, y)], '#1E1012', 2)
    o += f'<rect x="{n(x0)}" y="{n(y)}" width="{n(x1 - x0)}" height="{n(y2 - y)}" rx="5" fill="#3E5226"/><rect x="{n(x0 + 4)}" y="{n(y + 4)}" width="{n(x1 - x0 - 8)}" height="{n(y2 - y - 8)}" rx="3" fill="none" stroke="#F2C878" stroke-width="1.4"/>'
    return f'{o}<text class="ru-n" data-rue-nom data-l="{n(x1 - x0 - 22)}" data-t="34" x="{n(cx)}" y="{n(cy + 10)}" text-anchor="middle" font-size="34" fill="#FFF0C8">Votre nom</text>', (cx, y - 12), (x0 - 3, y - 14, x1 - x0 + 6, y2 - y + 18)

LOT = []
def caches():
    """les fenêtres s'allument par petits groupes voisins"""
    while LOT:
        g = LOT[:3]; del LOT[:3]; calque(boite([p for q, _, _ in g for p in q]), f'<path d="{"".join(v for _, v, _ in g)}"/>', 'fen', f'--d:{g[0][2]:.1f}s')
CALQUES = []   # ce qui bouge dans la rue : chaque élément a son propre calque
def boite(l, m=0):
    x, y = [q[0] for q in l], [q[1] for q in l]; return (min(x) - m, min(y) - m, max(x) - min(x) + 2 * m, max(y) - min(y) + 2 * m)
def calque(b, s, cl, st=''): CALQUES.append(cq((0, 0, W, H), b, s, cl, st))

def lanterne(x, y, z, cote, vit=False):
    a, e = P(x, y, z), F / z
    X, Y = a; o = f'<circle cx="{n(X)}" cy="{n(Y)}" r="{n(e * 1.5)}" fill="url(#ru-halo)"/>'; R = e * 1.5
    if vit: calque((X - R, Y - R, 2 * R, 2 * R), o, 'ru-lan'); o = ''
    o += f'<path d="M{n(X + cote * e * .75)} {n(Y - e * .35)}Q{n(X + cote * e * .3)} {n(Y - e * .75)} {n(X)} {n(Y - e * .42)}" fill="none" stroke="#1A0E10" stroke-width="{n(e * .05)}"/>'
    o += poly([(X - e * .13, Y - e * .26), (X + e * .13, Y - e * .26), (X + e * .09, Y + e * .2), (X - e * .09, Y + e * .2)], '#FFEFC0') + poly([(X - e * .19, Y - e * .25), (X + e * .19, Y - e * .25), (X, Y - e * .46)], '#1A0E10') + poly([(X - e * .11, Y + e * .19), (X + e * .11, Y + e * .19), (X + e * .05, Y + e * .27), (X - e * .05, Y + e * .27)], '#1A0E10')
    return o + trait([(X, Y - e * .26), (X, Y + e * .2)], '#1A0E10', e * .025)

def rue():
    PAS[0] = 5; s = _rue(); PAS[0] = 1; return s
def _rue():
    r = random.Random(12); o = []; CALQUES.clear()
    D = '<defs>' + lg('ru-ciel', [(0, '#1C0F1C'), (.28, '#3E1A2C'), (.46, '#7A2E34'), (.58, '#C8583A'), (.66, '#F0964A')]) \
        + lg('ru-mur', [(0, '#12060C', .62), (.45, '#12060C', .16), (.72, '#FFB45E', .05), (.86, '#FFB45E', .30), (1, '#FF9A4A', .12)]) \
        + lg('ru-f', [(0, '#FFE9AE'), (.6, '#FFC05C'), (1, '#E8853A')]) \
        + lg('ru-l0', [(0, '#FFD27E'), (.45, '#FFF0C4'), (1, '#F5A64A')]) + lg('ru-l1', [(0, '#FF9A6A'), (.45, '#FFD9A8'), (1, '#F0703A')]) + lg('ru-l3', [(0, '#3A1C1E'), (.5, '#5E2F26'), (1, '#331719')]) + lg('ru-l2', [(0, '#FF8FB4'), (.45, '#FFD6DC'), (1, '#F04F86')]) \
        + lg('ru-sol', [(0, '#5E2A2C'), (.2, '#3A1B20'), (1, '#140B0D')]) \
        + lg('ru-r0', [(0, '#FFC062', .75), (.35, '#F59A42', .34), (1, '#F59A42', 0)]) + lg('ru-r1', [(0, '#FF8A48', .75), (.35, '#F0602E', .34), (1, '#F0602E', 0)]) + lg('ru-r2', [(0, '#FF7FAC', .7), (.35, '#F04F86', .3), (1, '#F04F86', 0)]) \
        + rg('ru-halo', [(0, '#FFD98A', .75), (.25, '#FFB45A', .28), (1, '#FFB45A', 0)]) + rg('ru-lune', [(0, '#FFE9C0', .5), (.3, '#F8B070', .16), (1, '#F8B070', 0)]) \
        + rg('ru-lueur', [(0, '#FFB45A', .55), (1, '#FFB45A', 0)]) + '</defs>'
    # ciel
    o.append(f'<g class="ru-p ru-p0"><rect x="-60" y="-60" width="{W + 120}" height="800" fill="url(#ru-ciel)"/>')
    et = [(r.uniform(380, 1300), abs(r.gauss(0, 120)) + 8) for _ in range(46)]
    for g in range(5):
        p = points(et[g::5], '#FFE9C8', (1.8, 2.4, 2.4, 3.4, 2)[g])
        if g % 2: o.append(p)
        else: calque(boite(et[g::5], 3), p, 'ru-et', f'--d:{g * -.8:.1f}s')
    o.append('<circle cx="1010" cy="150" r="150" fill="url(#ru-lune)"/><circle cx="1010" cy="150" r="34" fill="#FFE9C4"/><path d="M1010 116a34 34 0 0 1 0 68a44 44 0 0 0 0-68" fill="#F3C98E" opacity=".8"/><g fill="#EFC48C" opacity=".6"><circle cx="1000" cy="140" r="6"/><circle cx="1012" cy="162" r="4"/><circle cx="994" cy="158" r="3"/></g>')
    for y, x0, x1, c, op in ((300, 560, 1120, '#8E3438', .55), (344, 640, 1260, '#B84A38', .5), (392, 520, 1010, '#D96A40', .45), (430, 720, 1200, '#F08A4C', .4)):
        o.append(f'<path d="M{x0} {y}Q{x0 + 90} {y - 16} {x0 + 210} {y - 9}T{(x0 + x1) // 2 + 40} {y - 13}T{x1} {y}Q{x1 - 120} {y + 7} {(x0 + x1) // 2} {y + 5}T{x0} {y}z" fill="{c}" opacity="{op}"/>')
    o.append('</g>')
    # la ville au loin, le clocher
    o.append('<g class="ru-p ru-p1">')
    loin = [(560, 420)]; x = 560
    while x < 1240:
        w = r.choice([26, 34, 42, 30]); hh = r.uniform(392, 424); loin += [(x, hh + 12), (x + w / 2, hh - 8), (x + w, hh + 12)]; x += w
    o.append(poly(loin + [(1240, 640), (560, 640)], '#5A2430'))
    c1, c2 = '#4A1C2A', '#3A1522'
    o.append(poly([(850, 250), (896, 250), (896, 560), (850, 560)], c1) + poly([(876, 250), (896, 250), (896, 560), (876, 560)], c2) + poly([(841, 254), (873, 96), (905, 254)], '#38141F') + poly([(873, 96), (905, 254), (876, 254)], '#2A0E18') + trait([(873, 96), (873, 70)], '#2A0E18', 2.4) + trait([(865, 79), (881, 79)], '#2A0E18', 2.4))
    o.append('<circle cx="873" cy="284" r="12" fill="#FFDF9A"/><path d="M873 284v-8M873 284l5 3" stroke="#4A1C2A" stroke-width="1.8" stroke-linecap="round"/>' + ''.join(poly([(x, 372), (x + 8, 372), (x + 8, 398), (x + 4, 404), (x, 398)][0:0] or [(x, 338), (x, 312), (x + 4, 305), (x + 8, 312), (x + 8, 338)], '#F2A24E') for x in (860, 877)))
    o.append('</g>')
    # le sol mouillé
    sol = []
    o.append('<g class="ru-p ru-p2">')
    p0, p1, p2, p3, p4, p5 = (5.7, 5.4), (5.4, 12.2), (4.2, 18.6), (1.3, 24.2), (-3.2, 27.4), (-8.8, 28.2)
    l0, l1, l2 = (-4.7, 3.4), (-4.9, 11.2), (-7.4, 23.6)
    mR = [Mur(p1, p0), Mur(p2, p1), Mur(p3, p2), Mur(p4, p3), Mur(p5, p4)]; mL = [Mur(l0, l1), Mur(l1, l2)]
    gr = lambda q: P(q[0], 0, q[1])
    o.append(f'<path d="{pts([(-60, 1060), (W + 60, 1060), (W + 60, 700), gr(p0), gr(p1), gr(p2), gr(p3), gr(p4), gr(p5), gr(l2), gr(l1), gr(l0), (-60, 1000)])}z" fill="url(#ru-sol)"/>')
    # reflets : la même façade, vue sous l'eau
    def reflet(m, k, u0, u1, long=1, s=0):
        g, d, N = [], [], 12
        for i in range(N + 1):
            f = i / N; y = -.05 - 3.4 * long * f; w = (u1 - u0) * (.03 + .13 * f); j = math.sin(i * 2.4 + s) * w
            g.append(m.p(u0 + j - w * .4, y, .9)); d.append(m.p(u1 + math.sin(i * 2.1 + s + 1.3) * w + w * .4, y, .9))
        return f'<path d="{lisse(g + d[::-1], 1, .14)}" fill="url(#ru-r{k})"/>'
    LUM = [0, 0, 1, 0, 0]
    corps = '<g class="ru-eau">'
    for i, (m, k) in enumerate(zip(mR, (0, 1, 0, 2, 0))): corps += reflet(m, k, .6 if i % 2 else 2.0, m.L - (1.9 if i % 2 else .7), 1.0, i) + reflet(m, k, (m.L - 1.35) if i % 2 else .7, (m.L - .75) if i % 2 else 1.35, .8, i + 2)
    a, b = P(-6.5, 0, 27), P(.8, 0, 25); corps += '</g>'
    o.append(corps)
    # pavés : rangs en arcs, joints décalés (l'unité entière suffit, tout est sous le voile ou en reflet)
    PAS[0] = 10
    z, rang, li, jo = 3.4, 0, '', ''
    while z < 26:
        lx, rx = -5.2, 5.6 if z < 12 else 5.6 - (z - 12) * .16 if z < 18.6 else 4.4 - (z - 18.6) * .55
        ps = [P(lx + (rx - lx) * q / 8, 0, z + .32 * math.cos((q - 4) / 4 * 1.3)) for q in range(9)]; li += pts([c for c in ps if c[0] > -60 and c[0] < W + 200])
        dz = .34 * (1 + z * .045)
        if z < 8:
            q = lx + (.31 if rang % 2 else 0)
            while q < rx:
                f = (q - lx) / (rx - lx) * 8 - 4; c = .32 * math.cos(f / 4 * 1.3); a, b = P(q, 0, z + c), P(q, 0, z + c + dz)
                if 420 < a[0] < W + 20 and a[1] < H: jo += pts([a, b])
                q += .62
        z += dz; rang += 1
    o.append(f'<path d="{li}" fill="none" stroke="#0E0608" stroke-width="2" opacity=".5"/><path d="{jo}" fill="none" stroke="#0E0608" stroke-width="1.6" opacity=".42"/>')
    # flaques
    for x, z, w, d in ((-.6, 6.2, 1.3, .42), (2.6, 7.6, .9, .4), (.4, 10.4, 1.2, .6)):
        o.append(f'<path d="{lisse([P(x + math.cos(a / 12 * 6.2832) * w * (1 + .16 * math.sin(a * 2.1 + x)), 0, z + math.sin(a / 12 * 6.2832) * d * (1 + .2 * math.cos(a * 1.7))) for a in range(12)], 1)}" fill="#F0964A" opacity=".20"/>')
    PAS[0] = 5
    # trottoirs
    t = lambda q, k: (q[0] + k, q[1]); 
    tr = [gr(p0), gr(p1), gr(p2), gr(p3), gr(p4), gr(p5), P(-8.4, 0, 26.6), P(-3.0, 0, 25.9), P(.7, 0, 22.9), P(3.1, 0, 17.8), P(4.15, 0, 12), P(4.35, 0, 5.4)]
    o.append(poly(tr, '#7A3E34', o='.55')); o.append(trait(tr[6:], '#F2B070', 2.4, o='.5'))
    tl = [gr(l0), gr(l1), gr(l2), P(-6.2, 0, 23), P(-3.8, 0, 11.2), P(-3.6, 0, 3.4)]; o.append(poly(tl, '#3A1B1E', o='.8')); o.append(trait(tl[3:], '#C87850', 2, o='.35'))
    o.append('</g>')
    # façades, du fond vers l'avant
    o.append('<g class="ru-p ru-p3">')
    o.append(facade(mR[4], '#8A9058', 'vin', 0, .20, 2, 3, ('#E8C27A', '#5A2338'), None, '#4A1C30', 'Cave Becker', 1, None, 5, '#3B1E28'))
    o.append(facade(mR[3], '#B85A56', 'disque', 2, .14, 2, 3, None, (drapeau('rond', '#2A0F1C', d_disque), 5.1), '#2A1222', 'Vinyl Galerie', 2, None, 9, '#3E2029'))
    o.append(facade(mR[2], '#B4603E', 'pizza', 1, .08, 2, 3, ('#D8432F', '#FFF1DA'), None, '#3A1512', 'Forno Nero', 3, '#6B3A2A', 21, '#48252A', allume=((0, 0), (0, 2), (1, 1))))
    o.append(facade(mR[1], '#DDB277', 'plante', 0, .04, 2, 3, ('#F6EBD2', '#4E6A3A'), (panonceau, 5.6), '#33401F', 'Votre nom', 0, '#5E7A4A', 4, '#472530', allume=((0, 0), (0, 1), (1, 2))))
    PAS[0] = 10
    o.append(facade(mR[0], '#C98A4C', 'choco', 0, .04, 2, 3, ('#4A2016', '#E8C27A'), None, '#2A1210', 'Chocolaterie Lenz', 1, None, 3, '#4A272C', allume=((0, 0), (0, 1), (1, 0))))
    o.append('</g><g class="ru-p ru-p4">'); PAS[0] = 10
    o.append(facade(mL[1], '#7A4A3C', 'bague', 0, .56, 2, 3, None, (drapeau('carre', '#5A2338', d_gemme), 7.2), '#2A1216', None, 0, None, 14, '#2A141C', allume=((0, 2), (1, 1))))
    o.append(facade(mL[0], '#5E3630', 'biere', 3, .72, 2, 3, None, (drapeau('rond', '#6B3414', d_chope), 7.4), '#1E0E12', None, 1, None, 2, '#22101A', allume=((9, 9),), plat=True))
    o.append('</g>')
    PAS[0] = 5
    # lanternes, guirlandes
    o.append('<g class="ru-p ru-p5">')
    for x, y, z, c in ((4.55, 5.3, 12.2, 1), (3.35, 4.7, 18.5, 1), (.75, 4.7, 23.6, 1), (-3.0, 4.7, 26.7, 1), (-4.1, 4.6, 11.2, -1), (-6.6, 4.6, 23, -1)): o.append(lanterne(x, y, z, c, x > 3))
    def guirlande(a, b, creux, k, i):
        g = ''; ps = [P(a[0] + (b[0] - a[0]) * t / 20, a[1] + (b[1] - a[1]) * t / 20 - creux * (1 - (t / 10 - 1) ** 2), a[2] + (b[2] - a[2]) * t / 20) for t in range(21)]
        g += f'<path d="{lisse(ps)}" fill="none" stroke="#1A0C10" stroke-width="1.8"/>'
        am = {}; ha = []
        for j in range(1, k):
            t = j / k; z = a[2] + (b[2] - a[2]) * t; X, Y = P(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - creux * (1 - (2 * t - 1) ** 2) - .1, z); e = F / z
            am.setdefault(['#FFD98A', '#FF9FB4', '#FFE2A6', '#C9DC8A'][j % 4], []).append((X, Y)); ha.append((X, Y))
        for w, op in ((.62, .10), (.42, .16), (.26, .26)): g += points(ha, '#FFB45A', e * w, opacity=op)
        for c, l in am.items(): g += points(l, c, max(3.8, e * .15))
        calque(boite(ps, 22), g, 'ru-gui', f'--d:{i * -1.7:.1f}s')
    guirlande((-6.2, 7.6, 19), (3.9, 7.4, 18.6), 1.2, 15, 0); guirlande((-4.9, 7.2, 11), (5.2, 7.7, 12.6), 1.25, 17, 1)
    o.append('</g>')
    # le passant
    def passant(x, z, sens, c1, c2):
        e = F / z; X, Y = P(x, 0, z); q = lambda l: [(X + sens * a * e, Y - b * e) for a, b in l]
        cor = lambda inv: ''.join([
            f'<path d="{lisse(q([(-.16, .85), (-.2, .45), (-.3, .06), (-.16, .02), (-.06, .42), (.02, .8)]), 1, .12)}" fill="{c2}"/>',
            f'<path d="{lisse(q([(-.04, .85), (.08, .45), (.2, .06), (.38, .02), (.34, .1), (.2, .46), (.14, .85)]), 1, .12)}" fill="{c2}"/>',
            f'<path d="{lisse(q([(-.06, 1.5), (-.2, 1.36), (-.24, 1.0), (-.32, .62), (0, .56), (.28, .62), (.2, 1.0), (.17, 1.36), (.06, 1.5)]), 1, .14)}" fill="{c1}"/>',
            f'<path d="{lisse(q([(.1, 1.36), (.26, 1.16), (.36, 1.32), (.32, 1.4), (.25, 1.3), (.15, 1.45)]), 1, .12)}" fill="{c1}"/>',
            f'<ellipse cx="{n(X + sens * .02 * e)}" cy="{n(Y - 1.64 * e)}" rx="{n(.1 * e)}" ry="{n(.125 * e)}" fill="#C98A66"/>', f'<path d="{lisse(q([(-.13, 1.6), (-.12, 1.76), (.02, 1.81), (.13, 1.72), (.02, 1.7), (-.04, 1.56)]), 1, .14)}" fill="{c2}"/>',
            trait(q([(.33, 1.3), (.2, 2.28)]), '#1A0C10', e * .025),
            f'<path d="{lisse(q([(-.55, 1.98), (-.36, 2.26), (.1, 2.42), (.6, 2.34), (.92, 2.1)]), 0)}{"L" + "L".join(n(a) + " " + n(b) for a, b in q([(.74, 2.13), (.6, 2.05), (.42, 2.12), (.2, 2.02), (0, 2.09), (-.2, 1.99), (-.4, 2.05)]))}z" fill="#D8432F"/>',
            f'<path d="{pts(q([(.1, 2.42), (.2, 2.02)]))}{pts(q([(.1, 2.42), (-.2, 1.99)]))}{pts(q([(.1, 2.42), (.6, 2.05)]))}" stroke="#A82C22" stroke-width="{n(e * .02)}" fill="none"/>'])
        return f'<g class="ru-pas"><g transform="matrix(1 0 0 -.62 0 {n(Y * 1.62)})" opacity=".34">{cor(1)}</g>{cor(0)}</g>'
    o.append(passant(.78, 12.4, -1, '#8A5A2E', '#2A1418'))
    ordre = lambda c: ['fen', 'ru-et', 'ru-ens', 'ru-lan', 'ru-gui'].index(re.search('cq ([a-z-]+)', c).group(1))
    return f'<div class="ru" aria-hidden="true"><svg class="fixe" viewBox="0 0 {W} {H}">{D}{serre("".join(o))}</svg>{"".join(sorted(CALQUES, key=ordre))}</div>'

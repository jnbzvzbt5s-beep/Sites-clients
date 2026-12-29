"""Outils communs des dessins : projection exacte, couleurs, écriture SVG compacte."""
import math

def hexa(c):
    c = c.lstrip('#'); c = c if len(c) == 6 else ''.join(x * 2 for x in c)
    return [int(c[i:i + 2], 16) for i in (0, 2, 4)]
def h(r): return '#%02X%02X%02X' % tuple(max(0, min(255, round(x))) for x in r)
def mel(a, b, k):
    a, b = hexa(a), hexa(b); return h([x + (y - x) * k for x, y in zip(a, b)])
def n(x):
    s = '%.1f' % x
    s = s[:-2] if s.endswith('.0') else s
    return '0' if s == '-0' else s
PAS = [1]   # finesse des tracés, en dixièmes d'unité : 1 = 0,1 ; 5 = 0,5
def _q(x): return round(x * 10 / PAS[0]) * PAS[0]
def _nb(v):
    s = ('%.1f' % (v / 10)) if v % 10 else str(v // 10)
    return s.replace('0.', '.', 1) if s.startswith('0.') else s.replace('-0.', '-.', 1) if s.startswith('-0.') else s
def suite(v):
    o = ''
    for x in v:
        s = _nb(x); o += s if not o or s[0] == '-' or (s[0] == '.' and '.' in o.split(' ')[-1].split('-')[-1]) else ' ' + s
    return o
def pts(l):
    q = [(_q(x), _q(y)) for x, y in l]; r = []
    for a, b in zip(q, q[1:]):
        if a != b: r += [b[0] - a[0], b[1] - a[1]]
    return 'M' + suite(q[0]) + ('l' + suite(r) if r else '')
def points(l, c, w, **a):
    """des points ronds de même taille et de même couleur, en un seul tracé"""
    o = ''; X = Y = 0
    for x, y in l:
        x, y = round(x * 10), round(y * 10); o += ('m' if o else 'M') + suite([x - X, y - Y]) + 'h.1'; X, Y = x + 1, y
    return f'<path d="{o}" stroke="{c}" stroke-width="{n(w)}" stroke-linecap="round"{att(a)}/>'
def ovale(x, y, rx, ry):
    """un disque ou un ovale, en un seul arc"""
    return f'M{n(x + rx)} {n(y)}a{n(rx)} {n(ry)} 0 1 0 0 .1z'
def serre(s):
    """réunit les tracés voisins de même habillage"""
    import re
    t = re.compile(r'<path d="([^"]*)"([^>]*)/>'); o = []; fin = 0; d = a = None
    for m in t.finditer(s):
        if d is not None and m.start() == fin and m.group(2) == a: d += m.group(1)
        else:
            if d is not None: o.append(f'<path d="{d}"{a}/>')
            o.append(s[fin:m.start()]); d, a = m.group(1), m.group(2)
        fin = m.end()
    if d is not None: o.append(f'<path d="{d}"{a}/>')
    return ''.join(o) + s[fin:]
def cq(vb, b, s, cl='', st='', **a):
    """calque : un morceau du dessin dans son propre svg, posé exactement à sa place. Lui seul bouge ; le décor n'est jamais repeint."""
    p = lambda v: ('%.2f' % v).rstrip('0').rstrip('.')
    X, Y, W, H = vb; x, y, w, h = b
    return f'<svg class="cq {cl}" viewBox="{n(x)} {n(y)} {n(w)} {n(h)}" style="left:{p((x - X) / W * 100)}%;top:{p((y - Y) / H * 100)}%;width:{p(w / W * 100)}%;height:{p(h / H * 100)}%{";" + st if st else ""}"{att(a)}>{s}</svg>'
def poly(l, fill, **a): return f'<path d="{pts(l)}z" fill="{fill}"{att(a)}/>'
def trait(l, stroke, w, **a): return f'<path d="{pts(l)}" fill="none" stroke="{stroke}" stroke-width="{n(w) if w>=.1 else w}"{att(a)}/>'
def att(a):
    o = ''
    for k, v in a.items():
        if v is None: continue
        k = {'cl': 'class', 'o': 'opacity'}.get(k, k).replace('_', '-')
        o += f' {k}="{v}"'
    return o
def lisse(p, ferme=False, k=1/6, gros=0):
    """courbe douce passant par tous les points (Catmull-Rom vers Bézier) ; les poignées étant symétriques, « s » suffit"""
    m = len(p); g = lambda i: p[i % m] if ferme else p[max(0, min(m - 1, i))]
    q = (lambda x, y: (round(x) * 10, round(y) * 10)) if gros else (lambda x, y: (_q(x), _q(y))); o = q(*p[0]); t = ''
    for i in range(m if ferme else m - 1):
        a, b, c, e = g(i - 1), g(i), g(i + 1), g(i + 2); f = q(*c); v = []
        for z in ([q(b[0] + (c[0] - a[0]) * k, b[1] + (c[1] - a[1]) * k)] if not i else []) + [q(c[0] - (e[0] - b[0]) * k, c[1] - (e[1] - b[1]) * k), f]: v += [z[0] - o[0], z[1] - o[1]]
        w = suite(v); t += ('c' if not i else 's' if i == 1 else '' if w[0] == '-' else ' ') + w; o = f
    return 'M' + suite(q(*p[0])) + t + ('z' if ferme else '')
def lg(i, stops, x1=0, y1=0, x2=0, y2=1, u=None):
    s = ''.join(f'<stop offset="{o}" stop-color="{c}"' + (f' stop-opacity="{a[0]}"' if a else '') + '/>' for o, c, *a in stops)
    return f'<linearGradient id="{i}" x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}"' + (' gradientUnits="userSpaceOnUse"' if u else '') + f'>{s}</linearGradient>'
def rg(i, stops, cx='50%', cy='50%', r='50%', u=None, fx=None, fy=None):
    s = ''.join(f'<stop offset="{o}" stop-color="{c}"' + (f' stop-opacity="{a[0]}"' if a else '') + '/>' for o, c, *a in stops)
    return f'<radialGradient id="{i}" cx="{cx}" cy="{cy}" r="{r}"' + (f' fx="{fx}" fy="{fy}"' if fx is not None else '') + (' gradientUnits="userSpaceOnUse"' if u else '') + f'>{s}</radialGradient>'

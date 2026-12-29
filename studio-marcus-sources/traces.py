"""Compacte les tracés SVG sans rien changer au dessin : pour chaque segment, la forme absolue ou relative la plus courte.
Les calculs se font en millièmes entiers : aucune dérive."""
import re
NB = {'M': 2, 'L': 2, 'H': 1, 'V': 1, 'C': 6, 'S': 4, 'Q': 4, 'T': 2, 'A': 7, 'Z': 0}
TOK = re.compile(r'[MmLlHhVvCcSsQqTtAaZz]|[-+]?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?')
def _f(v):
    """millièmes entiers → texte le plus court"""
    if v % 1000 == 0: return str(v // 1000)
    s = '-' if v < 0 else ''; a, b = divmod(abs(v), 1000); return s + (str(a) if a else '') + ('.%03d' % b).rstrip('0')
def _lire(d):
    i = 0; L = len(d); cmd = None; o = []
    def nombre():
        nonlocal i
        m = re.compile(r'[\s,]*([-+]?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?)').match(d, i)
        if not m: raise ValueError
        i = m.end(); v = float(m[1]) * 1000; r = round(v)
        if abs(v - r) > 1e-6: raise ValueError
        return r
    def drapeau():
        nonlocal i
        m = re.compile(r'[\s,]*([01])').match(d, i)
        if not m: raise ValueError
        i = m.end(); return int(m[1])
    while True:
        m = re.compile(r'[\s,]*').match(d, i); i = m.end()
        if i >= L: return o
        if d[i].isalpha(): cmd = d[i]; i += 1
        elif cmd in 'Mm': cmd = 'L' if cmd == 'M' else 'l'
        if cmd in 'Zz': o.append(('Z', [])); continue
        u = cmd.upper()
        if u == 'A': o.append((cmd, [nombre(), nombre(), nombre(), drapeau(), drapeau(), nombre(), nombre()]))
        else: o.append((cmd, [nombre() for _ in range(NB[u])]))
def _coller(av, lettre, pv, args):
    """texte à ajouter après `av` (dernier nombre écrit, dernière lettre)"""
    s = '' if lettre == pv or (pv, lettre) in (('M', 'L'), ('m', 'l')) else lettre; der = '' if s else av
    for a in args:
        if der and not (a[0] == '-' or (a[0] == '.' and '.' in der)): s += ' '
        s += a; der = a
    return s, der or av
def court(d):
    try: S = _lire(d)
    except (ValueError, KeyError, TypeError, IndexError): return d
    x = y = x0 = y0 = 0; o = ''; der = ''; pv = ''
    for c, a in S:
        u = c.upper(); rel = c != u
        if u == 'Z': o += 'z'; pv = 'z'; der = ''; x, y = x0, y0; continue
        if u == 'H': pa = [a[0] + (x if rel else 0), y]
        elif u == 'V': pa = [x, a[0] + (y if rel else 0)]
        elif u == 'A': pa = a[:5] + [a[5] + (x if rel else 0), a[6] + (y if rel else 0)]
        else: pa = [v + ((y if k % 2 else x) if rel else 0) for k, v in enumerate(a)]
        X, Y = pa[-2], pa[-1]; F = []
        if u in 'LHV':
            if X == x and Y == y: F = [('L', [_f(X), _f(Y)]), ('l', ['0', '0']), ('h', ['0'])]
            else:
                F = [('L', [_f(X), _f(Y)]), ('l', [_f(X - x), _f(Y - y)])]
                if Y == y: F += [('H', [_f(X)]), ('h', [_f(X - x)])]
                if X == x: F += [('V', [_f(Y)]), ('v', [_f(Y - y)])]
        elif u == 'A': h = [_f(pa[0]), _f(pa[1]), _f(pa[2]), str(pa[3]), str(pa[4])]; F = [('A', h + [_f(X), _f(Y)]), ('a', h + [_f(X - x), _f(Y - y)])]
        elif u == 'M' and not o: F = [('M', [_f(X), _f(Y)])]
        else: F = [(u, [_f(v) for v in pa]), (u.lower(), [_f(v - (y if k % 2 else x)) for k, v in enumerate(pa)])]
        t, dd, l = min(((*_coller(der, q, pv, w), q) for q, w in F), key=lambda z: len(z[0]))
        o += t; der = dd; pv = l; x, y = X, Y
        if u == 'M': x0, y0 = x, y
    return o if len(o) < len(d) else d

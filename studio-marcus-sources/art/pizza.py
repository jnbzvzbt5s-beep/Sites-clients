"""La pizza : pâte, sauce et neuf garnitures dessinées une à une, puis posées sans se chevaucher."""
import math, random
from .base import *

def blob(r0, r, k=14, j=.12, e=1.0, ph=None, rnd=None):
    rnd = rnd or random; a = [rnd.uniform(1 - j, 1 + j) for _ in range(k)]
    return [(math.cos(i / k * 6.28318) * r0 * a[i], math.sin(i / k * 6.28318) * r0 * e * a[i]) for i in range(k)]
def dep(l, x, y, e=1): return [(x + a * e, y + b * e) for a, b in l]
def tache(l, c, **a): return f'<path d="{lisse(l, 1)}" fill="{c}"{att(a)}/>'

def tache_s(L, c, **a): return f'<path d="{"".join(lisse(l, 1) for l in L)}" fill="{c}"{att(a)}/>'

def pieces():
    PAS[0] = 2; s = _pieces(); PAS[0] = 1; return s
def _pieces():
    r = random.Random(5); o = []
    # mozzarella, trois formes
    for i in range(3):
        b = blob(15.5, r, 11, .17, .86, rnd=r); o.append(f'<g id="g-mozza{i}">' + tache(dep(b, 1.4, 2.6), '#5A0F08', o='.30') + tache(b, '#EBD6AE') + tache(dep(b, -.7, -1.3, .92), '#FFF6E2') + tache(dep(b, -3.2, -3.6, .46), '#FFFFFF', o='.85')
            + '<g class="cu">' + tache(dep(blob(3.6, r, 8, .2, .8, rnd=r), 5, 3), '#D98E3C') + tache(dep(blob(2, r, 7, .2, .8, rnd=r), 5.4, 3.2), '#9A5220') + tache(dep(blob(2.2, r, 7, .2, .8, rnd=r), -5.6, 4), '#E0A050') + tache(dep(blob(1.4, r, 6, .2, rnd=r), 1.6, -5), '#D98E3C') + '</g></g>')
    # basilic
    f = [(-15, 1), (-9, -5.6), (0, -7.6), (9, -5), (16, 1.4), (8, 6), (-1, 7), (-9, 5.6)]
    o.append('<g id="g-basilic">' + tache(dep(f, 1.2, 2.4), '#4A0E08', o='.32') + tache(f, '#2F7A33') + tache([(-15, 1), (-9, -5.6), (0, -7.6), (9, -5), (16, 1.4), (4, .6)], '#4FA046') + '<path d="M-15 1Q0-1.500 16 1.400M-7 0l4-4.200M0-.4l4-4M7 .2l3.500-3M-5 .5l3 4M2 .4l3.500 3.600" fill="none" stroke="#1F5A28" stroke-width=".9" stroke-linecap="round"/><path d="M-9-3.600Q-2-6.400 5-5.200" fill="none" stroke="#A9DB8A" stroke-width="1.300" stroke-linecap="round" opacity=".8"/></g>'.replace('00"', '"').replace('.500', '.5').replace('.400', '.4').replace('.200', '.2').replace('.600', '.6').replace('.300', '.3'))
    # salami
    c = blob(14.6, r, 16, .025, rnd=r); o.append('<g id="g-salami">' + tache(dep(c, 1.2, 2.4), '#3A0805', o='.38') + tache(c, '#7A1712') + tache(dep(c, 0, 0, .9), '#B52A20') + tache(dep(c, -.8, -1.2, .74), '#C93A2C')
        + '<g fill="#F2B49A">' + ''.join(f'<path d="{lisse(dep(blob(q, r, 6, .3, rnd=r), x, y), 1)}"/>' for x, y, q in ((-5, -4, 1.6), (3, -7, 1.1), (6, 1, 1.7), (-2, 5, 1.4), (-8, 2, 1), (1, 0, 1.2), (5, 7, 1), (-4, -9, .8), (9, -4, .9), (-6, 7, .9))) + '</g><path d="M-10-5A11 11 0 0 1-2-11" fill="none" stroke="#FFC2A0" stroke-width="1.6" stroke-linecap="round" opacity=".75"/><path class="cu" d="M13.500 3A14 14 0 0 1 4 13.600" fill="none" stroke="#4A0D08" stroke-width="2.400" stroke-linecap="round"/></g>'.replace('.500', '.5').replace('.600', '.6').replace('.400', '.4'))
    # jambon plié
    o.append('<g id="g-jambon">' + tache([(-16, 0), (-9, -10), (3, -8), (15, -10), (18, 2), (9, 11), (-4, 9), (-13, 11)], '#4A0E08', o='.3') + tache([(-17, -3), (-10, -12), (3, -10), (15, -12), (17, -1), (9, 8), (-4, 7), (-14, 8)], '#E98B8C') + tache([(-17, -3), (-10, -12), (-1, -8), (-6, 0), (-14, 8)], '#F6B0AA') + tache([(4, -10), (15, -12), (17, -1), (9, 8), (6, -2)], '#F2A09C') + '<path d="M-10-12Q-1-8-6 0T-13 8M3.500-10Q9-3 9 8" fill="none" stroke="#C9605F" stroke-width="1.300"/><path d="M-10-12Q-4-13 3-10T15-12" fill="none" stroke="#FFE2D6" stroke-width="1.800" stroke-linecap="round"/></g>'.replace('.500', '.5').replace('.300', '.3').replace('.800', '.8'))
    # champignon
    o.append('<g id="g-champi"><path d="M-12 3C-15-8-6-14 1-14S16-7 13 3C12 7 6 7 5 5L5 13Q1 16-3 13L-3 5C-4 7-11 7-12 3z" fill="#4A1A08" opacity=".32"/><path d="M-13 0C-16-11-7-17 0-17S15-10 12 0C11 4 5 4 4 2L4 10Q0 13-4 10L-4 2C-5 4-12 4-13 0z" fill="#EAD2A8"/><path d="M-13 0C-16-11-7-17 0-17S15-10 12 0C10-7 6-11 0-11S-11-7-13 0z" fill="#A8713E"/><path d="M-9 0Q-7-7-2-8M9 0Q7-7 2-8" fill="none" stroke="#8A5A30" stroke-width="1.6" stroke-linecap="round"/><path d="M-9-10Q-5-15 1-15" fill="none" stroke="#D9A66C" stroke-width="1.6" stroke-linecap="round"/><path d="M-1-6V9" stroke="#FFF1D2" stroke-width="2.200" stroke-linecap="round"/></g>'.replace('.200', '.2'))
    o.append('<g id="g-olives"><circle cx=".9" cy="1.900" r="7.600" fill="#3A0805" opacity=".35"/><path fill-rule="evenodd" d="M0-7.500a7.500 7.500 0 1 1 0 15 7.500 7.500 0 1 1 0-15zM0-3a3 3 0 1 0 0 6 3 3 0 1 0 0-6z" fill="#2B211C"/><path d="M-5-2.500A5.500 5.500 0 0 1 1-5.500" fill="none" stroke="#9A8676" stroke-width="1.500" stroke-linecap="round"/><path d="M2.600 1.500A3 3 0 0 1-1 2.800" fill="none" stroke="#6E5A48" stroke-width="1"/></g>'.replace('.500', '.5').replace('.600', '.6').replace('.900', '.9').replace('.800', '.8'))
    for i, (a, b, d) in enumerate((('#4E9A3A', '#A9DB7A', '#2F6B28'), ('#F2B52E', '#FFE79A', '#C27E14'), ('#DE4A2A', '#FFA688', '#9A2412'))):
        o.append(f'<g id="g-poivrons{i}" fill="none" stroke-linecap="round"><path d="M-12 6.500Q-8-8 3-7T14 5" stroke="#3A0805" stroke-width="6.500" opacity=".3"/><path d="M-13 4Q-9-10 2-9T13 3" stroke="{d}" stroke-width="6.500"/><path d="M-13 3.400Q-9-10.600 2-9.600T13 2.400" stroke="{a}" stroke-width="4.600"/><path d="M-10-1.500Q-6-9.500 1-9.700" stroke="{b}" stroke-width="1.500"/></g>'.replace('.500', '.5').replace('.400', '.4').replace('.600', '.6').replace('.700', '.7'))
    o.append('<g id="g-oignons" fill="none" stroke-linecap="round"><path d="M-12 5A13 12 0 0 1 13 5" stroke="#3A0805" stroke-width="3.500" opacity=".28"/><path d="M-13 3A13 12 0 0 1 12 3" stroke="#8E3A72" stroke-width="3.600"/><path d="M-12 3A12 11 0 0 1 11 3" stroke="#EBC4DC" stroke-width="1.700"/><path d="M-7.500 5A7.500 7 0 0 1 7 5" stroke="#A8508A" stroke-width="3"/><path d="M-6.800 5A6.800 6 0 0 1 6 5" stroke="#F6DCEA" stroke-width="1.300"/></g>'.replace('.500', '.5').replace('.600', '.6').replace('.700', '.7').replace('.300', '.3').replace('.800', '.8'))
    ro = [(-18, 0), (-13, -2), (-10, -7), (-6, -3), (-2, -9), (3, -3.4), (8, -8), (13, -4), (18, 0), (13, 4), (8, 8), (3, 3.4), (-2, 8), (-6, 3), (-10, 6), (-13, 2)]
    o.append('<g id="g-roquette">' + tache(dep(ro, 1, 2.2), '#3A0805', o='.28') + tache(ro, '#3F8A34') + tache(ro[:9] + [(4, .4)], '#66B048') + '<path d="M-20 0Q0-1 16 0M-8-.4l-1-4M-1-.5l0-5M7-.4l2-4M-7 .4l-2 3.500M0 .4v4.500M8 .3l1 4" fill="none" stroke="#C2E090" stroke-width="1" stroke-linecap="round"/></g>'.replace('.500', '.5'))
    b = blob(33, r, 16, .06, rnd=r); o.append('<g id="g-burrata">' + tache(dep(b, 3, 5), '#5A0F08', o='.34') + tache(b, '#E8D3AC') + tache(dep(b, -1.5, -2.5, .94), '#FFFAEE') + tache(dep(blob(17, r, 12, .16, .8, rnd=r), 3, 4), '#F2DFB8') + tache(dep(blob(14, r, 12, .16, .78, rnd=r), 2.4, 3), '#FFFFFF')
        + '<path d="M-23-10Q-16-24 0-26" fill="none" stroke="#fff" stroke-width="4.500" stroke-linecap="round"/><path d="M-10 17Q4 26 20 12" fill="none" stroke="#D9BE8E" stroke-width="1.600" stroke-linecap="round" opacity=".8"/>'.replace('.500', '.5').replace('.600', '.6') + ''.join(f'<circle cx="{n(r.uniform(-20, 20))}" cy="{n(r.uniform(-20, 20))}" r="{r.choice([.7, .9, 1.1])}" fill="#3A2A20"/>' for _ in range(14)) + tache(dep(blob(5, r, 9, .15, .7, rnd=r), -13, 13), '#C9A83A', o='.8') + tache(dep(blob(3, r, 8, .15, .7, rnd=r), 16, -12), '#C9A83A', o='.75') + '<use href="#g-basilic" transform="translate(4 -6) rotate(-28) scale(.82)"/></g>')
    # pâte crue et pâte cuite
    k = 26; e = [1 + .018 * math.sin(i * 1.7) + .02 * math.sin(i * .61 + 1) + r.uniform(-.008, .008) for i in range(k)]
    bord = lambda R0: [(math.cos(i / k * 6.28318) * R0 * e[i], math.sin(i / k * 6.28318) * R0 * e[i]) for i in range(k)]
    ei = [1 + .022 * math.sin(i * 1.1 + 2) + r.uniform(-.014, .014) for i in range(k)]
    inte = lambda R0: [(math.cos(i / k * 6.28318) * R0 * ei[i], math.sin(i / k * 6.28318) * R0 * ei[i]) for i in range(k)]
    o.append('<g id="g-cru">' + tache(bord(142), 'url(#pz-cru)') + '</g>')
    LE = ['', '', []]; PAS[0] = 5
    for i in range(50):
        a = r.uniform(0, 6.283); q = r.choice([r.uniform(127, 139), r.uniform(121, 137)]); s = r.choice([1.6, 2.2, 3, 3.6, 5]); x, y = math.cos(a) * q, math.sin(a) * q
        g = [(u * math.cos(a) * .72 - v * math.sin(a) * 1.25, u * math.sin(a) * .72 + v * math.cos(a) * 1.25) for u, v in blob(s, r, 6, .24, rnd=r)]
        if s > 2.9: LE[0] += lisse(dep(g, x, y, 1.5), 1)
        if s > 2: LE[1] += lisse(dep(g, x, y), 1)
        else: LE[2].append((x, y))
    leo = f'<path d="{LE[0]}" fill="#A85A1E" opacity=".6"/><path d="{LE[1]}" fill="#5E2A10"/>' + points(LE[2], '#7A3C16', 3.4); PAS[0] = 2
    BU = [(.4, 8), (1.5, 10), (2.35, 7), (3.3, 9), (4.4, 11), (5.3, 7.5), (5.95, 6)]
    bul = tache_s([dep(blob(q, r, 9, .1, rnd=r), math.cos(a) * 131, math.sin(a) * 131) for a, q in BU], '#F0B862') + tache_s([dep(blob(q * .55, r, 8, .1, rnd=r), math.cos(a) * 131 - q * .2, math.sin(a) * 131 - q * .3) for a, q in BU], '#FFDD9A')
    o.append('<g id="g-cuit">' + tache(bord(142), 'url(#pz-cuit)') + bul + leo + f'<path d="{lisse([(math.cos(a / 20 * 6.283) * 136, math.sin(a / 20 * 6.283) * 136) for a in range(10, 17)])}" fill="none" stroke="#FFE6B0" stroke-width="3" stroke-linecap="round" opacity=".6"/></g>')
    # sauces
    def sauce(i, c, c2, gr, ta): 
        s = f'<g id="g-{i}">' + tache(inte(118), c2) + tache(inte(114.5), f'url(#pz-{i})')
        L = []
        for _ in range(9): a, q = r.uniform(0, 6.28), r.uniform(10, 104); L.append(dep(blob(r.uniform(6, 17), r, 7, .3, .6, rnd=r), math.cos(a) * q, math.sin(a) * q))
        PAS[0] = 5; s += tache_s(L, ta, o='.35'); PAS[0] = 2
        s += f'<g fill="{gr}">' + ''.join(f'<path d="M{n(math.cos(a) * q)} {n(math.sin(a) * q)}l{r.choice([2.4, 1.6, -2])} {r.choice([1, -1.4, 1.8])}l-.6 .9l-2.200-.8z"/>'.replace('.200', '.2') for a, q in ((r.uniform(0, 6.28), math.sqrt(r.random()) * 110) for _ in range(22))) + '</g>'
        return s + '</g>'
    o.append(sauce('tomate', '#D93A1E', '#8E1C0C', '#4E6A24', '#F2603A')); o.append(sauce('creme', '#FBEBC8', '#D9A860', '#6E8A3A', '#FFFFFF'))
    D = rg('pz-cru', [(0, '#F6E3B8'), (.84, '#F2DBAA'), (.93, '#FBEBC8'), (1, '#D9BC84')]) + rg('pz-cuit', [(0, '#D98E3C'), (.80, '#B4642A'), (.86, '#D98A38'), (.93, '#F2B45C'), (.975, '#D07A2E'), (1, '#8A4416')]) + rg('pz-tomate', [(0, '#E04A26'), (.7, '#D2341A'), (1, '#A82410')]) + rg('pz-creme', [(0, '#FFF3D6'), (.75, '#F8E3B6'), (1, '#E6BC78')])
    for i in range(8):
        a0, a1 = i * math.pi / 4, (i + 1) * math.pi / 4; D += f'<clipPath id="pw{i}"><path d="M0 0L{n(200 * math.cos(a0))} {n(200 * math.sin(a0))}L{n(230 * math.cos((a0 + a1) / 2))} {n(230 * math.sin((a0 + a1) / 2))}L{n(200 * math.cos(a1))} {n(200 * math.sin(a1))}z"/></clipPath>'
    return D + serre(''.join(o))

NB = dict(mozza=9, champi=8, jambon=6, olives=9, poivrons=8, oignons=7, salami=8, roquette=9, burrata=1, basilic=6)
RANG = ['jambon', 'champi', 'mozza', 'oignons', 'poivrons', 'salami', 'olives', 'burrata', 'roquette', 'basilic']
GROS = dict(mozza=17, champi=14, jambon=17, olives=8, poivrons=13, oignons=12, salami=15, roquette=15, burrata=33, basilic=14)
def semis(recettes):
    """chaque garniture garde ses places ; on éloigne en priorité celles qui vont ensemble"""
    r = random.Random(11); P = {}
    for k in ['burrata', 'mozza', 'salami', 'basilic', 'champi', 'jambon', 'poivrons', 'olives', 'oignons', 'roquette']:
        l = []; g = GROS[k]
        if k == 'burrata': P[k] = [(0, 0, 0, 1)]; continue
        for i in range(NB[k]):
            b = None
            for _ in range(500):
                a, q = r.uniform(0, 6.283), math.sqrt(r.random()) * (112 - g); x, y = math.cos(a) * q, math.sin(a) * q
                m = min([9] + [(math.hypot(x - u, y - v) - 2 * g) / g for u, v, *_ in l])
                for j, w in P.items():
                    if j == 'burrata' and k != 'roquette': m = min(m, (math.hypot(x, y) - 40 - g * .5) / g + .2) if k in ('mozza',) else m; continue
                    ens = any(j in R and k in R for R in recettes); p = 1 if ens else .45
                    for u, v, *_ in w: m = min(m, ((math.hypot(x - u, y - v) - (g + GROS[j]) * (1 if ens else .62)) / g) * p + (0 if ens else .3))
                if b is None or m > b[0]: b = (m, x, y)
            l.append((round(b[1]), round(b[2]), r.randint(0, 359) if k in ('salami', 'olives', 'roquette', 'basilic', 'oignons') else r.randint(-50, 50), round(r.uniform(.9, 1.1), 1)))
        P[k] = l
    return P
VAR = dict(mozza=3, poivrons=3)
def pose(P, k, anim=True):
    o = ''
    for i, (x, y, a, e) in enumerate(P[k]):
        v = str(i % VAR[k]) if k in VAR else ''; u = f'<use href="#g-{k}{v}" transform="translate({n(x)} {n(y)})rotate({a}){"" if e == 1 else f"scale({e:g})"}"/>'
        o += f'<g class="p-mor">{u}</g>' if anim else u
    return o
RECETTES = dict(margherita=('tomate', ['mozza', 'basilic']), diavola=('tomate', ['mozza', 'salami']), bianca=('creme', ['mozza', 'burrata', 'roquette']), minett=('tomate', ['mozza', 'jambon', 'champi', 'oignons']))

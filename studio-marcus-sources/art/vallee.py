"""La vallée de la Moselle : plans superposés, vignes en éventail ; chaque teinte est une variable, l'heure et la saison les changent."""
import math, random, re
from .base import *

def bez(a, b, c, t): return ((1-t)**2*a[0] + 2*t*(1-t)*b[0] + t*t*c[0], (1-t)**2*a[1] + 2*t*(1-t)*b[1] + t*t*c[1])
def rang(a, b, c, w0, w1, feuille, r, pas=1.0, k=1.0):
    """un rang de vigne vu en fuite : fin au loin, feuillu devant"""
    t, g, d = 0, [], []
    while True:
        t = min(1, t); p = bez(a, b, c, t); q = bez(a, b, c, min(1, t + .02)); 
        if t >= 1: q = p; p0 = bez(a, b, c, .98); dx, dy = q[0] - p0[0], q[1] - p0[1]
        else: dx, dy = q[0] - p[0], q[1] - p[1]
        l = math.hypot(dx, dy) or 1; w = w0 + (w1 - w0) * t ** 1.5; j = feuille * w
        nx, ny = -dy / l, dx / l
        g.append((p[0] + nx * (w + r.uniform(-j, j)), p[1] + ny * (w + r.uniform(-j, j)))); d.append((p[0] - nx * (w * k + r.uniform(-j, j) * .5), p[1] - ny * (w * k + r.uniform(-j, j) * .5)))
        if t >= 1: break
        t += pas * (.02 + .5 * w / 260)
    return g, d
_id = [0]
def eventail(haut, bas, nb, w0, w1, r, courbe=.0, feuille=.3, col='a', lum='b', cote=-1, pas=1.0, de=5):
    """rangs de `haut` vers `bas` ; le même tracé, glissé du côté du soleil, fait le liseré de lumière"""
    o, _id[0] = '', _id[0] + 1; k = f'va-e{_id[0]}'; loin = feuille < .2
    for i in range(nb):
        f = i / (nb - 1); a = (haut[0][0] + (haut[1][0] - haut[0][0]) * f, haut[0][1] + (haut[1][1] - haut[0][1]) * f); c = (bas[0][0] + (bas[1][0] - bas[0][0]) * f, bas[0][1] + (bas[1][1] - bas[0][1]) * f)
        m = ((a[0] + c[0]) / 2 + courbe * (c[1] - a[1]), (a[1] + c[1]) / 2 - abs(courbe) * 30)
        if loin: o += f'M{round(a[0])} {round(a[1])}Q{round(m[0])} {round(m[1])} {round(c[0])} {round(c[1])}'
        else: g, d = rang(a, m, c, w0, w1, feuille, r, pas); o += lisse(g + d[::-1], 1, .15, 1)
    if loin: return f'<path id="{k}" d="{o}" fill="none" stroke-width="{n(w1 * 1.5)}" stroke="var(--{col})"/><use href="#{k}" style="--{col}:var(--{lum})" x="{cote * 2.6}"/>'
    return f'<use href="#{k}" style="--{col}:var(--{lum})" x="{cote * de}"/><path id="{k}" d="{o}" fill="var(--{col})"/>'

def maison(x, y, w, hh, p, toit, i, sens=1):
    """maison : pignon de face, long pan en fuite ; x,y = pied du pignon"""
    s = sens; f = [(x, y), (x + s * w, y), (x + s * w, y - hh), (x + s * w / 2, y - hh - w * .62), (x, y - hh)]
    c = [(x + s * w, y), (x + s * (w + p), y - 1), (x + s * (w + p), y - hh), (x + s * w, y - hh)]
    t = [(x + s * w / 2, y - hh - w * .62), (x + s * (w / 2 + p), y - hh - w * .60), (x + s * (w + p + 2), y - hh + 2), (x + s * (w + 1.5), y - hh + 2)]
    t2 = [(x + s * w / 2, y - hh - w * .62 - 2), (x + s * w / 2, y - hh - w * .62 + 1.6), (x - s * 2, y - hh + 3), (x - s * 3, y - hh + .6)]
    o = poly(f, 'var(--m1)') + poly(c, 'var(--m2)') + poly(t, f'var(--{toit})') + poly(t2, f'var(--{toit})')
    fe = ''
    for a in ((.26, .74) if w > 15 else (.5,)): fe += pts([(x + s * w * a - 1.8, y - hh * .82), (x + s * w * a + 1.8, y - hh * .82), (x + s * w * a + 1.8, y - hh * .45), (x + s * w * a - 1.8, y - hh * .45)]) + 'z'
    q = int(p // 9)
    for j in range(q): xx = x + s * (w + p * (j + .5) / q); fe += pts([(xx - 1.6, y - hh * .78), (xx + 1.6, y - hh * .78), (xx + 1.6, y - hh * .42), (xx - 1.6, y - hh * .42)]) + 'z'
    return o + f'<path d="{fe}" fill="var(--fe)"/>'
def peuplier(x, y, hh, c='t1'):
    w = hh * .13; return f'<path d="{lisse([(x, y - hh), (x + w * .7, y - hh * .72), (x + w, y - hh * .34), (x + w * .5, y - hh * .05), (x - w * .5, y - hh * .05), (x - w, y - hh * .34), (x - w * .7, y - hh * .72)], 1)}" fill="var(--{c})"/>'
def boule(x, y, q, c='t1', c2='t2'):
    a = [(x + math.cos(i / 9 * 6.2832) * q * (1 + .12 * (i % 2)), y - q * .8 + math.sin(i / 9 * 6.2832) * q * .82 * (1 + .1 * (i % 2))) for i in range(9)]
    b = [(x - q * .22 + math.cos(i / 7 * 6.2832) * q * .55, y - q * 1.08 + math.sin(i / 7 * 6.2832) * q * .42) for i in range(7)]
    return f'<path d="{lisse(a, 1)}" fill="var(--{c})"/><path d="{lisse(b, 1)}" fill="var(--{c2})"/>'

def vallee(style=''):
    PAS[0] = 5; s = _vallee(style); PAS[0] = 1; return s
def _vallee(style=''):
    r = random.Random(7); o = []; VB = (0, 0, 1600, 1000)
    D = '<defs><linearGradient id="va-c" x2="0" y2="1">' + ''.join(f'<stop offset="{a}" style="stop-color:var(--c{i})"/>' for i, a in enumerate((0, .24, .44, .60))) + '</linearGradient>' \
        '<linearGradient id="va-e" gradientUnits="userSpaceOnUse" x1="0" y1="560" x2="0" y2="1000"><stop offset="0" style="stop-color:var(--e0)"/><stop offset=".35" style="stop-color:var(--e1)"/><stop offset="1" style="stop-color:var(--e2)"/></linearGradient>' \
        '<radialGradient id="va-s"><stop offset="0" style="stop-color:var(--so)" stop-opacity=".95"/><stop offset=".2" style="stop-color:var(--so)" stop-opacity=".42"/><stop offset="1" style="stop-color:var(--so)" stop-opacity="0"/></radialGradient>' \
        '<linearGradient id="va-b" x2="0" y2="1"><stop offset="0" style="stop-color:var(--br)" stop-opacity="0"/><stop offset=".6" style="stop-color:var(--br)" stop-opacity=".75"/><stop offset="1" style="stop-color:var(--br)" stop-opacity="0"/></linearGradient>' \
        '<clipPath id="va-g"><path d="M-40 604C120 566 280 590 420 634S690 742 742 800C700 860 660 930 640 1040H-40z"/></clipPath><clipPath id="va-d"><path d="M1640 520C1500 556 1390 600 1312 660S1216 760 1222 806C1190 860 1196 950 1210 1040H1640z"/></clipPath>' \
        '<clipPath id="va-mg"><path d="M-40 470C120 430 250 440 370 474S600 548 716 578L700 640 430 640-40 660z"/></clipPath><clipPath id="va-md"><path d="M900 580C960 520 1080 452 1210 428S1480 410 1640 372V620H930z"/></clipPath><clipPath id="va-r"><path d="M812 562C744 574 690 588 716 612S866 650 930 694 860 850 640 1040H1250C1190 900 1290 800 1216 726S900 640 852 612 838 574 868 562z"/></clipPath></defs>'
    # ciel
    et = [(r.randint(20, 1580), r.randint(10, 380)) for _ in range(74)]
    o.append('<g><rect x="-60" y="-60" width="1720" height="800" fill="url(#va-c)"/><g class="va-et" fill="#FFF1D8">' + ''.join(points(et[g::5], '#FFF1D8', (2, 2.6, 2.6, 3.6, 2.2)[g], style=f'--d:{g * .9:.1f}s') for g in range(5)) + '</g>')
    astres = cq(VB, (-60, -60, 120, 120), '<circle r="60" fill="url(#va-s)" opacity=".5"/><circle r="30" fill="#FFF1D2"/><path d="M6-29.4a30 30 0 0 1 0 58.8a40 40 0 0 0 0-58.8" fill="#EBCFA4"/>', 'va-lu') + cq(VB, (-330, -330, 660, 660), '<circle r="330" fill="url(#va-s)"/><circle r="50" fill="var(--so2)"/>', 'va-so')
    nu = lambda x, y, l, e: lisse([(x, y), (x + l * .16, y - e * .7), (x + l * .3, y - e * .5), (x + l * .44, y - e * 1.5), (x + l * .6, y - e * .9), (x + l * .74, y - e * 1.1), (x + l, y), (x + l * .7, y + e * .3), (x + l * .3, y + e * .25)], 1)
    o.append(f'<g class="va-nu"><path d="{nu(1190, 150, 400, 25)}{nu(180, 118, 330, 20)}" fill="var(--n1)"/><path d="{nu(1236, 153, 300, 10)}{nu(214, 120, 250, 8)}" fill="var(--n2)" opacity=".6"/><path d="{nu(700, 268, 360, 16)}{nu(1250, 300, 380, 18)}{nu(60, 306, 420, 14)}" fill="var(--n2)"/></g></g>')
    loin, o = o, []
    # crêtes lointaines
    def crete(y, amp, s, c):
        l = [(x, y + math.sin(x * .0042 + s) * amp + math.sin(x * .0113 + s * 2) * amp * .35) for x in range(-60, 1700, 70)]; return f'<path d="{lisse(l)}L1660 700L-60 700z" fill="var(--{c})"/>'
    o.append('<g>' + crete(436, 26, 1.1, 'l1') + crete(478, 22, 3.4, 'l2') + '</g>')
    # coteaux du milieu
    o.append('<g><path d="M900 580C960 520 1080 452 1210 428S1480 410 1640 372V640H930z" fill="var(--s3)"/><g clip-path="url(#va-md)">')
    o.append(eventail(((1000, 470), (1240, 420)), ((930, 640), (1200, 640)), 24, 1.1, 2.6, r, .06, .1, 'a3', 'b3', -1, 6))
    o.append(eventail(((1262, 418), (1660, 360)), ((1250, 640), (1690, 620)), 30, 1.2, 3.2, r, -.05, .1, 'a3', 'b3', -1, 6) + '</g><path d="M1236 424C1240 500 1226 580 1224 640" fill="none" stroke="var(--ch)" stroke-width="5"/><path d="M900 580C960 520 1080 452 1210 428S1480 410 1640 372" fill="none" stroke="var(--b3)" stroke-width="2.5"/>')
    # la chapelle sur la crête
    o.append(maison(1318, 416, 17, 15, 26, 'r1', 0) + poly([(1316, 404), (1327, 404), (1327, 384), (1321.5, 366), (1316, 384)], 'var(--r1)') + peuplier(1300, 420, 34) + peuplier(1376, 412, 30) + peuplier(1388, 410, 24))
    o.append('<path d="M-40 470C120 430 250 440 370 474S600 548 716 578L700 640 430 640-40 660z" fill="var(--s3)"/><g clip-path="url(#va-mg)">')
    o.append(eventail(((-60, 452), (250, 440)), ((-130, 680), (250, 660)), 26, 1.1, 3, r, .03, .1, 'a3', 'b3', 1, 6) + eventail(((272, 440), (700, 570)), ((300, 680), (720, 650)), 26, 1.1, 2.4, r, .08, .1, 'a3', 'b3', 1, 6) + '</g><path d="M-40 470C120 430 250 440 370 474S600 548 716 578" fill="none" stroke="var(--b3)" stroke-width="2.5"/></g>')
    # rivière
    o.append('<g><path d="M600 590H1300L1500 660 1300 800V1040H440L560 640z" fill="var(--s2)"/><path d="M590 612C700 640 830 656 890 700S800 900 640 1040H440L560 640z" fill="var(--b2)" opacity=".5"/><path d="M812 562C744 574 690 588 716 612S866 650 930 694 860 850 640 1040H1250C1190 900 1290 800 1216 726S900 640 852 612 838 574 868 562z" fill="url(#va-e)"/><g clip-path="url(#va-r)">')
    o.append('<g class="va-rs">' + f'<path d="{pts([(968, 648), (970, 664), (984, 666), (990, 676), (1000, 666), (1030, 668), (1034, 716), (1040, 728), (1044, 760), (1048, 728), (1055, 716), (1058, 676), (1070, 690), (1084, 678), (1112, 684), (1124, 698), (1140, 688), (1166, 694), (1178, 706), (1196, 690), (1216, 690)])}z" fill="var(--om)" opacity=".45"/><path d="M940 672h300M950 686h290M960 699h280M980 711h260M1000 723h100M1010 735h90M1020 746h60" stroke="var(--e1)" stroke-width="3" opacity=".7"/>' + '</g>')
    ec = [''] * 7; ri = [''] * 3
    for i in range(46):
        y = 574 + (i / 46) ** 1.35 * 420; w = (6 + (y - 570) * .14) * r.uniform(.5, 1.5); x = r.gauss(0, 1) * (8 + (y - 570) * .13); hh = .8 + (y - 570) * .0075
        ec[i % 7] += pts([(x - w, y), (x, y - hh), (x + w, y), (x, y + hh)]) + 'z'
    E = lambda l, k: cq(VB, (660, 560, 640, 440), '<g clip-path="url(#va-r)"><g class="va-ec" fill="var(--so2)">' + serre(f'<path d="{"".join(l)}"/>') + '</g></g>', k)
    eclats = E(ec[::2], 'va-e1') + E(ec[1::2], 'va-e2')
    o.append('<g fill="none" stroke="var(--e3)" stroke-linecap="round" opacity=".55">')
    for i in range(34):
        y = 610 + (i / 34) ** 1.2 * 380; x = r.uniform(700, 1220); w = 10 + (y - 600) * .13; ri[i // 12] += f'M{round(x)} {round(y)}q{round(w / 2)} {n(-1 - (y - 600) * .008)} {round(w)} 0'
    o.append(''.join(f'<path d="{d}" stroke-width="{1.1 + g * .7:.1f}"/>' for g, d in enumerate(ri)) + '</g></g>')
    # le village, au pied du coteau, dans le méandre
    V = ''
    V += ''.join(peuplier(x, y, q, c) for x, y, q, c in ((938, 632, 66, 't1'), (952, 636, 80, 't2'), (967, 640, 60, 't1')))
    for m in ((1150, 612, 17, 17, 28, 'r1', 1, 1), (1100, 612, 16, 18, 22, 'r2', 2, 1), (1204, 622, 19, 18, 34, 'r2', 3, 1), (1046, 616, 15, 17, 24, 'r1', 1, 1), (1000, 628, 18, 19, 26, 'r2', 0, 1), (1180, 640, 21, 21, 30, 'r1', 2, 1), (1120, 640, 20, 20, 30, 'r2', 1, 1), (1254, 652, 23, 22, 34, 'r1', 1, 1)): V += maison(*m)
    # l'église
    V += maison(1062, 640, 23, 27, 34, 'r1', 0) + poly([(1040, 642), (1062, 642), (1062, 578), (1040, 578)], 'var(--m1)') + poly([(1054, 642), (1062, 642), (1062, 578), (1054, 578)], 'var(--m2)') + f'<path d="{lisse([(1036, 580), (1041, 566), (1047, 556), (1050, 528), (1052, 528), (1055, 556), (1061, 566), (1066, 580)], 0, .12)}z" fill="var(--r1)"/><path d="M1051 530v-14M1047 521h8" stroke="var(--r1)" stroke-width="2"/><circle cx="1051" cy="594" r="5" fill="var(--fe)"/><path d="M1048.500 622v-9a2.500 3 0 0 1 5 0v9z" fill="var(--fe)"/>'.replace('500', '5')
    V += ''.join(boule(x, y, q) for x, y, q in ((986, 636, 9), (1036, 648, 8), (1104, 648, 9), (1168, 652, 10), (1236, 660, 11), (1298, 664, 13), (1322, 658, 16), (1350, 648, 14)))
    o.append(V + '<path d="M930 646C1040 650 1190 664 1262 706L1330 662 1250 652 960 636z" fill="var(--b2)"/><path d="M944 650C1050 654 1180 668 1246 706" fill="none" stroke="var(--ch)" stroke-width="4"/>')
    o.append(''.join(boule(x, y, q) for x, y, q in ((640, 604, 9), (662, 606, 11), (686, 612, 9), (708, 626, 10), (742, 638, 9), (610, 604, 12), (780, 650, 9))) + '</g>')
    # le bateau
    bateau = cq(VB, (946, 740, 132, 54), '<g transform="translate(1010 770)"><path d="M-46-2H44L34 12H-34z" fill="var(--ba)"/><path d="M-41 5H39L34 12H-34z" fill="var(--rb)"/><path d="M-26-16H22V-2H-26z" fill="var(--ba)"/><path d="M-30-19H27L24-15H-28z" fill="var(--rb)"/><g fill="var(--fv)"><path d="M-21-13h7v6h-7zM-11-13h7v6h-7zM-1-13h7v6h-7zM9-13h7v6H9z"/></g><path d="M34-2V-22" stroke="#7A3A30" stroke-width="1.6"/><path d="M34-22l13 4-13 4z" fill="#F2C063"/><path d="M-60 13Q-30 17 0 14T64 13Q30 21 0 19T-60 13z" fill="var(--e3)" opacity=".8"/></g>', 'va-ba')
    # coteau de gauche, tout près
    o.append('<g><path d="M-40 604C120 566 280 590 420 634S690 742 742 800C700 860 660 930 640 1040H-40z" fill="var(--s1)"/><g clip-path="url(#va-g)">')
    o.append(eventail(((-60, 590), (560, 670)), ((-560, 1080), (800, 1080)), 23, 2.6, 17, r, .10, .32, 'a1', 'b1', 1, 4.7) + '</g><path d="M420 634C530 670 690 742 742 800C700 860 660 930 640 1040" fill="none" stroke="var(--ch)" stroke-width="7"/></g>')
    # coteau de droite
    o.append('<g><path d="M1640 520C1500 556 1390 600 1312 660S1216 760 1222 806C1190 860 1196 950 1210 1040H1640z" fill="var(--s1)"/><g clip-path="url(#va-d)">')
    o.append(eventail(((1290, 660), (1680, 505)), ((1130, 1090), (2300, 1090)), 22, 2.6, 19, r, -.10, .32, 'a1', 'b1', -1, 4.7) + '</g><path d="M1312 660C1216 730 1216 760 1222 806C1190 860 1196 950 1210 1040" fill="none" stroke="var(--ch)" stroke-width="7"/></g>')
    # brume, oiseaux, flocons
    brume = cq(VB, (0, 500, 1600, 190), '<rect y="500" width="1600" height="190" fill="url(#va-b)"/>', 'va-br')
    oiseaux = cq(VB, (1162, 220, 156, 62), '<g transform="translate(1180 250)" fill="none" stroke="var(--oi)" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">' + ''.join(f'<path style="--d:{r.uniform(0, 1):.2f}s" transform="translate({x} {y}) scale({e})" d="M-13-5Q-6-9 0 0Q6-9 13-5"/>' for x, y, e in ((0, 0, 1), (34, -16, .8), (58, 6, .9), (92, -10, .7), (26, 22, .75), (120, 14, .6))) + '</g>', 'va-oi')
    neige = ''.join(cq(VB, (0, -1040, 1600, 2040), points([(x, y + d) for x, y in [(r.randint(0, 1600), r.randint(0, 1040)) for _ in range(q)] for d in (0, -1040)], '#FFF8EE', w), 'va-ne', f'--t:{t}s') for q, w, t in ((30, 4, 17), (22, 6, 12), (12, 9, 8)))
    sv = lambda c, l: f'<svg class="fixe {c}" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice">{l}</svg>'
    # chaque plan porte ses propres dégradés : le script peut le dédoubler pour fondre une heure dans l'autre
    dc = re.search('<linearGradient id="va-c".*?</linearGradient>', D).group(0)
    return f'<div class="va couvre"{style} aria-hidden="true">{sv("va-ciel", "<defs>" + dc + "</defs>" + serre("".join(loin)))}{astres}{sv("va-terre", D.replace(dc, "") + serre("".join(o)))}{eclats}{bateau}{brume}{oiseaux}{neige}</div>'

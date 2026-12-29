"""Forno Nero : le four à bois, la planche et la pizza."""
import math, random
from .base import *
from .pizza import pieces, semis, pose, RECETTES, RANG, NB, blob, dep, tache

FL = [[(-30, 0), (-46, -34), (-30, -78), (-38, -122), (-10, -160), (-14, -104), (8, -84), (14, -122), (34, -78), (30, -42), (36, -14), (22, 0)],
      [(-22, 0), (-34, -30), (-16, -62), (-22, -100), (4, -138), (2, -88), (20, -66), (30, -34), (20, 0)],
      [(-14, 0), (-20, -24), (-8, -48), (-8, -84), (10, -54), (18, -26), (12, 0)]]
FC = ['#E23F18', '#FF7A1C', '#FFB53A', '#FFE796']
def flamme(i): return f'<path d="{lisse(FL[i], 1)}"/>'
def flammes_defs(): return ''.join(f'<g id="fl{i}">{flamme(i)}</g>' for i in range(3))

def _arc(cx, cy, a, b, t0=180, t1=360, k=1): return f'M{n(cx + a * math.cos(math.radians(t0)))} {n(cy + b * math.sin(math.radians(t0)))}A{n(a)} {n(b)} 0 0 1 {n(cx + a * math.cos(math.radians(t1)))} {n(cy + b * math.sin(math.radians(t1)))}'

def four():
    PAS[0] = 5; s = _four(); PAS[0] = 1; return s
def _four():
    r = random.Random(3); o = []; CX, CY = 460, 520
    D = lg('fo-in', [(0, '#1A0A06'), (.55, '#4A1609'), (1, '#8E2C0C')]) + rg('fo-lu', [(0, '#FFC25A', '.95'), (.35, '#FF7A22', '.6'), (1, '#FF5A14', '0')]) \
      + rg('fo-om', [(0, '#fff', '.0'), (.62, '#200A06', '0'), (1, '#160805', '.72')], '42%', '58%', '62%') + rg('fo-ha', [(0, '#FFE9C8', '.34'), (1, '#FFE9C8', '0')]) \
      + lg('fo-so', [(0, '#FFDFA0'), (.2, '#E99A4C'), (1, '#8A3A1C')]) + lg('fo-cu', [(0, '#6E2E16'), (.22, '#F0A36A'), (.4, '#C46A38'), (.8, '#8A3E1C'), (1, '#4E1E0E')], 0, 0, 1, 0) + lg('fo-ta', [(0, '#EAD6B4'), (.3, '#C9AC84'), (1, '#8E7052')]) \
      + f'<clipPath id="fo-bo"><path d="M268 560V{CY}A192 186 0 0 1 652 {CY}V560z"/></clipPath><clipPath id="fo-ni"><path d="M292 800V716A168 74 0 0 1 628 716V800z"/></clipPath><clipPath id="fo-do"><path d="M40 560V{CY}A420 408 0 0 1 880 {CY}V560z"/></clipPath>'
    # conduit de cuivre
    o.append('<path d="M392-10H528V96L570 150H350L392 96z" fill="url(#fo-cu)"/><path d="M384 82H536V98H384zM344 146H576V162H344z" fill="#8A3E1C"/><path d="M384 82H536V87H384zM344 146H576V151H344z" fill="#FFC79A" opacity=".55"/>' + points([(x, 155) for x in range(362, 570, 28)], '#FFD2A6', 5.2, opacity='.8'))
    # coupole de mosaïque : un rang de tesselles = un arc en pointillé
    o.append(f'<g clip-path="url(#fo-do)"><path d="M40 560V{CY}A420 408 0 0 1 880 {CY}V560z" fill="#3A130C"/><g fill="none">')
    T = ['#B8391F', '#C9482A', '#A93220', '#D4583A', '#B8391F', '#C24327', '#9E2D1C']
    for j in range(8):
        a = 408 - j * 23; b = a * .972
        o.append(f'<path d="M{CX - a} 562V{CY}{_arc(CX, CY, a, b)[len(f"M{n(CX - a)} {n(CY)}"):]}V562" stroke="{T[j % 7]}" stroke-width="19" stroke-dasharray="{26 + (j * 7) % 9} 4"/>')
        o.append(f'<path d="{_arc(CX, CY, a, b)}" stroke="{["#E8825A", "#F0A070", "#7E2214"][j % 3]}" stroke-width="19" stroke-dasharray="22 {[158, 218, 128][j % 3]}" stroke-dashoffset="{-r.randint(0, 150)}" opacity=".8"/>')
    o.append(f'</g><path d="M40 560V{CY}A420 408 0 0 1 880 {CY}V560z" fill="url(#fo-om)"/><ellipse cx="300" cy="250" rx="170" ry="96" transform="rotate(-34 300 250)" fill="url(#fo-ha)"/></g>')
    # arche de briques
    B = ['#D9793F', '#C4602E', '#E08A4E', '#B9552A', '#CE6C36']; k = 17
    for i in range(k):
        t0, t1 = math.pi + math.pi * (i + .04) / k, math.pi + math.pi * (i + .96) / k
        o.append(poly([(CX + math.cos(t0) * 192, CY + math.sin(t0) * 186), (CX + math.cos(t0) * 250, CY + math.sin(t0) * 244), (CX + math.cos((t0 + t1) / 2) * 251, CY + math.sin((t0 + t1) / 2) * 245), (CX + math.cos(t1) * 250, CY + math.sin(t1) * 244), (CX + math.cos(t1) * 192, CY + math.sin(t1) * 186)], B[(i * 3 + i // 4) % 5]))
    o.append(f'<path d="M210 524h58v36h-58zM652 524h58v36h-58z" fill="#C4602E"/><path d="{_arc(CX, CY, 197, 191)}" fill="none" stroke="#FFD08A" stroke-width="7" opacity=".85"/><path d="{_arc(CX, CY, 248, 242)}" fill="none" stroke="#5A1E0E" stroke-width="4" opacity=".6"/>')
    # l'intérieur
    o.append(f'<g clip-path="url(#fo-bo)"><path d="M260 320H660V570H260z" fill="url(#fo-in)"/><g fill="none" stroke="#C2481A" stroke-opacity=".5" stroke-width="3">' + ''.join(f'<path d="{_arc(CX + 6, CY - 8, 158 - i * 30, 146 - i * 30)}" stroke-dasharray="30 3"/>' for i in range(4)) + '</g>')
    o.append(f'<path d="M322 512H598L700 566H220z" fill="url(#fo-so)"/><path d="M394 512L352 566M460 512V566M526 512L568 566M300 526H620M262 544H660" stroke="#7E3216" stroke-width="2" opacity=".55"/>')
    o.append('<circle opacity=".72" cx="380" cy="470" r="230" fill="url(#fo-lu)"/>')
    # feu de bois : braises, bûches, flammes
    AN = (268, 334, 384, 226); fl = []
    F = [(0, -44, 1, '1.3s'), (0, 26, 1.05, '1.7s'), (0, -8, 1.18, '1.1s'), (1, -36, 1.0, '1.5s'), (1, 32, .98, '1.2s'), (1, -4, 1.16, '1.6s'), (2, -26, 1.2, '.9s'), (2, 28, 1.1, '1.1s'), (2, 2, 1.35, '1s')]
    for i, (q, x, e, d, c, t) in enumerate([(q, x, e, d, FC[q], (i * 37) % 90 / 100) for i, (q, x, e, d) in enumerate(F)] + [(2, x, e, d, '#FFF3C4', .3) for x, e, d in ((-20, .62, '.8s'), (20, .56, '1s'), (2, .74, '.9s'))]):
        h = (162, 140, 88)[q] * e; w = (48, 36, 22)[q] * e; fl.append(cq(AN, (362 + x - w, 532 - h, 2 * w, h), f'<use href="#fl{q}" fill="{c}" transform="translate({362 + x} 532)scale({-e if i < 9 and i % 2 else e} {e})"/>', 'p-fl', f'--t:{d};--r:-{t}s'))
    avant = '<g stroke-linecap="round"><path d="M290 540L424 524M300 522L432 542" stroke="#2A0E08" stroke-width="19"/><path d="M294 535L420 519M306 518L430 536" stroke="#7A2E12" stroke-width="5"/><path d="M322 545l22-3M372 536l26 3M340 524l16 2" stroke="#FFB53A" stroke-width="4"/></g><g fill="#2A0E08"><ellipse cx="290" cy="540" rx="8" ry="10"/><ellipse cx="432" cy="542" rx="8" ry="10"/></g><g fill="none" stroke="#C26A2E" stroke-width="1.8"><ellipse cx="290" cy="540" rx="4.500" ry="6"/><ellipse cx="432" cy="542" rx="4.500" ry="6"/></g>'.replace('.500', '.5')
    antre = f'<div class="p-antre">{cq(AN, AN, '<circle cx="380" cy="470" r="230" fill="url(#fo-lu)"/>', "p-halo")}<div class="p-feu">{"".join(fl)}</div>{cq(AN, (268, 500, 384, 60), serre(avant))}</div>'
    BR = {}
    for i in range(24): BR.setdefault((["#FF7A1C", "#FFB53A", "#E23F18", "#7A2410"][i % 4], [6, 10, 8, 9][i % 4]), []).append((r.randint(286, 450), r.randint(549, 559)))
    o.append(''.join(points(l, c, w) for (c, w), l in BR.items()))
    # la pizza au four, vraie pizza en perspective
    o.append('<ellipse cx="548" cy="549" rx="80" ry="13" fill="#5A1E0C" opacity=".6"/><g transform="translate(548 540)scale(.54 .125)"><use href="#g-cuit"/><use href="#g-tomate"/><use href="#pz-mb"/></g><path d="M473 540q75 26 150 0v5q-75 26-150 0z" fill="#8A4416" opacity=".75"/></g>')
    # étincelles
    VB = (0, 0, 920, 800); etin = ''.join(cq(VB, (x - 4, y - 4, 8, 8), f'<circle cx="{x}" cy="{y}" r="{q}" fill="#FFD27A"/>', 'p-etin', f'--d:{d}s;--x:{dx}px') for x, y, q, d, dx in ((330, 460, 2.6, 0, 20), (372, 440, 2, .7, -14), (410, 470, 3, 1.3, 26), (352, 420, 2, 1.9, 34), (392, 430, 2.4, 2.5, -8), (436, 480, 2, .4, 40), (318, 480, 2, 2.2, 10)))
    # tablette de pierre
    o.append('<path d="M20 556H900V590H20z" fill="url(#fo-ta)"/><path d="M20 556H900V562H20z" fill="#FFF3DA" opacity=".8"/><path d="M38 590H882V606H38z" fill="#120806" opacity=".55"/><path d="M150 577h70M300 582h120M640 575h90M790 581h60" stroke="#8E7052" stroke-width="2" opacity=".6"/><ellipse cx="430" cy="566" rx="230" ry="22" fill="url(#fo-lu)" opacity=".7"/>')
    # soubassement et niche à bois
    o.append('<path d="M38 590H882V800H38z" fill="#5A2415"/><g fill="none" stroke="#7A3520" stroke-width="22">' + ''.join(f'<path d="M38 {618 + j * 27}H882" stroke-dasharray="52 5" stroke-dashoffset="{(j % 2) * 26}"/>' for j in range(7)) + '</g><path d="M38 590H882V628H38z" fill="#120806" opacity=".45"/>')
    o.append('<path d="M276 800V716A184 88 0 0 1 644 716V800z" fill="#C4602E"/><path d="M292 800V716A168 74 0 0 1 628 716V800z" fill="#140806"/><g clip-path="url(#fo-ni)">')
    BO = [[], {}, '']
    for j, (y, x0, m) in enumerate(((786, 316, 7), (742, 340, 6), (700, 366, 5), (662, 414, 3))):
        for i in range(m):
            x = x0 + i * 47 + r.uniform(-3, 3); q = r.uniform(20, 23); BO[0].append((x, y)); BO[1].setdefault(r.choice(["#D9A56A", "#CF9558", "#E2B47C"]), []).append((x, y))
            BO[2] += f'M{round(x - q * .5)} {y}a{n(q * .5)} {n(q * .5)} 0 1 1 {n(q * .5)} {n(q * .5)}M{round(x - q * .22)} {y}a{n(q * .22)} {n(q * .22)} 0 1 1 {n(q * .22)} {n(q * .22)}'
    o.append(points(BO[0], '#5E341C', 43) + ''.join(points(l, c, 37) for c, l in BO[1].items()) + f'<path d="{BO[2]}" fill="none" stroke="#9A6234" stroke-width="1.6"/>')
    o.append('<path d="M280 620H640V690H280z" fill="#140806" opacity=".45"/></g>')
    # huile et basilic
    o.append('<g transform="translate(784 556)"><path d="M-26 0V-40L-9-66V-88H9V-66L26-40V0z" fill="url(#fo-cu)"/><path d="M9-70Q40-84 56-108" fill="none" stroke="#C46A38" stroke-width="6" stroke-linecap="round"/><path d="M-26-34Q-56-44-44-66T-9-74" fill="none" stroke="#8A3E1C" stroke-width="5"/><path d="M-11-94H11V-84H-11z" fill="#F0A36A"/></g>')
    o.append('<g transform="translate(132 556)"><g transform="translate(0 -62)">' + ''.join(f'<use href="#g-basilic" transform="translate({x} {y})rotate({a})scale({e})"/>' for x, y, a, e in ((-26, 2, 200, 1.7), (28, 0, -20, 1.7), (-14, -24, 230, 1.8), (18, -26, -60, 1.8), (0, -40, -95, 1.7), (-34, -14, 190, 1.4), (36, -18, -30, 1.4), (0, -8, -80, 1.8))) + '</g><path d="M-34-46H34L26 0H-26z" fill="#C9653A"/><path d="M-38-54H38V-42H-38z" fill="#E08A5A"/><path d="M12-42H34L26 0H8z" fill="#8E3C1E" opacity=".5"/></g>')
    return f'<div class="p-foyer" aria-hidden="true"><svg class="fixe" viewBox="0 0 920 800"><defs>{D}</defs>{serre("".join(o))}</svg>{antre}{etin}</div>'

_P = {}
def places():
    if not _P: _P.update(semis([v[1] for v in RECETTES.values()] + [['mozza', 'poivrons', 'oignons', 'salami'], ['mozza', 'champi', 'olives', 'poivrons', 'roquette']]))
    return _P
def defs():
    P = places(); return '<svg class="defs" aria-hidden="true"><defs>' + flammes_defs() + pieces() + '<g id="pz-mb">' + pose(P, 'mozza', 0) + pose(P, 'basilic', 0) + '</g></defs></svg>'

def planche():
    """la planche, la pizza du client et, au four, une couronne de flammes"""
    r = random.Random(8); P = places(); o = []
    D = rg('pl-bo', [(0, '#B07A48'), (.8, '#99653A'), (1, '#7A4C2A')], '40%', '36%', '70%') + rg('pl-ch', [(0, '#FF8A2A', '.9'), (.6, '#FF5A1A', '.55'), (1, '#FF4A10', '0')]) + '<clipPath id="pl-ro"><circle r="182"/></clipPath><clipPath id="pl-re"><path data-reste d="M-260-260H260V260H-260z"/></clipPath>'
    feu = ( ''.join(f'<g transform="rotate({a})translate(0 -158)scale({e})" fill="{FC[q]}"><use class="p-fl" style="--t:{t}s;--r:-{t / 3:.2f}s" href="#fl{q}"/></g>' for a, e, q, t in [(a, round(r.uniform(.5, .72), 2), 0, round(r.uniform(.9, 1.6), 1)) for a in range(-115, 116, 23)] + [(a, round(r.uniform(.46, .62), 2), 1, round(r.uniform(.8, 1.4), 1)) for a in range(-104, 105, 26)] + [(a, round(r.uniform(.5, .7), 2), 2, round(r.uniform(.7, 1.1), 1)) for a in range(-90, 91, 30)]))
    # la planche
    o.append('<g transform="rotate(-32)"><path d="M-26 170H26V262A26 26 0 0 1-26 262z" fill="#120C08" opacity=".5" transform="translate(-10 12)"/></g><circle cx="7" cy="12" r="184" fill="#0D0907" opacity=".5"/><g transform="rotate(-32)"><path d="M-25 160H25V262A25 25 0 0 1-25 262z" fill="#99653A"/><path d="M-25 160H-17V262A25 25 0 0 0-10 283 25 25 0 0 1-25 262z" fill="#C68E58"/><circle cy="258" r="9" fill="#231E1B"/></g><circle r="184" fill="#5E381E"/><circle r="182" fill="url(#pl-bo)"/>')
    v = ''.join(f'<path d="{lisse([(-190, y), (-90, y + r.uniform(-7, 7)), (10, y + r.uniform(-7, 7)), (100, y + r.uniform(-7, 7)), (190, y)])}"/>' for y in range(-160, 170, 26))
    o.append(f'<g clip-path="url(#pl-ro)" transform="rotate(-32)" fill="none" stroke="#6E4424" stroke-width="1.6" opacity=".65">{v}<path d="M60-182V182M-62-182V182" stroke="#5E381E" stroke-width="2.4"/></g><path d="M-165-68A178 178 0 0 1 60-168" fill="none" stroke="#E0B07C" stroke-width="3" stroke-linecap="round" opacity=".7"/>')
    fa = [(math.cos(a) * q, math.sin(a) * q) for a, q in ((r.uniform(0, 6.28), r.uniform(150, 179)) for _ in range(38))]
    o.append(points(fa[:14], '#FFF7EA', 1.6, opacity='.5') + points(fa[14:28], '#FFF7EA', 2.2, opacity='.5') + points(fa[28:], '#FFF7EA', 3, opacity='.5'))
    o.append('<circle class="p-chaud" r="196" fill="url(#pl-ch)"/>' + points([(r.randint(-90, 90), r.randint(-90, 90)) for _ in range(16)], '#C98A4A', 3))
    # la pizza
    o.append('<g class="p-tail"><g clip-path="url(#pl-re)"><circle cx="4" cy="7" r="140" fill="#1A0D06" opacity=".4"/><g id="p-tout"><use href="#g-cru"/><use class="cu" href="#g-cuit"/><use class="p-s1" href="#g-tomate"/><use class="p-s2" href="#g-creme"/>')
    for k in RANG: o.append(f'<g class="p-ing{" on" if k in ("mozza", "basilic") else ""}" data-ing="{k}">{pose(P, k)}</g>')
    o.append('</g><g class="p-traits" stroke="#4A1C0C" stroke-width="1.8" stroke-linecap="round"><path d="M-138 0H138M0-138V138M-98-98L98 98M98-98L-98 98"/></g></g><g data-parts></g></g>')
    vap = '<g fill="none" stroke="#FFF7EA" stroke-width="9" stroke-linecap="round">' + ''.join(f'<path d="M{x} 0q-16-22 0-44t0-44" style="--d:{d}s"/>' for x, d in ((-60, 0), (0, .8), (58, 1.6))) + '</g>'
    sv = lambda c, x: f'<svg class="fixe {c}" viewBox="-200 -200 400 400">{x}</svg>'
    return f'<div class="p-pizza" aria-hidden="true">{sv("p-couronne", serre(feu))}{sv("", f"<defs>{D}</defs>" + serre("".join(o)))}{sv("p-vapeur", vap)}</div>'

def vignette(k):
    b, l = RECETTES[k]; P = places()
    return f'<svg class="p-vig" viewBox="-152 -152 304 304" aria-hidden="true"><use href="#g-cuit"/><use href="#g-{b}"/>' + ('<use href="#pz-mb"/>' if k == 'margherita' else ''.join(pose(P, q, 0) for q in RANG if q in l)) + '</svg>'

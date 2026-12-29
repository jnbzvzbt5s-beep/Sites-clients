"""Brasserie Minett : le verre qu'on penche et les hauts-fourneaux de Belval."""
import math, random
from .base import *
from .lenz import bl, B

GT = '<g id="m-gt"><path d="M0-6C3-2 4.5 1 4.5 3.5A4.5 4.5 0 0 1-4.5 3.5C-4.5 1-3-2 0-6z" fill="#fff" opacity=".34"/><path d="M-2 3a2.5 2.5 0 0 0 2 2.5" fill="none" stroke="#fff" stroke-width="1.2" stroke-linecap="round"/></g>'
def verre():
    r = random.Random(9); V = (0, 0, 300, 510); IN = (65, 124, 170, 328)
    G = 'M58 118H242L226 448Q224 470 202 470H98Q76 470 74 448z'          # extérieur
    D = lg('mi-v', [(0, '#fff', '.42'), ('.1', '#fff', '.08'), ('.5', '#fff', '0'), ('.88', '#fff', '.05'), (1, '#fff', '.34')], 0, 0, 1, 0) + lg('mi-l', [(0, '#000', '.42'), ('.2', '#000', '.04'), ('.45', '#fff', '.16'), ('.72', '#000', '.02'), (1, '#000', '.46')], 0, 0, 1, 0) + lg('mi-la', [(0, '#5E3A14'), (.3, '#FFE7A8'), (.5, '#D9A03C'), (1, '#4A2A0C')], 0, 0, 1, 0) + '<linearGradient id="mi-b" x2="0" y2="1"><stop offset="0" style="stop-color:var(--b1)"/><stop offset=".45" style="stop-color:var(--b2)"/><stop offset="1" style="stop-color:var(--b3)"/></linearGradient>' + rg('mi-so', [(0, '#000', '.6'), (1, '#000', '0')])
    o = '<ellipse cx="150" cy="486" rx="150" ry="22" fill="url(#mi-so)"/><path d="M40 474A110 20 0 0 0 260 474V482A110 20 0 0 1 40 482z" fill="#8A6A44"/><ellipse cx="150" cy="474" rx="110" ry="20" fill="#E8D2A8"/><ellipse cx="150" cy="474" rx="100" ry="17" fill="none" stroke="#8C2F1B" stroke-width="2"/>'
    # la tireuse descend quand on sert
    pied = o; ti = '<path d="M126-160H174V18H126z" fill="url(#mi-la)"/><path d="M118 14H182V34H118z" fill="url(#mi-la)"/><path d="M138 34H162L158 74H142z" fill="url(#mi-la)"/><path d="M174-16H214V2H174z" fill="url(#mi-la)"/><path d="M206-78Q220-86 232-76L224 2H204z" fill="#8C2F1B"/><path d="M210-74Q214-78 220-78L214-4H209z" fill="#E07A5A" opacity=".7"/>'
    # la bière et ses bulles : le liquide est un calque, deux cadres inclinés le retiennent entre les parois
    bi = '<path d="M-160 190H460V640H-160z" fill="url(#mi-b)"/>'
    bu = ''.join(cq(IN, (84, 326, 134, 124), '<g fill="#FFF3D0" opacity=".75">' + ''.join(f'<circle cx="{r.randint(88, 214)}" cy="{r.randint(330, 446)}" r="{r.choice([1.4, 1.8, 2.4, 3])}"/>' for _ in range(4)) + '</g>', 'm-bulles', f'--d:-{g * .9:.1f}s;--t:{2.4 + g * .37:.1f}s') for g in range(6))
    # mousse : masse, dessous perlé, dessus bombé
    b = [(x, 196 + r.uniform(-5, 9)) for x in range(-150, 470, 14)]
    bi += f'<g><path d="{lisse([(-160, 126), (-60, 120), (60, 126), (110, 116), (160, 124), (210, 114), (260, 124), (380, 118), (470, 126)])}L470 200{lisse(b[::-1])[1:].replace("c", " c", 1) if 0 else ""}{"".join(f"L{n(x)} {n(y)}" for x, y in b[::-1])}z" fill="var(--mo)"/>' + '<g fill="var(--mo)">' + ''.join(f'<circle cx="{x}" cy="{n(y)}" r="{n(r.uniform(5, 9))}"/>' for x, y in b[14:29]) + '</g><g fill="#8A5A24" opacity=".16">' + ''.join(f'<circle cx="{r.randint(70, 232)}" cy="{r.randint(136, 196)}" r="{r.choice([1.6, 2.2, 3, 4])}"/>' for _ in range(34)) + '</g><g fill="#fff" opacity=".7">' + ''.join(f'<circle cx="{r.randint(76, 228)}" cy="{r.randint(132, 184)}" r="{r.choice([1.6, 2.4, 3.4])}"/>' for _ in range(18)) + '</g></g>'
    col = '<g fill="var(--mo)"><path d="M62 128C50 112 70 98 88 104C96 88 126 86 138 98C152 84 184 86 192 100C212 92 240 102 238 128z"/><path d="M80 112C90 100 112 98 124 106M160 104C172 96 190 98 198 106" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".8"/></g>'
    o = f'<path d="{G}" fill="#FFF3DC" opacity=".08"/><path d="{G}" fill="url(#mi-l)"/><path d="{G}" fill="url(#mi-v)"/><path d="M77 452H223Q221 470 202 470H98Q79 470 77 452z" fill="#fff" opacity=".22"/><path d="M96 461H204" stroke="var(--b1)" stroke-width="5" stroke-linecap="round" opacity=".55"/>'
    # la marque, imprimée sur le verre
    o += '<g fill="none" stroke="#FFF6E0" stroke-width="2.6" opacity=".92" stroke-linejoin="round" stroke-linecap="round"><circle cx="150" cy="300" r="37"/><circle cx="150" cy="300" r="32" stroke-width="1"/><path d="M130 316V300L136 296V282H143V296H148L151 276H158L161 296H164V286H170V316zM126 316H174M139 316V306H146V316M154 306H160"/></g><text class="m-marque" x="150" y="358" text-anchor="middle" data-marque data-l="112" data-t="17">Brasserie Minett</text>'
    # reflets et buée
    o += '<path d="M76 150L88 424Q89 434 95 434L84 150z" fill="#fff" opacity=".55"/><path d="M96 150L104 400" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".3"/><path d="M226 160L214 400" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".32"/><ellipse cx="150" cy="119" rx="92" ry="8" fill="none" stroke="#FFF6E0" stroke-width="2.4" opacity=".6"/>'
    go = [(108, 236), (196, 222), (206, 262), (118, 392), (190, 384), (92, 330), (208, 340), (172, 410), (134, 250), (184, 246), (100, 372), (142, 420), (202, 300)]
    o += '<g class="m-gouttes">' + ''.join((lambda e: f'<use href="#m-gt" transform="translate({x} {y})scale({e})"/>')(r.choice([.7, .9, 1.2])) for x, y in go) + '</g>'
    return (f'<div class="m-verre" aria-hidden="true"><svg class="fixe" viewBox="0 0 300 510"><defs>{D}{GT}</defs>{serre(pied)}</svg>{cq(V, (110, -164, 130, 242), ti, "m-tireuse")}'
        + cq(V, (142, 70, 16, 390), '<path d="M146 70H154L153 460H147z" fill="var(--b1)"/>', 'm-jet') + f'<div class="m-tout"><div class="m-in"><div class="m-in"><div class="m-droit">{cq(IN, (-160, 108, 620, 460), serre(bi), "m-niv")}<div class="m-bul">{bu}</div></div></div></div>'
        + cq(V, (48, 80, 204, 52), serre(col), 'm-col') + f'<svg class="fixe" viewBox="0 0 300 510">{serre(o)}</svg></div></div>')

def _cow(x, y, w, hh, c, l, om):
    """cowper : tour ronde à dôme, viroles et échelle"""
    d = f'M{x} {y}V{y - hh}Q{x} {n(y - hh - w * .55)} {n(x + w / 2)} {n(y - hh - w * .55)}T{x + w} {y - hh}V{y}z'
    return f'<path d="{d}" fill="{c}"/><path d="M{x} {y}V{y - hh}Q{x} {n(y - hh - w * .55)} {n(x + w * .34)} {n(y - hh - w * .5)}Q{n(x + w * .2)} {n(y - hh - w * .3)} {n(x + w * .2)} {y - hh}V{y}z" fill="{l}"/><path d="M{n(x + w * .72)} {y}V{n(y - hh - w * .3)}Q{x + w} {n(y - hh - w * .2)} {x + w} {y - hh}V{y}z" fill="{om}"/>' + f'<path d="' + ''.join(f'M{x} {n(y - hh * k)}h{w}' for k in (.2, .45, .7, .95)) + f'" stroke="{om}" stroke-width="2.4"/>'
def _treillis(x0, y0, x1, y1, h, pas, c, w=2.4):
    """poutre en treillis"""
    L = math.hypot(x1 - x0, y1 - y0); u = ((x1 - x0) / L, (y1 - y0) / L); v = (-u[1], u[0]); k = max(1, round(L / pas)); P = lambda t, s: (x0 + u[0] * L * t + v[0] * s, y0 + u[1] * L * t + v[1] * s)
    z = [P(i / k, h if i % 2 else 0) for i in range(k + 1)]
    return trait([P(0, 0), P(1, 0)], c, w) + trait([P(0, h), P(1, h)], c, w) + trait(z, c, w * .7)
def usine():
    r = random.Random(5); o = []
    A, L, O = '#5A2618', '#A6482A', '#33120C'     # acier, côté feu, ombre
    o.append('<defs>' + rg('us-l', [(0, '#FF8A3A', '.85'), (.4, '#E2521E', '.4'), (1, '#E2521E', '0')]) + lg('us-s', [(0, '#1A0B08', '0'), (1, '#1A0B08', '.9')]) + '</defs>')
    o.append('<path d="M0 420V330h70v-26h60v26h90v-58h26v58h120v-40h80v40h60v-90h16v90h150v-34h90v34h110v-70h20v70h90v-44h70v44h90v-100h16v100h112v90z" fill="#3A1712"/>')
    fond, o = o, []; VB = (0, 0, 1280, 420); vit = []
    lueurs = cq(VB, (90, 140, 660, 280), '<ellipse cx="420" cy="380" rx="330" ry="240" fill="url(#us-l)"/>', 'm-coule') + cq(VB, (650, 200, 560, 220), '<ellipse cx="930" cy="390" rx="280" ry="190" fill="url(#us-l)" opacity=".8"/>', 'm-coule')
    for dx, e in ((250, 1), (800, .82)):
        g = ''
        # pont incliné des bennes
        g += _treillis(-120, 0, 96, -262, 16, 17, O, 3.4)
        # cowpers
        for i, x in enumerate((232, 288, 344)): g += _cow(x, 0, 48, 176 - i * 6, A, L, O)
        # le haut-fourneau
        g += f'<path d="M70 0L80-64Q60-84 74-108L96-226H152L174-108Q188-84 168-64L178 0z" fill="{A}"/><path d="M70 0L80-64Q60-84 74-108L96-226H112L98-108Q86-84 102-64L94 0z" fill="{L}"/><path d="M178 0L168-64Q188-84 174-108L152-226H138L152-108Q164-84 146-64L150 0z" fill="{O}"/>'
        g += f'<path d="M62-70H186M66-112H182M80-168H168M92-222H156" stroke="{O}" stroke-width="5"/>' + _treillis(56, -112, 192, -112, -9, 9, O, 1.6) + _treillis(74, -168, 176, -168, -9, 9, O, 1.6) + _treillis(86, -222, 164, -222, -9, 9, O, 1.6)
        # gueulard, conduites et cheminée
        g += f'<path d="M108-226V-262H140V-226z" fill="{A}"/><path d="M108-226V-262H117V-226z" fill="{L}"/><path d="M140-250H206Q226-250 226-230V-196" fill="none" stroke="{O}" stroke-width="19"/><path d="M140-251H206Q227-251 227-230V-196" fill="none" stroke="{A}" stroke-width="13"/><path d="M140-255H206" stroke="{L}" stroke-width="3.4"/><path d="M212-196H240L236-96Q226-80 216-96z" fill="{A}"/><path d="M212-196H220L221-92 216-96z" fill="{L}"/>'
        g += f'<path d="M96-262L108-300H140L152-262" fill="none" stroke="{O}" stroke-width="4"/><path d="M112-300V-318H136V-300z" fill="{A}"/><path d="M400 0L406-270H424L430 0z" fill="{A}"/><path d="M400 0L406-270H411L408 0z" fill="{L}"/><path d="M404-262H426M403-200H427M402-130H428" stroke="{O}" stroke-width="4"/><path d="M200-60H400M256-140V-190H380" fill="none" stroke="{O}" stroke-width="7"/><path d="M200-62H400" stroke="{L}" stroke-width="2"/>'
        # halle de coulée
        g += f'<path d="M20 0V-52L60-78H190L226-52V0z" fill="{O}"/><path d="M20-52L60-78H190L226-52z" fill="{A}"/><path d="M84 0V-26A34 28 0 0 1 152-26V0z" fill="#FF9A3E"/><path d="M96 0V-22A22 20 0 0 1 140-22V0z" fill="#FFE3A0"/>'
        g += '<g fill="#FFC668">' + ''.join(f'<path d="M{x} {y}h7v10h-7z"/>' for x, y in ((34, -34), (50, -34), (176, -34), (196, -34), (118, -96), (118, -150), (104, -196), (134, -196))) + '</g><g fill="#FF5A3A"><circle cx="124" cy="-322" r="4"/><circle cx="415" cy="-274" r="4"/></g>'
        o.append(f'<g transform="translate({dx} 372)scale({e})">{g}</g>')
        X = lambda x, y, q: (dx + (x - q) * e, 372 + (y - q) * e, 2 * q * e, 2 * q * e)
        for x, y, q, k in ((118, -14, 90, 'm-gueule'), (124, -322, 26, 'm-balise'), (415, -274, 26, 'm-balise')): b = X(x, y, q); vit.append(cq(VB, b, f'<circle cx="{n(b[0] + b[2] / 2)}" cy="{n(b[1] + b[3] / 2)}" r="{n(b[2] / 2)}" fill="url(#us-l)"/>', k))
    # fumées
    fu = lambda x, y, e: f'<path transform="translate({x} {y})scale({e})" d="{lisse([(0, 0), (-10, -26), (4, -44), (-2, -70), (26, -96), (66, -100), (96, -122), (90, -94), (60, -78), (40, -66), (32, -42), (22, -26), (14, 0)], 1)}"/>'
    vit.append(cq(VB, (640, -26, 600, 176), '<g fill="#B8604A" opacity=".5">' + fu(660, 98, 1) + fu(1138, 146, .9) + '</g>', 'm-fumee'))
    # premier plan : wagons-poches et rails
    o.append(f'<path d="M0 372H1280V420H0z" fill="#1F0D09"/><path d="M0 384H1280" stroke="#7A3520" stroke-width="3"/><path d="M0 390H1280" stroke="#0E0504" stroke-width="5" stroke-dasharray="8 12"/>')
    for x in (70, 158, 720): o.append(f'<g transform="translate({x} 384)"><path d="M-34-36H34L24-8H-24z" fill="#33120C"/><path d="M-30-36H30L28-30H-28z" fill="#FFB04A"/><path d="M-34-36H-24L-18-8H-24z" fill="#A6482A"/><circle cx="-16" cy="-4" r="6" fill="#0E0504"/><circle cx="16" cy="-4" r="6" fill="#0E0504"/></g>')
    o.append('<path d="M0 250H1280V420H0z" fill="url(#us-s)"/>')
    sv = lambda l: f'<svg class="fixe" viewBox="0 0 1280 420" preserveAspectRatio="xMidYMax slice">{serre("".join(l))}</svg>'
    return f'<div class="couvre">{sv(fond)}{lueurs}{sv(o)}{"".join(vit)}</div>'

"""Cave Becker : les cinq bouteilles, leur étiquette, le verre et le caveau."""
import math, random
from .base import *
from .lenz import bl, B
VINS = [('rivaner', 'Rivaner', '2023', 'Rivaner 2023', 'Frais et floral, le vin des terrasses.', '9,50 €', 'flute', '#56702E', 'v'),
        ('pinotgris', 'Pinot gris', '2022', 'Pinot gris 2022', 'Rond, poire mûre, une pointe de fumé.', '13 €', 'flute', '#6B6A2A', 'o'),
        ('riesling', 'Riesling', 'Grand Premier Cru 2021', 'Riesling Grand Premier Cru 2021', 'Minéral, citron confit, très long.', '19 €', 'flute', '#3F5A26', 'o'),
        ('cremant', 'Crémant', 'de Luxembourg, brut', 'Crémant de Luxembourg brut', 'Bulles fines, brioche et pomme.', '16 €', 'cremant', '#2F4A28', 'o'),
        ('pinotnoir', 'Pinot noir', '2021', 'Pinot noir 2021', 'Cerise noire, épices douces.', '21 €', 'bourgogne', '#4A2A16', 'r')]
F = {'flute': 'M66 34H94V108C94 142 130 186 130 236V414Q130 424 118 424H42Q30 424 30 414V236C30 186 66 142 66 108z',
     'cremant': 'M63 34H97V96C97 142 134 168 134 226V412Q134 424 120 424H40Q26 424 26 412V226C26 168 63 142 63 96z',
     'bourgogne': 'M66 34H94V98C94 136 134 158 134 222V412Q134 424 120 424H40Q26 424 26 412V222C26 158 66 136 66 98z'}
def defs():
    def g(i, c, u=''): return f'<linearGradient id="{i}" x1="0" x2="1"{u}>' + ''.join(f'<stop offset="{o}" stop-color="{k}"' + (f' stop-opacity="{a}"' if a != 1 else '') + '/>' for o, k, a in c) + '</linearGradient>'
    o = g('b-ombre', [(0, '#0b0608', '.72'), ('.14', '#0b0608', '.2'), ('.45', '#0b0608', 0), ('.7', '#0b0608', '.14'), (1, '#0b0608', '.8')]) \
      + g('b-papier', [(0, '#B9A583', 1), ('.16', '#F3E6CB', 1), ('.4', '#FFFAEC', 1), ('.75', '#F1E2C4', 1), (1, '#A8916C', 1)])
    for k, c in (('o', ('#6d4a1c', '#F3D28A', '#C9994A', '#5c3c14')), ('r', ('#2a0710', '#B4475A', '#7A1E30', '#2a0710')), ('v', ('#22300f', '#A9C07A', '#66803A', '#22300f'))): o += g('b-cap-' + k, [(0, c[0], 1), ('.25', c[1], 1), ('.5', c[2], 1), (1, c[3], 1)])
    # les coteaux gravés de l'étiquette
    gr = ''.join(f'<path d="{lisse([(38 + x * 10.5, 304 - i * 3.6 - math.sin(x * .62 + i * .2) * 4.4 - math.sin(x * 1.5 + 1) * 1.4) for x in range(9)])}"/>' for i in range(5))
    o += f'<g id="b-eti"><path d="M32 256Q80 246 128 256V384Q80 394 32 384z" fill="url(#b-papier)"/><path d="M36 261Q80 252 124 261V380Q80 389 36 380z" fill="none" stroke="#B07F3C" stroke-width="1.4"/><path d="M39 264Q80 255 121 264V377Q80 386 39 377z" fill="none" stroke="#B07F3C" stroke-width=".5"/><circle cx="108" cy="284" r="5" fill="#D9705A"/><g fill="none" stroke="#8A4A3A" stroke-width=".7">{gr}</g></g>'
    for k, d in F.items():
        w = 50 if k == 'flute' else 54; x0 = 80 - w
        o += f'<g id="b-{k}"><ellipse cx="80" cy="423" rx="{w + 10}" ry="7" fill="#000" opacity=".35"/><path d="{d}" fill="currentColor"/><path d="{d}" fill="url(#b-ombre)"/>'
        o += f'<path d="M{x0 + 7} 246V404Q{x0 + 7} 412 {x0 + 12} 414V238Q{x0 + 14} 196 {x0 + 24} 178 {x0 + 7} 206 {x0 + 7} 246z" fill="#fff" opacity=".42"/><path d="M71 62V110Q70 132 60 150Q68 128 67.500 108V62z" fill="#fff" opacity=".5"/><path d="M{80 + w - 9} 240V408" stroke="#FFF0D0" stroke-width="2.400" stroke-linecap="round" opacity=".3"/><path d="M{x0 + 8} 408Q80 420 {80 + w - 8} 408" fill="none" stroke="#fff" stroke-width="1.500" opacity=".22"/></g>'.replace('.500', '.5').replace('.400', '.4')
    return '<svg class="defs" aria-hidden="true"><defs>' + o + '</defs></svg>'
def capsule(f, c):
    if f == 'cremant': return f'<path d="M61 22Q80 14 99 22L98 96Q99 116 108 132H52Q61 116 62 96z" fill="url(#b-cap-{c})"/><path d="M62 24Q80 32 98 24M62 34H98" fill="none" stroke="#5c3c14" stroke-width="1.6"/><path d="M66 34L74 46 80 34 86 46 94 34" fill="none" stroke="#FFF0C0" stroke-width="1.4"/><ellipse cx="80" cy="21" rx="19" ry="6" fill="#E8C278"/><ellipse cx="80" cy="20" rx="12" ry="3.4" fill="#A87A34"/><g stroke="#fff" stroke-width="1" opacity=".35"><path d="M70 52l-6 66M80 50v72M92 52l6 66M64 84l32 22"/></g>'
    return f'<path d="M64 28Q80 23 96 28V44H95V92Q80 97 65 92V44H64z" fill="url(#b-cap-{c})"/><path d="M64 43Q80 48 96 43M65 86Q80 91 95 86" fill="none" stroke="#000" stroke-width="1.2" opacity=".4"/><path d="M71 48V88" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".45"/><ellipse cx="80" cy="28" rx="16" ry="3.6" fill="#fff" opacity=".25"/>'
def taille(t, mx, maxi): return round(min(maxi, mx / (len(t) * .43)), 1)
def bouteille(k, n1, n2, f, v, c):
    bul = '<g class="b-perle" fill="#FFF3D0" opacity=".7">' + ''.join(f'<circle cx="{x}" cy="{y}" r="{q}"/>' for x, y, q in ((64, 236, 1.6), (72, 214, 1.2), (90, 224, 1.8), (98, 240, 1.2), (84, 196, 1.4), (76, 178, 1.1), (92, 206, 1))) + '</g>' if f == 'cremant' else ''
    grap = '<g transform="translate(80 168)"><path d="M-13-16Q0-20 13-16V14Q0 18-13 14z" fill="url(#b-papier)"/><g fill="#8A4A3A"><circle cx="-4" cy="-3" r="2.6"/><circle cx="1.500" cy="-3" r="2.6"/><circle cx="7" cy="-3" r="2.6"/><circle cx="-1.200" cy="2" r="2.6"/><circle cx="4.300" cy="2" r="2.6"/><circle cx="1.500" cy="7" r="2.6"/></g><path d="M1-6q0-5 5-7" stroke="#66803A" stroke-width="1.500" fill="none"/></g>'.replace('.500', '.5').replace('.200', '.2').replace('.300', '.3') if f != 'cremant' else ''
    return (f'<svg viewBox="0 0 160 432" aria-hidden="true" style="color:{v}"><use href="#b-{f}"/>{bul}{capsule(f, c)}{grap}<use href="#b-eti"/><g class="b-et" text-anchor="middle"><text x="80" y="275" class="b-et-n" data-et-nom data-l="62" data-t="10" style="font-size:{taille("Cave Becker", 62, 10)}px">Cave Becker</text>'
            f'<text x="80" y="332" style="font-size:{taille(n1, 74, 25)}px">{n1}</text><text x="80" y="350" style="font-size:{taille(n2, 74, 13)}px">{n2}</text><path d="M58 357h44" stroke="#B07F3C" stroke-width=".7"/><text x="80" y="369" style="font-size:7px">Remich, Moselle luxembourgeoise</text></g></svg>')
def liste():
    return '\n'.join(f'<li class="b-bout" data-vin="{k}" style="--i:{i}"><button type="button" data-vin-btn="{k}" disabled aria-pressed="false">{bouteille(k, a, b, f, v, c)}<b>{t}</b><span>{d}</span><em>{p}</em></button></li>' for i, (k, a, b, t, d, p, f, v, c) in enumerate(VINS))
def verre(i, cl='b-coupe'):
    """verre à vin ; --plein (0 à 1) règle le niveau, --vin la couleur"""
    return (f'<svg class="{cl}" viewBox="0 0 200 420" aria-hidden="true"><defs><clipPath id="{i}"><path d="M44 64C30 150 44 222 100 226C156 222 170 150 156 64z"/></clipPath></defs>'
        '<ellipse cx="100" cy="402" rx="62" ry="8" fill="#000" opacity=".35"/><path d="M97 226H103V372C104 388 156 390 160 398Q100 410 40 398C44 390 96 388 97 372z" fill="#fff" opacity=".28"/><path d="M99 232V374M52 398Q100 404 148 398" fill="none" stroke="#fff" stroke-width="2" opacity=".6" stroke-linecap="round"/>'
        '<path d="M40 60C24 156 40 230 100 232C160 230 176 156 160 60z" fill="#fff" opacity=".10"/>'
        f'<g clip-path="url(#{i})"><g class="b-liq"><path d="M20 128H180V240H20z" fill="var(--vin)"/><path d="M20 128H180V240H20z" fill="#000" opacity=".12"/><ellipse cx="100" cy="128" rx="68" ry="9" fill="var(--vin)"/><ellipse cx="100" cy="128" rx="68" ry="9" fill="#fff" opacity=".32"/><path d="M42 140C44 180 58 208 82 218" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".35"/></g></g>'
        '<path d="M40 60C24 156 40 230 100 232C160 230 176 156 160 60" fill="none" stroke="#fff" stroke-width="2.4" opacity=".55"/><ellipse cx="100" cy="60" rx="60" ry="9" fill="none" stroke="#fff" stroke-width="2.2" opacity=".7"/><path d="M50 78C42 122 44 166 60 196C50 162 52 118 62 80z" fill="#fff" opacity=".5"/><path d="M146 84Q152 124 142 164" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".35"/></svg>')
def caveau():
    """voûte de pierre, tonneaux et bougie"""
    r = random.Random(6); o = '<defs>' + rg('cv-l', [(0, '#FFC27A', '.75'), (.5, '#E07A3A', '.25'), (1, '#E07A3A', '0')]) + lg('cv-b', [(0, '#5E3418'), (.5, '#A8683A'), (1, '#4A260F')], 0, 0, 1, 0) + lg('cv-t', [(0, '#8A5230'), (1, '#4A2614')]) + '</defs><path d="M0 0H600V600H0z" fill="#3A1C22"/>'
    o += '<g fill="none" stroke="#54303A" stroke-width="30">' + ''.join(f'<path d="M{300 - a} 470V{300}A{a} {n(a * .92)} 0 0 1 {300 + a} 300V470" stroke-dasharray="{44 + i * 6} 4"/>' for i, a in enumerate((282, 316, 350, 384))) + '</g><path d="M34 470V300A266 244 0 0 1 566 300V470z" fill="#24101A"/><g fill="none" stroke="#3A1C28" stroke-width="26">' + ''.join(f'<path d="M{(j % 2) * 26 - 30} {120 + j * 30}H600" stroke-dasharray="52 4"/>' for j in range(12)) + '</g>'
    o = o.replace('<g fill="none" stroke="#3A1C28" stroke-width="26">', '<clipPath id="cv-c"><path d="M34 470V300A266 244 0 0 1 566 300V470z"/></clipPath><g fill="none" stroke="#3A1C28" stroke-width="26" clip-path="url(#cv-c)">')
    for x, y, e in ((104, 372, 1), (500, 372, 1), (28, 236, .8), (580, 236, .8)):
        o += f'<g transform="translate({x} {y})scale({e})"><circle r="98" fill="#2A140C"/><circle r="92" fill="url(#cv-b)"/><g stroke="#4A260F" stroke-width="2.4" opacity=".7">' + ''.join(f'<path d="M{v} {-n3(v)}V{n3(v)}"/>' for v in (-66, -40, -14, 14, 40, 66)) + '</g><circle r="92" fill="none" stroke="#6E6058" stroke-width="9"/><circle r="88" fill="none" stroke="#A89A8E" stroke-width="1.6" opacity=".7"/><path d="M-20-22H20V-6H-20z" fill="#E8C278" opacity=".9"/><circle cy="52" r="9" fill="#2A140C"/><circle cy="51" r="6" fill="#C9995A"/></g>'
    o += '<circle cx="300" cy="300" r="300" fill="url(#cv-l)"/><path d="M0 470H600V600H0z" fill="url(#cv-t)"/><path d="M0 470H600V478H0z" fill="#C98A58"/><g fill="none" stroke="#3A1C0E" stroke-width="2" opacity=".5"><path d="M0 512Q200 504 600 516M0 556Q300 548 600 562M150 478V512M420 478V514M260 512V556"/></g>'
    return f'<svg class="b-caveau" viewBox="0 0 600 600" preserveAspectRatio="xMidYMax slice" aria-hidden="true">{o}</svg>'
def n3(v): return round(math.sqrt(92 * 92 - v * v))

def sommet(k, n1, n2, f, v, c):
    """la même bouteille, rangée dans un groupe que d'autres dessins peuvent reprendre"""
    s = bouteille(k, n1, n2, f, v, c); i = s.index('>') + 1
    return f'<svg viewBox="0 0 160 432" aria-hidden="true"><g id="bt-{k}" style="color:{v}">{s[i:-6]}</g></svg>'
def scene():
    """la fiche d'un vin : le caveau, la bouteille qui se penche, le verre qui se remplit"""
    c = caveau(); g = verre('b-vf'); i = g.index('>') + 1; g = g[i:-6]
    bul = '<g class="b-bul" clip-path="url(#b-vf)" fill="#FFF6D8">' + ''.join(f'<circle cx="{x}" cy="222" r="{r}" style="--d:-{d}s"/>' for x, r, d in ((84, 1.8, .2), (100, 2.2, 1.1), (112, 1.6, .7), (94, 1.5, 1.7), (120, 1.8, 2.1), (76, 1.4, 1.4), (106, 1.6, 2.5))) + '</g>'
    return c.replace('</svg>', '') + f'<g transform="translate(362 196)scale(.8)">{g}{bul}</g><path class="b-jet" d="M421 214Q431 260 433 372" fill="none" stroke="var(--vin)" stroke-width="7" stroke-linecap="round"/><g class="b-tient"><use data-w-use href="#bt-riesling" transform="translate(112 56)scale(1.07)"/></g></svg>'

"""Chocolaterie Lenz : le bonbon qui s'ouvre, les douze recettes, la coulure et la tablette."""
import math, random
from .base import *

def cyl(rx, ry, y, hh, c1, c2, top, x=0):
    """tranche ronde vue d'un peu haut : flanc puis dessus"""
    return f'<path d="M{x - rx} {y}V{y + hh}A{rx} {ry} 0 0 0 {x + rx} {y + hh}V{y}z" fill="{c1}"/><ellipse cx="{x}" cy="{y}" rx="{rx}" ry="{ry}" fill="{top}"/>'
def n2(v): return round(v)
def bl(x, y, rx, ry, r, k=8, j=.14): return [(x + math.cos(i / k * 6.28318) * rx * r.uniform(1 - j, 1 + j), y + math.sin(i / k * 6.28318) * ry * r.uniform(1 - j, 1 + j)) for i in range(k)]
def B(l, c, **a): return f'<path d="{lisse(l, 1)}" fill="{c}"{att(a)}/>'

def bonbon():
    """cinq couches empilées ; --ec (0 à 1) les écarte"""
    r = random.Random(4); D = lg('lz-co', [(0, '#6E3B22'), (.22, '#4A2212'), (.6, '#2C120A'), (1, '#170805')]) + lg('lz-ga', [(0, '#7A4128'), (.5, '#5A2C1A'), (1, '#3C1A0E')], 0, 0, 1, 0) + rg('lz-gt', [(0, '#8E5134'), (1, '#6A3622')]) \
        + lg('lz-sa', [(0, '#E8B870'), (.5, '#D09A52'), (1, '#9C6630')], 0, 0, 1, 0) + lg('lz-pr', [(0, '#D69A56'), (.5, '#B67436'), (1, '#7E4A1E')], 0, 0, 1, 0) + rg('lz-fr', [(0, '#F0527E'), (.5, '#C6274F'), (1, '#8A1234')], '40%', '30%', '80%') + lg('lz-or', [(0, '#FFF0B8'), (.5, '#E9B94E'), (1, '#B07A20')], 0, 0, 1, 1) + lg('lz-re', [(0, '#fff', '.75'), (1, '#fff', '.05')]) + rg('lz-om', [(0, '#000', '.55'), (1, '#000', '0')])
    o = ['<ellipse class="l-ombre" cx="0" cy="196" rx="214" ry="46" fill="url(#lz-om)"/>']
    # le sablé, cannelé
    can = [(math.cos(i / 44 * 6.28318) * 172 * (1 + .022 * (i % 2)), 140 + math.sin(i / 44 * 6.28318) * 54 * (1 + .03 * (i % 2))) for i in range(44)]
    bas = [(x, y + 34) for x, y in can[:23]]
    s = B(can[:23] + bas[::-1], 'url(#lz-sa)') + ''.join(f'<path d="M{n(x)} {n(y)}v33" stroke="#8E5A28" stroke-width="2" opacity=".45"/>' for x, y in can[1:22:2]) + B(can, '#EFC583') + '<ellipse cy="139" rx="150" ry="45" fill="#E6B670"/>'
    s += '<g fill="#B8803E">' + ''.join(f'<ellipse cx="{n(math.cos(a) * q * 150)}" cy="{n(139 + math.sin(a) * q * 45)}" rx="{r.choice([2, 3, 4])}" ry="1.6"/>' for a, q in ((r.uniform(0, 6.28), math.sqrt(r.random()) * .95) for _ in range(34))) + '</g><g fill="#FFF3D8">' + ''.join(f'<path d="M{n(math.cos(a) * q * 150)} {n(139 + math.sin(a) * q * 45)}l4-1 1 3-4 1z"/>' for a, q in ((r.uniform(.2, 2.9), r.uniform(.9, 1.06)) for _ in range(9))) + '</g>'
    C = [('sable', 0, s)]
    # le praliné et ses éclats
    p = cyl(140, 43, 92, 46, 'url(#lz-pr)', 'none', '#C98A48')
    for _ in range(34):
        a = r.uniform(.12, 3.02); x, y = math.cos(a) * 137, 92 + math.sin(a) * 42 + r.uniform(5, 43); q = r.uniform(3, 7) * (.4 + .6 * math.sin(a)); w = bl(x, y, q, r.uniform(3, 6), r, 5, .3); p += poly(w, r.choice(['#F0CE96', '#E3B06A', '#8A4E22', '#FBE3B8']))
    for _ in range(26): a, q = r.uniform(0, 6.28), math.sqrt(r.random()) * .92; p += poly(bl(math.cos(a) * q * 138, 92 + math.sin(a) * q * 41, r.uniform(4, 8), r.uniform(2, 3.5), r, 5, .3), r.choice(['#F0CE96', '#E3B06A', '#9A5A28', '#FBE3B8']))
    C.append(('praline', 1, p))
    # la ganache, montée en volute
    g = cyl(134, 41, 34, 60, 'url(#lz-ga)', 'none', 'url(#lz-gt)')
    g += '<path d="M-134 58Q-60 104 40 100T134 56" fill="none" stroke="#9A5E40" stroke-width="3" opacity=".55"/><path d="M-133 74Q-40 118 60 112T133 72" fill="none" stroke="#2C1008" stroke-width="3" opacity=".4"/><path d="M-104 30Q-90 4 0 4T112 34Q100 62 6 62T-74 36Q-62 18 0 18T72 36" fill="none" stroke="#A66A4A" stroke-width="7" stroke-linecap="round" opacity=".7"/><path d="M-122 46v34" stroke="#E0A884" stroke-width="7" stroke-linecap="round" opacity=".35"/><g fill="#1A0805">' + ''.join(f'<circle cx="{r.randint(-100, 100)}" cy="{r.randint(14, 56)}" r="1.3"/>' for _ in range(16)) + '</g>'
    C.append(('ganache', 2, g))
    # le cœur de framboise
    c = '<path d="M-86 6C-86-30-50-52 0-52S86-30 86 6C86 24 48 34 0 34S-86 24-86 6z" fill="url(#lz-fr)"/><path d="M-60 20q4 26 14 26t10-20M22 30q2 22 12 22t11-26" fill="#B01F46"/><path d="M-64-8C-58-28-32-40-6-41" fill="none" stroke="#FFD0DC" stroke-width="9" stroke-linecap="round" opacity=".85"/><path d="M74 10C60 24 30 28 4 28" fill="none" stroke="#FF87A6" stroke-width="4" stroke-linecap="round" opacity=".6"/><g fill="#F7B3C4" opacity=".75">' + ''.join(f'<ellipse cx="{x}" cy="{y}" rx="3" ry="2"/>' for x, y in ((-30, -4), (-8, 10), (20, -14), (40, 4), (-48, 12), (6, -26), (54, -10), (26, 18))) + '</g>'
    C.append(('coeur', 3, c))
    # la coque, brillante, et sa feuille d'or
    k = '<path d="M-158 116C-160-20-104-104 0-104S160-20 158 116C158 146 88 166 0 166S-158 146-158 116z" fill="url(#lz-co)"/><path d="M158 116C158 146 88 166 0 166S-158 146-158 116C-140 138-76 152 0 152S140 138 158 116z" fill="#0E0402" opacity=".6"/>'
    k += '<path d="M-126 20C-116-36-80-74-34-84C-30-85-26-78-32-74C-66-56-92-24-104 26C-107 38-128 34-126 20z" fill="url(#lz-re)"/><path d="M-110 58q-2 12 0 26" stroke="#fff" stroke-width="10" stroke-linecap="round" opacity=".28"/><path d="M134 24C142 56 142 88 138 108" fill="none" stroke="#C07C54" stroke-width="7" stroke-linecap="round" opacity=".6"/>'
    k += '<g fill="none" stroke="#7E452A" stroke-width="6" stroke-linecap="round" opacity=".9"><path d="M-20-101Q26-40 24 164M18-103Q78-44 84 154M52-94Q124-40 134 134"/></g><g fill="none" stroke="#B87850" stroke-width="1.8" stroke-linecap="round" opacity=".9"><path d="M-23-100Q22-40 20 164M15-102Q75-44 80 154M49-93Q120-40 130 136"/></g>'
    k += '<g class="l-feuille"><path d="M-44-98l16-16 22 6 16-12 24 8 14 16-20 4-8 12-22-4-14 9-14-10z" fill="url(#lz-or)"/><path d="M-44-98l16-16 10 14-6 10zM-6-108l16-12 6 16-14 10zM20-94l28-2-14-16z" fill="#FFF6CF" opacity=".7"/></g>'
    C.append(('coque', 4, k))
    VB = (-240, -385, 480, 645)
    Q = dict(sable=(174, 160, 30, (-180, 82, 402, 152)), praline=(142, 116, 0, (-148, 44, 370, 148)), ganache=(136, 66, -24, (-138, -10, 360, 150)), coeur=(88, 4, -56, (-90, -56, 312, 94)), coque=(150, 40, -262, (-162, -132, 384, 302)))
    c = ''.join(cq(VB, Q[i][3], f'<g>{serre(x)}</g><g class="l-fil"><path d="M{Q[i][0]} {Q[i][1]}H214" stroke="#F1D08A" stroke-width="2"/><circle cx="214" cy="{Q[i][1]}" r="5" fill="#F1D08A"/></g>', f'l-c l-c--{i}', f'--k:{j};--dy:{n(Q[i][2] / Q[i][3][3] * 100)}%', data_c=i) for i, j, x in C)
    return f'<div class="l-bonbon" aria-hidden="true"><svg class="fixe" viewBox="-240 -385 480 645"><defs>{D}</defs>{o[0]}</svg>{c}</div>'

# ---- douze recettes : forme, coque, ganache, cœur, décor
REC = [('rond', '#3A190D', '#8A4630', '#B8325A', 'or'), ('carre', '#8A4F2E', '#C48A52', '#E3B06A', 'eclats'), ('rond', '#3A190D', '#D08C3A', '#F2BE5C', 'vague'), ('coeur', '#B02650', '#C85A72', '#F0698C', 'poudre'), ('carre', '#8A4F2E', '#B4BC74', '#8FA65A', 'pistache'), ('rond', '#3A190D', '#9A5C38', '#F2B23A', 'raies'),
       ('carre', '#54203A', '#8A3A5E', '#A8447A', 'fruit'), ('rond', '#F0E0C2', '#F6E9C8', '#E3D08A', 'paillettes'), ('carre', '#8A4F2E', '#7A4A30', '#4A2614', 'cafe'), ('rond', '#8F5834', '#B57A4C', '#C98E58', 'filet'), ('carre', '#C08038', '#E8B45A', '#F7CB62', 'miel'), ('coeur', '#3A190D', '#6E3420', '#E0482C', 'piment')]
FORMES = {
 'rond': '<ellipse cx="50" cy="82" rx="40" ry="9" fill="#000" opacity=".3"/><path d="M9 58C9 28 28 12 50 12S91 28 91 58C91 74 72 84 50 84S9 74 9 58z" fill="currentColor"/><path d="M9 58C9 74 28 84 50 84S91 74 91 58C86 70 70 76 50 76S14 70 9 58z" fill="#000" opacity=".32"/><path d="M18 46C21 30 32 20 43 18C46 18 46 21 44 22C34 27 27 36 25 48C24 53 17 52 18 46z" fill="#fff" opacity=".6"/><path d="M83 44Q86 54 83 63" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".28"/>',
 'carre': '<path d="M10 74L50 92L92 74L52 60z" fill="#000" opacity=".3"/><path d="M6 36Q6 33 10 34L46 48Q50 50 50 54V84Q50 89 46 87L10 71Q6 69 6 65z" fill="currentColor"/><path d="M94 36Q94 33 90 34L54 48Q50 50 50 54V84Q50 89 54 87L90 71Q94 69 94 65z" fill="currentColor"/><path d="M94 36Q94 33 90 34L54 48Q50 50 50 54V84Q50 89 54 87L90 71Q94 69 94 65z" fill="#000" opacity=".36"/><path d="M6 36Q6 33 10 34L46 48Q50 50 50 54V84Q50 89 46 87L10 71Q6 69 6 65z" fill="#000" opacity=".1"/><path d="M46 15Q50 13 54 15L91 31Q96 34 91 37L54 52Q50 54 46 52L9 37Q4 34 9 31z" fill="currentColor"/><path d="M46 15Q50 13 54 15L91 31Q96 34 91 37L54 52Q50 54 46 52L9 37Q4 34 9 31z" fill="#fff" opacity=".17"/><path d="M12 32L48 17" stroke="#fff" stroke-width="2.5" stroke-linecap="round" opacity=".6"/><path d="M12 44v18" stroke="#fff" stroke-width="3.5" stroke-linecap="round" opacity=".32"/>',
 'coeur': '<ellipse cx="50" cy="82" rx="34" ry="8" fill="#000" opacity=".3"/><path d="M50 88C16 68 6 52 8 38C10 22 32 14 50 32C68 14 90 22 92 38C94 52 84 68 50 88z" fill="currentColor"/><path d="M50 88C16 68 6 52 8 38C9 52 22 64 50 79C78 64 91 52 92 38C94 52 84 68 50 88z" fill="#000" opacity=".34"/><path d="M17 40C17 30 26 25 34 27C38 28 37 32 33 32C27 33 24 37 23 43C22 47 17 46 17 40z" fill="#fff" opacity=".6"/><path d="M82 34Q86 40 82 48" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".28"/>'}
def deco(k):
    r = random.Random(len(k) * 7)
    if k == 'or': return '<path d="M42 22l8-6 9 3 7-3 6 7-9 3-4 6-8-3-7 2z" fill="#F0C65C"/><path d="M42 22l8-6 3 7-4 4zM66 16l6 7-9 3z" fill="#FFF3C0"/>'
    if k == 'eclats': return ''.join(poly(bl(x, y, 6, 3.4, r, 5, .3), c) for x, y, c in ((34, 30, '#F0CE96'), (50, 24, '#5E3018'), (62, 33, '#F7DDAE'), (48, 38, '#E3B06A'), (70, 28, '#E3B06A'), (54, 44, '#F0CE96'), (30, 37, '#5E3018')))
    if k == 'vague': return '<path d="M20 44Q34 24 48 38T82 32" fill="none" stroke="#E8A648" stroke-width="7" stroke-linecap="round"/><path d="M21 42Q34 23 48 36T81 30" fill="none" stroke="#FFD894" stroke-width="2" stroke-linecap="round"/><g fill="#fff"><path d="M46 24l5-1 1 4-5 1zM60 26l4 0 0 4-4 0zM38 27l3-2 2 3-3 2z"/></g>'
    if k == 'poudre': return '<g fill="#FFC2D2">' + ''.join(f'<circle cx="{r.randint(28, 74)}" cy="{r.randint(34, 62)}" r="{r.choice([1.2, 1.8, 2.4])}"/>' for _ in range(16)) + '</g>'
    if k == 'pistache': return '<path d="M28 24L74 44" stroke="#9DB65E" stroke-width="13" opacity=".95"/>' + ''.join(poly(bl(x, y, 5, 3, r, 5, .3), c) for x, y, c in ((40, 29, '#CFE08E'), (52, 34, '#6E8A3A'), (62, 38, '#D9E8A2'), (34, 27, '#6E8A3A'), (70, 43, '#CFE08E')))
    if k == 'raies': return '<path d="M24 30Q50 20 76 30M17 42Q50 32 83 42M14 55Q50 46 86 55" fill="none" stroke="#F2B23A" stroke-width="3.6" stroke-linecap="round"/><path d="M44 17q6-4 13 0-2 6-7 6t-6-6z" fill="#FFD36B"/>'
    if k == 'fruit': return '<ellipse cx="50" cy="33" rx="19" ry="8.500" fill="#C25A94"/><ellipse cx="50" cy="31.500" rx="18" ry="7.500" fill="#8E2F66"/><path d="M38 29Q44 25 52 25" stroke="#FFC2E0" stroke-width="2.500" stroke-linecap="round" fill="none"/>'.replace('.500', '.5')
    if k == 'paillettes': return '<g fill="#D9A23C">' + ''.join(f'<path d="M{r.randint(26, 72)} {r.randint(20, 58)}l4-2 2 3-4 2z"/>' for _ in range(13)) + '</g><path d="M42 24q8-7 16 0 2 8-8 9-9-1-8-9z" fill="#8A6A34"/><path d="M45 25q4-3 9-2" stroke="#D9B878" stroke-width="1.6" fill="none"/>'
    if k == 'cafe': return '<g transform="rotate(20 50 33)"><ellipse cx="50" cy="33" rx="17" ry="9" fill="#3E1E10"/><path d="M34 34Q42 28 50 33T66 31" fill="none" stroke="#A8704A" stroke-width="2.4"/><path d="M40 27q6-3 12-2" stroke="#B88460" stroke-width="2" stroke-linecap="round" fill="none"/></g>'
    if k == 'filet': return '<path d="M16 52Q26 20 36 44T56 38T74 34T86 48" fill="none" stroke="#F6E9D2" stroke-width="3.4" stroke-linecap="round"/><path d="M42 20q8-7 16 0-1 9-8 10-7-1-8-10z" fill="#C98E50"/><path d="M42 20q8-7 16 0-8 3-16 0z" fill="#7A4622"/>'
    if k == 'miel': return '<g fill="none" stroke="#7A4410" stroke-width="2">' + ''.join(f'<path d="M{x} {y}l8-3.500 8 3.500v0l0 4-8 3.500-8-3.500z"/>'.replace('.500', '.5') for x, y in ((34, 24), (50, 24), (42, 31.5), (58, 31.5), (26, 31.5), (34, 39), (50, 39))) + '</g><path d="M42 31.500l8-3.500 8 3.500v4l-8 3.500-8-3.500z" fill="#FFE08A"/>'.replace('.500', '.5')
    return '<g fill="#F2553A">' + ''.join(poly(bl(r.randint(28, 72), r.randint(34, 60), 3.4, 2, r, 5, .3), '#F2553A').replace(' fill="#F2553A"', '') for _ in range(10)) + '</g><path d="M40 46Q52 34 66 40Q56 50 40 46z" fill="#D8281C"/><path d="M66 40q5-1 6-5" stroke="#5E8A3A" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M46 44q7-6 14-4" stroke="#FFA08A" stroke-width="1.8" fill="none" stroke-linecap="round"/>'
def defs():
    o = ''.join(f'<g id="lf-{k}">{v}</g>' for k, v in FORMES.items())
    o += ''.join(f'<g id="bb{i}"><use href="#lf-{f}" style="color:{c}"/>{deco(d)}</g>' for i, (f, c, g, k, d) in enumerate(REC))
    # moitié coupée : coque, ganache, cœur prennent les teintes de la recette
    o += '<g id="l-demi"><ellipse cx="52" cy="86" rx="46" ry="8" fill="#000" opacity=".35"/><path d="M6 76C4 34 24 12 50 12S96 34 94 76Q94 84 86 84H14Q6 84 6 76z" fill="var(--q)"/><path d="M6 76C4 34 24 12 50 12S96 34 94 76Q94 84 86 84H14Q6 84 6 76z" fill="#000" opacity=".25"/><path d="M12 74C11 38 28 18 50 18S89 38 88 74Q88 78 84 78H16Q12 78 12 74z" fill="var(--g)"/><path d="M12 74V68Q30 63 50 66T88 66V74Q88 78 84 78H16Q12 78 12 74z" fill="#000" opacity=".2"/><path d="M28 50C28 38 38 32 51 32S73 39 73 50 63 65 50 65 28 61 28 50z" fill="var(--c)"/><path d="M34 47C35 40 42 37 49 37" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".55"/><path d="M12 52C14 34 28 20 46 18" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round" opacity=".5"/><g fill="#000" opacity=".22"><circle cx="24" cy="60" r="1.4"/><circle cx="33" cy="30" r="1.2"/><circle cx="70" cy="28" r="1.5"/><circle cx="80" cy="54" r="1.3"/><circle cx="62" cy="72" r="1.4"/><circle cx="40" cy="72" r="1.2"/></g></g>'
    # carré de tablette, biseauté
    o += '<g id="l-tab"><path d="M0 0H76V76H0z" fill="#4A2413"/><path d="M0 0H76L64 12H12z" fill="#8A5234"/><path d="M0 0L12 12V64L0 76z" fill="#6B3A22"/><path d="M76 0V76L64 64V12z" fill="#331608"/><path d="M0 76H76L64 64H12z" fill="#220D05"/><path d="M12 12H64V64H12z" fill="#542A17"/><path d="M12 12H64L12 46z" fill="#6E3C24" opacity=".55"/><path d="M24 50V26M24 50H36M42 26H54L42 50H54" fill="none" stroke="#7E4A2E" stroke-width="3"/></g>'
    return f'<svg class="defs" aria-hidden="true"><defs>{o}</defs></svg>'
def vedette():
    """le bonbon entier et sa moitié coupée, sur marbre noir"""
    r = random.Random(12)
    m = ''.join(f'<path d="{lisse([(x + dx * k, y + dy * k + r.uniform(-14, 14)) for k in range(6)])}"/>' for x, y, dx, dy in ((-20, 300, 130, -14), (120, 420, 100, -30), (300, 250, 80, 26)))
    c = ''.join(f'<circle cx="{r.randint(60, 580)}" cy="{r.randint(300, 420)}" r="{r.choice([1, 1.5, 2.2])}"/>' for _ in range(50))
    return ('<svg class="l-v-svg" viewBox="0 0 640 460" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs>' + rg('lv-l', [(0, '#F1D08A', '.42'), (1, '#F1D08A', '0')]) + lg('lv-m', [(0, '#2E1C14'), (1, '#120A07')]) + '</defs><path d="M0 0H640V460H0z" fill="#1B0F0A"/><ellipse cx="320" cy="210" rx="340" ry="230" fill="url(#lv-l)"/><path d="M0 262H640V460H0z" fill="url(#lv-m)"/><path d="M0 262H640" stroke="#D4A35A" stroke-width="1.5" opacity=".5"/>'
            f'<g fill="none" stroke="#8A6A4E" stroke-width="1.4" opacity=".4">{m}</g><g fill="#8A5234" opacity=".8">{c}</g>'
            '<g transform="translate(92 92)scale(2.7)"><g class="l-v-entier"><use data-l-entier href="#bb0"/></g></g><g transform="translate(330 176)scale(2.3)"><g class="l-v-demi" data-l-demi style="--q:#3A190D;--g:#8A4630;--c:#B8325A"><use href="#l-demi"/></g></g></svg>')
def coulure():
    """la nappe de chocolat qui coule du haut de la page"""
    r = random.Random(4); X, p, t = -20, [], []
    G = [(60, 104), (150, 64), (238, 110), (330, 56), (410, 92), (520, 82), (606, 168), (700, 74), (786, 128), (880, 56), (972, 108), (1064, 60), (1150, 84), (1236, 66)]
    d = 'M-40-60V34'
    x = -40
    for i, (gx, gh) in enumerate(G):
        w = 13 + gh * .035; d += f'C{n((x + gx - w) / 2)} 34 {n(gx - w)} 30 {n(gx - w)} 54V{gh}A{n(w)} {n(w * 1.12)} 0 0 0 {n(gx + w)} {gh}V54C{n(gx + w)} 30 {n(gx + w + 14)} 34 {n(gx + w + 30)} 34'; x = gx + w + 30
        t.append(f'<path d="M{n(gx - w * .45)} {round(gh * .5 + 10)}V{n(gh - 2)}"/>')
    d += 'H1330V-60z'
    return '<svg class="l-nappe" viewBox="0 0 1280 220" preserveAspectRatio="xMidYMin slice"><defs>' + lg('lc-c', [(0, '#1E0D06'), (.4, '#4A2413'), (1, '#6B3A22')]) + f'</defs><path d="{d}" fill="url(#lc-c)"/></svg><svg class="l-lustre" viewBox="0 0 1280 220" preserveAspectRatio="xMidYMin slice"><g stroke="#E0A884" stroke-width="4" stroke-linecap="round" opacity=".55">{"".join(t)}<path d="M-20 14H1300" stroke-width="3" opacity=".6"/></g></svg>'
def tablette():
    r = random.Random(2); o = ''
    for j in range(3):
        for i in range(5):
            if (i, j) in ((4, 0),): continue
            o += f'<use href="#l-tab" x="{i * 79}" y="{j * 79}"/>'
    return ('<svg viewBox="0 0 480 340" preserveAspectRatio="xMidYMid slice"><defs>' + rg('lt-f', [(0, '#4A2C1C'), (1, '#160B07')], '30%', '20%', '90%') + '</defs><path d="M0 0H480V340H0z" fill="url(#lt-f)"/>'
            '<g transform="translate(66 72)rotate(-8)"><path d="M10 14H404V250H10z" fill="#000" opacity=".4"/>' + o + '<path d="M-14 158L70 176 60 262-14 250z" fill="#E9B94E"/><path d="M-14 158L70 176 34 200-14 192zM60 262L34 200 70 176z" fill="#FFE9A8"/><path d="M-14 192L34 200 20 256-14 250z" fill="#C98F2E"/></g>'
            '<g transform="translate(404 40)rotate(24)"><path d="M6 8H82V84H6z" fill="#000" opacity=".4"/><use href="#l-tab"/></g>' + ''.join(poly(bl(r.randint(330, 470), r.randint(120, 330), r.uniform(3, 9), r.uniform(2, 6), r, 5, .3), r.choice(['#6B3A22', '#4A2413', '#8A5234'])) for _ in range(16))
            + ''.join(f'<g transform="translate({x} {y})rotate({a})"><ellipse rx="19" ry="11" fill="#7A4022"/><path d="M-18 0Q-6-6 4 0T18-1" fill="none" stroke="#3A1A0C" stroke-width="2.4"/><path d="M-11-6Q-3-9 5-8" fill="none" stroke="#D39A70" stroke-width="2" stroke-linecap="round"/></g>' for x, y, a in ((50, 40, 20), (92, 28, -30), (430, 300, 40), (392, 312, -10))) + '</svg>')

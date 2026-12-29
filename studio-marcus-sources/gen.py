"""Générateurs de dessins et de listes pour les maquettes."""
import math, re
G = {}
def remplir(h):
    return re.sub(r'\{\{([A-Z0-9_]+)\}\}', lambda m: G[m.group(1)]() if m.group(1) in G else m.group(0), h)

# ===== M1 Lenz =====
def _lenz_coulure():
    import random
    rnd = random.Random(4)
    o = ['<span class="l-nappe"></span>']
    x = 2
    while x < 98:
        w = rnd.choice([1.4, 1.8, 2.2, 1.2])
        h = rnd.choice([40, 70, 110, 160, 90, 55, 210])
        o.append(f'<span class="l-goutte" style="left:{x:.1f}%;width:{w}%;--h:{h}px;--t:{rnd.uniform(0,.9):.2f}s"></span>')
        x += rnd.uniform(5, 11)
    return ''.join(o)
G['LENZ_COULURE'] = _lenz_coulure

def _lenz_bonbons():
    B = [('Grand cru Pérou', 'Noir 70 %, fruits rouges', 'rond', '#2A140C', '<path d="M18 52L52 18" stroke="#E7C36A" stroke-width="5"/>'),
         ('Praliné du Piémont', 'Noisette, croquant', 'carre', '#6B3C26', '<g fill="#3B1F14"><circle cx="24" cy="26" r="3"/><circle cx="40" cy="22" r="2.5"/><circle cx="46" cy="40" r="3"/><circle cx="28" cy="44" r="2.5"/><circle cx="36" cy="34" r="2"/></g>'),
         ('Caramel beurre salé', 'Fleur de sel de Guérande', 'rond', '#2A140C', '<path d="M14 30q10-12 20 0t22 0" stroke="#C98A3D" stroke-width="5" fill="none"/>'),
         ('Framboise', 'Ganache acidulée', 'coeur', '#B8325A', '<g fill="#F2A0B8"><circle cx="26" cy="30" r="2.5"/><circle cx="40" cy="28" r="2"/><circle cx="34" cy="40" r="2.5"/></g>'),
         ('Pistache de Sicile', 'Lait, pistache torréfiée', 'carre', '#6B3C26', '<rect x="16" y="16" width="38" height="12" rx="3" fill="#8FA65A"/>'),
         ('Bergamote', 'Noir, zeste confit', 'rond', '#2A140C', '<path d="M20 26h30M18 35h34M20 44h30" stroke="#E7A23A" stroke-width="2.5"/>'),
         ('Quetsche', 'Pâte de fruit, noir 64 %', 'carre', '#5B2440', '<circle cx="35" cy="35" r="9" fill="#8A3A63"/>'),
         ('Riesling', 'Blanc, raisin de la Moselle', 'rond', '#F1E4CE', '<g fill="#D4A35A"><circle cx="28" cy="26" r="3"/><circle cx="42" cy="32" r="2"/><circle cx="30" cy="44" r="2.5"/><circle cx="46" cy="46" r="1.6"/></g>'),
         ('Café de Colombie', 'Lait, grain moulu', 'carre', '#6B3C26', '<ellipse cx="35" cy="35" rx="10" ry="14" fill="#3B1F14" transform="rotate(30 35 35)"/><path d="M30 26q10 9 10 18" stroke="#6B3C26" stroke-width="2" fill="none"/>'),
         ('Gianduja', 'Noisette fondante', 'rond', '#6B3C26', '<path d="M16 40q12-18 22-4t18-10" stroke="#F1E4CE" stroke-width="3" fill="none" opacity=".8"/>'),
         ('Miel du Grand-Duché', 'Lait, miel de fleurs', 'carre', '#C98A3D', '<g fill="none" stroke="#7A4A1A" stroke-width="1.6"><path d="M28 24l6-4 6 4v7l-6 4-6-4z"/><path d="M40 31l6-4 6 4v7l-6 4-6-4z"/><path d="M28 38l6-4 6 4v7l-6 4-6-4z"/></g>'),
         ('Piment d\'Espelette', 'Noir, chaleur douce', 'coeur', '#2A140C', '<g fill="#D8432F"><circle cx="28" cy="30" r="2"/><circle cx="42" cy="34" r="2.4"/><circle cx="34" cy="42" r="1.8"/></g>')]
    forme = {'rond': '<circle cx="35" cy="35" r="27" fill="{c}"/>',
             'carre': '<rect x="9" y="9" width="52" height="52" rx="10" fill="{c}"/>',
             'coeur': '<path d="M35 60C10 44 8 26 18 18c8-6 15-2 17 4 2-6 9-10 17-4 10 8 8 26-17 42z" fill="{c}"/>'}
    o = []
    for i, (n, d, f, c, deco) in enumerate(B):
        o.append(f'<li class="l-bb" style="--i:{i}"><button type="button" data-bb="{i}" disabled aria-pressed="false"><svg viewBox="0 0 70 70" aria-hidden="true">{forme[f].format(c=c)}<g>{deco}</g><ellipse cx="26" cy="20" rx="10" ry="4" fill="#fff" opacity=".12" transform="rotate(-25 26 20)"/></svg><b>{n}</b><span>{d}</span></button></li>')
    return '\n'.join(o)
G['LENZ_BONBONS'] = _lenz_bonbons

def _lenz_tablette():
    cases = ''.join(f'<rect x="{30+c*84}" y="{40+r*84}" width="76" height="76" rx="6" fill="#3B1F14"/><rect x="{34+c*84}" y="{44+r*84}" width="68" height="10" rx="4" fill="#5A2E1C" opacity=".7"/>' for r in range(3) for c in range(5))
    return f'<svg viewBox="0 0 480 340" preserveAspectRatio="xMidYMid slice"><rect width="480" height="340" fill="#1B0F0A"/><rect x="22" y="32" width="430" height="262" rx="12" fill="#2A140C" transform="rotate(-6 240 170)"/><g transform="rotate(-6 240 170)">{cases}</g><g fill="#E7C36A" opacity=".9"><path d="M330 70l10-6 12 4 9-5 8 8-14 3-10-1z"/><circle cx="120" cy="250" r="3"/><circle cx="146" cy="232" r="2"/><circle cx="380" cy="230" r="2.5"/></g></svg>'
G['LENZ_TABLETTE'] = _lenz_tablette

ETOILES = '<span class="etoiles" role="img" aria-label="Cinq étoiles sur cinq">' + '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 1l2.6 6.2L19 8l-5 4.3 1.6 6.7L10 15.4 4.4 19 6 12.3 1 8l6.4-.8z"/></svg>' * 5 + '</span>'
G['ETOILES'] = lambda: ETOILES

# ===== M2 Becker =====
def _rangs(y0, y1, n, col, op):
    o = []
    for i in range(n):
        x = 40 + i * (1240 / n)
        o.append(f'<path d="M{x:.0f} {y0}L{x-60:.0f} {y1}" stroke="{col}" stroke-width="3" opacity="{op}"/>')
    return '<g>' + ''.join(o) + '</g>'
G['BECKER_RANGS1'] = lambda: _rangs(250, 400, 26, '#6E8B3D', .35)
G['BECKER_RANGS2'] = lambda: _rangs(345, 400, 20, '#4E6A2A', .55)

VINS = [('rivaner', 'Rivaner 2023', 'Frais et floral, le vin des terrasses.', '9,50 €', 'flute', '#3A4A22', '#F2E3B6'),
        ('pinotgris', 'Pinot gris 2022', 'Rond, poire mûre, une pointe de fumé.', '13 €', 'flute', '#46521F', '#E8C98A'),
        ('riesling', 'Riesling Grand Premier Cru 2021', 'Minéral, citron confit, très long.', '19 €', 'flute', '#2F3C1A', '#F5D27A'),
        ('cremant', 'Crémant de Luxembourg brut', 'Bulles fines, brioche et pomme.', '16 €', 'cremant', '#26301A', '#E6B85C'),
        ('pinotnoir', 'Pinot noir 2021', 'Cerise noire, épices douces.', '21 €', 'bourgogne', '#2A1A14', '#C0485A')]
def _becker_vins():
    form = {'flute': 'M44 30h12v48q0 14 10 30 4 8 4 22v118q0 10-10 10H40q-10 0-10-10V130q0-14 4-22 10-16 10-30z',
            'cremant': 'M43 28h14v44q2 18 14 36 6 10 6 24v114q0 10-10 10H33q-10 0-10-10V132q0-14 6-24 12-18 14-36z',
            'bourgogne': 'M43 30h14v42q4 22 20 40 6 8 6 20v116q0 10-10 10H27q-10 0-10-10V132q0-12 6-20 16-18 20-40z'}
    o = []
    for i, (k, n, d, p, f, verre, lab) in enumerate(VINS):
        bulles = '<g fill="#FFF3D0" opacity=".7"><circle cx="46" cy="200" r="2"/><circle cx="54" cy="176" r="1.5"/><circle cx="48" cy="152" r="1.8"/></g>' if k == 'cremant' else ''
        cap = {'flute': ('M43.5 24h13v46h-13z', 24), 'cremant': ('M42.5 22h15v44l3 22h-21l3-22z', 22), 'bourgogne': ('M43 24h14v40h-14z', 24)}[f]
        capc = 'b-cap-r' if k == 'pinotnoir' else 'b-cap-v' if k == 'rivaner' else 'b-cap'
        o.append(f'''<li class="b-bout" data-vin="{k}" style="--i:{i}"><button type="button" data-vin-btn="{k}" disabled aria-pressed="false"><svg viewBox="0 0 100 270" aria-hidden="true"><ellipse cx="50" cy="262" rx="34" ry="5" fill="#000" opacity=".3"/><path d="{form[f]}" fill="{verre}"/><path d="{form[f]}" fill="url(#b-ombre)"/><path d="{form[f]}" fill="url(#b-reflet)" opacity=".75"/>{bulles}<path d="{cap[0]}" fill="url(#{capc})"/><rect x="42" y="20" width="16" height="8" rx="2.5" fill="url(#{capc})"/><path d="M42 29.5h16" stroke="#000" stroke-opacity=".35"/><path d="M27.5 151q22.500-3 45 0v56q-22.500 4-45 0z" fill="{lab}"/><path d="M27.5 151q22.500-3 45 0v56q-22.500 4-45 0z" fill="url(#b-ombre)" opacity=".5"/><path d="M31 155q19-2.500 38 0v48q-19 3-38 0z" fill="none" stroke="#2A1420" stroke-width=".8" opacity=".6"/><path d="M34 169q8-7 16-2t16-3" fill="none" stroke="#8A3A2E" stroke-width="1.4"/><circle cx="60" cy="162" r="2.2" fill="#C4522F"/><path d="M36 181h28M40 188h20M43 195h14" stroke="#2A1420" stroke-width="2" opacity=".85"/></svg><b>{n}</b><span>{d}</span><em>{p}</em></button></li>''')
    defs = '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><linearGradient id="b-reflet" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".3" stop-color="#fff" stop-opacity=".35"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/></linearGradient></defs></svg>'
    return '\n'.join(o)
G['BECKER_VINS'] = _becker_vins
def _bd():
    def g(i, c): return f'<linearGradient id="{i}" x1="0" x2="1">' + ''.join(f'<stop offset="{o}" stop-color="{k}" stop-opacity="{a}"/>' for o, k, a in c) + '</linearGradient>'
    return ('<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>'
        + g('b-reflet', [(0, '#fff', 0), ('.17', '#fff', 0), ('.2', '#FFF6DC', '.5'), ('.29', '#FFF6DC', '.22'), ('.33', '#fff', 0), ('.8', '#fff', 0), ('.85', '#FFF0D0', '.28'), ('.9', '#fff', 0)])
        + g('b-ombre', [(0, '#0b0608', '.75'), ('.16', '#0b0608', '.22'), ('.45', '#0b0608', 0), ('.72', '#0b0608', '.12'), (1, '#0b0608', '.78')])
        + g('b-cap', [(0, '#6d4a1c', 1), ('.25', '#F3D28A', 1), ('.45', '#C9994A', 1), ('.8', '#A87A34', 1), (1, '#5c3c14', 1)])
        + g('b-cap-r', [(0, '#2a0710', 1), ('.25', '#B4475A', 1), ('.45', '#7A1E30', 1), (1, '#2a0710', 1)])
        + g('b-cap-v', [(0, '#22300f', 1), ('.25', '#A9C07A', 1), ('.45', '#66803A', 1), (1, '#22300f', 1)])
        + '</defs></svg>')
G['BECKER_DEFS'] = _bd

# ===== M3 Minett =====
def _minett_usine():
    return ('<svg viewBox="0 0 1280 260" preserveAspectRatio="xMidYMax slice">'
            '<path d="M0 260V200h80v-40h30v40h40V120h24l10-60h20l10 60h24v80h60v-50h40v50h30V90h16l6-40h14l6 40h16v110h70v-30h90v30h40V140l30-20 30 20v60h60v-70h20v-40h16v40h20v70h80V160h40v40h60V110h24l10-50h20l10 50h24v90H1280V260z" fill="#3A1610"/>'
            '<g fill="#5A2316"><rect x="174" y="40" width="30" height="20"/><rect x="368" y="30" width="22" height="20"/><rect x="1040" y="40" width="30" height="20"/></g>'
            '<g fill="none" stroke="#5A2316" stroke-width="4"><path d="M188 60V20M380 50V10M1055 60V18"/><path d="M190 120q60-40 120 0M560 160q60-30 120 0"/></g>'
            '<g class="m-fen" fill="#E39B2D"><rect x="200" y="150" width="8" height="12"/><rect x="420" y="160" width="8" height="12"/><rect x="760" y="170" width="8" height="12"/><rect x="1100" y="150" width="8" height="12"/><rect x="1180" y="180" width="8" height="12"/></g></svg>')
G['MINETT_USINE'] = _minett_usine
def _minett_bulles():
    import random
    r = random.Random(9)
    return ''.join(f'<circle cx="{r.randint(60,170)}" cy="{r.randint(150,320)}" r="{r.choice([2,2.5,3,3.5])}" style="--d:{r.uniform(0,3):.2f}s;--t:{r.uniform(2.2,4):.2f}s"/>' for _ in range(16))
G['MINETT_BULLES'] = _minett_bulles

# ===== M4 Vinyl =====
ALBUMS = [('jazz', 'Trio Kaiser', 'Moselle Blues', 1972, '38 €', 'Très bon état'),
          ('rock', 'Les Ondes Rouges', 'Minuit à Esch', 1984, '24 €', 'Bon état'),
          ('soul', 'Nadia Ferreira', 'Saudade d\'hiver', 1979, '29 €', 'Comme neuf'),
          ('electro', 'Kraftfeld', 'Hochofen', 1981, '32 €', 'Très bon état'),
          ('chanson', 'Claire Weiler', 'Chansons du Grund', 1966, '22 €', 'Bon état'),
          ('soul', 'The Belval Brass', 'Steel Town Soul', 1975, '27 €', 'Très bon état'),
          ('jazz', 'Orchestre Mansfeld', 'Nuits de Vianden', 1961, '45 €', 'Pressage original'),
          ('electro', 'Paradis Rouge', 'Synthèse', 1987, '26 €', 'Comme neuf')]
def _cover(i):
    C = ['#FF4F8B', '#FFD23F', '#FF6B2C', '#3DDC97', '#9B5DE5', '#F2E8D5', '#121011']
    if i == 0:
        return '<rect width="100" height="100" fill="#121011"/>' + ''.join(f'<circle cx="50" cy="50" r="{46-k*8}" fill="none" stroke="{C[k%4]}" stroke-width="3"/>' for k in range(6))
    if i == 1:
        return '<rect width="100" height="100" fill="#FF6B2C"/>' + ''.join(f'<rect x="0" y="{k*14}" width="100" height="7" fill="#121011" transform="skewY(-12)"/>' for k in range(9))
    if i == 2:
        return '<rect width="100" height="100" fill="#F2E8D5"/><circle cx="62" cy="40" r="26" fill="#FF4F8B"/><path d="M0 70q25-20 50 0t50 0v30H0z" fill="#FF6B2C"/><path d="M0 82q25-16 50 0t50 0v18H0z" fill="#121011"/>'
    if i == 3:
        return '<rect width="100" height="100" fill="#121011"/>' + ''.join(f'<circle cx="{10+(k%5)*20}" cy="{10+(k//5)*20}" r="{2+(k%5)*1.6}" fill="#3DDC97"/>' for k in range(25))
    if i == 4:
        return '<rect width="100" height="100" fill="#FFD23F"/><text x="50" y="80" text-anchor="middle" font-size="86" font-family="Fraunces,serif" font-weight="900" fill="#121011">C</text><circle cx="72" cy="28" r="9" fill="#FF4F8B"/>'
    if i == 5:
        return '<rect width="100" height="100" fill="#9B5DE5"/>' + ''.join(f'<path d="M50 100L{k*10} 0" stroke="#FFD23F" stroke-width="2.5"/>' for k in range(11)) + '<circle cx="50" cy="100" r="22" fill="#FF6B2C"/>'
    if i == 6:
        return '<rect width="100" height="100" fill="#1F3A2C"/><path d="M0 100L30 40l20 30 20-50 30 80z" fill="#3DDC97" opacity=".8"/><circle cx="78" cy="22" r="8" fill="#F2E8D5"/><text x="8" y="18" font-size="9" font-family="Instrument Serif,serif" font-style="italic" fill="#F2E8D5">Nuits de Vianden</text>'
    return '<rect width="100" height="100" fill="#FF4F8B"/>' + ''.join(f'<rect x="{(k%4)*25}" y="{(k//4)*25}" width="25" height="25" fill="{C[(k+k//4)%3+1]}" opacity="{.4 if (k+k//4)%2 else 1}"/>' for k in range(16)) + '<circle cx="50" cy="50" r="18" fill="#121011"/>'
def _vinyl_pochettes():
    o = []
    for i, (g, a, t, an, p, e) in enumerate(ALBUMS):
        o.append(f'''<li class="v-poch" data-g="{g}" style="--i:{i}"><button type="button" class="v-carte" aria-pressed="false" aria-label="{a}, {t} : retourner la pochette"><span class="v-face v-recto"><svg viewBox="0 0 100 100" aria-hidden="true">{_cover(i)}</svg></span><span class="v-face v-verso"><small>{g.capitalize() if g != 'electro' else 'Électro'}, {an}</small><b>{t}</b><span>{a}</span><em>{p}</em><small>{e}</small></span></button><p class="v-leg" data-jusque="1"><b>{t}</b><span>{a}</span><em>{p}</em></p><div class="v-sous" data-des="3">{f'<button type="button" data-ecoute="{i}">Écouter</button>' if i < 4 else ''}<button type="button" data-cote="{i}" aria-pressed="false">Mettre de côté</button></div></li>''')
    return '\n'.join(o)
G['VINYL_POCHETTES'] = _vinyl_pochettes

# ===== Plan d'accès, aux couleurs de la boutique =====
def _plan(rue, blocs, route, eau, x, y, tx, ty):
    b = ''.join(f'<rect x="{a}" y="{c}" width="{w}" height="{h}" rx="7"/>' for a, c, w, h in blocs)
    return (f'<svg class="plan" viewBox="0 0 640 320" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="640" height="320" class="pl-sol"/>{eau}<g class="pl-bloc">{b}</g>'
            f'<path class="pl-rue" d="{route}"/><text class="pl-t" x="{tx}" y="{ty}">{rue}</text>'
            f'<g transform="translate({x} {y})"><circle class="pl-onde" r="28"/><path class="pl-pin" d="M0 6c-11-13-17-20-17-30a17 17 0 0 1 34 0c0 10-6 17-17 30z"/><circle class="pl-trou" cy="-24" r="6"/></g></svg>')
G['FORNO_PLAN'] = lambda: _plan('Avenue Grande-Duchesse Charlotte', [(18, 18, 150, 96), (192, 18, 112, 96), (328, 18, 170, 96), (522, 18, 110, 96), (18, 152, 96, 150), (138, 152, 176, 66), (138, 240, 176, 62), (338, 152, 128, 150), (490, 152, 142, 66), (490, 240, 142, 62)], 'M0 133H640', '', 252, 126, 338, 126)
G['THILL_PLAN'] = lambda: _plan('Grand-Rue', [(18, 18, 120, 70), (160, 30, 90, 80), (18, 112, 92, 66), (130, 132, 96, 60), (18, 200, 170, 100), (330, 20, 90, 58), (440, 26, 90, 72), (552, 18, 78, 90), (404, 214, 100, 88), (526, 196, 104, 106)], 'M0 196C120 210 190 214 262 176S420 96 640 150', '<path class="pl-eau" d="M292-10C250 70 330 120 300 190S250 270 300 340"/>', 214, 186, 420, 172)

# ===== M5 Forno =====
ING = [('mozza', 1.5), ('champi', 1.5), ('jambon', 2), ('olives', 1), ('poivrons', 1), ('oignons', 1), ('salami', 2), ('roquette', 1.5), ('burrata', 3.5)]
def _pts(seed, n, rmax=105):
    import random
    r = random.Random(seed); o = []
    while len(o) < n:
        x, y = r.uniform(-rmax, rmax), r.uniform(-rmax, rmax)
        if x*x + y*y < rmax*rmax and all((x-a)**2 + (y-b)**2 > 380 for a, b in o):
            o.append((150 + x, 150 + y))
    return o, r
def _piece(k, x, y, r, i):
    a = r.randint(0, 359)
    t = f'transform="translate({x:.0f} {y:.0f}) rotate({a})"'
    if k == 'mozza': return f'<path {t} d="M-13-6q4-10 14-7 12 2 11 12-1 10-12 10-12 1-14-7z" fill="#FFF7EA"/>'
    if k == 'champi': return f'<g {t}><path d="M-11 0a11 9 0 0 1 22 0z" fill="#B88A5E"/><rect x="-3" y="-1" width="6" height="9" rx="2" fill="#EBD7B8"/></g>'
    if k == 'jambon': return f'<path {t} d="M-12-8q12-6 24 0 4 8-2 16-10 4-20 0-6-8-2-16z" fill="#E8909A"/>'
    if k == 'olives': return f'<circle cx="{x:.0f}" cy="{y:.0f}" r="6" fill="none" stroke="#2A2622" stroke-width="4"/>'
    if k == 'poivrons': return f'<path {t} d="M-12 4q12-14 24 0" fill="none" stroke="{"#4C8B3C" if i%2 else "#F2C230"}" stroke-width="5" stroke-linecap="round"/>'
    if k == 'oignons': return f'<path {t} d="M-10 0a10 10 0 0 1 20 0" fill="none" stroke="#9A4A7E" stroke-width="3"/>'
    if k == 'salami': return f'<g {t}><circle r="13" fill="#B5302A"/><circle cx="-4" cy="-3" r="2" fill="#F2B8A8"/><circle cx="5" cy="3" r="1.6" fill="#F2B8A8"/><circle cx="-2" cy="6" r="1.4" fill="#F2B8A8"/></g>'
    if k == 'roquette': return f'<path {t} d="M-14 2q6-10 14-4 6-8 14 0-6 10-14 6-6 6-14-2z" fill="#5E9B3A"/>'
    return ''
def _forno_garnitures():
    o = []
    for j, (k, p) in enumerate(ING):
        if k == 'burrata':
            o.append(f'<g class="p-ing" data-ing="burrata"><g class="p-mor" style="--d:0ms"><circle cx="150" cy="150" r="34" fill="#FFFBF2"/><circle cx="140" cy="140" r="12" fill="#fff" opacity=".8"/><path d="M130 160q20 10 40-4" stroke="#F0E2C8" stroke-width="3" fill="none"/></g></g>')
            continue
        n = {'mozza': 9, 'olives': 10, 'salami': 8, 'roquette': 9}.get(k, 8)
        pts, r = _pts(j * 7 + 3, n)
        o.append(f'<g class="p-ing" data-ing="{k}">' + ''.join(f'<g class="p-mor" style="--d:{i*45}ms">{_piece(k, x, y, r, i)}</g>' for i, (x, y) in enumerate(pts)) + '</g>')
    return ''.join(o)
G['FORNO_GARNITURES'] = _forno_garnitures
ING_FR = dict(mozza='Mozzarella', champi='Champignons', jambon='Jambon cuit', olives='Olives noires', poivrons='Poivrons', oignons='Oignons rouges', salami='Salami piquant', roquette='Roquette', burrata='Burrata')
ING_COL = dict(mozza='#FFF7EA', champi='#B88A5E', jambon='#E8909A', olives='#2A2622', poivrons='#4C8B3C', oignons='#9A4A7E', salami='#B5302A', roquette='#5E9B3A', burrata='#FFFBF2')
def _forno_chips():
    def pf(p): return (f'{p:.2f}'.replace('.', ',') if p % 1 else f'{p:.0f}')
    return ''.join(f'<button type="button" class="p-chip" data-ing-btn="{k}" data-prix="{p}" aria-pressed="false"><i style="--c:{ING_COL[k]}"></i><span data-t="i_{k}">{ING_FR[k]}</span><small>+{pf(p)} €</small></button>' for k, p in ING)
G['FORNO_CHIPS'] = _forno_chips
def _forno_briques():
    import math
    o = []
    for r in (150, 170):
        o.append(f'<path d="M{210-r} 190a{r} {r*0.895:.0f} 0 0 1 {2*r} 0"/>')
    for k in range(13):
        a = math.pi * k / 12
        x1, y1 = 210 - 130*math.cos(a), 190 - 120*math.sin(a)
        x2, y2 = 210 - 190*math.cos(a), 190 - 170*math.sin(a)
        o.append(f'<path d="M{x1:.0f} {y1:.0f}L{x2:.0f} {y2:.0f}"/>')
    for y in range(210, 380, 28):
        o.append(f'<path d="M20 {y}h60M340 {y}h60"/>')
    return ''.join(o)
G['FORNO_BRIQUES'] = _forno_briques

# ===== M6 Thill =====
def _thill_pieces():
    P = [('Alliance Moselle', 'Or jaune, gravée à l’intérieur', 930, 'jaune', 'aucune', 'rond', '0.5', 0, 'Pour toujours', '#D9B25F', None),
         ('Solitaire Vianden', 'Or blanc, émeraude de 0,8 ct, anneau pavé', 2990, 'blanc', 'emeraude', 'emeraude', '0.8', 1, '', '#C9C4BA', '#1E8A5A'),
         ('Aurore', 'Or rose, morganite de 1 ct', 1570, 'rose', 'morganite', 'rond', '1', 0, '', '#E3A68C', '#F2B5A8')]
    o = []
    for i, (n, d, p, me, pi, co, ct, pv, gr, cm, cp) in enumerate(P):
        g = f'<path d="M78 58l22-18 22 18-22 26z" fill="{cp}"/><path d="M78 58h44l-22 26z" fill="#fff" opacity=".25"/>' if cp else ''
        px = f'{p:,}'.replace(',', '\u202f')
        o.append(f'<li class="j-piece" style="--i:{i}" data-nom="{n}" data-modele="{me},{pi},{co},{ct},{pv}" data-grav="{gr}"><span class="j-photo"><canvas width="8" height="8" aria-hidden="true"></canvas><svg viewBox="0 0 200 180" aria-hidden="true"><circle cx="100" cy="96" r="78" fill="#EFE6D8"/><circle cx="100" cy="118" r="38" fill="none" stroke="{cm}" stroke-width="12"/>{g}</svg></span><b>{n}</b><span>{d}</span><em>{px} €</em><button type="button" class="j-partir" data-des="3" data-partir>Partir de celle-ci</button></li>')
    return '\n'.join(o)
G['THILL_PIECES'] = _thill_pieces

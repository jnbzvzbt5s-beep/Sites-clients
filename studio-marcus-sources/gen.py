"""Générateurs de dessins et de listes pour les maquettes."""
import math, re
G = {}
def remplir(h):
    return re.sub(r'\{\{([A-Z0-9_]+)\}\}', lambda m: G[m.group(1)]() if m.group(1) in G else m.group(0), h)

# ===== M1 Lenz =====
from art import becker, forno, lenz, minett, rue, thill, vallee, vinyl

G['RUE'] = rue.rue
from art import base
def fin(f, p=5):
    """dessine à la demi-unité près : invisible à l'œil, un cinquième d'octets en moins"""
    def g(*a):
        av = base.PAS[0]; base.PAS[0] = p
        try: return f(*a)
        finally: base.PAS[0] = av
    return g
G['LENZ_DEFS'] = fin(lenz.defs)
G['LENZ_COULURE'] = fin(lenz.coulure)
G['LENZ_BONBON'] = fin(lenz.bonbon)
G['LENZ_VEDETTE'] = fin(lenz.vedette)
G['LENZ_TABLETTE'] = fin(lenz.tablette)
BONBONS = [('Grand cru Pérou', 'Noir 70 %, fruits rouges'), ('Praliné du Piémont', 'Noisette, croquant'), ('Caramel beurre salé', 'Fleur de sel de Guérande'),
           ('Framboise', 'Ganache acidulée'), ('Pistache de Sicile', 'Lait, pistache torréfiée'), ('Bergamote', 'Noir, zeste confit'),
           ('Quetsche', 'Pâte de fruit, noir 64 %'), ('Riesling', 'Blanc, raisin de la Moselle'), ('Café de Colombie', 'Lait, grain moulu'),
           ('Gianduja', 'Noisette fondante'), ('Miel du Grand-Duché', 'Lait, miel de fleurs'), ("Piment d'Espelette", 'Noir, chaleur douce')]
def _lenz_bonbons():
    return '\n'.join(f'<li class="l-bb" style="--i:{i}"><button type="button" data-bb="{i}" disabled aria-pressed="false" style="--q:{r[1]};--g:{r[2]};--c:{r[3]}"><svg viewBox="0 0 100 100" aria-hidden="true"><use href="#bb{i}"/></svg><b>{n}</b><span>{d}</span></button></li>'
                     for i, ((n, d), r) in enumerate(zip(BONBONS, lenz.REC)))
G['LENZ_BONBONS'] = _lenz_bonbons

ETOILES = '<span class="etoiles" role="img" aria-label="Cinq étoiles sur cinq">' + '<svg viewBox="0 0 115 20" aria-hidden="true"><use href="#i-et5"/></svg>' + '</span>'
G['ETOILES'] = lambda: ETOILES

# ===== M2 Becker =====
G['BECKER_DEFS'] = fin(becker.defs)
G['BECKER_VALLEE'] = vallee.vallee
G['BECKER_SCENE'] = fin(becker.scene)
G['BECKER_VERRE'] = lambda: becker.verre('b-vd')
G['BECKER_VINS'] = lambda: '\n'.join(f'<li class="b-bout" data-vin="{k}" style="--i:{i}"><button type="button" data-vin-btn="{k}" disabled aria-pressed="false">{becker.sommet(k, a, b, f, v, c)}<b>{t}</b><span>{d}</span><em>{p}</em></button></li>' for i, (k, a, b, t, d, p, f, v, c) in enumerate(becker.VINS))

# ===== M3 Minett =====
G['MINETT_USINE'] = fin(minett.usine)
G['MINETT_VERRE'] = fin(minett.verre)

# ===== M4 Vinyl =====
G['VINYL_PLATINE'] = lambda: vinyl.socle() + '<svg class="v-son" viewBox="-250 -245 600 520" aria-hidden="true"><path data-ondes fill="none" d=""/></svg>' + vinyl.disque() + vinyl.lustre() + vinyl.bras()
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
ING_FR = dict(mozza='Mozzarella', champi='Champignons', jambon='Jambon cuit', olives='Olives noires', poivrons='Poivrons', oignons='Oignons rouges', salami='Salami piquant', roquette='Roquette', burrata='Burrata')
ING_COL = dict(mozza='#FFF7EA', champi='#B88A5E', jambon='#E8909A', olives='#2A2622', poivrons='#4C8B3C', oignons='#9A4A7E', salami='#B5302A', roquette='#5E9B3A', burrata='#FFFBF2')
def _forno_chips():
    def pf(p): return (f'{p:.2f}'.replace('.', ',') if p % 1 else f'{p:.0f}')
    return ''.join(f'<button type="button" class="p-chip" data-ing-btn="{k}" data-prix="{p}" aria-pressed="false"><i style="--c:{ING_COL[k]}"></i><span data-t="i_{k}">{ING_FR[k]}</span><small>+{pf(p)} €</small></button>' for k, p in ING)
G['FORNO_CHIPS'] = _forno_chips
G['FORNO_DEFS'] = forno.defs
G['FORNO_FOUR'] = forno.four
G['FORNO_PLANCHE'] = forno.planche
for _k in forno.RECETTES: G['FORNO_VIG_' + _k.upper()] = lambda k=_k: forno.vignette(k)

# ===== M6 Thill =====
G['THILL_DEFS'] = thill.defs
G['THILL_BAGUE'] = thill.bague
def _thill_pieces():
    P = [('Alliance Moselle', 'Or jaune, gravée à l’intérieur', 930, 'jaune', 'aucune', 'rond', '0.5', 0, 'Pour toujours'),
         ('Solitaire Vianden', 'Or blanc, émeraude de 0,8 ct, anneau pavé', 2990, 'blanc', 'emeraude', 'emeraude', '0.8', 1, ''),
         ('Aurore', 'Or rose, morganite de 1 ct', 1570, 'rose', 'morganite', 'rond', '1', 0, '')]
    o = []
    for i, (n, d, p, me, pi, co, ct, pv, gr) in enumerate(P):
        px = f'{p:,}'.replace(',', '\u202f')
        o.append(f'<li class="j-piece" style="--i:{i}" data-nom="{n}" data-modele="{me},{pi},{co},{ct},{pv}" data-grav="{gr}"><span class="j-photo">{thill.creation(me, pi, co, ct, pv, gr, "c" + str(i))}</span><b>{n}</b><span>{d}</span><em>{px} €</em><button type="button" class="j-partir" data-des="3" data-partir>Partir de celle-ci</button></li>')
    return '\n'.join(o)
G['THILL_PIECES'] = _thill_pieces

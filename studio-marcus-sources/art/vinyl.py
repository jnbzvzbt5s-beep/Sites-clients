"""Vinyl Galerie : la platine vue de dessus. Le disque et le bras sont des calques à part : la carte graphique les fait tourner sans redessiner."""
import math, random
from .base import *
CX, CY, PX, PY = 250, 245, 500, 105
def socle():
    r = random.Random(3); o = '<defs>' + lg('vi-b', [(0, '#A8693E'), (.45, '#87502C'), (1, '#5E3419')]) + lg('vi-m', [(0, '#F4EDE4'), (.3, '#B9B0A6'), (.6, '#8A8178'), (1, '#D8D0C6')], 0, 0, 1, 1) + lg('vi-n', [(0, '#3A3432'), (1, '#191615')], 0, 0, 1, 1) + '<clipPath id="vi-c"><rect x="16" y="14" width="568" height="462" rx="26"/></clipPath></defs>'
    o += '<ellipse cx="300" cy="500" rx="286" ry="16" fill="#000" opacity=".45"/><rect x="16" y="28" width="568" height="466" rx="26" fill="#3A1E0E"/><rect x="16" y="14" width="568" height="462" rx="26" fill="url(#vi-b)"/><g clip-path="url(#vi-c)" fill="none" stroke="#4A2812" opacity=".5">'
    for i in range(19):
        y = 20 + i * 26; o += f'<path d="{lisse([(x, y + r.uniform(-7, 7) + 9 * math.sin(x * .008 + i * .5)) for x in range(0, 620, 100)])}" stroke-width="{r.choice([1.2, 2, 3])}"/>'
    o += '<ellipse cx="470" cy="420" rx="34" ry="10" stroke-width="2"/><ellipse cx="470" cy="420" rx="20" ry="5" stroke-width="2"/></g><rect x="18" y="16" width="564" height="458" rx="24" fill="none" stroke="#E0A874" stroke-width="2" opacity=".55"/>'
    # plateau
    o += f'<circle cx="{CX + 4}" cy="{CY + 9}" r="216" fill="#1E0E06" opacity=".6"/><circle cx="{CX}" cy="{CY}" r="214" fill="url(#vi-m)"/><circle cx="{CX}" cy="{CY}" r="204" fill="#1C1817"/>'
    # platine du bras
    o += f'<circle cx="{PX}" cy="{PY + 4}" r="50" fill="#1E0E06" opacity=".5"/><circle cx="{PX}" cy="{PY}" r="48" fill="url(#vi-m)"/><circle cx="{PX}" cy="{PY}" r="40" fill="url(#vi-n)"/>' + '<g fill="#F2E8D5" opacity=".7">' + ''.join(f'<circle cx="{n(PX + math.cos(a / 24 * 6.283) * 44)}" cy="{n(PY + math.sin(a / 24 * 6.283) * 44)}" r="1.2"/>' for a in range(24)) + '</g>'
    # repose-bras, tirette, boutons
    o += '<path d="M523 300v34" stroke="#D8D0C6" stroke-width="7" stroke-linecap="round"/><path d="M508 296q12 10 24 0" fill="none" stroke="#F4EDE4" stroke-width="6" stroke-linecap="round"/><rect x="546" y="236" width="20" height="150" rx="10" fill="#1C1817"/><path d="M552 250h-8M552 280h-8M552 311h-12M552 342h-8M552 372h-8" stroke="#F2E8D5" stroke-width="1.6" opacity=".8"/><rect x="543" y="302" width="26" height="17" rx="4" fill="url(#vi-m)"/><path d="M546 310.500h20" stroke="#1C1817" stroke-width="2"/>'.replace('.500', '.5')
    o += '<circle cx="62" cy="440" r="22" fill="#2A1509" opacity=".5"/><circle cx="60" cy="436" r="21" fill="url(#vi-m)"/><circle cx="60" cy="436" r="15" fill="url(#vi-n)"/><circle class="v-temoin" cx="60" cy="436" r="5"/><g font-family="Instrument Sans,sans-serif" font-weight="700" font-size="11" fill="#F2E8D5" text-anchor="middle"><rect x="430" y="440" width="36" height="20" rx="5" fill="#1C1817"/><rect x="474" y="440" width="36" height="20" rx="5" fill="#1C1817"/><text x="448" y="454">33</text><text x="492" y="454">45</text></g><circle class="v-t33" cx="448" cy="431" r="3"/><circle class="v-t45" cx="492" cy="431" r="3"/>'
    return f'<svg class="v-fond" viewBox="0 0 600 520" aria-hidden="true">{o}</svg>'
def disque():
    """R = 200 dans un carré de 400 : sillons, plages, étiquette"""
    r = random.Random(1); o = '<circle r="199" fill="#100E0E"/>'
    q = 190
    for i, pl in enumerate((5, 7, 4, 6, 5)):
        for j in range(pl): o += f'<circle r="{n(q)}" stroke="{["#2E2A29", "#262221", "#353130"][(i + j) % 3]}"/>'; q -= 3.7
        q -= 3.2
    o = o.replace('<circle r="199" fill="#100E0E"/>', '<circle r="199" fill="#100E0E"/><g fill="none" stroke-width="1.5">', 1) + '</g><circle r="196" fill="none" stroke="#4A4442" stroke-width="1.4"/>'
    o += '<circle r="70" fill="var(--lab)"/><circle r="66" fill="none" stroke="#121011" stroke-width="1.2"/><g fill="#121011" text-anchor="middle"><text class="v-l-nom" y="-40" data-l-nom data-l="86" data-t="9">VINYL GALERIE</text><path d="M-54-14H-12M12-14H54" stroke="#121011"/><text class="v-l-titre" y="-19" data-l-titre data-l="106" data-t="19">Moselle Blues</text><text class="v-l-art" y="24" data-l-art data-l="106" data-t="8.5">Trio Kaiser, 1972</text><text class="v-l-pt" y="38">Face A, 33 tours</text><text class="v-l-pt" y="50">Differdange</text></g>'
    return f'<svg class="v-disque" viewBox="-200 -200 400 400" aria-hidden="true">{o}</svg>'
def lustre():
    w = lambda a, b, op: f'<path d="M0 0L{n(math.cos(math.radians(a)) * 197)} {n(math.sin(math.radians(a)) * 197)}A197 197 0 0 1 {n(math.cos(math.radians(b)) * 197)} {n(math.sin(math.radians(b)) * 197)}z" opacity="{op}"/>'
    o = ''.join(w(c - e, c + e, op) for c in (-52, 128) for e, op in ((19, .035), (14, .045), (9.5, .055), (5.5, .07), (2.5, .09)))
    return f'<svg class="v-lustre" viewBox="-200 -200 400 400" aria-hidden="true"><g fill="#fff">{o}</g><circle r="7" fill="#D8D0C6"/><circle cx="-1.5" cy="-1.5" r="3" fill="#fff"/></svg>'
def bras():
    """axe en (0,0), diamant en (0,268)"""
    t = 'M0-30V36C0 96 17 116 17 156S4 206 1 232'
    return ('<svg class="v-bras" viewBox="-60 -90 120 380" aria-hidden="true"><defs>' + lg('vb-t', [(0, '#7A726A'), (.35, '#FFFAF2'), (.6, '#C9C0B6'), (1, '#6A625B')], 0, 0, 1, 0) + '</defs>'
        f'<g transform="translate(7 9)" opacity=".4"><path d="{t}" fill="none" stroke="#000" stroke-width="9"/><path d="M-13 226H13V282H-13zM-16-78H16V-34H-16z"/></g>'
        f'<path d="{t}" fill="none" stroke="#6A625B" stroke-width="9.5"/><path d="{t}" fill="none" stroke="#D8D0C6" stroke-width="7"/><path d="{t}" transform="translate(-1.6)" fill="none" stroke="#fff" stroke-width="2.2" opacity=".85"/>'
        '<path d="M-16-80Q-16-84-12-84H12Q16-84 16-80V-38Q16-34 12-34H-12Q-16-34-16-38z" fill="url(#vb-t)"/><path d="M-16-72H16M-16-66H16M-16-46H16" stroke="#4A4442" stroke-width="1.4" opacity=".7"/>'
        '<circle r="21" fill="#2A2523"/><circle r="17" fill="url(#vb-t)"/><circle r="8" fill="#2A2523"/><circle cx="-2" cy="-2" r="3" fill="#D8D0C6"/>'
        '<g transform="translate(1 230)rotate(-3)"><path d="M-6-8H6V6H-6z" fill="#4A4442"/><path d="M-11 4H11L13 44Q13 48 9 48H-9Q-13 48-13 44z" fill="#2A2523"/><path d="M-9 12H9L10 42H-10z" fill="var(--lab)"/><path d="M12 22Q26 20 30 10" fill="none" stroke="#D8D0C6" stroke-width="3" stroke-linecap="round"/><path d="M-6 18V36M0 18V36" stroke="#121011" stroke-width="1.4" opacity=".5"/></g></svg>')

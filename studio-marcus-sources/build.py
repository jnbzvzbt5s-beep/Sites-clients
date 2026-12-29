#!/usr/bin/env python3
"""Assemble src/* en un seul index.html autonome."""
import traces
import base64, os, re, sys, json

R = os.path.dirname(os.path.abspath(__file__))
S = os.path.join(R, 'src')
OUT = os.path.join(R, '..', 'index.html')
NB = ' '

# Les trois prix du site : ils ne sont écrits qu'ici
PRIX = [299, 499, 649]

def lire(n, defaut=''):
    p = os.path.join(S, n)
    return open(p, encoding='utf-8').read() if os.path.exists(p) else defaut

def typo(t):
    t = t.replace("'", '’')
    t = re.sub(r'« ', '«' + NB, t)
    t = re.sub(r' ([;:!?»])', NB + r'\1', t)
    t = re.sub(r'(\d) €', r'\1' + NB + '€', t)
    t = re.sub(r'(\d) (h|km|ans|places|min)\b', r'\1' + NB + r'\2', t)
    t = re.sub(r'\bh (\d\d)\b', 'h' + NB + r'\1', t)
    t = re.sub(r'(\d) (\d\d\d)\b', r'\1' + NB + r'\2', t)
    return t

def typo_html(h):
    # texte hors balises, hors script/style
    parts = re.split(r'(<script\b.*?</script>|<style\b.*?</style>|<[^>]+>)', h, flags=re.S)
    out = []
    for p in parts:
        if p.startswith('<'):
            if not (p.startswith('<script') or p.startswith('<style')):
                p = re.sub(r'\b(aria-label|placeholder|title|alt|data-t-fr)="([^"]*)"',
                           lambda m: m.group(1) + '="' + typo(m.group(2)) + '"', p)
            out.append(p)
        else:
            out.append(typo(p))
    return ''.join(out)

def serrer(h):
    """dernière main : même page, moins d'octets. Guillemets inutiles, valeurs par défaut des dégradés, couleurs courtes"""
    def balise(m):
        nom, corps, fin = m.group(1), m.group(2), m.group(3); at = re.findall(r'([^\s=/"]+)(?:="([^"]*)")?', corps); o, long = [], []
        for k, v in at:
            if nom == 'linearGradient' and ((k in ('x1', 'y1', 'y2') and v in ('0', '0%')) or (k == 'x2' and v in ('1', '100%') and 'userSpaceOnUse' not in corps)): continue
            if nom == 'radialGradient' and k in ('cx', 'cy', 'r') and v in ('50%', '.5') and 'userSpaceOnUse' not in corps: continue
            if nom == 'stop' and k == 'offset' and re.fullmatch(r'0?\.?0*%?', v): continue
            if nom == 'stop' and k == 'offset' and v in ('1.00', '100%'): v = '1'
            if k in ('fill', 'stroke', 'stop-color', 'opacity', 'stop-opacity', 'stroke-width', 'offset', 'r'):
                v = re.sub(r'^#(.)\1(.)\2(.)\3$', r'#\1\2\3', v); v = re.sub(r'^0(\.\d+)$', r'\1', v); v = re.sub(r'^(\.\d*[1-9])0+$', r'\1', v)
            if v == '': o.append(k)
            elif re.search(r'[\s"\'=<>`]|/$', v): long.append(f'{k}="{v}"')
            else: o.append(f'{k}={v}')
        o += long; s = ' '.join(o)
        return f'<{nom}' + (' ' + s if s else '') + ((' ' if s and not long else '') + '/>' if fin else '>')
    # hors d'un formulaire, type="button" ne change rien
    Q = re.split(r'(<form\b.*?</form>)', h, flags=re.S)
    for i in range(0, len(Q), 2): Q[i] = Q[i].replace(' type="button"', '').replace(' focusable="false"', '')
    h = ''.join(Q)
    P = re.split(r'(<script\b.*?</script>|<style\b.*?</style>)', h, flags=re.S)
    for i in range(0, len(P), 2):
        P[i] = re.sub(r'(?<=\sd=")[^"{}]+(?=")', lambda m: traces.court(m.group(0)), P[i])
        P[i] = re.sub(r'<([a-zA-Z][\w-]*)((?:\s+[^\s=/"<>]+(?:="[^"]*")?)*)\s*(/?)>', balise, P[i])
        P[i] = re.sub(r'<svg\b.*?</svg>', lambda m: re.sub(r'>\s+<', '><', m.group(0)), P[i], flags=re.S)
        P[i] = re.sub(r'\n\s+', '\n', P[i])
    return ''.join(P)

def presser(js):
    """le JavaScript passe par terser quand il est installé (npm i terser dans ce dossier) ; sans lui, la page marche pareil, 20 Ko plus lourde"""
    import subprocess
    for d in (R, '/home/user/sm'):
        b = os.path.join(d, 'node_modules', '.bin', 'terser')
        if os.path.exists(b):
            r = subprocess.run([b, "-c", "passes=3,unsafe_arrows=true,ecma=2017", "-m", "--ecma", "2017"], input=js, capture_output=True, text=True)
            if r.returncode: raise SystemExit("terser : " + r.stderr[:900])
            return r.stdout.strip()
    return js

VT = [
 dict(id='lenz', nom='Chocolaterie Lenz', f='f-lenz', ens='laque', lum='#D4A35A', cote='g',
      lieu='Chocolatier à Luxembourg-Ville', formule='Vitrine', prix=PRIX[0], n=1,
      desc="Une page noire et or, comme un écrin de bonbons : la collection, les ateliers du samedi, l'adresse. Le chocolat coule sur le titre et un bonbon s'ouvre en coupe."),
 dict(id='becker', nom='Cave Becker', f='f-becker', ens='laiton', lum='#F2A65A', cote='d',
      lieu='Vigneron à Remich', formule='Vitrine', prix=PRIX[0], n=1,
      desc="Une page au coucher du soleil sur la Moselle : les collines défilent en profondeur, les cinq vins se présentent et les accords se font d'un geste."),
 dict(id='minett', nom='Brasserie Minett', f='f-minett', ens='led', lum='#E39B2D', cote='g',
      lieu='Microbrasserie à Esch-sur-Alzette', formule='Vitrine Pro', prix=PRIX[1], n=2,
      desc="Quatre pages sous les hauts-fourneaux : le verre se remplit de la bière choisie, la brasserie se raconte en chiffres, l'agenda et le taproom suivent."),
 dict(id='vinyl', nom='Vinyl Galerie', f='f-vinyl', ens='rose', lum='#FF4F8B', cote='d',
      lieu='Disquaire à Differdange', formule='Vitrine Pro', prix=PRIX[1], n=2,
      desc="La platine tourne, le bras se pose, les pochettes se retournent et les bacs se trient par genre. Quatre pages, comme quatre faces d'un album."),
 dict(id='forno', nom='Forno Nero', f='f-forno', ens='rouge', lum='#FF8A3D', cote='g',
      lieu='Pizzeria à Dudelange', formule='Sur-mesure', prix=PRIX[2], n=3,
      desc="Le client compose sa pizza ingrédient par ingrédient, la regarde cuire au feu de bois, choisit son créneau et commande. En français, en allemand, en anglais et en portugais."),
 dict(id='thill', nom='Maison Thill', f='f-thill', ens='marbre', lum='#E3C58F', cote='d',
      lieu='Joaillier à Vianden', formule='Sur-mesure', prix=PRIX[2], n=3,
      desc="La bague se compose en direct : métal, pierre, carats, gravure. La pierre brille sous le doigt, le prix suit, et le rendez-vous se réserve dans la foulée."),
]

def esc(s):
    return s.replace('&', '&amp;').replace('<', '&lt;').replace('>', '&gt;').replace('"', '&quot;')

def enseigne(v):
    t = esc(v['nom'])
    if v['ens'] in ('rose', 'rouge'):
        etoile = '<svg class="ens-etoile" viewBox="0 0 20 20"><path d="M10 1l2.6 6.2L19 8l-5 4.3 1.6 6.7L10 15.4 4.4 19 6 12.3 1 8l6.4-.8z"/></svg>' if v['ens'] == 'rouge' else ''
        return f'<div class="ens ens--neon ens--{v["ens"]}" aria-hidden="true"><span class="neon ens-t"><span>{t}</span><span class="neon-lum">{t}</span></span>{etoile}</div>'
    extra = '<span class="ens-volet"></span>' if v['ens'] == 'led' else ''
    return f'<div class="ens ens--{v["ens"]}" aria-hidden="true"><span class="ens-t">{t}</span>{extra}<span class="ens-projo"></span></div>'

def vitrine(v, mq):
    amp = ''.join('<i class="on"></i>' if i < v['n'] else '<i></i>' for i in range(3))
    return f'''<article class="vt vt--{v['cote']} grille" id="voir-{v['id']}" data-vt="{v['id']}" style="--lum:{v['lum']}">
  <div class="vt-devanture">
    {enseigne(v)}
    <div class="vt-cadre" role="button" tabindex="0" data-ouvrir="{v['id']}" aria-label="Entrer dans la boutique {esc(v['nom'])}, commerce imaginaire">
      <div class="vt-vitre"><div class="vt-ecran" data-ecran><div class="mq-hote" inert>{mq}</div></div><span class="vt-nuit"></span><a class="vt-lien" href="#voir-{v['id']}" data-ouvrir="{v['id']}" tabindex="-1" aria-hidden="true"></a><span class="vt-reflet" aria-hidden="true"></span></div>
    </div>
    <div class="vt-trottoir" aria-hidden="true"></div>
    <p class="vt-sortir"><span>{esc(v['nom'])}, commerce imaginaire</span><a href="#rue">Sortir</a></p>
  </div>
  <div class="vt-plaque">
    <h3 class="vt-nom {v['f']}" data-vt-nom>{esc(v['nom'])}</h3>
    <p class="vt-lieu">{v['lieu']}</p>
    <p class="vt-formule"><span data-vt-formule>{v['formule']}, {v['prix']} €</span><span class="ampoules" role="img" aria-label="Niveau {v['n']} sur 3">{amp}</span></p>
    <p class="vt-desc">{v['desc']}</p>
    <div class="vt-actions"><a class="btn btn--plein" href="#voir-{v['id']}" data-ouvrir="{v['id']}">Entrer dans la boutique</a></div>
  </div>
</article>'''

FAQ = [
 ("Je n'y connais rien en informatique. C'est un problème ?", "Aucun. Vous me parlez de votre commerce, je m'occupe du reste, et vous validez chaque étape."),
 ("Dois-je payer quelque chose avant ?", "Non. Vous payez une fois le site en ligne et validé par vous."),
 ("À qui appartient le site ?", "À vous. Le nom de domaine est enregistré à votre nom, et je vous remets tous les accès."),
 ("Et si je veux changer un horaire ou un prix plus tard ?", "Avec la maintenance, c'est fait sous 48 heures. Sans elle, je vous annonce le prix de la modification avant de la faire."),
 ("Combien de temps faut-il ?", "De 7 à 14 jours selon la formule, à partir du moment où j'ai vos photos et vos textes."),
 ("Et après la première année ?", "Il ne reste que le renouvellement du nom de domaine. Je vous en donne le prix exact avant de commencer."),
 ("Pourquoi vous plutôt qu'une grande agence ?", "Un seul interlocuteur, un prix fixe annoncé d'avance, et un site conçu pour votre commerce."),
]

def faq():
    o = []
    for i, (q, r) in enumerate(FAQ):
        o.append(f'<div class="faq-item"><h3 class="faq-q"><button type="button" class="faq-b" aria-expanded="false" aria-controls="faq-r{i}" id="faq-q{i}">{q}<span class="faq-signe" aria-hidden="true"></span></button></h3>'
                 f'<div class="faq-r" id="faq-r{i}" role="region" aria-labelledby="faq-q{i}"><div><p>{r}</p></div></div></div>')
    return '\n'.join(o)

def b64(n):
    return base64.b64encode(open(os.path.join(R, 'fonts', n), 'rb').read()).decode()

FONTS = f'''@font-face{{font-family:'Instrument Serif';font-style:normal;font-weight:400;font-display:swap;src:url(data:font/woff2;base64,{b64('iserif.woff2')}) format('woff2')}}
@font-face{{font-family:'Instrument Serif';font-style:italic;font-weight:400;font-display:swap;src:url(data:font/woff2;base64,{b64('iserif-i.woff2')}) format('woff2')}}
@font-face{{font-family:'Instrument Sans';font-style:normal;font-weight:400 700;font-stretch:100%;font-display:swap;src:url(data:font/woff2;base64,{b64('isans.woff2')}) format('woff2')}}
@font-face{{font-family:'Instrument Sans';font-style:normal;font-weight:700;font-stretch:75%;font-display:swap;src:url(data:font/woff2;base64,{b64('isans-c.woff2')}) format('woff2')}}
@font-face{{font-family:'Fraunces';font-style:normal;font-weight:100 900;font-display:swap;src:url(data:font/woff2;base64,{b64('fraunces.woff2')}) format('woff2')}}'''

MQS = ['lenz', 'becker', 'minett', 'vinyl', 'forno', 'thill']
NUM = dict(lenz='m1', becker='m2', minett='m3', vinyl='m4', forno='m5', thill='m6')
sys.path.insert(0, R)
import gen

def mockup(i):
    h = gen.remplir(lire(NUM[i] + '.html'))
    return h if h else f'<div class="mq" data-mq="{i}"><p style="padding:40px">{i}</p></div>'

def build(out=OUT):
    body = gen.remplir(lire('body.html'))
    for v in VT:
        body = body.replace('{{VT:%s}}' % v['id'], vitrine(v, mockup(v['id'])))
    body = body.replace('{{CAMELEON}}', lire('cameleon.html')).replace('{{VIEUX}}', lire('vieux.html')).replace('{{FAQ}}', faq()).replace('{{CHANTIER}}', lire('chantier.html'))
    L = json.load(open(os.path.join(R, 'logo', 'logo.json')))
    defs = ('<svg class="lg-defs" aria-hidden="true"><defs><path id="i-et" d="M10 1l2.6 6.2L19 8l-5 4.3 1.6 6.7L10 15.4 4.4 19 6 12.3 1 8l6.4-.8z"/><g id="i-et5">' + ''.join(f'<use href="#i-et" x="{i * 23.75:g}"/>' for i in range(5)) + '</g>'
      f'<path id="lg-sm" class="lg-c" fill-rule="evenodd" d="{L["sm"]}"/><path id="lg-mot" class="lg-c" fill-rule="evenodd" d="{L["mot"]}"/>'
      f'<path id="lg-or" class="lg-o" d="{L["orbite"]}{L["e1"]}"/><path id="lg-filet" class="lg-o" d="{L["e2"]}M139.5 276h137.6v2.5H139.5zM329.6 276h138.6v2.5H329.6z"/></defs></svg>')
    body = body.replace('{{LOGO_DEFS}}', defs)
    body = re.sub(r'\{\{LOGO:([\w-]+)\}\}', lambda m: f'<svg class="{m.group(1)}" viewBox="0 0 607 300" aria-hidden="true"><use href="#lg-sm"/><use href="#lg-or"/><use href="#lg-mot"/><use href="#lg-filet"/></svg>', body)
    body = typo_html(body)
    css = '\n'.join(lire(n) for n in ['ecrin.css', 'mq.css', 'niveaux.css', 'film.css', 'recu.css', 'chantier.css', 'm1.css', 'm2.css', 'm3.css', 'm4.css', 'm5.css', 'm6.css', 'cameleon.css', 'vieux.css', 'print.css'])
    css = re.sub(r'/\*.*?\*/', '', css, flags=re.S)
    css = re.sub(r'\n\s*', '\n', css)
    js = '\n'.join(lire(n) for n in ['app.js', 'dessin.js', 'vallee.js', 'outils.js', 'pages.js', 'niveaux.js', 'audio.js', 'm1.js', 'm2.js', 'm3.js', 'm4.js', 'm5.js', 'm6.js', 'hero.js', 'chantier.js', 'conf.js', 'devis.js', 'visite.js', 'film.js', 'recu.js', 'fin.js'])
    js = re.sub(r'(?m)^[ \t]*(//.*|/\*(?:(?!\*/).)*\*/[ \t]*)$', '', js)
    for i, p in enumerate(PRIX): js = js.replace('{{P%d}}' % (i + 1), str(p))
    js = presser(re.sub(r'\n\s*', '\n', js))
    head = typo_html(lire('head.html')).replace('{{FAVICON}}', 'data:image/png;base64,' + base64.b64encode(open(os.path.join(R, 'logo', 'favicon.png'), 'rb').read()).decode())
    html = f'''<!doctype html>
<html lang="fr">
<head>
{head}
<style>
{FONTS}
{css}
</style>
</head>
<body>
{serrer(body)}
<script>
{js}
</script>
</body>
</html>
'''
    for i, p in enumerate(PRIX): html = html.replace('{{P%d}} €' % (i + 1), str(p) + NB + '€').replace('{{P%d}}' % (i + 1), str(p))
    open(out, 'w', encoding='utf-8').write(html)
    print(out, len(html.encode('utf-8')) // 1024, 'Ko')

if __name__ == '__main__':
    build()

#!/usr/bin/env python3
"""Assemble src/* en un seul index.html autonome."""
import base64, os, re, sys, json

R = os.path.dirname(os.path.abspath(__file__))
S = os.path.join(R, 'src')
OUT = os.path.join(R, '..', 'index.html')
NB = ' '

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

VT = [
 dict(id='lenz', nom='Chocolaterie Lenz', f='f-lenz', ens='laque', lum='#D4A35A', cote='g',
      lieu='Chocolatier à Luxembourg-Ville', formule='Vitrine', prix='299 €', n=1,
      desc="Une page noire et or, comme un écrin de bonbons : la collection, les ateliers du samedi, l'adresse. Le chocolat coule sur le titre et un bonbon s'ouvre en coupe.",
      essai="Essayez : touchez une couche du bonbon."),
 dict(id='becker', nom='Cave Becker', f='f-becker', ens='laiton', lum='#F2A65A', cote='d',
      lieu='Vigneron à Remich', formule='Vitrine', prix='299 €', n=1,
      desc="Une page au coucher du soleil sur la Moselle : les collines défilent en profondeur, les cinq vins se présentent et les accords se font d'un geste.",
      essai="Essayez : choisissez un plat, le bon vin s'allume."),
 dict(id='minett', nom='Brasserie Minett', f='f-minett', ens='led', lum='#E39B2D', cote='g',
      lieu='Microbrasserie à Esch-sur-Alzette', formule='Vitrine Pro', prix='549 €', n=2,
      desc="Quatre pages sous les hauts-fourneaux : le verre se remplit de la bière choisie, la brasserie se raconte en chiffres, l'agenda et le taproom suivent.",
      essai="Essayez : changez de bière, le verre se remplit."),
 dict(id='vinyl', nom='Vinyl Galerie', f='f-vinyl', ens='rose', lum='#FF4F8B', cote='d',
      lieu='Disquaire à Differdange', formule='Vitrine Pro', prix='549 €', n=2,
      desc="La platine tourne, le bras se pose, les pochettes se retournent et les bacs se trient par genre. Quatre pages, comme quatre faces d'un album.",
      essai="Essayez : retournez une pochette."),
 dict(id='forno', nom='Forno Nero', f='f-forno', ens='rouge', lum='#FF8A3D', cote='g',
      lieu='Pizzeria à Dudelange', formule='Sur-mesure', prix='599 €', n=3,
      desc="Le client compose sa pizza ingrédient par ingrédient, la regarde cuire au feu de bois, choisit son créneau et commande. En français, en allemand, en anglais et en portugais.",
      essai="Essayez : composez votre pizza, puis enfournez-la."),
 dict(id='thill', nom='Maison Thill', f='f-thill', ens='marbre', lum='#E3C58F', cote='d',
      lieu='Joaillier à Vianden', formule='Sur-mesure', prix='599 €', n=3,
      desc="La bague se compose en direct : métal, pierre, carats, gravure. Elle pivote sous les doigts, le prix suit, et le rendez-vous se réserve dans la foulée.",
      essai="Essayez : gravez un prénom dans l'anneau."),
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

def niveaux(v):
    if v['n'] > 2: return ''
    noms = ['Vitrine', 'Vitrine Pro', 'Sur-mesure']; ecart = [250, 50]
    b = ''.join(f'<button type="button" data-niv-btn="{i+1}" aria-pressed="{"true" if i + 1 == v["n"] else "false"}">{noms[i]}</button>' for i in range(v['n'] - 1, 3))
    return f'<div class="vt-niv needs-js"><p>La même boutique, en mieux :</p><div class="niveaux" role="group" aria-label="Niveau de la boutique {esc(v["nom"])}">{b}</div><button type="button" class="btn monter" data-monter>Passer en {noms[v["n"]]} <small>+ {ecart[v["n"]-1]} €</small></button></div>'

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
    <p class="vt-formule"><span data-vt-formule>{v['formule']}, {v['prix']}</span><span class="ampoules" role="img" aria-label="Niveau {v['n']} sur 3">{amp}</span></p>
    <p class="vt-desc">{v['desc']}</p>
    <p class="vt-essai">{v['essai']}</p>
    {niveaux(v)}<div class="vt-actions"><a class="btn {'btn--trait' if v['n'] < 3 else 'btn--plein'}" href="#voir-{v['id']}" data-ouvrir="{v['id']}">Entrer dans la boutique</a></div>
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

def mini_glsl(t):
    t = re.sub(r'/\*.*?\*/', '', t, flags=re.S)
    t = re.sub(r'//[^\n]*', '', t)
    t = re.sub(r'\s+', ' ', t)
    t = re.sub(r' ?([{}()\[\];,=+\-*/<>?:&|!]) ?', r'\1', t)
    return t.strip()

def shaders():
    d = os.path.join(S, 'sh'); o = []
    for f in sorted(os.listdir(d)):
        if f.endswith('.frag'):
            o.append('SM.sh.%s=SM.shBruit+%s;' % (f[:-5], json.dumps(mini_glsl(open(os.path.join(d, f), encoding='utf-8').read()), ensure_ascii=False)))
    return '\n'.join(o)

def b64(n):
    return base64.b64encode(open(os.path.join(R, 'fonts', n), 'rb').read()).decode()

FONTS = f'''@font-face{{font-family:'Instrument Serif';font-style:normal;font-weight:400;font-display:swap;src:url(data:font/woff2;base64,{b64('iserif.woff2')}) format('woff2')}}
@font-face{{font-family:'Instrument Serif';font-style:italic;font-weight:400;font-display:swap;src:url(data:font/woff2;base64,{b64('iserif-i.woff2')}) format('woff2')}}
@font-face{{font-family:'Instrument Sans';font-style:normal;font-weight:400 700;font-stretch:75% 100%;font-display:swap;src:url(data:font/woff2;base64,{b64('isans.woff2')}) format('woff2')}}
@font-face{{font-family:'Fraunces';font-style:normal;font-weight:100 900;font-display:swap;src:url(data:font/woff2;base64,{b64('fraunces.woff2')}) format('woff2')}}'''

MQS = ['lenz', 'becker', 'minett', 'vinyl', 'forno', 'thill']
NUM = dict(lenz='m1', becker='m2', minett='m3', vinyl='m4', forno='m5', thill='m6')
sys.path.insert(0, R)
import gen

def mockup(i):
    h = gen.remplir(lire(NUM[i] + '.html'))
    return h if h else f'<div class="mq" data-mq="{i}"><p style="padding:40px">{i}</p></div>'

def build(out=OUT):
    body = lire('body.html')
    for v in VT:
        body = body.replace('{{VT:%s}}' % v['id'], vitrine(v, mockup(v['id'])))
    body = body.replace('{{CAMELEON}}', lire('cameleon.html')).replace('{{VIEUX}}', lire('vieux.html')).replace('{{FAQ}}', faq()).replace('{{CHANTIER}}', lire('chantier.html'))
    def uri(n): return 'data:image/png;base64,' + base64.b64encode(open(os.path.join(R, 'logo', n), 'rb').read()).decode()
    for k, n in [('LOGO_COMPLET', 'complet.png'), ('LOGO_MONO', 'mono.png'), ('LOGO_MOT', 'mot.png')]:
        body = body.replace('{{%s}}' % k, uri(n))
    body = typo_html(body)
    css = '\n'.join(lire(n) for n in ['ecrin.css', 'mq.css', 'niveaux.css', 'film.css', 'recu.css', 'chantier.css', 'm1.css', 'm2.css', 'm3.css', 'm4.css', 'm5.css', 'm6.css', 'cameleon.css', 'vieux.css', 'print.css'])
    css = re.sub(r'/\*.*?\*/', '', css, flags=re.S)
    css = re.sub(r'\n\s*', '\n', css)
    js = '\n'.join(shaders() if n == 'SHADERS' else lire(n) for n in ['app.js', 'gl.js', 'SHADERS', 'tailles.js', 'outils.js', 'pages.js', 'niveaux.js', 'audio.js', 'm1.js', 'm2.js', 'm3.js', 'm4.js', 'm5.js', 'm6.js', 'hero.js', 'chantier.js', 'conf.js', 'devis.js', 'visite.js', 'film.js', 'recu.js', 'fin.js'])
    js = re.sub(r'(?m)^[ \t]*(//.*|/\*(?:(?!\*/).)*\*/[ \t]*)$', '', js)
    js = re.sub(r'\n\s*', '\n', js)
    LOGO = 'data:image/png;base64,' + base64.b64encode(open(os.path.join(R, 'logo', 'complet.png'), 'rb').read()).decode()
    head = typo_html(lire('head.html')).replace('{{FAVICON}}', 'data:image/png;base64,' + base64.b64encode(open(os.path.join(R, 'logo', 'favicon.png'), 'rb').read()).decode())
    html = f'''<!doctype html>
<html lang="fr">
<head>
{head}
<style>
:root{{--logo-complet:url({LOGO})}}
{FONTS}
{css}
</style>
</head>
<body>
{body}
<script>
{js}
</script>
</body>
</html>
'''
    open(out, 'w', encoding='utf-8').write(html)
    print(out, len(html.encode('utf-8')) // 1024, 'Ko')

if __name__ == '__main__':
    build()

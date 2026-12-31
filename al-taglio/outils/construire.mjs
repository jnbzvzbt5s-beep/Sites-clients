// Assemble les trois sites. usage : node outils/construire.mjs [vitrine vitrine-pro sur-mesure]
// Sortie : <site>/ (à déposer tel quel sur un hébergement), apercu/<site>.html (un site par fichier) et index.html (les trois sites dans un seul fichier léger)
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const R = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), S = path.join(R, 'source'), lire = f => fs.readFileSync(path.join(S, f), 'utf8');
const donnees = lire('commun/donnees.js'), moteur = lire('commun/moteur.js');
const M = new Function('location', 'document', donnees + moteur + ';return {LIEU,HORAIRES,ING,ALLERGENES,CARTE,PRIX_TROIS_GOUTS,LIENS,euro,nomsIng,plage,nomJour,heure}')({ search: '' }, {});
const logo = lire('commun/logo-symbole.txt').trim(), symbole = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><symbol id="logo" viewBox="10 10 970 630">${logo.replace(/^<svg[^>]*>|<\/svg>$/g, '')}</symbol>${lire('commun/icones.svg')}</svg>`;
const J = { 1: 'Monday', 2: 'Tuesday', 3: 'Wednesday', 4: 'Thursday', 5: 'Friday', 6: 'Saturday', 0: 'Sunday' }, hm = m => String(Math.floor(m / 60) % 24).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
const ld = JSON.stringify({ '@context': 'https://schema.org', '@type': 'Restaurant', name: M.LIEU.nom, servesCuisine: ['Pizza', 'Italienne'], priceRange: '10–20 €', telephone: M.LIEU.tel, address: { '@type': 'PostalAddress', streetAddress: M.LIEU.rue, postalCode: M.LIEU.cp, addressLocality: M.LIEU.ville, addressCountry: 'LU' }, sameAs: [M.LIENS.insta], hasMap: M.LIEU.fiche, openingHoursSpecification: Object.entries(M.HORAIRES).flatMap(([j, P]) => P.map(([a, b]) => ({ '@type': 'OpeningHoursSpecification', dayOfWeek: J[j], opens: hm(a), closes: hm(b) }))), hasMenu: { '@type': 'Menu', hasMenuItem: M.CARTE.map(p => ({ '@type': 'MenuItem', name: p.nom, description: M.nomsIng(p, 'fr'), offers: { '@type': 'Offer', price: p.normale, priceCurrency: 'EUR' } })) } });
const mime = { webp: 'image/webp', woff2: 'font/woff2', svg: 'image/svg+xml' }, uri = f => `data:${mime[f.split('.').pop()]};base64,` + fs.readFileSync(path.join(S, f)).toString('base64');
const icone = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><path fill="#17793A" d="M0 0h11v32H0z"/><path fill="#fff" d="M11 0h10v32H11z"/><path fill="#D3202F" d="M21 0h11v32H21z"/></svg>');
const insec = '\u00a0', guillemets = t => t.replace(/« /g, '«' + insec).replace(/ »/g, insec + '»'), typo = h => h.replace(/>([^<]+)</g, (_, t) => '>' + guillemets(t).replace(/([\p{L}\d%€]) ([!?:;])/gu, '$1' + insec + '$2') + '<');   // espaces insécables à la française
const sites = process.argv.slice(2).length ? process.argv.slice(2) : ['vitrine', 'vitrine-pro', 'sur-mesure'];
const D3 = { sites: {}, medias: {} };
for (const s of sites) {
  const mod = fs.existsSync(path.join(S, s, 'gabarit.mjs')) ? await import(path.join(S, s, 'gabarit.mjs')) : {}, gab = mod.default?.(M) ?? {};
  let html = lire(s + '/index.html').replace(/\{\{(\w+)\}\}/g, (m, k) => k === 'symboles' ? symbole : k === 'ld' ? `<script type="application/ld+json">${ld}</script><link rel="icon" href="${icone}">` : gab[k] ?? m);
  html = html.slice(0, html.indexOf('<body')) + typo(html.slice(html.indexOf('<body')));
  let css = (lire('commun/base.css') + lire(s + '/style.css')).replace(/\{\{(\w+)\}\}/g, (m, k) => gab[k] ?? m); const trois = fs.existsSync(path.join(S, s, 'scene.js')) ? 'const POSES = ' + lire(s + '/poses.json') + ';\n' + lire(s + '/scene.js') : '', js = (s === 'sur-mesure' ? lire('commun/qrcode.js') + ';\n' : '') + trois + guillemets(donnees + moteur + lire(s + '/script.js'));
  const imgs = new Set([...html.matchAll(/img\/([\w/-]+\.webp)/g), ...css.matchAll(/img\/([\w/-]+\.webp)/g)].map(m => m[1])); if (/PIZZAS_RENDUES/.test(js)) M.CARTE.forEach(p => imgs.add(`pizzas/${p.id}.webp`)); for (const m of js.matchAll(/IMG\('([\w/-]+)'\)/g)) imgs.add(m[1] + '.webp'); if (trois) fs.readdirSync(path.join(S, 'img/relief')).forEach(f => imgs.add('relief/' + f));   // matières de la scène 3D
  const pol = new Set([...css.matchAll(/polices\/([\w-]+\.woff2)/g)].map(m => m[1]));
  // 1. dossier à héberger
  const D = path.join(R, s); fs.rmSync(D, { recursive: true, force: true });
  for (const i of imgs) { fs.mkdirSync(path.dirname(path.join(D, 'img', i)), { recursive: true }); fs.copyFileSync(path.join(S, 'img', i), path.join(D, 'img', i)); }
  fs.mkdirSync(path.join(D, 'polices'), { recursive: true }); for (const p of pol) fs.copyFileSync(path.join(S, 'polices', p), path.join(D, 'polices', p));
  fs.writeFileSync(path.join(D, 'style.css'), css); fs.writeFileSync(path.join(D, 'script.js'), "const APERCU = false, IMG = p => 'img/' + p + '.webp';\n" + js);
  const fini = html.replace('<!--STYLE-->', '<link rel="stylesheet" href="style.css">').replace('<!--SCRIPT-->', '<script src="script.js"></script>');
  // une vraie adresse par page, chacune avec son titre et sa description (référencement)
  for (const [k, g] of Object.entries(mod.pages ?? { '': { fichier: 'index.html' } })) {
    let h = fini; if (g.titre) h = h.replace(/<title>[^<]*/, '<title>' + g.titre).replace(/(<meta name="description" content=")[^"]*/, '$1' + g.desc).replace('class="active"', '').replace(`data-page="${k}"`, `data-page="${k}" class="active"`);
    fs.writeFileSync(path.join(D, g.fichier), h);
  }
  // 1 bis. LIEN=<dossier> : la démonstration à ouvrir par un lien, images en pleine qualité (rien n'est envoyé au restaurant)
  if (process.env.LIEN) { const L = path.join(process.env.LIEN, s); fs.cpSync(D, L, { recursive: true }); for (const f of fs.readdirSync(L)) if (f.endsWith('.html') && f !== 'index.html') fs.rmSync(path.join(L, f)); fs.writeFileSync(path.join(L, 'script.js'), "const APERCU = true, IMG = p => 'img/' + p + '.webp';\n" + js); }
  // 2. aperçu en un fichier : chaque image n'est encodée qu'une fois
  const table = {}; for (const i of imgs) if (!css.includes('img/' + i) || html.includes('img/' + i) || js.includes(i.replace('.webp', ''))) table[i.replace('.webp', '')] = uri(i.startsWith('relief/') && fs.existsSync(path.join(S, 'leger', i)) ? 'leger/' + i : 'img/' + i);
  const css1 = css.replace(/url\(["']?(img\/[\w/-]+\.webp|polices\/[\w-]+\.woff2)["']?\)/g, (_, f) => `url(${uri(f)})`);
  const html1 = html.replace(/(<img\b[^>]*?)\bsrc="img\/([\w/-]+)\.webp"/g, '$1data-i="$2"').replace(/href="img\/([\w/-]+)\.webp"/g, 'href="#"');
  const js1 = `const APERCU=true,__I=${JSON.stringify(table)};const IMG=p=>__I[p];document.querySelectorAll('[data-i]').forEach(e=>{e.src=IMG(e.dataset.i)});\n` + js;
  fs.mkdirSync(path.join(R, 'apercu'), { recursive: true }); const out = path.join(R, 'apercu', `al-taglio-${s}.html`);
  fs.writeFileSync(out, html1.replace('<!--STYLE-->', () => `<style>${css1}</style>`).replace('<!--SCRIPT-->', () => `<script>${js1}</script>`));
  // 3. le même site, avec des repères @@fichier@@ à la place des médias, pour index.html
  const med = f => { const l = path.join(S, 'leger', f.replace(/^img\//, '')); D3.medias[f] ??= f.startsWith('img/') && fs.existsSync(l) ? `data:image/webp;base64,${fs.readFileSync(l).toString('base64')}` : uri(f); return `@@${f}@@`; };
  const css3 = css.replace(/url\(["']?(img\/[\w/-]+\.webp|polices\/[\w-]+\.woff2)["']?\)/g, (_, f) => `url(${med(f)})`);
  const html3 = html.replace(/(<img\b[^>]*?\bsrc=")(img\/[\w/-]+\.webp)"/g, (_, a, f) => a + med(f) + '"').replace(/href="img\/([\w/-]+)\.webp"/g, 'href="#"');
  const js3 = `const APERCU=true,__I={${Object.keys(table).map(k => `"${k}":"${med('img/' + k + '.webp')}"`).join(',')}};const IMG=p=>__I[p];\n` + js;
  // dans un cadre, « #venir » viserait la page parente : on fait défiler soi-même
  const cale = `<script>window.RECHERCHE="@@RECHERCHE";addEventListener('click',e=>{const a=e.target.closest&&e.target.closest('a[href]');if(!a)return;const h=a.getAttribute('href');if(h[0]==='#'&&!e.defaultPrevented){e.preventDefault();const c=document.getElementById(h.slice(1));if(c)c.scrollIntoView()}});</script>`;
  D3.sites[s] = html3.replace(/<head>/i, m => m + cale).replace('<!--STYLE-->', () => `<style>${css3}</style>`).replace('<!--SCRIPT-->', () => `<script>${js3}</script>`);
  const reste = html1.match(/\{\{\w+\}\}/g); console.log(s, imgs.size, 'images,', Math.round(fs.statSync(out).size / 1024), 'Ko en un fichier', reste ? 'TROUS ' + reste : '');
}
if (Object.keys(D3.sites).length === 3) {
  for (const p of ['abril-fatface-latin-400-normal', 'figtree-latin-wght-normal']) D3.medias[`polices/${p}.woff2`] ??= uri(`polices/${p}.woff2`);
  const v = { icone: `<link rel="icon" href="${icone}">`, logo: `<symbol id="logo" viewBox="10 10 970 630">${logo.replace(/^<svg[^>]*>|<\/svg>$/g, '')}</symbol>`, fichiers: JSON.stringify(D3).replace(/</g, '\\u003c') };
  const un = lire('accueil/index.html').replace(/\{\{([\w-]+)\}\}/g, (m, k) => k.startsWith('cap_') ? uri(`accueil/${k.slice(4)}.webp`) : v[k] ?? m); fs.writeFileSync(path.join(R, 'index.html'), un); console.log('index.html, trois sites,', Math.round(un.length / 1024), 'Ko');
  if (process.env.LIEN) {
    const L = process.env.LIEN; fs.cpSync(path.join(S, 'accueil'), path.join(L, 'accueil'), { recursive: true, filter: f => !f.endsWith('.html') }); fs.mkdirSync(path.join(L, 'polices'), { recursive: true }); for (const p of ['abril-fatface-latin-400-normal', 'figtree-latin-wght-normal']) fs.copyFileSync(path.join(S, 'polices', p + '.woff2'), path.join(L, 'polices', p + '.woff2'));
    fs.writeFileSync(path.join(L, 'index.html'), lire('accueil/index.html').replace(/\{\{([\w-]+)\}\}/g, (m, k) => k.startsWith('cap_') ? `accueil/${k.slice(4)}.webp` : k === 'fichiers' ? '{"dossiers":true}' : v[k] ?? m));
  }
}

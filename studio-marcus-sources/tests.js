// Tests d'acceptation Studio Marcus — node tests.js [fichier]
const { chromium, webkit } = require('playwright');
const MOTEUR = process.env.MOTEUR === 'webkit' ? webkit : chromium;
const fs = require('fs');
const FILE = process.argv[2] || require('path').join(__dirname, '..', 'index.html');
const URL = 'file://' + FILE;
const EXE = process.env.MOTEUR === 'webkit' ? undefined : '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome';
const res = []; const erreursGlobales = []; const externes = [];
function ok(n, c, d = '') { res.push([n, !!c, d]); console.log((c ? 'OK   ' : 'ÉCHEC ') + n + (d ? '  — ' + d : '')); }
const pause = ms => new Promise(r => setTimeout(r, ms));
let browser;
async function page(opt = {}) {
  const ctx = await browser.newContext({ viewport: { width: opt.w || 1440, height: opt.h || 900 }, reducedMotion: opt.reduit ? 'reduce' : 'no-preference', javaScriptEnabled: opt.js !== false, hasTouch: !!opt.touch });
  const p = await ctx.newPage();
  const errs = [];
  p.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') errs.push(m.text()); });
  p.on('pageerror', e => errs.push('pageerror: ' + e.message));
  p.on('dialog', d => { errs.push('dialog: ' + d.message()); d.dismiss(); });
  await ctx.route('**/*', r => { const u = r.request().url(); if (!u.startsWith('file:') && !u.startsWith('data:')) { externes.push(u); return r.abort(); } r.continue(); });
  if (opt.init) await p.addInitScript(opt.init);
  p._errs = errs; p._ctx = ctx;
  await p.goto(URL + (opt.q || ''));
  if (opt.attente !== 0) await p.waitForTimeout(opt.attente || 2000);
  return p;
}
async function fin(p, nom) { if (p._errs.length) erreursGlobales.push(nom + ' : ' + p._errs.join(' | ')); await p._ctx.close(); }
const hscroll = p => p.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
async function ouvrir(p, id) { await p.evaluate(id => { document.querySelector('.vt[data-vt="' + id + '"]').scrollIntoView({ block: 'center', behavior: 'instant' }) }, id); await p.waitForTimeout(300); await p.click('.vt[data-vt="' + id + '"] .vt-cadre'); await p.waitForFunction(id => { const m = document.querySelector('[data-calque-cadre] .mq, .telephone-ecran .mq'); return m && m.dataset.mq === id; }, id, { timeout: 4000 }).catch(() => {}); await p.waitForTimeout(400); }

(async () => {
  browser = await MOTEUR.launch({ executablePath: EXE });

  // 1-2, 5 : largeurs, défilement horizontal, vitrines qui s'allument
  for (const [w, h] of [[1440, 900], [1180, 820], [834, 1194], [390, 844], [320, 640]]) {
    const p = await page({ w, h });
    let maxH = await hscroll(p);
    const H = await p.evaluate(() => document.documentElement.scrollHeight);
    for (let y = 0; y < H; y += h * 0.8) { await p.evaluate(y => scrollTo({ top: y, behavior: 'instant' }), y); await p.waitForTimeout(120); maxH = Math.max(maxH, await hscroll(p)); }
    ok(`[2] Aucun défilement horizontal à ${w}px`, maxH <= 0, 'dépassement ' + maxH + 'px');
    const allumees = [];
    for (const id of ['lenz', 'becker', 'minett', 'vinyl', 'forno', 'thill']) {
      await p.evaluate(id => document.querySelector('.vt[data-vt="' + id + '"]').scrollIntoView({ block: 'center', behavior: 'instant' }), id);
      const lu = await p.waitForFunction(id => document.querySelector('.vt[data-vt="' + id + '"]').classList.contains('allumee'), id, { timeout: 2000 }).then(() => true, () => false);
      if (lu) allumees.push(id);
    }
    ok(`[5] Les six vitrines s'allument à ${w}px`, allumees.length === 6, allumees.join(','));
    const actifsMax = await p.evaluate(async () => { let m = 0; for (let y = 0; y < document.documentElement.scrollHeight; y += 300) { scrollTo({ top: y, behavior: 'instant' }); await new Promise(r => setTimeout(r, 60)); m = Math.max(m, document.querySelectorAll('.vt .mq[data-actif="true"]').length); } return m; });
    ok(`[19] Jamais plus de deux maquettes animées à ${w}px`, actifsMax <= 2, 'max ' + actifsMax);
    // miniature : bonne largeur de conception
    const mw = await p.evaluate(() => getComputedStyle(document.querySelector('.vt .vt-ecran')).getPropertyValue('--mq-w').trim());
    ok(`[6.5] Miniature conçue sur ${w > 900 ? 1280 : 390} px à ${w}px`, mw === (w > 900 ? '1280px' : '390px'), mw);
    await fin(p, 'largeur ' + w);
  }

  // 3 : intro
  {
    let p = await page({ attente: 0 });
    await p.waitForTimeout(1950);
    const r = await p.evaluate(() => { const e = document.querySelector('.rideau'); return !e || getComputedStyle(e).visibility === 'hidden'; });
    ok('[3] L\'intro disparaît en moins de 2 s', r); await fin(p, 'intro');
    p = await page({ attente: 0, touch: true });
    await p.waitForTimeout(250); await p.mouse.click(300, 300); await p.waitForTimeout(500);
    ok('[3] L\'intro se passe au clic', await p.evaluate(() => !document.querySelector('.rideau'))); await fin(p, 'intro clic');
    p = await page({ attente: 0, touch: true });
    await p.waitForTimeout(250); await p.touchscreen.tap(200, 300); await p.waitForTimeout(500);
    ok('[3] L\'intro se passe au toucher', await p.evaluate(() => !document.querySelector('.rideau'))); await fin(p, 'intro toucher');
    p = await page({ attente: 0, init: () => { document.addEventListener('DOMContentLoaded', () => { const s = document.createElement('style'); s.textContent = '.rideau{animation:none!important}'; document.head.appendChild(s); }); } });
    await p.waitForFunction(() => performance.now() > 3150, null, { polling: 20 }); const encore = await p.evaluate(() => !!document.querySelector('.rideau'));
    await p.waitForFunction(() => performance.now() > 4100, null, { polling: 20 }); const parti = await p.evaluate(() => !document.querySelector('.rideau'));
    ok('[3] Filet de sécurité à 3,5 s', encore && parti, `présent à 3 s : ${encore}, retiré à 3,8 s : ${parti}`); await fin(p, 'intro filet');
  }

  // 4 : heures
  for (const [q, t, s] of [['08:12', 'Il est 8 h 12.', 'Votre premier client vient de vous chercher sur son téléphone.'], ['15:47', 'Il est 15 h 47.', 'Quelqu’un cherche votre commerce en ce moment. Qu’est-ce qu’il trouve ?'], ['19:26', 'Il est 19 h 26.', 'Votre boutique vient de fermer. Votre site, lui, reste ouvert.'], ['23:40', 'Il est 23 h 40.', 'Tout le quartier dort. Votre vitrine, elle, reste allumée.'], ['04:05', 'Il est 4 h 05.', 'Tout le quartier dort. Votre vitrine, elle, reste allumée.']]) {
    const p = await page({ q: '?heure=' + q, attente: 300 });
    const [a, b] = await p.evaluate(() => [document.querySelector('[data-heure]').textContent.replace(/ /g, ' '), document.querySelector('[data-suite]').textContent.replace(/ /g, ' ')]);
    ok(`[4] ?heure=${q}`, a === t && b === s.replace(/ /g, ' '), a + ' / ' + b); await fin(p, 'heure');
  }
  {
    const p = await page({ attente: 300 });
    const [a, lux] = await p.evaluate(() => [document.querySelector('[data-heure]').textContent, new Intl.DateTimeFormat('fr-FR', { timeZone: 'Europe/Luxembourg', hour: 'numeric', minute: '2-digit', hourCycle: 'h23' }).format(new Date())]);
    const [hh, mm] = lux.split(':');
    ok('[4] Heure réelle du Luxembourg', a === `Il est ${+hh} h ${mm}.`, a + ' vs ' + lux); await fin(p, 'heure réelle');
  }

  // 6 : ouvrir / fermer, clavier, Échap, focus, boucle
  {
    const p = await page();
    const ids = ['lenz', 'becker', 'minett', 'vinyl', 'forno', 'thill'];
    for (const id of ids) {
      await ouvrir(p, id);
      const o = await p.evaluate(id => { const c = document.querySelector('[data-calque]'); return !c.hidden && !!c.querySelector('.mq[data-mq="' + id + '"]') && document.querySelector('main').inert && c.getAttribute('role') === 'dialog' && c.getAttribute('aria-modal') === 'true'; }, id);
      await p.keyboard.press('Escape'); await p.waitForFunction(() => document.querySelector('[data-calque]').hidden, null, { timeout: 3000 }).catch(() => {}); await p.waitForTimeout(150);
      const f = await p.evaluate(id => document.querySelector('[data-calque]').hidden && document.activeElement === document.querySelector('.vt[data-vt="' + id + '"] .vt-cadre') && !!document.querySelector('.vt[data-vt="' + id + '"] .mq'), id);
      ok(`[6] ${id} : clic, Échap, focus rendu`, o && f);
      await p.focus('.vt[data-vt="' + id + '"] .vt-cadre'); await p.keyboard.press('Enter'); await p.waitForFunction(() => !document.querySelector('[data-calque]').hidden && !!document.querySelector('[data-calque-cadre] .mq'), null, { timeout: 4000 }).catch(() => {}); await p.waitForTimeout(300);
      const k = await p.evaluate(() => !document.querySelector('[data-calque]').hidden);
      await p.click('[data-sortir]'); await p.waitForTimeout(300);
      ok(`[6] ${id} : ouverture à la touche Entrée, bouton Sortir`, k && await p.evaluate(() => document.querySelector('[data-calque]').hidden));
    }
    await p.evaluate(() => document.querySelector('.vt[data-vt="becker"]').scrollIntoView({ block: 'center', behavior: 'instant' })); await p.waitForTimeout(300);
    await p.click('.vt[data-vt="becker"] .vt-cadre'); await p.keyboard.press('Escape'); await p.waitForTimeout(2500);
    ok('[6] Échap pendant la transition d\'ouverture : la boutique se referme', await p.evaluate(() => document.querySelector('[data-calque]').hidden && !document.documentElement.classList.contains('calque-ouvert')));
    await p.click('.vt[data-vt="lenz"] .vt-plaque [data-ouvrir]'); await p.waitForTimeout(600);
    await p.click('[data-prec]'); await p.waitForTimeout(200);
    const a = await p.evaluate(() => document.querySelector('[data-calque-cadre] .mq').getAttribute('data-mq'));
    await p.click('[data-suiv]'); await p.waitForTimeout(200);
    const b = await p.evaluate(() => document.querySelector('[data-calque-cadre] .mq').getAttribute('data-mq'));
    await p.keyboard.press('ArrowLeft'); await p.waitForTimeout(200);
    const c = await p.evaluate(() => document.querySelector('[data-calque-cadre] .mq').getAttribute('data-mq'));
    ok('[6] Précédent / suivant bouclent (bouton et flèches)', a === 'thill' && b === 'lenz' && c === 'thill', [a, b, c].join(' → '));
    const y0 = await p.evaluate(() => document.body.style.top);
    await p.keyboard.press('Escape'); await p.waitForTimeout(300);
    const y1 = await p.evaluate(() => Math.round(scrollY));
    ok('[6] Défilement bloqué puis position restaurée', y0 && Math.abs(-parseInt(y0) - y1) < 3, y0 + ' → ' + y1);
    // 7 : mode téléphone
    const sel = { lenz: '.l-liens', becker: '.b-liens', minett: '.m-onglets', vinyl: '.v-onglets', forno: '.p-liens', thill: '.j-liens' };
    for (const id of ids) {
      await ouvrir(p, id); await p.click('[data-mode="tel"]'); await p.waitForTimeout(300);
      const r = await p.evaluate(([id, s]) => { const m = document.querySelector('.telephone-ecran .mq[data-mq="' + id + '"]'); if (!m) return 'absente'; const e = m.querySelector(s), cs = getComputedStyle(e); return m.getBoundingClientRect().width + ' ' + (cs.display === 'none' || cs.order === '3'); }, [id, sel[id]]);
      ok(`[7] Mode Téléphone ${id} : 390 px et mise en page téléphone`, /^(390|\d+\.\d+) true$/.test(r) && await p.evaluate(() => document.querySelector('.telephone-ecran').clientWidth === 390), r);
      await p.click('[data-mode="ordi"]'); await p.keyboard.press('Escape'); await p.waitForTimeout(250);
    }
    await fin(p, 'calque');
  }

  // 8 : Minett et Vinyl (Vitrine Pro)
  {
    const p = await page();
    await ouvrir(p, 'minett');
    const pages = [];
    for (const o of ['brasserie', 'agenda', 'taproom', 'bieres']) { await p.click(`[data-calque] [data-onglet="${o}"]`); await p.waitForTimeout(800); pages.push(await p.evaluate(o => !document.querySelector(`[data-calque] [data-page="${o}"]`).hidden, o)); }
    ok('[8] Minett : quatre pages', pages.every(Boolean), pages.join(','));
    await p.click('[data-calque] [data-biere-btn="stout"]'); await p.waitForTimeout(300);
    const b = await p.evaluate(() => { const r = document.querySelector('[data-calque] .mq-minett'); return [r.dataset.biere, r.querySelector('[data-v="ibu"]').textContent, r.querySelector('.m-liquide').classList.contains('verse'), getComputedStyle(r.querySelector('.m-biere-fond')).fill]; });
    ok('[8] Minett : la bière choisie remplit le verre et met la fiche à jour', b[0] === 'stout' && b[1] === '40' && b[2], b.join(' / '));
    await p.click('[data-calque] [data-onglet="brasserie"]'); await p.waitForTimeout(2600);
    const cpt = await p.evaluate(() => [...document.querySelectorAll('[data-calque] [data-compte]')].map(e => e.textContent.replace(/\s/g, '')).join(','));
    ok('[8] Minett : les chiffres se comptent', cpt === '12000,4,21', cpt);
    await p.keyboard.press('Escape'); await p.waitForTimeout(200);
    await ouvrir(p, 'vinyl');
    const vp = [];
    for (const o of ['bacs', 'concerts', 'atelier', 'platine']) { await p.click(`[data-calque] [data-onglet="${o}"]`); await p.waitForTimeout(700); vp.push(await p.evaluate(o => !document.querySelector(`[data-calque] [data-page="${o}"]`).hidden, o)); }
    ok('[8] Vinyl : quatre pages', vp.every(Boolean), vp.join(','));
    const tourne = await p.evaluate(() => getComputedStyle(document.querySelector('[data-calque] .v-disque')).animationName);
    await p.click('[data-calque] [data-lecture]'); await p.waitForTimeout(200);
    const pause = await p.evaluate(() => [document.querySelector('[data-calque] .mq-vinyl').dataset.joue, getComputedStyle(document.querySelector('[data-calque] .v-disque')).animationPlayState]);
    await p.click('[data-calque] [data-suivant]'); await p.waitForTimeout(200);
    const piste = await p.evaluate(() => [document.querySelector('[data-calque] [data-titre]').textContent, document.querySelector('[data-calque] .mq-vinyl').dataset.joue]);
    ok('[8] Vinyl : le disque tourne, pause, morceau suivant', tourne === 'v-tourne' && pause.join() === 'non,paused' && piste[0] === 'Minuit à Esch' && piste[1] === 'oui', tourne + ' ' + pause + ' ' + piste);
    await p.click('[data-calque] [data-onglet="bacs"]'); await p.waitForTimeout(700);
    await p.click('[data-calque] .v-poch:nth-child(2) .v-carte'); await p.waitForTimeout(800);
    const flip = await p.evaluate(() => getComputedStyle(document.querySelector('[data-calque] .v-poch:nth-child(2) .v-carte')).transform);
    await p.click('[data-calque] [data-genre="jazz"]'); await p.waitForTimeout(300);
    const vis = await p.evaluate(() => [...document.querySelectorAll('[data-calque] .v-poch')].filter(l => getComputedStyle(l).display !== 'none').map(l => l.dataset.g));
    ok('[8] Vinyl : pochette retournée et tri par genre', flip !== 'none' && vis.length === 2 && vis.every(g => g === 'jazz'), flip + ' / ' + vis.join(','));
    await fin(p, 'minett vinyl');
  }
  // 9 : Forno Nero (Sur-mesure, quatre langues)
  {
    const p = await page();
    await ouvrir(p, 'forno');
    const F = '[data-calque] .mq-forno ';
    const txt = s => p.evaluate(s => document.querySelector(s).textContent.replace(/[\u00a0\u202f]/g, ' '), s);
    await p.click(F + '[data-commander]'); await p.waitForTimeout(150);
    const m1 = await txt(F + '[data-p-msg]');
    ok('[9] Forno : impossible de commander une pizza crue', m1.includes('Enfournez'), m1);
    await p.click(F + '[data-taille-btn="36"]');
    for (const k of ['mozza', 'salami', 'burrata', 'roquette']) await p.click(F + `[data-ing-btn="${k}"]`);
    await p.click(F + '[data-ing-btn="roquette"]');
    await p.waitForTimeout(300);
    const garn = await p.evaluate(F => [...document.querySelectorAll(F + '.p-ing.on')].map(g => g.dataset.ing).join(','), F);
    const tot = await txt(F + '[data-total]');
    ok('[9] Forno : ingrédients ajoutés et retirés, total exact', garn === 'mozza,salami,burrata' && tot === '20 €', garn + ' / ' + tot);
    await p.click(F + '[data-base-btn="creme"]'); await p.waitForTimeout(700);
    const sauce = await p.evaluate(F => getComputedStyle(document.querySelector(F + '.p-sauce')).fill, F);
    await p.click(F + '[data-enfourner]'); await p.waitForTimeout(400);
    const four = await p.evaluate(F => document.querySelector(F.trim()).dataset.etat, F);
    await p.waitForTimeout(3300);
    const cuit = await p.evaluate(F => document.querySelector(F.trim()).dataset.etat, F);
    ok('[9] Forno : base crème, cuisson au four puis pizza prête', sauce === 'rgb(243, 230, 200)' && four === 'four' && cuit === 'cuit', sauce + ' ' + four + ' → ' + cuit);
    await p.click(F + '[data-commander]'); await p.waitForTimeout(150);
    const m2 = await txt(F + '[data-p-msg]');
    await p.click(F + '[data-mode-btn="livraison"]');
    await p.click(F + '[data-creneau]'); await p.click(F + '[data-commander]'); await p.waitForTimeout(300);
    const conf = [await txt(F + '[data-commander]'), await txt(F + '[data-p-msg]'), await txt(F + '[data-total]')];
    ok('[9] Forno : créneau requis, livraison, commande confirmée', m2.includes('créneau') && conf[0].trim() === 'Commande confirmée' && conf[1].includes('livrée') && conf[2] === '23 €' && conf[1].includes('23 €'), conf.join(' | '));
    const FR = /\b(Votre|votre|Composez|Commander|Enfourner|Ingrédients|Taille|Créneau|emporter|Livraison|Jambon|Oignons|Poivrons|Roquette|Crème|mardi|dimanche|Pizzeria au feu|La carte|Les classiques|Appeler|Prête|livrée|Olives noires|Salami piquant)\b/;
    for (const l of ['de', 'en', 'pt']) {
      await p.click(F + `[data-langue="${l}"]`); await p.waitForTimeout(150);
      const t = await p.evaluate(F => { const r = document.querySelector(F.trim()); return r.innerText + ' ' + [...r.querySelectorAll('[aria-label]')].map(e => e.getAttribute('aria-label')).join(' '); }, F);
      const m = t.match(FR);
      ok(`[9] Forno en ${l.toUpperCase()} : aucun texte français`, !m, m ? 'trouvé : ' + m[0] : '');
    }
    await p.click(F + '[data-langue="fr"]');
    await fin(p, 'forno');
  }
  // 10 : Maison Thill (Sur-mesure)
  {
    const p = await page();
    await ouvrir(p, 'thill');
    const J = '[data-calque] .mq-thill ';
    const txt = s => p.evaluate(s => document.querySelector(s).textContent.replace(/[\u00a0\u202f]/g, ' '), s);
    const p0 = await txt(J + '[data-j-prix]');
    await p.click(J + '[data-metal-btn="blanc"]'); await p.click(J + '[data-pierre-btn="rubis"]'); await p.click(J + '[data-carat-btn="1"]');
    const p1 = await txt(J + '[data-j-prix]');
    await p.click(J + '[data-pierre-btn="aucune"]'); await p.waitForFunction(J => getComputedStyle(document.querySelector(J + '.j-pierre')).opacity === '0', J, { timeout: 3000 }).catch(() => {});
    const sans = await p.evaluate(J => [document.querySelector(J + '[data-carat-btn="1"]').disabled, getComputedStyle(document.querySelector(J + '.j-pierre')).opacity], J);
    const p2 = await txt(J + '[data-j-prix]');
    await p.click(J + '[data-pierre-btn="emeraude"]');
    await p.fill(J + '[data-gravure]', 'Léa et Tom');
    const grav = await p.evaluate(J => document.querySelector(J + '[data-gravure-svg]').textContent, J);
    const p3 = await txt(J + '[data-j-prix]');
    ok('[10] Thill : prix exacts selon métal, pierre, carats, gravure', p0 === '2 320 €' && p1 === '2 900 €' && p2 === '950 €' && sans[0] && sans[1] === '0' && p3 === (Math.round((950 + 1700 * 1.3 + 40) / 10) * 10).toLocaleString('fr-FR').replace(/\s/g, ' ') + ' €', [p0, p1, p2, p3].join(' / '));
    ok('[10] Thill : la gravure s\'inscrit dans l\'anneau', grav === 'Léa et Tom', grav);
    const sc = await p.locator(J + '[data-scene-bague]').boundingBox();
    const d0 = await p.evaluate(J => document.querySelector(J + '.j-face').getAttribute('d'), J);
    await p.mouse.move(sc.x + sc.width / 2, sc.y + sc.height / 2); await p.mouse.down(); await p.mouse.move(sc.x + sc.width / 2 + 120, sc.y + sc.height / 2, { steps: 6 }); await p.mouse.up();
    const d1 = await p.evaluate(J => document.querySelector(J + '.j-face').getAttribute('d'), J);
    ok('[10] Thill : la bague pivote au glisser', d0 !== d1, d0 + ' → ' + d1);
    await p.click(J + '[data-confirmer]'); await p.waitForTimeout(150);
    const m = await txt(J + '[data-j-msg]');
    await p.click(J + '[data-jour="0"]'); await p.click(J + '[data-heure="15:30"]'); await p.click(J + '[data-confirmer]'); await p.waitForTimeout(300);
    const r = [await txt(J + '[data-confirmer]'), await txt(J + '[data-j-recap]'), await p.evaluate(J => document.querySelector(J.trim()).classList.contains('reserve'), J)];
    ok('[10] Thill : rendez-vous incomplet signalé, puis confirmé avec récapitulatif', m.includes('le jour et l’heure') && r[0] === 'Rendez-vous confirmé' && r[1].includes('15 h 30') && r[1].includes('émeraude de 1 ct') && r[1].includes('« Léa et Tom »') && r[2], m + ' | ' + r[1]);
    await fin(p, 'thill');
  }
  // 11 : configurateur
  {
    const p = await page();
    await p.evaluate(() => document.querySelector('#vitrine').scrollIntoView({ behavior: 'instant' }));
    await p.fill('[data-conf] [name="nom"]', 'Garage Müller & Fils');
    await p.selectOption('[data-conf] [name="metier"]', 'garage');
    await p.fill('[data-conf] [name="ville"]', 'Differdange');
    await p.waitForTimeout(2600);
    const r = await p.evaluate(() => {
      const cam = document.querySelector('.mq-cam'), q = s => document.querySelector(s);
      return {
        neon: q('[data-conf-neon]').getAttribute('aria-label'), allumees: [...q('[data-conf-neon] .neon').children].every(s => s.classList.contains('on') && s.getAttribute('aria-hidden') === 'true'),
        lettres: q('[data-conf-neon] .neon').children.length, fond: cam.style.getPropertyValue('--c-fond'), titre: q('[data-cam-titre]').textContent, p0: q('[data-cam-p="0"]').textContent,
        ill: !q('[data-ill="garage"]').hasAttribute('hidden') && q('[data-ill="boulangerie"]').hasAttribute('hidden'),
        rt: q('[data-r-titre]').textContent.replace(/ /g, ' '), url: q('[data-r-url]').textContent, h: q('[data-r-h]').textContent, mail: q('[data-conf-mail]').getAttribute('href')
      };
    });
    ok('[11] Enseigne néon au nom tapé, lettres allumées, aria', r.neon.includes('Garage Müller & Fils') && r.allumees && r.lettres === 20, r.neon);
    ok('[11] Vitrine caméléon : palette, titre, prestations, illustration', r.fond === '#121416' && r.titre === 'Votre voiture entre de bonnes mains.' && r.p0 === 'Entretien toutes marques' && r.ill, r.fond + ' / ' + r.titre);
    ok('[11] Aperçu de recherche et slug', r.rt === 'Ce que verra quelqu’un qui cherche un garage à Differdange' && r.url === 'garage-muller-fils.lu' && r.h === 'Garage Müller & Fils, garage à Differdange', r.url + ' / ' + r.rt);
    const dec = decodeURIComponent(r.mail.split('body=')[1]), suj = decodeURIComponent(r.mail.split('subject=')[1].split('&')[0]);
    ok('[11] mailto', r.mail.startsWith('mailto:studio.marcus.web@gmail.com?subject=') && suj.replace(/ /g, ' ') === 'Ma vitrine : Garage Müller & Fils' && dec.includes('je suis Garage Müller & Fils, garage à Differdange'), suj);
    const sl = await p.evaluate(() => [SM.slug('Café Élégance & Co'), SM.slug('--Chez  Amado--'), SM.slug('Ça coûte très très très très cher chez nous')]);
    ok('[11] Règles du slug', sl[0] === 'cafe-elegance-co' && sl[1] === 'chez-amado' && sl[2].length <= 30 && !sl[2].endsWith('-'), sl.join(' | '));
    await p.fill('[data-conf] [name="nom"]', '<img src=x onerror=alert(1)>');
    await p.waitForTimeout(1500);
    const x = await p.evaluate(() => ({ imgs: document.querySelectorAll('.conf-rendu img, .mq-cam img').length, t: document.querySelector('[data-cam-nom]').textContent, n: document.querySelector('[data-r-nom]').textContent }));
    ok('[11] Saisie HTML affichée en texte brut', x.imgs === 0 && x.t === '<img src=x onerror=alert(1)>'.slice(0, 28) && !p._errs.some(e => e.startsWith('dialog')), x.t);
    await fin(p, 'configurateur');
  }

  // 12 : liens personnalisés
  {
    let p = await page({ q: '?nom=Chez%20Amado&metier=restaurant&ville=Differdange', attente: 2400 });
    const r = await p.evaluate(() => ({ s: document.querySelector('[data-suite]').textContent, b: document.querySelector('[data-bouton-principal]').textContent, nom: document.querySelector('[name="nom"]').value, met: document.querySelector('[name="metier"]').value, v: document.querySelector('[name="ville"]').value, neon: document.querySelector('[data-conf-neon]').getAttribute('aria-label'), on: document.querySelectorAll('[data-conf-neon] .neon span.on').length }));
    ok('[12] ?nom=&metier=&ville= : hero et configurateur', r.s === 'Chez Amado, votre vitrine est allumée plus bas.' && r.b === 'Voir la vitrine de Chez Amado' && r.nom === 'Chez Amado' && r.met === 'restaurant' && r.v === 'Differdange' && r.neon.includes('Chez Amado') && r.on === 10, JSON.stringify(r));
    await fin(p, 'prospect 1');
    p = await page({ q: '?vitrine=forno&nom=Chez%20Amado', attente: 2600 });
    const v = await p.evaluate(() => ({ ouvert: !document.querySelector('[data-calque]').hidden, mq: document.querySelector('[data-calque-cadre] .mq') && document.querySelector('[data-calque-cadre] .mq').dataset.mq, nom: document.querySelector('[data-calque-nom]').textContent, men: document.querySelector('[data-calque-mention]').textContent, logo: document.querySelector('.mq-forno [data-nom-commerce]').textContent, autres: document.querySelector('.mq-lenz [data-nom-commerce]').textContent }));
    ok('[12] ?vitrine=forno&nom= : Forno Nero à ce nom', v.ouvert && v.mq === 'forno' && v.nom.startsWith('Chez Amado') && v.men === 'Démonstration préparée pour Chez Amado' && v.logo === 'Chez Amado' && v.autres === 'Chocolaterie Lenz', JSON.stringify(v));
    await fin(p, 'prospect 2');
    p = await page({ q: '?nom=%3Cscript%3Ealert(1)%3C%2Fscript%3E&metier=pirate&vitrine=inconnue&ville=' + 'x'.repeat(40) + '&heure=99:99', attente: 2400 });
    const w = await p.evaluate(() => ({ s: document.querySelector('[data-suite]').textContent, c: document.querySelector('[data-calque]').hidden, n: document.querySelector('[name="nom"]').value, v: document.querySelector('[name="ville"]').value }));
    ok('[12] Valeurs invalides ignorées sans erreur', !w.s.includes('script') && w.c && w.n === '' && w.v === 'Esch-sur-Alzette' && p._errs.length === 0, JSON.stringify(w) + p._errs.join('|'));
    await fin(p, 'prospect invalide');
  }

  // 13 : avant / après
  {
    const p = await page({ touch: true });
    await p.evaluate(() => document.querySelector('[data-aa]').scrollIntoView({ block: 'center', behavior: 'instant' }));
    await p.waitForTimeout(400);
    const b = await p.locator('[data-aa-range]').boundingBox();
    await p.mouse.move(b.x + b.width * .5, b.y + b.height / 2); await p.mouse.down(); await p.mouse.move(b.x + b.width * .2, b.y + b.height / 2, { steps: 6 }); await p.mouse.up();
    const m = await p.evaluate(() => parseFloat(getComputedStyle(document.querySelector('[data-aa-scene]')).getPropertyValue('--p')));
    await p.touchscreen.tap(b.x + b.width * .8, b.y + b.height / 2); await p.waitForTimeout(100);
    const t = await p.evaluate(() => +document.querySelector('[data-aa-range]').value);
    await p.focus('[data-aa-range]'); const v0 = await p.evaluate(() => +document.querySelector('[data-aa-range]').value);
    await p.keyboard.press('ArrowLeft'); await p.keyboard.press('ArrowLeft');
    const k = await p.evaluate(() => [+document.querySelector('[data-aa-range]').value, getComputedStyle(document.querySelector('[data-aa-scene]')).getPropertyValue('--p').trim(), getComputedStyle(document.querySelector('.aa-apres')).clipPath]);
    ok('[13] Avant/après : souris', m > 15 && m < 25, m);
    ok('[13] Avant/après : doigt', t > 70 && t < 90, t);
    ok('[13] Avant/après : clavier et clip-path', k[0] === v0 - 2 && k[1] === (v0 - 2) + '%' && k[2].includes('inset'), k.join(' / '));
    const clone = await p.evaluate(() => { const c = document.querySelector('.aa-apres .mq'); return c && c.querySelectorAll('[id]').length === 0 && !c.id && document.querySelectorAll('.mq[data-mq="lenz"]').length === 1; });
    const ids = await p.evaluate(() => { const a = [...document.querySelectorAll('[id]')].map(e => e.id); return a.length - new Set(a).size; });
    ok('[13] Clone de Lenz sans id, aucun id en double', clone && ids === 0, 'doublons : ' + ids);
    await fin(p, 'avant après');
  }

  // 14 : accordéon
  {
    const p = await page();
    await p.evaluate(() => document.querySelector('[data-faq]').scrollIntoView({ behavior: 'instant' }));
    const b = p.locator('.faq-b').first();
    await b.click(); await p.waitForTimeout(400);
    const o = await p.evaluate(() => [document.querySelector('.faq-b').getAttribute('aria-expanded'), document.querySelector('.faq-r').getBoundingClientRect().height]);
    await b.click(); await p.waitForTimeout(400);
    const f = await p.evaluate(() => [document.querySelector('.faq-b').getAttribute('aria-expanded'), document.querySelector('.faq-r').getBoundingClientRect().height]);
    ok('[14] Accordéon : ouverture, fermeture, aria-expanded', o[0] === 'true' && o[1] > 20 && f[0] === 'false' && f[1] < 1, JSON.stringify([o, f]));
    await fin(p, 'faq');
  }

  // 15 : mouvement réduit
  {
    const p = await page({ reduit: true, attente: 300 });
    const intro = await p.evaluate(() => !document.querySelector('.rideau'));
    await p.evaluate(async () => { for (let y = 0; y < document.documentElement.scrollHeight; y += 500) { scrollTo({ top: y, behavior: 'instant' }); await new Promise(r => setTimeout(r, 50)); } });
    await p.waitForTimeout(300);
    const inf = await p.evaluate(() => document.getAnimations().filter(a => a.playState === 'running' && a.effect && a.effect.getComputedTiming().iterations === Infinity).map(a => a.animationName || 'x'));
    const caches = await p.evaluate(() => [...document.querySelectorAll('.vt .mq .ch, .vt .mq .m-page:not([hidden]) .m-c, .vt .mq .v-page:not([hidden]) .v-c')].filter(e => parseFloat(getComputedStyle(e).opacity) < 0.99).length);
    ok('[15] Mouvement réduit : pas d\'intro', intro);
    ok('[15] Mouvement réduit : aucune animation continue', inf.length === 0, inf.join(','));
    ok('[15] Mouvement réduit : tout visible', caches === 0, caches + ' éléments masqués');
    await ouvrir(p, 'forno');
    await p.click('[data-calque] [data-ing-btn="olives"]'); await p.click('[data-calque] [data-enfourner]'); await p.waitForTimeout(200);
    const t = await p.evaluate(() => [document.querySelector('[data-calque] .mq-forno').dataset.etat, document.querySelectorAll('[data-calque] .p-ing.on').length].join());
    await p.keyboard.press('Escape'); await ouvrir(p, 'thill');
    await p.click('[data-calque] [data-metal-btn="jaune"]'); const n2 = await p.evaluate(() => document.querySelector('[data-calque] .mq-thill').dataset.metal);
    ok('[15] Mouvement réduit : outils utilisables', t === 'cuit,1' && n2 === 'jaune', t + ' ' + n2);
    await fin(p, 'réduit');
  }

  // 16 : impression
  {
    const p = await page();
    await p.emulateMedia({ media: 'print' });
    const r = await p.evaluate(() => ({ bg: getComputedStyle(document.body).backgroundColor, col: getComputedStyle(document.querySelector('.titre')).color, calque: getComputedStyle(document.querySelector('.calque')).display, halo: getComputedStyle(document.querySelector('.halo')).display, faq: document.querySelector('.faq-r').getBoundingClientRect().height, anim: document.getAnimations().filter(a => a.playState === 'running').length, mq: [...document.querySelectorAll('.vt .mq .ch')].filter(e => getComputedStyle(e).opacity !== '1').length }));
    ok('[16] Impression : fond blanc, texte sombre', r.bg === 'rgb(255, 255, 255)' && /rgb\(2[0-9], 2[0-9], 1[0-9]\)/.test(r.col), r.bg + ' ' + r.col);
    ok('[16] Impression : pas de calque, pas d\'animation, contenu visible', r.calque === 'none' && r.halo === 'none' && r.faq > 10 && r.anim === 0 && r.mq === 0, JSON.stringify(r));
    if (MOTEUR === chromium) await p.pdf({ path: require('path').join(require('os').tmpdir(), 'impression.pdf'), format: 'A4', printBackground: true });
    await fin(p, 'impression');
  }

  // 17 : sans JavaScript
  {
    const p = await page({ js: false, attente: 1500 });
    const r = await p.evaluate(() => {
      const vis = e => e && getComputedStyle(e).display !== 'none' && e.getBoundingClientRect().height > 0;
      return {
        js: document.documentElement.classList.contains('js'), titre: document.querySelector('[data-heure]').textContent,
        boutons: [...document.querySelectorAll('.needs-js')].filter(vis).length, mqs: [...document.querySelectorAll('.vt .vt-ecran')].map(e => Math.round(e.getBoundingClientRect().height)),
        contact: vis(document.querySelector('.contact-mail')) && vis(document.querySelector('[data-mail-contact]')), h: document.documentElement.scrollWidth - innerWidth,
        rideau: document.querySelector('.rideau') ? getComputedStyle(document.querySelector('.rideau')).transform : 'absent', faq: document.querySelector('.faq-r').getBoundingClientRect().height,
        ch: [...document.querySelectorAll('.mq .ch')].filter(e => getComputedStyle(e).opacity !== '1').length
      };
    });
    ok('[17] Sans JS : lisible, maquettes visibles et coupées à 560 px, contact visible, aucun bouton inutile', !r.js && r.titre === 'Vos clients vous cherchent.' && r.boutons === 0 && r.mqs.every(h => h > 200 && h <= 560) && r.contact && r.h <= 0 && r.faq > 10 && r.ch === 0, JSON.stringify(r));
    await p.waitForTimeout(1000);
    ok('[17] Sans JS : le rideau se lève seul', await p.evaluate(() => getComputedStyle(document.querySelector('.rideau')).visibility === 'hidden'));
    await fin(p, 'sans js');
  }

  // sans script, sur téléphone : on entre dans chaque boutique par le lien
  for (const id of ['lenz', 'becker', 'minett', 'vinyl', 'forno', 'thill']) {
    const p = await page({ js: false, w: 390, h: 844, attente: 300 });
    await p.evaluate(id => document.querySelector('.vt[data-vt="' + id + '"]').scrollIntoView({ block: 'center' }), id);
    await p.click('.vt[data-vt="' + id + '"] .vt-plaque [data-ouvrir]'); await p.waitForTimeout(300);
    const r = await p.evaluate(id => { const e = document.querySelector('.vt[data-vt="' + id + '"] .vt-ecran'), cs = getComputedStyle(e), m = e.querySelector('.mq'), rc = e.getBoundingClientRect(); return { pos: cs.position, w: Math.round(rc.width), haut: e.scrollHeight > e.clientHeight + 200, pages: m.querySelectorAll('[data-page]:not([hidden])').length, total: m.querySelectorAll('[data-page]').length, sortir: getComputedStyle(document.querySelector('.vt[data-vt="' + id + '"] .vt-sortir')).display }; }, id);
    const avant = await p.evaluate(id => document.querySelector('.vt[data-vt="' + id + '"] .vt-ecran').scrollTop, id);
    await p.mouse.move(195, 500); await p.mouse.wheel(0, 900); await p.waitForTimeout(300);
    const apres = await p.evaluate(id => document.querySelector('.vt[data-vt="' + id + '"] .vt-ecran').scrollTop, id);
    await p.click('.vt[data-vt="' + id + '"] .vt-sortir a'); await p.waitForTimeout(200);
    const ferme = await p.evaluate(id => getComputedStyle(document.querySelector('.vt[data-vt="' + id + '"] .vt-ecran')).position !== 'fixed', id);
    ok(`[client] Sans JS sur téléphone : ${id} s'ouvre en plein écran, défile, toutes ses pages, Sortir`, r.pos === 'fixed' && r.w === 390 && r.haut && apres > avant && r.pages === r.total && r.sortir === 'flex' && ferme, JSON.stringify(r) + ' défilement ' + avant + '→' + apres);
    await fin(p, 'sans js boutique');
  }

  // 18 : sans View Transitions
  {
    const p = await page({ init: () => { delete Document.prototype.startViewTransition; } });
    const sans = await p.evaluate(() => typeof document.startViewTransition);
    await ouvrir(p, 'vinyl');
    const o = await p.evaluate(() => !document.querySelector('[data-calque]').hidden);
    await p.keyboard.press('Escape'); await p.waitForTimeout(300);
    ok('[18] Sans startViewTransition : repli sans erreur', sans === 'undefined' && o && p._errs.length === 0, p._errs.join('|'));
    await fin(p, 'sans vt');
    const q = await page();
    ok('[18] Avec View Transitions : API présente', await q.evaluate(() => typeof document.startViewTransition === 'function'));
    await ouvrir(q, 'vinyl'); await q.keyboard.press('Escape'); await fin(q, 'avec vt');
  }

  // 19 : pause hors écran
  {
    const p = await page();
    await p.evaluate(() => scrollTo({ top: 0, behavior: 'instant' })); await p.waitForTimeout(400);
    const r = await p.evaluate(() => { const m = document.querySelector('.mq[data-mq="vinyl"]'); return [m.dataset.actif, getComputedStyle(m.querySelector('.v-disque')).animationPlayState, getComputedStyle(document.querySelector('.mq-minett .m-bulles circle')).animationPlayState]; });
    await p.evaluate(() => document.querySelector('.vt[data-vt="vinyl"]').scrollIntoView({ block: 'center', behavior: 'instant' })); await p.waitForTimeout(800);
    const s = await p.evaluate(() => { const m = document.querySelector('.mq[data-mq="vinyl"]'); return [m.dataset.actif, getComputedStyle(m.querySelector('.v-disque')).animationPlayState]; });
    ok('[19] Maquette hors écran en pause, reprise à l\'écran', r.join() === 'false,paused,paused' && s.join() === 'true,running', r.join() + ' / ' + s.join());
    await fin(p, 'pause');
  }

  // 20 : couleurs
  {
    const src = fs.readFileSync(FILE, 'utf8').replace(/base64,[A-Za-z0-9+/=]+/g, '');
    const bleus = [];
    const hsl = (r, g, b) => { r /= 255; g /= 255; b /= 255; const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2; let h = 0, s = 0; if (mx !== mn) { const d = mx - mn; s = l > .5 ? d / (2 - mx - mn) : d / (mx + mn); h = mx === r ? ((g - b) / d + (g < b ? 6 : 0)) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h *= 60; } return [h, s * 100]; };
    const test = (c, r, g, b) => { const [h, s] = hsl(r, g, b); if (h >= 190 && h <= 250 && s > 15) bleus.push(c); };
    for (const m of src.matchAll(/#([0-9a-fA-F]{6}|[0-9a-fA-F]{3})\b/g)) { let x = m[1]; if (x.length === 3) x = x.split('').map(c => c + c).join(''); test(m[0], parseInt(x.slice(0, 2), 16), parseInt(x.slice(2, 4), 16), parseInt(x.slice(4, 6), 16)); }
    for (const m of src.matchAll(/%23([0-9a-fA-F]{6}|[0-9a-fA-F]{3})\b/g)) { let x = m[1]; if (x.length === 3) x = x.split('').map(c => c + c).join(''); test(m[0], parseInt(x.slice(0, 2), 16), parseInt(x.slice(2, 4), 16), parseInt(x.slice(4, 6), 16)); }
    for (const m of src.matchAll(/rgba?\(\s*(\d+)[ ,]+(\d+)[ ,]+(\d+)/g)) test(m[0], +m[1], +m[2], +m[3]);
    for (const m of src.matchAll(/hsla?\(\s*([\d.]+)(?:deg)?[ ,]+([\d.]+)%/g)) { const h = +m[1], s = +m[2]; if (h >= 190 && h <= 250 && s > 15) bleus.push(m[0]); }
    const noms = src.match(/:\s*(blue|navy|teal|cyan|aqua|steelblue|skyblue|royalblue|dodgerblue|cornflowerblue|lightblue|deepskyblue|midnightblue|slateblue|cadetblue|powderblue|lightsteelblue|darkblue|mediumblue)\b/gi) || [];
    ok('[20] Aucune teinte bleue dans le fichier', bleus.length === 0 && noms.length === 0, [...new Set(bleus.concat(noms))].slice(0, 12).join(' '));
    // couleurs calculées réellement rendues
    const p = await page();
    const vus = await p.evaluate(() => {
      const out = new Set(); const props = ['color', 'backgroundColor', 'borderTopColor', 'fill', 'stroke', 'outlineColor'];
      for (const e of document.querySelectorAll('*')) { const cs = getComputedStyle(e); for (const k of props) { const v = cs[k]; if (v && v.startsWith('rgb')) out.add(v); } }
      return [...out];
    });
    const bl2 = []; for (const v of vus) { const m = v.match(/(\d+(?:\.\d+)?)/g).map(Number); const a = m.length > 3 ? m[3] : 1; if (a === 0) continue; const [h, s] = hsl(m[0], m[1], m[2]); if (h >= 190 && h <= 250 && s > 15) bl2.push(v); }
    ok('[20] Aucune teinte bleue dans les couleurs calculées', bl2.length === 0, bl2.join(' '));
    await fin(p, 'couleurs');
  }

  // tactile : iPad et iPhone émulés
  for (const dev of ['iPad Pro 11', 'iPad Pro 11 landscape', 'iPhone 13']) {
    const ctx = await browser.newContext({ ...require('playwright').devices[dev] });
    const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.goto(URL); await p.waitForTimeout(2000);
    await p.evaluate(() => document.querySelector('.vt[data-vt="forno"]').scrollIntoView({ block: 'center', behavior: 'instant' })); await p.waitForTimeout(300);
    await p.locator('.vt[data-vt="forno"] .vt-cadre').tap(); await p.waitForTimeout(900);
    const c = p.locator('[data-calque] [data-ing-btn="champi"]'); await c.scrollIntoViewIfNeeded(); await c.tap(); await p.waitForTimeout(200);
    const e = p.locator('[data-calque] [data-enfourner]'); await e.scrollIntoViewIfNeeded(); await e.tap(); await p.waitForTimeout(3600);
    const etat = await p.evaluate(() => [document.querySelector('[data-calque] [data-ing-btn="champi"]').getAttribute('aria-pressed'), document.querySelector('[data-calque] .mq-forno').dataset.etat].join());
    await p.locator('[data-suiv]').tap(); await p.waitForTimeout(500);
    const sc = p.locator('[data-calque] [data-scene-bague]'); await sc.scrollIntoViewIfNeeded(); const box = await sc.boundingBox();
    const d0 = await p.evaluate(() => document.querySelector('[data-calque] .j-face').getAttribute('d'));
    const y = box.y + box.height / 2;
    if (MOTEUR === chromium) {
      const cdp = await ctx.newCDPSession(p);
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: box.x + 60, y }] });
      for (let i = 1; i <= 8; i++) await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: box.x + 60 + i * 18, y }] });
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    } else {
      await p.evaluate(([x, y]) => { const sc = document.querySelector('[data-calque] [data-scene-bague]'); const ev = (t, dx) => sc.dispatchEvent(new PointerEvent(t, { bubbles: true, pointerId: 7, pointerType: 'touch', clientX: x + dx, clientY: y })); ev('pointerdown', 0); for (let i = 1; i <= 8; i++) ev('pointermove', i * 18); ev('pointerup', 144); }, [box.x + 60, y]);
    }
    await p.waitForTimeout(900);
    const d1 = await p.evaluate(() => document.querySelector('[data-calque] .j-face').getAttribute('d'));
    await p.locator('[data-sortir]').tap(); await p.waitForTimeout(300);
    ok(`[tactile] ${dev} : pizza garnie et cuite au toucher, bague qui pivote au doigt`, etat === 'true,cuit' && d0 !== d1 && await p.evaluate(() => document.querySelector('[data-calque]').hidden) && !errs.length, etat + ' / ' + (d0 !== d1));
    await ctx.close();
  }

  // retours du client
  for (const js of [true, false]) for (const w of [320, 390, 834, 1440]) {
    const p = await page({ w, h: 800, js, q: '?heure=23:58', attente: 400 });
    const r = await p.evaluate(() => { const e = document.querySelector('.hero-heure'); const rg = document.createRange(); rg.selectNodeContents(e); return rg.getBoundingClientRect().right <= innerWidth - parseFloat(getComputedStyle(document.querySelector('.hero')).paddingRight) + 1; });
    ok(`[client] Titre du hero entier à ${w}px ${js ? 'avec' : 'sans'} JS`, r); await fin(p, 'titre');
  }
  {
    const p = await page({ js: false, attente: 300 });
    const n = await p.evaluate(() => [document.querySelector('.mq-thill .j-face').getAttribute('d').length > 10, document.querySelectorAll('.mq-minett [data-page]:not([hidden])').length, document.querySelectorAll('.mq-vinyl [data-page]:not([hidden])').length]);
    ok('[client] Sans JS : bague dessinée, toutes les pages des maquettes Pro visibles', n.join() === 'true,4,4', n.join()); await fin(p, 'maquettes sans js');
    const q = await page({ attente: 300 });
    const et = await q.evaluate(() => document.querySelectorAll('.etape')[2].textContent);
    ok('[client] Méthode : plus de « lien privé »', !/lien privé/.test(await q.evaluate(() => document.body.textContent)) && et.includes('soumets'), et);
    // visites automatiques
    await q.evaluate(() => document.querySelector('.vt[data-vt="minett"]').scrollIntoView({ block: 'center', behavior: 'instant' }));
    const pages = new Set();
    for (let i = 0; i < 28; i++) { await q.waitForTimeout(600); pages.add(await q.evaluate(() => [...document.querySelectorAll('.mq-minett [data-page]')].find(p => !p.hidden).dataset.page)); }
    ok('[client] La vitrine Minett fait défiler ses pages seule', pages.size >= 3, [...pages].join(','));
    await q.evaluate(() => document.querySelector('.vt[data-vt="lenz"]').scrollIntoView({ block: 'center', behavior: 'instant' }));
    let pans = new Set(); for (let i = 0; i < 20; i++) { await q.waitForTimeout(600); pans.add(await q.evaluate(() => document.querySelector('.mq-lenz').style.getPropertyValue('--pan') + '|' + document.querySelector('.mq-lenz').dataset.couche)); }
    ok('[client] La vitrine Lenz explore son bonbon et fait défiler sa page seule', pans.size >= 4, [...pans].join(','));
    await q.evaluate(() => document.querySelector('.vt[data-vt="forno"]').scrollIntoView({ block: 'center', behavior: 'instant' }));
    let tg = new Set(); for (let i = 0; i < 18; i++) { await q.waitForTimeout(600); tg.add(await q.evaluate(() => document.querySelectorAll('.mq-forno .p-ing.on').length + document.querySelector('.mq-forno').dataset.etat)); }
    await q.click('.vt[data-vt="forno"] .vt-cadre'); await q.waitForTimeout(700);
    const apres = await q.evaluate(() => [document.querySelectorAll('[data-calque] .p-ing.on').length, document.querySelector('[data-calque] .mq-forno').dataset.etat, document.querySelector('[data-calque] .mq-forno').style.getPropertyValue('--pan')]);
    ok('[client] Forno : la pizza se compose seule, puis se remet à zéro à l\'ouverture', tg.size >= 3 && apres.join() === '0,cru,0px', [...tg].join(',') + ' → ' + apres.join(' '));
    await fin(q, 'visites');
    const rm = await page({ reduit: true });
    await rm.evaluate(() => document.querySelector('.vt[data-vt="minett"]').scrollIntoView({ block: 'center', behavior: 'instant' })); await rm.waitForTimeout(7000);
    ok('[client] Pas de visite automatique en mouvement réduit', await rm.evaluate(() => [...document.querySelectorAll('.mq-minett [data-page]')].find(p => !p.hidden).dataset.page === 'bieres'));
    await fin(rm, 'visites réduit');
  }

  // devis en dix secondes, prix du Pro
  {
    const p = await page();
    await p.evaluate(() => document.querySelector('#devis').scrollIntoView({ behavior: 'instant' }));
    const lire = () => p.evaluate(() => [document.querySelector('[data-devis-formule]').textContent, document.querySelector('[data-devis-amp]').getAttribute('aria-label')]);
    const r0 = await lire();
    await p.click('[data-besoin="pages"]'); await p.waitForTimeout(800);
    const r1 = await lire(); const px1 = await p.evaluate(() => document.querySelector('[data-devis-prix]').textContent.replace(/\s/g, ' '));
    await p.click('[data-besoin="resa"]'); await p.click('[data-besoin="maintenance"]'); await p.waitForTimeout(800);
    const r2 = await lire(); const px2 = await p.evaluate(() => [document.querySelector('[data-devis-prix]').textContent.replace(/\s/g, ' '), document.querySelector('[data-devis-maint]').textContent.replace(/\s/g, ' '), document.querySelector('[data-devis-ex]').dataset.ouvrir]);
    await p.click('[data-besoin="langues2"]'); await p.click('[data-besoin="langues4"]');
    const excl = await p.evaluate(() => [document.querySelector('[data-besoin="langues2"]').getAttribute('aria-pressed'), document.querySelector('[data-besoin="langues4"]').getAttribute('aria-pressed')].join());
    const mail = await p.evaluate(() => decodeURIComponent(document.querySelector('[data-devis-mail]').getAttribute('href')).replace(/[\u00a0\u202f]/g, ' '));
    ok('[devis] Formule, ampoules et prix suivent les besoins', r0[0] === 'Vitrine' && r1[0] === 'Vitrine Pro' && px1 === '549 €' && r2[0] === 'Sur-mesure' && px2[0] === '599 €' && px2[1] === '+ 19 € par mois' && r2[1] === 'Niveau 3 sur 3' && px2[2] === 'forno', [r0, r1, px1, r2, px2].join(' | '));
    ok('[devis] Deux langues et quatre langues s\'excluent, mailto complet', excl === 'false,true' && mail.includes('Formule proposée : Sur-mesure') && mail.includes('Réservations ou rendez-vous'), excl);
    await p.click('[data-devis-ex]'); await p.waitForTimeout(800);
    ok('[devis] L\'exemple ouvre la boutique correspondante', await p.evaluate(() => !document.querySelector('[data-calque]').hidden && document.querySelector('[data-calque-cadre] .mq').dataset.mq === 'forno'));
    const prix = await p.evaluate(() => [...document.querySelectorAll('.tarif-prix, .plaque-prix')].map(e => e.textContent.replace(/\s/g, ' ')));
    ok('[prix] Vitrine Pro à 549 €, partout', prix.filter(x => x === '549 €').length === 2 && !prix.includes('449 €'), prix.join(','));
    await fin(p, 'devis');
  }

  // 21 : poids
  const ko = fs.statSync(FILE).size / 1024;
  ok('[21] Poids ≤ 900 Ko', ko <= 900, ko.toFixed(0) + ' Ko');

  // 1 : console et réseau (sur tous les tests)
  ok('[1] Zéro erreur ou avertissement dans la console', erreursGlobales.length === 0, erreursGlobales.join(' || ').slice(0, 800));
  ok('[1] Zéro requête réseau externe', externes.length === 0, externes.slice(0, 5).join(' '));

  // typographie
  {
    const html = fs.readFileSync(FILE, 'utf8');
    const p = await page({ js: false, attente: 300 });
    const t = await p.evaluate(() => document.body.innerText);
    const fautes = [];
    for (const m of t.matchAll(/[^\s  ]( )([;:!?»])/g)) fautes.push('espace avant ' + m[2] + ' : ' + t.slice(Math.max(0, m.index - 20), m.index + 3));
    for (const m of t.matchAll(/(\d) €/g)) fautes.push('€ : ' + t.slice(m.index - 5, m.index + 4));
    if (/'/.test(t)) fautes.push('apostrophe droite : ' + t.slice(t.indexOf("'") - 20, t.indexOf("'") + 5));
    if (/lorem|Bienvenue sur/i.test(t)) fautes.push('texte interdit');
    if (/\+352|href="tel:/i.test(html)) fautes.push('numéro de téléphone');
    ok('[règle 9] Typographie française (texte sans JS)', fautes.length === 0, fautes.slice(0, 5).join(' | '));
    await fin(p, 'typo');
    const q = await page({ q: '?heure=15:47' });
    await q.evaluate(()=>SM.ouvrir('thill'));await q.waitForTimeout(800);await q.evaluate(()=>document.querySelector('[data-calque] [data-jour="0"]').click());await q.evaluate(()=>document.querySelector('[data-calque] [data-heure="10:00"]').click());await q.evaluate(()=>document.querySelector('[data-calque] [data-confirmer]').click());
    const t2 = await q.evaluate(() => document.body.innerText + document.querySelector('[data-calque]').innerText);
    const f2 = [];
    for (const m of t2.matchAll(/[^\s\u00a0\u202f]( )([;:!?»])/g)) f2.push(t2.slice(Math.max(0, m.index - 20), m.index + 3));
    for (const m of t2.matchAll(/(\d) €/g)) f2.push(t2.slice(m.index - 5, m.index + 4));
    if (/'/.test(t2)) f2.push('apostrophe : ' + t2.slice(t2.indexOf("'") - 20, t2.indexOf("'") + 5));
    ok('[règle 9] Typographie française (texte avec JS)', f2.length === 0, f2.slice(0, 5).join(' | '));
    await fin(q, 'typo js');
  }

  await browser.close();
  const e = res.filter(r => !r[1]);
  console.log(`\n${res.length - e.length}/${res.length} tests réussis`);
  fs.writeFileSync(require('path').join(require('os').tmpdir(), 'resultats.json'), JSON.stringify(res, null, 1));
  process.exit(e.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });

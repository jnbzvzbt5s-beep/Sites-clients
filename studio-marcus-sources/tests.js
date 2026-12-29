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
// PART=0/4 : ne joue qu'un quart des blocs ; FILE=dossier : partage les blocs entre plusieurs processus (dev/tests.sh) ; BLOC=mot : un seul bloc
const [PI, PN] = (process.env.PART || '0/1').split('/').map(Number); let rang = 0;
async function bloc(nom, fn) {
  const r = rang++;
  if (process.env.FILE) { try { fs.mkdirSync(process.env.FILE + '/' + r); } catch (e) { return; } } // file d'attente partagée : le premier processus libre prend le bloc
  else if (process.env.BLOC ? nom.toLowerCase().indexOf(process.env.BLOC.toLowerCase()) < 0 : r % PN !== PI) return;
  const t = Date.now();
  try { await fn(); } catch (e) { ok('Bloc « ' + nom + ' » joué jusqu’au bout', false, String(e.message).replace(/\s+/g, ' ').slice(0, 420)); }
  if (process.env.TEMPS) console.log('       ' + ((Date.now() - t) / 1000).toFixed(1) + ' s  ' + nom);
}
async function page(opt = {}) {
  const ctx = await browser.newContext({ viewport: { width: opt.w || 1440, height: opt.h || 900 }, reducedMotion: opt.reduit ? 'reduce' : 'no-preference', javaScriptEnabled: opt.js !== false, hasTouch: !!opt.touch });
  const p = await ctx.newPage(); p.setDefaultTimeout(12000);
  const errs = [];
  p.on('console', m => { if ((m.type() === 'error' || m.type() === 'warning') && !/GPU stall|GL Driver Message/.test(m.text())) errs.push(m.text()); });
  p.on('pageerror', e => errs.push('pageerror: ' + e.message));
  p.on('dialog', d => { errs.push('dialog: ' + d.message()); d.dismiss(); });
  await ctx.route('**/*', r => { const u = r.request().url(); if (!u.startsWith('file:') && !u.startsWith('data:')) { externes.push(u); return r.abort(); } r.continue(); });
  if (opt.init) await p.addInitScript(opt.init);
  p._errs = errs; p._ctx = ctx;
  await p.goto(URL + (opt.q || '') + (opt.ancre || ''));
  if (opt.attente !== 0) { if (opt.js !== false) await p.waitForFunction(() => document.documentElement.classList.contains('pret')); await p.waitForTimeout(opt.attente || 2000); }
  return p;
}
async function fin(p, nom) { if (p._errs.length) erreursGlobales.push(nom + ' : ' + p._errs.join(' | ')); await p._ctx.close(); }
const hscroll = p => p.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
async function ouvrir(p, id) { await p.evaluate(id => { document.querySelector('.vt[data-vt="' + id + '"]').scrollIntoView({ block: 'center', behavior: 'instant' }) }, id); await p.waitForTimeout(300); await p.click('.vt[data-vt="' + id + '"] .vt-cadre'); await p.waitForFunction(id => { const m = document.querySelector('[data-calque-cadre] .mq, .telephone-ecran .mq'); return m && m.dataset.mq === id; }, id, { timeout: 4000 }).catch(() => {}); await p.waitForTimeout(400); }

(async () => {
  browser = await MOTEUR.launch({ executablePath: EXE });

  // 1-2, 5 : largeurs, défilement horizontal, vitrines qui s'allument
  for (const [w, h] of [[1440, 900], [1180, 820], [834, 1194], [390, 844], [320, 640]]) { await bloc('largeur ' + w, async () => {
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
  }); }

  // 3 : intro
  await bloc('3 : intro', async () => {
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
    // l'heure du retrait est notée dans la page : la mesure ne dépend pas de la charge de la machine
    p = await page({ attente: 0, init: () => { let pose = false, vu = false; new MutationObserver((l, o) => { if (!pose && document.head) { pose = true; const s = document.createElement('style'); s.textContent = '.rideau{animation:none!important}'; document.head.appendChild(s); } const r = document.querySelector('.rideau'); if (r) vu = true; else if (vu) { window.retrait = performance.now(); o.disconnect(); } }).observe(document, { childList: true, subtree: true }); } });
    await p.waitForFunction(() => window.retrait, null, { timeout: 9000 }).catch(() => {}); const parti = await p.evaluate(() => Math.round(window.retrait || 0));
    ok('[3] Filet de sécurité à 3,5 s', parti >= 3300 && parti < 6000, 'rideau retiré à ' + parti + ' ms'); await fin(p, 'intro filet');
  });

  // 4 : heures
  for (const [q, t, s] of [['08:12', 'Il est 8 h 12.', 'Votre premier client vient de vous chercher sur son téléphone.'], ['15:47', 'Il est 15 h 47.', 'Quelqu’un cherche votre commerce en ce moment. Qu’est-ce qu’il trouve ?'], ['19:26', 'Il est 19 h 26.', 'Votre boutique vient de fermer. Votre site, lui, reste ouvert.'], ['23:40', 'Il est 23 h 40.', 'Tout le quartier dort. Votre vitrine, elle, reste allumée.'], ['04:05', 'Il est 4 h 05.', 'Tout le quartier dort. Votre vitrine, elle, reste allumée.']]) await bloc('heure ' + q, async () => {
    const p = await page({ q: '?heure=' + q, attente: 300 });
    const [a, b] = await p.evaluate(() => [document.querySelector('[data-heure]').textContent.replace(/ /g, ' '), document.querySelector('[data-suite]').textContent.replace(/ /g, ' ')]);
    ok(`[4] ?heure=${q}`, a === t && b === s.replace(/ /g, ' '), a + ' / ' + b); await fin(p, 'heure');
  });
  await bloc('démarrage : une boutique touchée tout de suite', async () => {
    const p = await page({ attente: 0, w: 1180, h: 820 });
    await p.waitForFunction(() => window.SM && SM.poserNiveau && SM.ouvrir);
    const tot = await p.evaluate(() => { const avant = document.documentElement.classList.contains('pret'); SM.poserNiveau('thill', 3); SM.ouvrir('thill'); return avant; });
    await p.waitForFunction(() => document.documentElement.classList.contains('pret')); await p.waitForTimeout(1800);
    const r = await p.evaluate(() => { const m = document.querySelector('[data-calque] .mq'); return { id: m && m.dataset.mq, anneau: m ? Math.round(m.querySelector('.j-bague').getBoundingClientRect().width) : 0, pretes: document.querySelectorAll('.mq.la').length }; });
    ok('[démarrage] Une boutique touchée avant la fin du chargement s’ouvre complète', r.id === 'thill' && r.anneau > 100 && r.pretes >= 6, JSON.stringify([tot, r])); await fin(p, 'démarrage');
  });
  await bloc('4 : heures', async () => {
    const p = await page({ attente: 300 });
    const [a, lux] = await p.evaluate(() => [document.querySelector('[data-heure]').textContent, new Intl.DateTimeFormat('fr-FR', { timeZone: 'Europe/Luxembourg', hour: 'numeric', minute: '2-digit', hourCycle: 'h23' }).format(new Date())]);
    const [hh, mm] = lux.split(':');
    ok('[4] Heure réelle du Luxembourg', a === `Il est ${+hh} h ${mm}.`, a + ' vs ' + lux); await fin(p, 'heure réelle');
  });

  // 6 : ouvrir / fermer, clavier, Échap, focus, boucle
  await bloc('6 : ouvrir / fermer, clavier, Échap, focus, boucle', async () => {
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
    await p.evaluate(() => { const c = document.querySelector('[data-calque]'); window.vuOuvert = false; new MutationObserver(() => { if (!c.hidden) window.vuOuvert = true; }).observe(c, { attributes: true, attributeFilter: ['hidden'] }); });
    await p.click('.vt[data-vt="becker"] .vt-cadre'); await p.keyboard.press('Escape'); await p.waitForFunction(() => window.vuOuvert && document.querySelector('[data-calque]').hidden, null, { timeout: 12000 }).catch(() => {}); await p.waitForTimeout(600);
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
    await fin(p, 'calque');
  });
  await bloc('7 : mode Téléphone', async () => {
    const p = await page(), ids = ['lenz', 'becker', 'minett', 'vinyl', 'forno', 'thill'];
    const sel = { lenz: '.l-liens', becker: '.b-liens', minett: '.m-onglets', vinyl: '.v-onglets', forno: '.p-onglets', thill: '.j-onglets' };
    for (const id of ids) {
      await ouvrir(p, id); await p.click('[data-mode="tel"]'); await p.waitForTimeout(300);
      const r = await p.evaluate(([id, s]) => { const m = document.querySelector('.telephone-ecran .mq[data-mq="' + id + '"]'); if (!m) return 'absente'; const e = m.querySelector(s), cs = getComputedStyle(e); return m.getBoundingClientRect().width + ' ' + (cs.display === 'none' || cs.order === '3' || cs.order === '9'); }, [id, sel[id]]);
      ok(`[7] Mode Téléphone ${id} : 390 px et mise en page téléphone`, /^(390|\d+\.\d+) true$/.test(r) && await p.evaluate(() => document.querySelector('.telephone-ecran').clientWidth === 390), r);
      await p.click('[data-mode="ordi"]'); await p.keyboard.press('Escape'); await p.waitForTimeout(250);
    }
    await fin(p, 'calque');
  });

  // 8 : Minett et Vinyl (Vitrine Pro)
  await bloc('8 : Minett et Vinyl (Vitrine Pro)', async () => {
    const p = await page();
    await ouvrir(p, 'minett');
    const pages = [];
    for (const o of ['brasserie', 'agenda', 'taproom', 'bieres']) { await p.click(`[data-calque] [data-onglet="${o}"]`); await p.waitForTimeout(800); pages.push(await p.evaluate(o => !document.querySelector(`[data-calque] [data-page="${o}"]`).hidden, o)); }
    ok('[8] Minett : quatre pages', pages.every(Boolean), pages.join(','));
    await p.click('[data-calque] [data-biere-btn="stout"]'); await p.waitForTimeout(300);
    const b = await p.evaluate(() => { const r = document.querySelector('[data-calque] .mq-minett'); return [r.dataset.biere, r.querySelector('[data-v="ibu"]').textContent, r.querySelector('[data-verse]').dataset.verse === 'stout' || r.querySelector('.sert') !== null, getComputedStyle(r.querySelector('.m-verre-zone')).getPropertyValue('--b1')]; });
    ok('[8] Minett : la bière choisie remplit le verre et met la fiche à jour', b[0] === 'stout' && b[1] === '40' && b[2], b.join(' / '));
    await p.click('[data-calque] [data-onglet="brasserie"]'); await p.waitForTimeout(2600);
    const cpt = await p.evaluate(() => [...document.querySelectorAll('[data-calque] [data-compte]')].map(e => e.textContent.replace(/\s/g, '')).join(','));
    ok('[8] Minett : les chiffres se comptent', cpt === '12000,4,21', cpt);
    await p.keyboard.press('Escape'); await p.waitForTimeout(200);
    await ouvrir(p, 'vinyl');
    const vp = [];
    for (const o of ['bacs', 'concerts', 'atelier', 'platine']) { await p.click(`[data-calque] [data-onglet="${o}"]`); await p.waitForTimeout(700); vp.push(await p.evaluate(o => !document.querySelector(`[data-calque] [data-page="${o}"]`).hidden, o)); }
    ok('[8] Vinyl : quatre pages', vp.every(Boolean), vp.join(','));
    const angle = () => p.evaluate(() => document.querySelector('[data-calque] .v-disque').style.transform); const a1 = await angle(), tourne = await p.waitForFunction(a => document.querySelector('[data-calque] .v-disque').style.transform !== a, a1, { timeout: 5000 }).then(() => true, () => false);
    await p.click('[data-calque] [data-lecture]'); await p.waitForFunction(() => SM.mq.vinyl.v.vit === 0, null, { timeout: 15000 }).catch(() => {}); const a2 = await angle(); await p.waitForTimeout(250);
    const pause = [await p.evaluate(() => document.querySelector('[data-calque] .mq-vinyl').dataset.joue), a2 === await angle() ? 'arrêté' : 'tourne'];
    await p.click('[data-calque] [data-suivant]'); await p.waitForTimeout(200);
    const piste = await p.evaluate(() => [document.querySelector('[data-calque] [data-titre]').textContent, document.querySelector('[data-calque] .mq-vinyl').dataset.joue]);
    ok('[8] Vinyl : le disque tourne, pause, morceau suivant', tourne && pause.join() === 'non,arrêté' && piste[0] === 'Minuit à Esch' && piste[1] === 'oui', tourne + ' ' + pause + ' ' + piste);
    await p.click('[data-calque] [data-onglet="bacs"]'); await p.waitForTimeout(700);
    await p.click('[data-calque] .v-poch:nth-child(2) .v-carte'); await p.waitForTimeout(800);
    const flip = await p.evaluate(() => getComputedStyle(document.querySelector('[data-calque] .v-poch:nth-child(2) .v-carte')).transform);
    await p.click('[data-calque] [data-genre="jazz"]'); await p.waitForTimeout(300);
    const vis = await p.evaluate(() => [...document.querySelectorAll('[data-calque] .v-poch')].filter(l => getComputedStyle(l).display !== 'none').map(l => l.dataset.g));
    ok('[8] Vinyl : pochette retournée et tri par genre', flip !== 'none' && vis.length === 2 && vis.every(g => g === 'jazz'), flip + ' / ' + vis.join(','));
    await fin(p, 'minett vinyl');
  });
  // 9 : Forno Nero (Sur-mesure, quatre langues)
  await bloc('9 : Forno Nero (Sur-mesure, quatre langues)', async () => {
    const p = await page();
    await ouvrir(p, 'forno');
    const F = '[data-calque] .mq-forno ', pgs = [];
    for (const o of ['carte', 'pate', 'venir', 'composer']) { await p.click(F + `[data-pg-btn="${o}"]`); await p.waitForTimeout(900); pgs.push(await p.evaluate(([F, o]) => { const e = [...document.querySelectorAll(F + '[data-pg]')].filter(x => x.getClientRects().length); return e.length > 0 && e.every(x => x.dataset.pg.split(' ').includes(o)); }, [F, o])); }
    ok('[9] Forno : cinq pages, chacune ne montre que son contenu', pgs.every(Boolean), pgs.join(','));
    await p.click(F + '[data-pg-btn="carte"]'); await p.waitForTimeout(500); await p.click(F + '[data-vedette="diavola"]'); await p.click(F + '[data-v-taille="36"]');
    const vd = await p.evaluate(F => ['[data-v-nom]', '[data-v-desc]', '[data-v-prix]'].map(s => document.querySelector(F + s).textContent.replace(/[\u00a0\u202f]/g, ' ')).join(' / '), F);
    ok('[9] Forno : la carte montre la pizza choisie, son prix suit la taille', vd === 'Diavola / Tomate, mozzarella, salami piquant. / 16,50 €', vd);
    await p.waitForFunction(F => document.querySelector(F.trim()).dataset.etat === 'cuit', F, { timeout: 7000 }).catch(() => {});
    await p.click(F + '[data-pg-btn="composer"]'); await p.waitForTimeout(900);
    ok('[9] Forno : la pizza regardée ne touche pas à celle du client', await p.evaluate(F => document.querySelector(F.trim()).dataset.etat === 'cru' && !document.querySelector(F + '[data-ing-btn][aria-pressed="true"]'), F));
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
    await p.click(F + '[data-base-btn="creme"]'); await p.waitForFunction(F => getComputedStyle(document.querySelector(F + '.p-s2')).opacity === '1', F, { timeout: 5000 }).catch(() => {});
    const sauce = await p.evaluate(F => getComputedStyle(document.querySelector(F + '.p-s2')).opacity, F);
    await p.click(F + '[data-enfourner]'); await p.waitForTimeout(400);
    const four = await p.evaluate(F => document.querySelector(F.trim()).dataset.etat, F);
    await p.waitForTimeout(3300);
    const cuit = await p.evaluate(F => document.querySelector(F.trim()).dataset.etat, F);
    ok('[9] Forno : base crème, cuisson au four puis pizza prête', sauce === '1' && four === 'four' && cuit === 'cuit', sauce + ' ' + four + ' → ' + cuit);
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
      const reste = [];
      for (const o of ['maison', 'carte', 'pate', 'venir']) { await p.evaluate(o => SM.mq.forno.pages.montrer(o, false), o); await p.waitForTimeout(80); const x = (await p.evaluate(F => document.querySelector(F.trim()).innerText, F)).match(/\b(Votre|Voir la|Une pâte|cuisson|Avis d|Ce qu|Commander|Partir de|Deux nuits|mélange|repos|geste|Farine|Étalée|Passez|pied de la|midi|soir|Lundi|Fermé|Itinéraire|crème|jambon|basilic)\b/); if (x) reste.push(o + ' : ' + x[0]); }
      await p.evaluate(() => SM.mq.forno.pages.montrer('composer', false));
      ok(`[9] Forno en ${l.toUpperCase()} : aucun texte français sur les autres pages`, !reste.length, reste.join(', '));
      ok(`[9] Forno en ${l.toUpperCase()} : aucun texte français, page Composer`, !m, m ? 'trouvé : ' + m[0] : '');
    }
    await p.click(F + '[data-langue="fr"]');
    await fin(p, 'forno');
  });
  // 10 : Maison Thill (Sur-mesure)
  await bloc('10 : Maison Thill (Sur-mesure)', async () => {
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
    const d0 = await p.evaluate(() => SM.mq.thill.c.a.toFixed(3) + SM.mq.thill.c.x.toFixed(2));
    await p.mouse.move(sc.x + sc.width / 2, sc.y + sc.height / 2); await p.mouse.down(); await p.mouse.move(sc.x + sc.width / 2 + 120, sc.y + sc.height / 2, { steps: 6 }); await p.mouse.up();
    const d1 = await p.evaluate(() => SM.mq.thill.c.a.toFixed(3) + SM.mq.thill.c.x.toFixed(2));
    ok('[10] Thill : la lumière suit le doigt sur la bague', d0 !== d1, d0 + ' → ' + d1);
    await p.click(J + '[data-pg-btn="creations"]'); await p.waitForTimeout(900); await p.click(J + '[data-c="0"]');
    const cr = await p.evaluate(J => [document.querySelector(J + '[data-c-nom]').textContent, document.querySelector(J.trim()).dataset.metal, document.querySelector(J + '[data-c-prix]').textContent.replace(/\s/g, ' ')].join(), J);
    ok('[10] Thill : chaque création se regarde en volume', cr === 'Alliance Moselle,jaune,930 €', cr);
    await p.click(J + '[data-pg-btn="venir"]'); await p.waitForTimeout(900);
    await p.click(J + '[data-confirmer]'); await p.waitForTimeout(150);
    const m = await txt(J + '[data-j-msg]');
    await p.click(J + '[data-jour="0"]'); await p.click(J + '[data-heure="15:30"]'); await p.click(J + '[data-confirmer]'); await p.waitForTimeout(300);
    const r = [await txt(J + '[data-confirmer]'), await txt(J + '[data-j-recap]'), await p.evaluate(J => document.querySelector(J.trim()).classList.contains('reserve'), J)];
    ok('[10] Thill : rendez-vous incomplet signalé, puis confirmé avec récapitulatif', m.includes('le jour et l’heure') && r[0] === 'Rendez-vous confirmé' && r[1].includes('15 h 30') && r[1].includes('émeraude de 1 ct') && r[1].includes('« Léa et Tom »') && r[2], m + ' | ' + r[1]);
    await fin(p, 'thill');
  });
  // 11 : configurateur
  await bloc('11 : configurateur', async () => {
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
  });

  // 12 : liens personnalisés
  await bloc('12 : liens personnalisés', async () => {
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
  });

  // la façade des quatre étapes se construit quand on descend, au nom du visiteur
  for (const [nomA, w, h] of [['ordinateur', 1180, 820], ['téléphone', 390, 844], ['iPad vertical', 834, 1194]]) await bloc('façade ' + nomA, async () => {
    const p = await page({ w, h, q: '?nom=Fleurs%20du%20Kirchberg', touch: true, attente: 900 });
    const vus = [];
    for (const i of [0, 1, 2, 3, 0]) {
      await p.evaluate(i => { const e = document.querySelectorAll('.etape')[i]; scrollTo({ top: e.getBoundingClientRect().top + scrollY - innerHeight * (innerWidth >= 900 ? .45 : .62), behavior: 'instant' }); }, i);
      await p.waitForTimeout(700);
      vus.push(await p.evaluate(() => { const c = document.querySelector('[data-chantier]'), r = c.querySelector('.ch-svg').getBoundingClientRect(), e = [...document.querySelectorAll('.etape')], act = e.filter(x => x.classList.contains('fait')).pop().querySelector('.etape-t').getBoundingClientRect(); return { etat: +c.dataset.etat, faits: e.filter(x => x.classList.contains('fait')).length, vue: r.top > -40 && r.bottom < innerHeight + 60, libre: act.top > r.bottom - 60 || act.right <= r.left + 4 }; }));
    }
    ok('[façade] Elle suit les étapes, dans les deux sens, ' + nomA, vus.map(v => v.etat).join('') === '12341' && vus.map(v => v.faits).join('') === '12341', JSON.stringify(vus.map(v => v.etat)));
    ok('[façade] Entière et jamais sur le texte, ' + nomA, vus.every(v => v.vue && v.libre), JSON.stringify(vus));
    ok('[façade] Le nom du visiteur est sur l\'enseigne, ' + nomA, await p.evaluate(() => { const t = document.querySelector('.ch-t--peint'); return t.textContent === 'Fleurs du Kirchberg' && t.getBBox().width < 392; }));
    await p.evaluate(() => { const i = document.querySelector('[name="nom"]'); i.value = 'Wwwwwwwwwwwwwwwwwwwwwwwwwwww'; i.dispatchEvent(new Event('input', { bubbles: true })); }); await p.waitForTimeout(600);
    const l = await p.evaluate(() => { const t = document.querySelector('.ch-t--peint'); return { t: t.textContent.length, w: Math.round(t.getBBox().width) }; });
    ok('[façade] Le nom le plus large tient sur le bandeau, ' + nomA, l.t === 28 && l.w <= 396, JSON.stringify(l));
    await fin(p, 'façade ' + nomA);
  });

  // 13 : avant / après
  await bloc('13 : avant / après', async () => {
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
  });

  // 14 : accordéon
  await bloc('14 : accordéon', async () => {
    const p = await page();
    await p.evaluate(() => document.querySelector('[data-faq]').scrollIntoView({ behavior: 'instant' }));
    const b = p.locator('.faq-b').first();
    await b.click(); await p.waitForTimeout(400);
    const o = await p.evaluate(() => [document.querySelector('.faq-b').getAttribute('aria-expanded'), document.querySelector('.faq-r').getBoundingClientRect().height]);
    await b.click(); await p.waitForFunction(() => document.querySelector('.faq-r').getBoundingClientRect().height < 1, null, { timeout: 2000 }).catch(() => {});
    const f = await p.evaluate(() => [document.querySelector('.faq-b').getAttribute('aria-expanded'), document.querySelector('.faq-r').getBoundingClientRect().height]);
    ok('[14] Accordéon : ouverture, fermeture, aria-expanded', o[0] === 'true' && o[1] > 20 && f[0] === 'false' && f[1] < 1, JSON.stringify([o, f]));
    await fin(p, 'faq');
  });

  // 15 : mouvement réduit
  await bloc('15 : mouvement réduit', async () => {
    const p = await page({ reduit: true, attente: 300 });
    const intro = await p.evaluate(() => !document.querySelector('.rideau'));
    await p.evaluate(async () => { for (let y = 0; y < document.documentElement.scrollHeight; y += 500) { scrollTo({ top: y, behavior: 'instant' }); await new Promise(r => setTimeout(r, 50)); } });
    await p.waitForTimeout(300);
    const inf = await p.evaluate(() => document.getAnimations().filter(a => a.playState === 'running' && a.effect && a.effect.getComputedTiming().iterations === Infinity).map(a => a.animationName || 'x'));
    const caches = await p.evaluate(() => [...document.querySelectorAll('.vt .mq .ch, .vt .mq .m-page:not([hidden]) .m-c, .vt .mq .v-page:not([hidden]) .v-c')].filter(e => parseFloat(getComputedStyle(e).opacity) < 0.99).length);
    ok('[15] Mouvement réduit : pas d\'intro', intro);
    ok('[15] Mouvement réduit : aucune animation continue', inf.length === 0, inf.join(','));
    ok('[15] Mouvement réduit : tout visible', caches === 0, caches + ' éléments masqués');
    await ouvrir(p, 'forno'); await p.click('[data-calque] [data-pg-btn="composer"]');
    await p.click('[data-calque] [data-ing-btn="olives"]'); await p.click('[data-calque] [data-enfourner]'); await p.waitForTimeout(200);
    const t = await p.evaluate(() => [document.querySelector('[data-calque] .mq-forno').dataset.etat, document.querySelectorAll('[data-calque] .p-ing.on').length].join());
    await p.keyboard.press('Escape'); await ouvrir(p, 'thill');
    await p.click('[data-calque] [data-metal-btn="jaune"]'); const n2 = await p.evaluate(() => document.querySelector('[data-calque] .mq-thill').dataset.metal);
    ok('[15] Mouvement réduit : outils utilisables', t === 'cuit,1' && n2 === 'jaune', t + ' ' + n2);
    await fin(p, 'réduit');
  });

  // 16 : impression
  await bloc('16 : impression', async () => {
    const p = await page();
    await p.emulateMedia({ media: 'print' });
    const r = await p.evaluate(() => ({ bg: getComputedStyle(document.body).backgroundColor, col: getComputedStyle(document.querySelector('.titre')).color, calque: getComputedStyle(document.querySelector('.calque')).display, halo: getComputedStyle(document.querySelector('.halo')).display, faq: document.querySelector('.faq-r').getBoundingClientRect().height, anim: document.getAnimations().filter(a => a.playState === 'running').length, mq: [...document.querySelectorAll('.vt .mq .ch')].filter(e => getComputedStyle(e).opacity !== '1').length }));
    ok('[16] Impression : fond blanc, texte sombre', r.bg === 'rgb(255, 255, 255)' && /rgb\(2[0-9], 2[0-9], 1[0-9]\)/.test(r.col), r.bg + ' ' + r.col);
    ok('[16] Impression : pas de calque, pas d\'animation, contenu visible', r.calque === 'none' && r.halo === 'none' && r.faq > 10 && r.anim === 0 && r.mq === 0, JSON.stringify(r));
    if (MOTEUR === chromium) await p.pdf({ path: require('path').join(require('os').tmpdir(), 'impression.pdf'), format: 'A4', printBackground: true });
    await fin(p, 'impression');
  });

  // 17 : sans JavaScript
  await bloc('17 : sans JavaScript', async () => {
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
  });

  // sans script, sur téléphone : on entre dans chaque boutique par le lien
  await bloc('sans JS sur téléphone', async () => { for (const id of ['lenz', 'becker', 'minett', 'vinyl', 'forno', 'thill']) {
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
  } });

  // 18 : sans View Transitions
  await bloc('18 : sans View Transitions', async () => {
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
  });

  // 19 : pause hors écran
  await bloc('19 : pause hors écran', async () => {
    const p = await page();
    await p.evaluate(() => scrollTo({ top: 0, behavior: 'instant' })); await p.waitForTimeout(400);
    const r = await p.evaluate(() => { const m = document.querySelector('.mq[data-mq="vinyl"]'); return [m.dataset.actif, getComputedStyle(m.querySelector('.v-disque')).animationPlayState, getComputedStyle(document.querySelector('.mq-minett .m-bulles')).animationPlayState]; });
    await p.evaluate(() => document.querySelector('.vt[data-vt="vinyl"]').scrollIntoView({ block: 'center', behavior: 'instant' })); await p.waitForTimeout(800);
    const s = await p.evaluate(() => { const m = document.querySelector('.mq[data-mq="vinyl"]'); return [m.dataset.actif, getComputedStyle(m.querySelector('.v-disque')).animationPlayState]; });
    ok('[19] Maquette hors écran en pause, reprise à l\'écran', r.join() === 'false,paused,paused' && s.join() === 'true,running', r.join() + ' / ' + s.join());
    await fin(p, 'pause');
  });

  // 20 : couleurs
  await bloc('20 : couleurs', async () => {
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
  });

  // tactile : iPad et iPhone émulés
  for (const dev of ['iPad Pro 11', 'iPad Pro 11 landscape', 'iPhone 13']) await bloc('tactile ' + dev, async () => {
    const ctx = await browser.newContext({ ...require('playwright').devices[dev] });
    const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.goto(URL); await p.waitForTimeout(1200);
    await p.evaluate(() => document.querySelector('.vt[data-vt="forno"]').scrollIntoView({ block: 'center', behavior: 'instant' })); await p.waitForTimeout(300);
    await p.locator('.vt[data-vt="forno"] .vt-cadre').tap(); await p.waitForTimeout(900);
    await p.locator('[data-calque] [data-pg-btn="composer"]').tap(); await p.waitForTimeout(900);
    const c = p.locator('[data-calque] [data-ing-btn="champi"]'); await c.scrollIntoViewIfNeeded(); await c.tap(); await p.waitForTimeout(200);
    const e = p.locator('[data-calque] [data-enfourner]'); await e.scrollIntoViewIfNeeded(); await e.tap(); await p.waitForTimeout(3600);
    const etat = await p.evaluate(() => [document.querySelector('[data-calque] [data-ing-btn="champi"]').getAttribute('aria-pressed'), document.querySelector('[data-calque] .mq-forno').dataset.etat].join());
    await p.locator('[data-suiv]').tap(); await p.waitForTimeout(500);
    const sc = p.locator('[data-calque] [data-scene-bague]'); await sc.scrollIntoViewIfNeeded(); const box = await sc.boundingBox();
    const d0 = await p.evaluate(() => SM.mq.thill.c.a.toFixed(3) + SM.mq.thill.c.x.toFixed(2));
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
    const d1 = await p.evaluate(() => SM.mq.thill.c.a.toFixed(3) + SM.mq.thill.c.x.toFixed(2));
    await p.locator('[data-sortir]').tap(); await p.waitForTimeout(300);
    ok(`[tactile] ${dev} : pizza garnie et cuite au toucher, lumière de la bague au doigt`, etat === 'true,cuit' && d0 !== d1 && await p.evaluate(() => document.querySelector('[data-calque]').hidden) && !errs.length, etat + ' / ' + (d0 !== d1));
    await ctx.close();
  });

  // retours du client
  for (const js of [true, false]) await bloc('titre du hero ' + js, async () => { for (const w of [320, 390, 834, 1440]) {
    const p = await page({ w, h: 800, js, q: '?heure=23:58', attente: 400 });
    const r = await p.evaluate(() => { const e = document.querySelector('.hero-heure'); const rg = document.createRange(); rg.selectNodeContents(e); return rg.getBoundingClientRect().right <= innerWidth - parseFloat(getComputedStyle(document.querySelector('.hero')).paddingRight) + 1; });
    ok(`[client] Titre du hero entier à ${w}px ${js ? 'avec' : 'sans'} JS`, r); await fin(p, 'titre');
  } });
  await bloc('retours du client', async () => {
    const p = await page({ js: false, attente: 300 });
    const n = await p.evaluate(() => [document.querySelector('.mq-thill .j-bague').getBoundingClientRect().width > 100, [...document.querySelectorAll('.mq-minett [data-page]:not([hidden])')].filter(e => getComputedStyle(e).display !== 'none').length, document.querySelectorAll('.mq-vinyl [data-page]:not([hidden])').length]);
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
    await q.click('.vt[data-vt="forno"] .vt-cadre'); await q.waitForSelector('[data-calque] .mq-forno', { timeout: 9000 }); await q.waitForTimeout(150);
    const apres = await q.evaluate(() => [document.querySelectorAll('[data-calque] .p-ing.on').length, document.querySelector('[data-calque] .mq-forno').dataset.etat, document.querySelector('[data-calque] .mq-forno').style.getPropertyValue('--pan')]);
    ok('[client] Forno : la pizza se compose seule, puis se remet à zéro à l\'ouverture', tg.size >= 3 && apres.join() === '0,cru,0px', [...tg].join(',') + ' → ' + apres.join(' '));
    await fin(q, 'visites');
  });
  await bloc('visites et mouvement réduit', async () => {
    const rm = await page({ reduit: true });
    await rm.evaluate(() => document.querySelector('.vt[data-vt="minett"]').scrollIntoView({ block: 'center', behavior: 'instant' })); await rm.waitForTimeout(7000);
    ok('[client] Pas de visite automatique en mouvement réduit', await rm.evaluate(() => [...document.querySelectorAll('.mq-minett [data-page]')].find(p => !p.hidden).dataset.page === 'bieres'));
    await fin(rm, 'visites réduit');
  });

  // le coin : une boutique ouverte passe d'une formule à l'autre, d'un seul bouton
  const coin = p => p.evaluate(() => {
    const c = document.querySelector('[data-calque]'), r = c.querySelector('.mq'), t = e => e.textContent.replace(/[\u00a0\u202f]/g, ' ').trim(), vu = e => e.getClientRects().length > 0;
    const g = (a, n) => [...r.querySelectorAll('[' + a + '="' + n + '"]')].filter(e => getComputedStyle(e).display !== 'none').length, m = SM.mq[r.dataset.mq], pg = m.pages || m.o;
    return { niv: +r.dataset.niv, ici: t(c.querySelector('[data-dock-nom]')) + ' ' + t(c.querySelector('[data-dock-prix]')), allumees: c.querySelectorAll('.dock .ampoules .on').length, boutons: [...c.querySelectorAll('[data-dock] [data-vers]')].filter(vu).map(t).join(' ; '), page: pg.courante(), veux: decodeURIComponent(c.querySelector('[data-veux]').getAttribute('href')).replace(/[\u00a0\u202f]/g, ' '), d2: g('data-des', 2), d3: g('data-des', 3), j1: g('data-jusque', 1), mot: !!c.querySelector('.mot') };
  });
  const vers = async (p, n) => { await p.click('[data-calque] [data-vers="' + n + '"]'); await p.waitForFunction(n => document.querySelector('[data-calque] .mq').dataset.niv === String(n) && !document.documentElement.classList.contains('niv-passe'), n, { timeout: 9000 }); await p.waitForTimeout(150); return coin(p); };
  const ATT = { 1: ['Vitrine 299 €', 'Passer en Vitrine Pro+ 200 € ; Passer en Sur-mesure+ 350 €'], 2: ['Vitrine Pro 499 €', 'Passer en Sur-mesure+ 150 € ; Passer en Vitrine− 200 €'], 3: ['Sur-mesure 649 €', 'Passer en Vitrine Pro− 150 € ; Passer en Vitrine− 350 €'] };
  const BASE = { lenz: 1, becker: 1, minett: 2, vinyl: 2, forno: 3, thill: 3 };
  for (const id of Object.keys(BASE)) await bloc('niveaux ' + id, async () => {
    const p = await page(); await ouvrir(p, id); let e = await coin(p); const juste = (e, n) => e.niv === n && e.allumees === n && e.ici === ATT[n][0] && e.boutons === ATT[n][1] && e.veux.includes({ 1: 'Vitrine à 299 €', 2: 'Vitrine Pro à 499 €', 3: 'Sur-mesure à 649 €' }[n]) && (n > 1 ? e.d2 > 0 && !e.j1 : !e.d2 && e.j1 > 0) && (n > 2 ? e.d3 > 0 : !e.d3);
    ok(`[coin] ${id} s'ouvre dans sa formule de départ, les deux autres sont proposées`, juste(e, BASE[id]) && !e.mot, JSON.stringify(e));
    for (const n of [1, 2, 3, 1, 3, 2].filter((n, i) => i || n !== BASE[id])) { const de = (await coin(p)).niv; if (de === n) continue; const t = Date.now(); e = await vers(p, n); ok(`[coin] ${id} : de ${de} à ${n} en un bouton`, juste(e, n) && e.mot === (n > de), (Date.now() - t) + ' ms ' + JSON.stringify({ ...e, veux: '' })); }
    // la phrase mène à la nouveauté ; une page commune aux deux formules reste ouverte
    e = await vers(p, 3); await p.click('[data-calque] .mot button'); await p.waitForTimeout(1000); const n3 = await coin(p); const cible = await p.evaluate(id => SM.CHANGE[id][3][2], id);
    ok(`[coin] ${id} : le bouton de la phrase mène à la nouveauté`, n3.page === cible && !n3.mot, n3.page + ' / ' + cible);
    const commune = { lenz: 'ateliers', becker: 'table', minett: 'brasserie', vinyl: 'atelier', forno: 'pate', thill: 'metier' }[id];
    await p.evaluate(([id, c]) => SM.mq[id].aller(c), [id, commune]); await p.waitForTimeout(900); e = await vers(p, 2);
    ok(`[coin] ${id} : on reste sur la page où l'on était`, e.page === commune, e.page + ' / ' + commune);
    await p.keyboard.press('Escape'); await p.waitForTimeout(500);
    const v = await p.evaluate(id => { const v = document.querySelector('.vt[data-vt="' + id + '"]'); return [v.querySelector('.mq').dataset.niv, v.querySelector('[data-vt-formule]').textContent.replace(/\s/g, ' '), v.querySelectorAll('.vt-formule .ampoules .on').length].join(' | '); }, id), b = BASE[id];
    ok(`[coin] ${id} : en sortant, la boutique de la rue retrouve sa formule`, v === [b, ATT[b][0].replace(/ (\d)/, ', $1'), b].join(' | '), v);
    await fin(p, 'niveaux ' + id);
  });
  await bloc('le coin : lien, mouvement réduit, sans transitions, un seul endroit', async () => {
    const p = await page({ reduit: true, q: '?nom=Chez%20Amado&vitrine=lenz&niveau=3' });
    const a = await p.evaluate(() => [document.querySelector('.mq-lenz').dataset.niv, document.querySelector('.vt[data-vt="lenz"] [data-vt-formule]').textContent.replace(/\s/g, ' ')].join());
    ok('[coin] ?vitrine=lenz&niveau=3 ouvre directement la version Sur-mesure', a === '3,Sur-mesure, 649 €', a);
    await p.keyboard.press('Escape'); await p.waitForTimeout(200); await ouvrir(p, 'becker'); await p.click('[data-calque] [data-vers="2"]');
    ok('[coin] Mouvement réduit : changement immédiat', await p.evaluate(() => document.querySelector('[data-calque] .mq').dataset.niv === '2' && !document.documentElement.classList.contains('niv-passe') && !!document.querySelector('.mot')));
    const s = await p.evaluate(() => document.querySelectorAll('[data-vers]').length + ' ' + document.querySelectorAll('.vt [data-vers], .vt [data-monter], [data-niv-btn]').length); ok('[coin] La formule se change à un seul endroit du site', s === '2 0', s); await fin(p, 'coin réduit');
    const q = await page({ init: () => { document.startViewTransition = undefined; } }); await ouvrir(q, 'minett'); const e = await vers(q, 3); await q.waitForTimeout(400); const f = await vers(q, 1);
    ok('[coin] Navigateur sans transitions de vue : fondu simple, même résultat', e.niv === 3 && f.niv === 1 && await q.evaluate(() => !document.querySelector('.fondu'))); await fin(q, 'coin repli');
  });
  for (const [w, h] of [[1180, 820], [834, 1194], [430, 932], [390, 844], [375, 667], [320, 640]]) await bloc('le coin à ' + w, async () => {
    const p = await page({ w, h, touch: true, reduit: true }), mal = [];
    for (const id of Object.keys(BASE)) for (const n of [1, 2, 3]) {
      if (n === 1) { await p.evaluate(() => SM.calqueMq && SM.fermer && SM.fermer()); await p.evaluate(id => SM.ouvrir(id), id); await p.waitForTimeout(250); }
      await p.evaluate(([id, n]) => SM.poserNiveau(id, n), [id, n]); await p.waitForTimeout(80);
      const r = await p.evaluate(() => { const c = document.querySelector('[data-calque]'), d = c.querySelector('.dock').getBoundingClientRect(), k = c.querySelector('[data-calque-cadre]'); k.scrollTop = 1e6; const f = [...k.querySelectorAll('footer')].filter(e => e.getClientRects().length).pop().lastElementChild.getBoundingClientRect(); const o = { l: d.left >= 0 && d.right <= innerWidth && d.bottom <= innerHeight, petits: [...c.querySelectorAll('.dock button')].filter(b => b.getClientRects().length && b.getBoundingClientRect().height < 44).length, coupe: [...c.querySelectorAll('.dock button')].filter(b => b.scrollWidth > b.clientWidth + 1).length, pied: f.bottom <= d.top + 1 || f.right <= d.left, deb: k.scrollWidth - k.clientWidth }; k.scrollTop = 0; return o; });
      if (!r.l || r.petits || r.coupe || !r.pied || r.deb > 0) mal.push(id + n + JSON.stringify(r));
    }
    ok(`[coin] ${w}px : entier, boutons de 44 px, rien de coupé, jamais sur la fin de la page (18 versions)`, !mal.length, mal.slice(0, 3).join(' '));
    await p.evaluate(() => { SM.fermer && SM.calqueMq && SM.fermer(); SM.ouvrir('lenz'); }); await p.waitForTimeout(400); await p.evaluate(() => { document.querySelector('[data-calque-cadre]').scrollTop = 500; }); await p.waitForTimeout(400);
    const court = await p.evaluate(() => document.querySelector('.dock').classList.contains('court')), hc = await p.evaluate(() => document.querySelector('.dock').offsetHeight);
    if (w > 760) await p.click('[data-dock-plus]'); else await p.evaluate(() => { document.querySelector('[data-calque-cadre]').scrollTop = 200; }); await p.waitForTimeout(400);
    const hl = await p.evaluate(() => document.querySelector('.dock').offsetHeight); ok(`[coin] ${w}px : il se range pendant la lecture et se rouvre`, court && hl > hc, hc + ' → ' + hl); await fin(p, 'coin ' + w);
  });

  await bloc('visite en une minute', async () => {
    const p = await page({ w: 1180, h: 820, attente: 1200 });
    await p.evaluate(() => document.querySelector('[data-film]').scrollIntoView({ block: 'center', behavior: 'instant' })); await p.click('[data-film]');
    const t = Date.now(), fini = await p.waitForSelector('.film--fin', { timeout: 110000 }).then(() => true, () => false), d = (Date.now() - t) / 1000;
    const r = await p.evaluate(() => { const c = document.querySelector('[data-calque]'); return [c.querySelector('.mq').dataset.niv, c.querySelector('[data-cof-ok]').textContent, c.querySelectorAll('[data-case]').length].join(); });
    ok('[visite] La boutique monte jusqu’au Sur-mesure, remplit un coffret et commande seule', fini && r === '3,Commande confirmée,9', r + ' en ' + d.toFixed(0) + ' s');
    await p.click('.film--fin .btn--plein'); await p.waitForTimeout(500);
    ok('[visite] Fin : « Mettre mon nom » ferme la boutique et mène au champ', await p.evaluate(() => document.querySelector('[data-calque]').hidden && !!document.activeElement.closest('#vitrine') && !document.querySelector('.film, .film-doigt'))); await fin(p, 'visite');
  });
  await bloc('visite interrompue, visite par lien', async () => {
    const p = await page({ w: 390, h: 844, q: '?visite=oui', attente: 300, reduit: true });
    const parti = await p.waitForSelector('.film', { timeout: 15000 }).then(() => true, () => false);
    await p.mouse.click(195, 300); await p.waitForTimeout(400);
    const a = await p.evaluate(() => [!document.querySelector('.film'), !document.querySelector('[data-calque]').hidden, !!SM.enFilm].join());
    ok('[visite] ?visite=oui la lance ; toucher l’écran rend la main et laisse la boutique ouverte', parti && a === 'true,true,false', parti + ' ' + a);
    await p.evaluate(() => SM.jouerFilm()); await p.waitForSelector('.film', { timeout: 9000 }); await p.keyboard.press('Escape'); await p.waitForTimeout(400);
    ok('[visite] Échap arrête tout et ferme la boutique', await p.evaluate(() => !document.querySelector('.film') && document.querySelector('[data-calque]').hidden)); await fin(p, 'visite arrêt');
  });

  // parcours complets des versions Sur-mesure
  const fine = s => s.replace(/[\u00a0\u202f]/g, ' ');
  async function sm(id, pg) { const p = await page({ reduit: true }); await p.evaluate(id => SM.poserNiveau(id, 3), id); await ouvrir(p, id); if (pg) { await p.evaluate(([id, pg]) => SM.mq[id].aller(pg), [id, pg]); await p.waitForTimeout(200); } return p; }
  async function rdv(p, Z) { await p.click(Z + ' [data-ag-jour="1"]'); await p.click(Z + ' [data-ag-heure]:not([disabled])'); }
  const lire = async (p, s) => fine(await p.locator('[data-calque] ' + s).first().textContent()).trim();
  const recu = async (p, nom, attendu) => {
    // le téléphone du commerçant : tout y est, il répond, Échap ne ferme que lui
    const vu = await p.waitForSelector('.recu.ouvert', { timeout: 9000 }).then(() => true, () => false); if (!vu) { ok('[commerçant] ' + nom, false, 'rien reçu'); return; }
    const d = fine(await p.locator('.recu dl').textContent()); await p.click('.recu-rep'); await p.waitForSelector('.recu-parti', { timeout: 9000 }); const r = fine(await p.locator('.recu-bulle').textContent());
    await p.keyboard.press('Escape'); await p.waitForTimeout(150); const reste = await p.evaluate(() => !document.querySelector('.recu') && !document.querySelector('[data-calque]').hidden);
    ok('[commerçant] ' + nom + ' : la demande arrive complète, la réponse part, Échap rend la boutique', attendu.test(d) && r.length > 20 && reste, d + ' >> ' + r + ' ' + reste);
  };
  await bloc('Sur-mesure Lenz : coffret', async () => {
    const p = await sm('lenz', 'coffret'), Z = '[data-calque] .l-coffret';
    await p.click(Z + ' [data-cof-ok]'); const m1 = await lire(p, '[data-cof-msg]');
    await p.click(Z + ' [data-pal="0"]'); await p.click(Z + ' [data-pal="4"]'); await p.click(Z + ' [data-cof-surprise]'); await p.fill(Z + ' [data-cof-mot]', 'Joyeux anniversaire Lou');
    await p.click(Z + ' [data-cof-mode="livraison"]').catch(() => {}); await p.click(Z + ' [data-cof-ok]'); const m2 = await lire(p, '[data-cof-msg]');
    await rdv(p, Z); await p.click(Z + ' [data-cof-ok]'); const m3 = await lire(p, '[data-cof-msg]');
    ok('[Sur-mesure] Lenz : coffret incomplet refusé, puis date exigée, puis commande confirmée', /cases? à remplir/.test(m1) && /Il reste à choisir/.test(m2) && /^Coffret de \d+, .+ avec votre mot\. Total : \d/.test(m3) && await lire(p, '[data-cof-ok]') === 'Commande confirmée', [m1, m2, m3].join(' | '));
    await recu(p, 'Lenz', /^Coffret de 9, ruban or.+Livraison.+ à \d+ h.*Mot à joindre« Joyeux anniversaire Lou ».*Total\d+ €$/);
    await p.click(Z + ' [data-case="0"]'); ok('[Sur-mesure] Lenz : retirer un bonbon annule la confirmation', await lire(p, '[data-cof-ok]') === 'Commander'); await fin(p, 'coffret');
  });
  await bloc('Sur-mesure Becker : caisse, conseil, table', async () => {
    const p = await sm('becker', 'caisse'), Z = '[data-calque] .b-caisse';
    await p.click(Z + ' [data-c-ok]'); const m1 = await lire(p, '.b-caisse [data-c-msg]');
    for (let i = 0; i < 6; i++) await p.click(Z + ` [data-plus="${['riesling', 'cremant', 'pinotgris'][i % 3]}"]`);
    const plein = await p.evaluate(() => [...document.querySelectorAll('[data-calque] [data-plus]')].every(b => b.disabled)), rem = await lire(p, '[data-c-rem]');
    await rdv(p, Z); await p.click(Z + ' [data-c-ok]'); const m2 = await lire(p, '.b-caisse [data-c-msg]');
    ok('[Sur-mesure] Becker : caisse de six, remise, commande confirmée', /bouteilles à choisir/.test(m1) && plein && /^− \d/.test(rem) && /Total : \d/.test(m2), [m1, rem, m2].join(' | '));
    await recu(p, 'Becker, caisse', /^Caisse de 6.*2 .+Remise− .+Retrait au caveau.+Total\d+/);
    await p.evaluate(() => SM.mq.becker.aller('table')); await p.waitForTimeout(200);
    for (let i = 0; i < 3; i++) await p.locator(`[data-calque] .b-sommelier [data-q="${i}"]`).nth(i % 2).click();
    const c = await lire(p, '[data-conseil-nom]'); ok('[Sur-mesure] Becker : trois réponses, une bouteille conseillée', c.length > 3, c);
    await p.evaluate(() => SM.mq.becker.aller('caveau')); await p.waitForTimeout(200);
    await rdv(p, '[data-calque] .b-reserver'); await p.click('[data-calque] [data-b-reserver]'); const r = await lire(p, '[data-b-reserver]') + ' ' + await lire(p, '[data-billet-txt]');
    ok('[Sur-mesure] Becker : dégustation réservée', /^Table réservée .+2 personnes/.test(r), r); await recu(p, 'Becker, dégustation', /^Dégustation au caveau2 personnes, en français.+ à \d+ h.*Total24 €$/); await fin(p, 'caisse');
  });
  await bloc('Sur-mesure Minett : table', async () => {
    const p = await sm('minett', 'reserver'), Z = '[data-calque] [data-page="reserver"]';
    await p.click(Z + ' [data-m-ok]'); const m1 = await lire(p, '[data-m-msg]'); await rdv(p, Z);
    await p.click(Z + ' .m-table[data-etat="libre"]'); await p.click(Z + ' [data-m-ok]'); const m2 = await lire(p, '[data-m-ok]') + ' ' + await lire(p, '[data-m-resume]');
    ok('[Sur-mesure] Minett : jour, heure et table exigés, puis table réservée', /Il reste|Choisissez/.test(m1) && /^Table réservée/.test(m2), m1 + ' | ' + m2); await recu(p, 'Minett', /^Table [A-J]2 personnes.+Planche à préparerBelval, Rout Äerd, Hauts-Fourneaux, SchmelzTotal11 €$/); await fin(p, 'table');
  });
  await bloc('Sur-mesure Vinyl : disques et atelier', async () => {
    const p = await sm('vinyl', 'bacs'), Z = '[data-calque] [data-panier]';
    await p.click('[data-calque] .v-poch:nth-child(1) .v-carte'); await p.locator('[data-calque] [data-cote="0"]').click({ force: true }); await p.evaluate(() => document.querySelector('[data-calque] [data-cote="3"]').click());
    const t = await lire(p, '[data-pan-total]'); await rdv(p, Z); await p.click(Z + ' [data-pan-ok]'); const m = await lire(p, '[data-pan-msg]');
    ok('[Sur-mesure] Vinyl : deux disques mis de côté et réservés', /^\d+/.test(t) && /^Vos 2 disques vous attendent le/.test(m), t + ' | ' + m);
    await recu(p, 'Vinyl, disques', /^Disques.+ ; .+Passage en boutique.+Total\d+ €$/);
    await p.evaluate(() => SM.mq.vinyl.aller('atelier')); await p.waitForTimeout(200); await p.locator('[data-calque] [data-panne]').first().click(); await rdv(p, '[data-calque] [data-diag]'); await p.click('[data-calque] [data-diag-ok]');
    const d = await lire(p, '[data-diag-msg]'); ok('[Sur-mesure] Vinyl : diagnostic et dépôt à l’atelier', /établi est réservé le/.test(d), d); await recu(p, 'Vinyl, atelier', /^Ce que dit le clientElle ne tourne plus.+Dépôt/); await fin(p, 'disques');
  });
  await bloc('Sur-mesure Forno : deux pizzas et suivi ; Thill : baguier', async () => {
    const p = await sm('forno', 'carte'), F = '[data-calque] .mq-forno ';
    await p.locator(F + '[data-prendre]').first().click(); await p.click(F + '[data-enfourner]'); await p.waitForFunction(() => document.querySelector('[data-calque] .mq-forno').dataset.etat === 'cuit', null, { timeout: 6000 });
    await p.click(F + '[data-autre]'); await p.click(F + '[data-ing-btn="mozza"]'); await p.click(F + '[data-enfourner]'); await p.waitForFunction(() => document.querySelector('[data-calque] .mq-forno').dataset.etat === 'cuit', null, { timeout: 6000 });
    const n = await p.locator(F + '[data-ret]').count(); await p.click(F + '[data-creneau]:not([disabled])'); await p.click(F + '[data-commander]'); await p.waitForTimeout(400);
    ok('[Sur-mesure] Forno : un classique, une deuxième pizza, commande suivie en direct', n >= 1 && await p.locator(F + '[data-suivi]').isVisible(), n + ' ligne(s) au panier');
    await recu(p, 'Forno', /^Pizza 1, .+Pizza 2, .+À emporter\d+ h \d\dTotal/); await fin(p, 'suivi');
    const q = await sm('thill'), J = '[data-calque] .mq-thill ';
    await q.click(J + '[data-mesurer]'); await q.waitForTimeout(200); const v = await q.locator(J + '[data-mesure]').isVisible(); await q.click(J + '[data-mes-suite]'); await q.waitForTimeout(150); const tx = await lire(q, '[data-mes-txt]');
    ok('[Sur-mesure] Thill : le baguier s’ouvre et passe de la pièce à la bague', v && tx.length > 10, tx);
    await q.click(J + '[data-coupe="princesse"]'); await q.click(J + '[data-pave]'); const px = await lire(q, '[data-j-prix]'); ok('[Sur-mesure] Thill : le pavage ajoute 420 €', px === '2 740 €', px);
    await q.fill(J + '[data-gravure]', 'Toujours'); await q.click(J + '.j-panneau [data-aller="rdv"]'); await q.waitForTimeout(200); await q.click(J + '[data-jour="1"]'); await q.click(J + '[data-heure]'); await q.click(J + '[data-confirmer]'); await recu(q, 'Thill', /^Jour et heure.+La bague dessinée.+princesse.+Gravure« Toujours »Total2 780 €$/); await fin(q, 'baguier');
  });

  // les dessins : présents à chaque formule, riches en teintes, et vivants sous le doigt
  const divers = async (p, loc) => { await loc.scrollIntoViewIfNeeded().catch(() => {}); const bb = await loc.boundingBox(), vp = p.viewportSize(), X = Math.max(0, bb.x), Y = Math.max(0, bb.y), b = (await p.screenshot({ timeout: 20000, clip: { x: X, y: Y, width: Math.min(vp.width, bb.x + bb.width) - X, height: Math.min(vp.height, bb.y + bb.height) - Y } })).toString('base64'); return p.evaluate(async b => { const i = new Image(); i.src = 'data:image/png;base64,' + b; await i.decode(); const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'); x.drawImage(i, 0, 0, 64, 64); const d = x.getImageData(0, 0, 64, 64).data, s = new Set(); for (let k = 0; k < d.length; k += 4) s.add((d[k] >> 3) + ',' + (d[k + 1] >> 3) + ',' + (d[k + 2] >> 3)); return s.size; }, b); };
  const DES = { lenz: ['.l-bonbon'], becker: ['.va'], minett: ['.m-verre'], vinyl: ['.v-fond'], forno: ['.p-foyer'], thill: ['.j-bague'] }, C = '[data-calque] ';
  const GESTE = {
    lenz: async p => { const e = () => p.evaluate(() => +getComputedStyle(document.querySelector('[data-calque] .l-bonbon').closest('[style*="--ec"]') || document.querySelector('[data-calque] .l-bonbon')).getPropertyValue('--ec')); const v = []; for (let i = 0; i < 3; i++) { v.push(await e()); await p.locator(C + '.l-bonbon').click({ position: { x: 150, y: 260 } }); await p.waitForTimeout(1400); } v.push(await e()); return [Math.max(...v) - Math.min(...v) > .4, v.join(' ')]; },
    becker: async p => { const c = () => p.evaluate(() => getComputedStyle(document.querySelector('[data-calque] .va')).getPropertyValue('--c1').trim()); const a = await c(); await p.click(C + '[data-saison="hiver"]').catch(() => {}); await p.evaluate(() => { const r = document.querySelector('[data-calque] .b-hero input[type="range"]'); r.value = r.min; r.dispatchEvent(new Event('input', { bubbles: true })); }); await p.waitForTimeout(1800); const b = await c(); return [a !== b, a + ' puis ' + b]; },
    minett: async p => { const c = () => p.evaluate(() => document.querySelector('[data-calque] .m-verre').closest('[data-verse]').getAttribute('data-verse')); const a = await c(); await p.locator(C + '[data-biere-btn="stout"], ' + C + '[data-b="stout"], ' + C + 'button:has-text("Schmelz")').first().click(); await p.waitForTimeout(3200); const b = await c(); return [a !== b && b === 'stout', a + ' puis ' + b]; },
    vinyl: async p => { const t = () => p.evaluate(() => { const e = document.querySelector('[data-calque] .v-disque'); return e.getAttribute('style') + getComputedStyle(e).transform + (e.querySelector('g') ? getComputedStyle(e.querySelector('g')).transform : ''); }); await p.click(C + '[data-lecture]'); await p.waitForFunction(() => SM.son.etat().actif, null, { timeout: 20000 }).catch(() => {}); await p.waitForTimeout(900); const a = await t(); await p.waitForTimeout(300); const b = await t(); p._errs = p._errs.filter(x => !/ScriptProcessorNode is deprecated/.test(x)); return [a !== b, a.slice(0, 60)]; },
    forno: async p => { await p.locator(C + '[data-four]').dispatchEvent('pointerdown'); const a = await p.evaluate(() => !!document.querySelector('[data-calque] .attise')); return [a, 'attisé']; },
    thill: async p => { const f = () => p.evaluate(() => { return [...document.querySelectorAll('[data-calque] .j-feu')].map(e => e.style.opacity).join(' '); }); const b = await p.locator(C + '.j-bague').boundingBox(), v = []; for (const k of [.15, .5, .85]) { await p.mouse.move(b.x + b.width * k, b.y + b.height * .4); await p.waitForTimeout(700); v.push(await f()); } await p.click(C + '[data-metal="blanc"], ' + C + '[data-metal-btn="blanc"]'); await p.waitForTimeout(200); const m = await p.evaluate(() => document.querySelector('[data-calque] .mq').getAttribute('data-metal')); return [new Set(v).size > 1 && m === 'blanc', v.join(' / ') + ' ' + m]; }
  };
  for (const id of Object.keys(DES)) await bloc('dessins ' + id, async () => {
    const p = await page({ attente: 600 }); const l = [];
    for (const n of [1, 2, 3]) { await p.evaluate(([id, n]) => { SM.poserNiveau(id, n); SM.ouvrir(id); }, [id, n]); await p.waitForTimeout(1500); l.push(await divers(p, p.locator(C + DES[id][0]).first())); if (n < 3) { await p.keyboard.press('Escape'); await p.waitForTimeout(500); } }
    ok(`[dessins] ${id} : l'illustration est là dans les trois formules`, l.every(n => n > 60), l.join(' ') + ' teintes');
    const g = await GESTE[id](p); ok(`[dessins] ${id} : elle répond au doigt`, g[0], g[1]); await fin(p, 'dessins ' + id);
  });
  await bloc('dessins : la rue et le néon', async () => {
    const p = await page({ q: '?nom=Chez%20Amado' });
    const r = await p.evaluate(() => { const t = [...document.querySelectorAll('[data-rue-nom]')], r = document.querySelector('.ru-ens rect'); return { noms: t.map(x => x.textContent), calques: document.querySelectorAll('.ru > .cq').length, tient: t[0].getBBox().width <= r.getBBox().width - 8 || t[1].getBBox().width <= r.getBBox().width - 8, fen: document.querySelectorAll('.ru .fen').length }; });
    ok('[dessins] La rue porte le nom du visiteur, sur la devanture et sur le panneau', r.noms.length === 2 && r.noms.every(x => x === 'Chez Amado') && r.calques > 12 && r.tient && r.fen > 9, JSON.stringify(r));
    ok('[dessins] La rue est riche en teintes', await divers(p, p.locator('.hero')) > 120);
    await p.mouse.click(1200, 300); await p.waitForTimeout(60); const e1 = await p.evaluate(() => document.querySelectorAll('.ru .eteinte').length); await p.waitForTimeout(3200); const e2 = await p.evaluate(() => document.querySelectorAll('.ru .eteinte').length);
    ok('[dessins] Un doigt dans la rue : les fenêtres se rallument de proche en proche', e1 > 9 && e2 === 0, e1 + ' puis ' + e2);
    await p.evaluate(() => document.querySelector('.conf-neon').scrollIntoView({ block: 'center', behavior: 'instant' })); await p.waitForTimeout(1200);
    const n = await divers(p, p.locator('.conf-neon')); await p.click('.conf-neon'); const et = await p.evaluate(() => document.querySelector('[data-n-lum]').classList.contains('eteint')); await p.click('.conf-neon'); const al = await p.evaluate(() => !document.querySelector('[data-n-lum]').classList.contains('eteint'));
    ok('[dessins] Le néon est peint, s’éteint et se rallume au toucher', n > 40 && et && al, [n, et, al].join(' '));
    const d = await Promise.all([p.waitForEvent('download', { timeout: 9000 }), p.click('[data-garder]')]).then(x => x[0], () => null); const f = d && await d.path(), o = f && fs.readFileSync(f);
    ok('[dessins] L’image de l’enseigne se télécharge en 1600 × 900', !!o && d.suggestedFilename() === 'enseigne-chez-amado.png' && o.readUInt32BE(16) === 1600 && o.readUInt32BE(20) === 900, d ? d.suggestedFilename() + ' ' + (o.length / 1024).toFixed(0) + ' Ko' : 'rien');
    ok('[dessins] Plus aucune scène en trois dimensions dans la page', !/webgl|gl_FragColor|precision highp/i.test(fs.readFileSync(FILE, 'utf8'))); await fin(p, 'dessins rue');
  });
  // une animation à l'intérieur d'un grand dessin le fait repeindre en entier à chaque image : tout ce qui bouge doit avoir son propre calque
  for (const id of ['page', ...Object.keys(DES)]) await bloc('fluidité ' + id, async () => {
    const p = await page({ attente: 600 }), f = [];
    const dedans = () => p.evaluate(() => new Promise(r => {
      const c = new Set(), k = (e, q) => { let s = e.closest('svg'); if (!s || e === s) return; while (s.parentNode.closest && s.parentNode.closest('svg')) s = s.parentNode.closest('svg'); const n = s.querySelectorAll('*').length; if (n > 70) c.add((s.getAttribute('class') || s.parentNode.className) + ' (' + n + ') ' + q); };
      document.getAnimations().forEach(a => { const e = a.effect && a.effect.target; if (e && a.playState === 'running' && a.effect.getTiming().iterations === Infinity) k(e, a.animationName); });
      const o = new MutationObserver(l => { const v = new Map(); l.forEach(m => v.set(m.target, (v.get(m.target) || 0) + 1)); v.forEach((x, e) => k(e, 'script')); }); setTimeout(() => o.observe(document.body, { attributes: true, subtree: true }), 100); setTimeout(() => { o.disconnect(); r([...c]); }, 500);
    }));
    if (id === 'page') ok('[fluidité] Aucune couleur animée à la racine : elle ferait recalculer toute la page à chaque image', await p.evaluate(() => [document.documentElement, document.body].every(e => !getComputedStyle(e).transitionProperty.includes('--'))));
    if (id === 'page') { const H = await p.evaluate(() => document.body.scrollHeight); for (let y = 0; y < H; y += 1100) { await p.evaluate(y => scrollTo({ top: y, behavior: 'instant' }), y); await p.waitForTimeout(700); f.push(...await dedans()); } f.splice(0, f.length, ...f.filter(x => !/^fixe|script$/.test(x))); }
    else for (const n of [1, 2, 3]) { await p.evaluate(([id, n]) => { SM.poserNiveau(id, n); SM.ouvrir(id); }, [id, n]); await p.waitForTimeout(3600); f.push(...await dedans()); await p.keyboard.press('Escape'); await p.waitForTimeout(500); }
    ok(`[fluidité] ${id} : rien ne bouge en continu à l’intérieur d’un grand dessin`, f.length === 0, [...new Set(f)].join(', ')); await fin(p, 'fluidité ' + id);
  });
  await bloc('dessins sans JavaScript et sans animation', async () => {
    for (const [nom, o] of [['sans JavaScript', { js: false }], ['mouvement réduit', { reduit: true }]]) {
      const p = await page(o); const n = []; for (const id of Object.keys(DES)) { const l = p.locator('.vt[data-vt="' + id + '"]'); await l.scrollIntoViewIfNeeded(); await p.waitForTimeout(150); n.push(await divers(p, l.locator('.vt-cadre'))); }
      ok(`[dessins] ${nom} : les six vitrines et la rue sont dessinées`, n.every(x => x > 45) && await divers(p, p.locator('.hero')) > 100, n.join(' ')); await fin(p, 'dessins ' + nom);
    }
  });

  // la platine joue vraiment
  await bloc('son : la platine Sur-mesure joue, se freine et se tait', async () => {
    const p = await page({ w: 1280, h: 850 }); await p.evaluate(() => { SM.poserNiveau('vinyl', 3); SM.ouvrir('vinyl'); }); await p.waitForTimeout(900);
    const avant = await p.evaluate(() => SM.son.etat().ctx); await p.click('[data-calque] [data-lecture]');
    const joue = await p.waitForFunction(() => { const e = SM.son.etat(); return e.actif && e.r > .9; }, null, { timeout: 25000 }).then(() => true, () => false); const p1 = await p.evaluate(() => SM.son.position()); await p.waitForTimeout(700); const p2 = await p.evaluate(() => SM.son.position());
    await p.click('[data-calque] [data-tours="45"]'); await p.waitForTimeout(1300); const v45 = await p.evaluate(() => SM.son.etat().r);
    await p.keyboard.press('Escape'); await p.waitForTimeout(1300); const e = await p.evaluate(() => SM.son.etat());
    ok('[son] Rien avant le clic, lecture en 33 puis en 45 tours, silence en sortant', avant !== 'running' && joue && p2 !== p1 && v45 > 1.25 && v45 < 1.45 && !e.actif, [avant, joue, p1, p2, v45, JSON.stringify(e)].join(' '));
    p._errs = p._errs.filter(x => !/ScriptProcessorNode is deprecated/.test(x)); await fin(p, 'son');
  });

  // devis en dix secondes, prix du Pro
  await bloc('devis en dix secondes, prix du Pro', async () => {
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
    ok('[devis] Formule, ampoules et prix suivent les besoins', r0[0] === 'Vitrine' && r1[0] === 'Vitrine Pro' && px1 === '499 €' && r2[0] === 'Sur-mesure' && px2[0] === '649 €' && px2[1] === '+ 19 € par mois' && r2[1] === 'Niveau 3 sur 3' && px2[2] === 'forno', [r0, r1, px1, r2, px2].join(' | '));
    ok('[devis] Deux langues et quatre langues s\'excluent, mailto complet', excl === 'false,true' && mail.includes('Formule proposée : Sur-mesure') && mail.includes('Réservations ou rendez-vous'), excl);
    await p.click('[data-devis-ex]'); await p.waitForTimeout(800);
    ok('[devis] L\'exemple ouvre la boutique correspondante', await p.evaluate(() => !document.querySelector('[data-calque]').hidden && document.querySelector('[data-calque-cadre] .mq').dataset.mq === 'forno'));
    const prix = await p.evaluate(() => [...document.querySelectorAll('.tarif-prix, .plaque-prix')].map(e => e.textContent.replace(/\s/g, ' ')));
    ok('[prix] 299, 499 et 649 € partout, plus aucun ancien prix', prix.filter(x => x === '499 €').length === 2 && prix.includes('649 €') && !/\b(449|549|599|890)\s?€/.test(await p.evaluate(() => document.documentElement.outerHTML.replace(/[\u00a0\u202f]/g, ' '))), prix.join(','));
    await fin(p, 'devis');
  });

  // 21 : poids
  const ko = fs.statSync(FILE).size / 1024;
  ok('[21] Poids ≤ 900 000 octets', ko * 1024 <= 900000, Math.round(ko * 1024) + ' octets');

  // 1 : console et réseau (sur tous les tests)
  ok('[1] Zéro erreur ou avertissement dans la console', erreursGlobales.length === 0, erreursGlobales.join(' || ').slice(0, 800));
  ok('[1] Zéro requête réseau externe', externes.length === 0, externes.slice(0, 5).join(' '));

  /* le bas d'une boutique est son pied de page : rien à faire défiler en dessous */
  await bloc('fonds', async () => {
    const p = await page({ w: 390, h: 844, touch: true });
    const r = await p.evaluate(async () => { const o = [], t = ms => new Promise(k => setTimeout(k, ms)); for (const s of ['lenz', 'becker', 'minett', 'vinyl', 'forno', 'thill']) for (const n of [1, 2, 3]) { SM.poserNiveau(s, n); SM.ouvrir(s); await t(260); const c = document.querySelector('.calque-cadre'), v = c.scrollHeight - Math.max(c.clientHeight, Math.round(c.querySelector('.mq').getBoundingClientRect().height)); if (Math.abs(v) > 3) o.push(s + ' ' + n + ' : ' + v + ' px'); SM.fermer(); await t(60); } return o; });
    ok('Aucun vide à faire défiler sous le pied de page des boutiques', r.length === 0, r.join(' | '));
    await fin(p, 'fonds');
  });

  // typographie
  await bloc('typographie', async () => {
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
  });

  await browser.close();
  const e = res.filter(r => !r[1]);
  console.log(`\n${res.length - e.length}/${res.length} tests réussis`);
  fs.writeFileSync(require('path').join(require('os').tmpdir(), 'resultats.json'), JSON.stringify(res, null, 1));
  process.exit(e.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });

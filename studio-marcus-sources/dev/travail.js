/* node dev/travail.js [fichier…] : travail imposé par la page pendant un défilement (Chromium, processeur ×4) : tâches longues, recalculs de style, mises en page, peinture */
const { chromium } = require('playwright'), fs = require('fs');
const EXE = ['/opt/pw-browsers/chromium', '/opt/pw-browsers/chromium'].find(x => fs.existsSync(x));
(async () => {
  const b = await chromium.launch({ executablePath: EXE });
  for (const f of process.argv.slice(2).length ? process.argv.slice(2) : ['out.html']) for (const [n, w, h] of [['iPad', 1180, 820], ['iPhone', 390, 844]]) {
    const p = await (await b.newContext({ viewport: { width: w, height: h }, hasTouch: true, isMobile: true })).newPage(), c = await p.context().newCDPSession(p);
    await p.goto('file://' + require('path').resolve(f)); await p.waitForTimeout(3000); await c.send('Emulation.setCPUThrottlingRate', { rate: 4 });
    const ev = []; c.on('Tracing.dataCollected', e => ev.push(...e.value));
    await c.send('Tracing.start', { transferMode: 'ReportEvents', traceConfig: { includedCategories: ['devtools.timeline', 'toplevel'] } });
    const r = await p.evaluate(() => new Promise(r => { document.documentElement.style.scrollBehavior = 'auto'; const z = performance.now(), l = []; let q = z; requestAnimationFrame(function g() { const t = performance.now(); l.push(t - q); q = t; scrollTo(0, (t - z) * 1.6); if (t - z < 7000) return requestAnimationFrame(g); r([l.length / 7, Math.max(...l)]); }); }));
    const fini = new Promise(r => c.once('Tracing.tracingComplete', r)); await c.send('Tracing.end'); await fini;
    const t = {}; ev.filter(e => e.ph === 'X').forEach(e => { t[e.name] = (t[e.name] || 0) + e.dur / 1000; });
    const lg = ev.filter(e => e.name === 'RunTask' || e.name === 'ThreadControllerImpl::RunTask').filter(e => e.dur > 50000);
    console.log(f.padEnd(16), n.padEnd(7), Math.round(r[0]) + ' i/s, pire ' + Math.round(r[1]) + ' ms |', ['UpdateLayoutTree', 'Layout', 'PrePaint', 'Paint', 'Layerize', 'FunctionCall', 'RasterTask'].map(k => k + ' ' + Math.round(t[k] || 0)).join(', '));
    await p.context().close();
  }
  await b.close();
})();

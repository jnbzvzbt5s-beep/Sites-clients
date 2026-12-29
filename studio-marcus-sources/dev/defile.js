/* node dev/defile.js [fichier…] : fluidité pendant un défilement continu de toute la page, dans le moteur de Safari (iPad puis iPhone).
   PLAYWRIGHT_BROWSERS_PATH doit viser le dossier de WebKit ; VIT=pixels par seconde. */
const { webkit, devices } = require('playwright');
(async () => {
  const b = await webkit.launch(), V = +(process.env.VIT || 1600);
  for (const f of process.argv.slice(2).length ? process.argv.slice(2) : ['out.html']) for (const [n, d] of [['iPad', 'iPad Pro 11 landscape'], ['iPhone', 'iPhone 13']]) {
    const o = { ...devices[d], deviceScaleFactor: 1 }; delete o.defaultBrowserType;
    const p = await (await b.newContext(o)).newPage();
    await p.goto(/^https?:/.test(f) ? f : 'file://' + require('path').resolve(f)); await p.waitForTimeout(3500);
    console.log(f.padEnd(16), n.padEnd(7), await p.evaluate(V => new Promise(r => {
      document.documentElement.style.scrollBehavior = 'auto';
      const H = document.documentElement.scrollHeight - innerHeight, z = performance.now(), l = []; let q = z;
      requestAnimationFrame(function g() {
        const t = performance.now(); l.push([t - q, Math.round(scrollY)]); q = t; const y = (t - z) * V / 1000; scrollTo(0, y);
        if (y < H && t - z < 16000) return requestAnimationFrame(g);
        const s = l.reduce((a, x) => a + x[0], 0), lent = l.filter(x => x[0] > 100);
        r(Math.round(l.length / s * 1000) + ' i/s, ' + Math.round(lent.reduce((a, x) => a + x[0], 0) / s * 100) + ' % du temps bloqué, arrêts de plus de 100 ms : ' + lent.length + ', pires : ' + l.slice().sort((a, b) => b[0] - a[0]).slice(0, 5).map(x => Math.round(x[0]) + ' ms à ' + x[1]).join(', '));
      });
    }), V));
    await p.context().close();
  }
  await b.close();
})();

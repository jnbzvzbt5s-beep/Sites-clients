/* node dev/allume.js [fichier…] : dans le moteur de Safari, délai entre l'arrivée devant une vitrine et son allumage, et pire image de la première seconde */
const { webkit } = require('playwright');
(async () => {
  const b = await webkit.launch();
  for (const f of process.argv.slice(2).length ? process.argv.slice(2) : ['out.html']) for (const [w, h] of [[1440, 900], [834, 1194]]) {
    const p = await (await b.newContext({ viewport: { width: w, height: h }, hasTouch: true })).newPage();
    await p.goto('file://' + require('path').resolve(f)); await p.waitForTimeout(3000);
    const o = [];
    for (const id of ['lenz', 'becker', 'minett', 'vinyl', 'forno', 'thill']) o.push(id + ' ' + await p.evaluate(id => new Promise(r => {
      const v = document.querySelector('[data-vt=' + id + ']'), z = performance.now(); let q = z, pire = 0, lu = 0;
      v.scrollIntoView({ block: 'center', behavior: 'instant' });
      requestAnimationFrame(function g() { const n = performance.now(); pire = Math.max(pire, n - q); q = n; if (!lu && v.classList.contains('allumee')) lu = n - z; if (n - z < 1500) requestAnimationFrame(g); else r(Math.round(lu) + '/' + Math.round(pire)); });
    }), id));
    console.log(f.padEnd(16), w, 'allumée/pire image (ms) :', o.join('  ')); await p.context().close();
  }
  await b.close();
})();

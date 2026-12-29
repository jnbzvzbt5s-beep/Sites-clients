/* La caméra : un Chrome sans fenêtre dont l'horloge avance à la demande, une image à la fois. */
const { spawn } = require('child_process'), http = require('http'), fs = require('fs'), os = require('os'), path = require('path');
const EXE = '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell';
class CDP {
  constructor(ws) { this.ws = ws; this.n = 0; this.att = new Map(); this.ec = []; ws.onmessage = m => { const d = JSON.parse(m.data); if (d.id) { const a = this.att.get(d.id); this.att.delete(d.id); if (a) d.error ? a[1](new Error(a[2] + ' : ' + d.error.message)) : a[0](d.result); } else this.ec.forEach(f => f(d)); }; }
  dire(methode, params = {}, sessionId) { return new Promise((ok, non) => { const id = ++this.n; this.att.set(id, [ok, non, methode]); this.ws.send(JSON.stringify({ id, method: methode, params, sessionId })); }); }
}
async function ouvrir({ w, h, port, dsf = 1 }) {
  const profil = fs.mkdtempSync(path.join(os.tmpdir(), 'camera-'));
  const p = spawn(EXE, ['--remote-debugging-port=' + port, '--force-device-scale-factor=' + dsf, '--user-data-dir=' + profil, '--enable-begin-frame-control', '--run-all-compositor-stages-before-draw', '--disable-new-content-rendering-timeout', '--disable-threaded-animation', '--disable-threaded-scrolling', '--disable-checker-imaging', '--disable-image-animation-resync', '--font-render-hinting=none', '--hide-scrollbars', '--mute-audio', '--force-color-profile=srgb', '--window-size=' + w + ',' + h, '--no-first-run', '--headless', '--no-sandbox', 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
  for (const x of ['SIGTERM', 'SIGINT']) process.on(x, () => process.exit(1)); process.on('exit', () => { try { p.kill(); } catch (e) {} }); let err = ''; p.stderr.on('data', d => { err += d; });
  let ws; for (let i = 0; i < 100 && !ws; i++) { await new Promise(r => setTimeout(r, 100)); const m = /ws:\/\/\S+/.exec(err); if (m) ws = m[0]; }
  if (!ws) throw new Error('Chrome ne démarre pas : ' + err.slice(0, 800));
  const s = new WebSocket(ws); await new Promise((ok, non) => { s.onopen = ok; s.onerror = non; });
  const c = new CDP(s), { targetId } = await c.dire('Target.createTarget', { url: 'about:blank', width: w, height: h, enableBeginFrameControl: true });
  const { sessionId } = await c.dire('Target.attachToTarget', { targetId, flatten: true }), S = (m, x) => c.dire(m, x, sessionId);
  await S('Page.enable'); await S('Runtime.enable');
  c.ec.push(d => { if (d.method === 'Runtime.exceptionThrown') console.log('ERREUR', JSON.stringify(d.params.exceptionDetails).slice(0, 700)); if (d.method === 'Runtime.consoleAPICalled' && /error|warning|log/.test(d.params.type)) console.log('  page :', d.params.args.map(a => a.value ?? a.description).join(' ').slice(0, 500)); });
  await S('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: dsf, mobile: false });
  let base = null, t = 0;
  const attendre = () => new Promise(r => { const f = d => { if (d.method === 'Emulation.virtualTimeBudgetExpired') { c.ec.splice(c.ec.indexOf(f), 1); r(); } }; c.ec.push(f); });
  const cam = {
    S,
    async aller(url) { const r = await S('Emulation.setVirtualTimePolicy', { policy: 'pause', initialVirtualTime: 1798573081 }); base = r.virtualTimeTicksBase; await S('Page.navigate', { url }); },
    /* avance de ms, puis dessine ; rend l'image si on la demande */
    async image(ms, garder) {
      const fin = attendre(); await S('Emulation.setVirtualTimePolicy', { policy: 'pauseIfNetworkFetchesPending', budget: ms, maxVirtualTimeTaskStarvationCount: 100000 }); await fin; t += ms;
      const r = await S('HeadlessExperimental.beginFrame', { frameTimeTicks: base + t, interval: ms, noDisplayUpdates: false, ...(garder ? { screenshot: garder } : {}) });
      return r.screenshotData ? Buffer.from(r.screenshotData, 'base64') : null;
    },
    async dire(expr) { const r = await S('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: false }); if (r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails).slice(0, 600)); return r.result.value; },
    fermer() { try { s.close(); } catch (e) {} p.kill(); }, get t() { return t; }
  };
  return cam;
}
module.exports = { ouvrir };

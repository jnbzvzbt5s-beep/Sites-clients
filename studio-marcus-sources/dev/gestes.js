/* node dev/gestes.js <boutique> <niveau|vt> "code" … : la pire image et le temps bloqué dans la seconde et demie qui suit chaque geste, moteur de Safari */
const {webkit,devices}=require('playwright');const [,,s,n,...L]=process.argv;
(async()=>{const b=await webkit.launch(),o={...devices['iPad Pro 11 landscape'],deviceScaleFactor:+(process.env.DPR||1)};delete o.defaultBrowserType;const p=await (await b.newContext(o)).newPage();p.on('pageerror',x=>console.log('ERR',x.message));
await p.goto(process.env.F||'file://'+require('path').resolve(__dirname,'../../index.html')+'');await p.waitForTimeout(900);
if(n==='vt')await p.evaluate(s=>{document.querySelector('[data-vt='+s+']').scrollIntoView({block:'center',behavior:'instant'})},s);else await p.evaluate(([s,n])=>{SM.poserNiveau(s,+n);SM.ouvrir(s)},[s,n]);
await p.waitForTimeout(2500);await p.evaluate(s=>{window.M=SM.mq[s];window.$q=x=>M.root.querySelector(x);window.G=(c,ms)=>new Promise(r=>{let a=[],q=performance.now(),z=q,t;requestAnimationFrame(function g(){const n=performance.now();a.push(n-q);q=n;if(!t){const x=performance.now();eval(c);t=performance.now()-x}if(n-z<ms)requestAnimationFrame(g);else r(Math.round(1000*a.length/(n-z))+' i/s, script '+Math.round(t)+' ms, images longues : '+a.filter(x=>x>60).map(Math.round).join(' '))})})},s);
for(const c of ['0',...L]){console.log(c.slice(0,60).padEnd(60),await p.evaluate(c=>G(c,1500),c));await p.waitForTimeout(900)}
await b.close()})()

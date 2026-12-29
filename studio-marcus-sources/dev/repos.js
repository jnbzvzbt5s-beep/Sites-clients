/* node dev/repos.js boutique niveau page : combien de temps avant que chaque scène visible soit posée et affinée */
const {chromium}=require('playwright');const [,,id,niv,page]=process.argv;
(async()=>{const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium',args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await (await b.newContext({viewport:{width:600,height:700}})).newPage();await p.goto('file:///home/user/sm/'+(process.env.F||'out.html')+'#boutiques');
await p.evaluate(()=>{try{SM.finIntro&&SM.finIntro()}catch(e){}});await p.waitForTimeout(300);
await p.evaluate(([i,n])=>{SM.poserNiveau(i,n);SM.ouvrir(i)},[id,+niv]);await p.waitForTimeout(400);
if(page&&page!=='-')await p.evaluate(([i,g])=>SM.mq[i].aller(g),[id,page]);await p.waitForTimeout(2500);
await p.evaluate(()=>{SM.contextes.forEach(s=>{s.vivre(false);s.jusqua=0;s.demander();s._i0=s.images})});
const t=Date.now();let l='';for(let k=0;k<14;k++){await p.waitForTimeout(1000);l=await p.evaluate(()=>SM.contextes.filter(s=>s.vis&&SM.calqueMq&&SM.calqueMq.contains(s.cv)).map(s=>{const e=s.etat();return s.boite.className.split(' ')[0]+' '+(s.fini?'fini':'rang '+e.rang)+' images '+(s.images-s._i0)+' n'+e.n+' cout '+e.cout}).join(' | '));if(!/rang/.test(l))break}
if(process.env.QUI)console.log(await p.evaluate(()=>JSON.stringify(SM._qui)));console.log(id,page||'-',((Date.now()-t)/1000).toFixed(1)+' s',l);await b.close()})();

/* node dev/vue.js <boutique> <niveau> <page|-> <ordi|tel|ipad> <sortie> [attente ms] [code JS exécuté dans la page] */
const {chromium,webkit}=require('playwright');
const [,,id,niv,page,app,out,att='2600',code='']=process.argv;
const T={ordi:{width:1440,height:900},ipad:{width:1180,height:820},portrait:{width:834,height:1194},couche:{width:844,height:390},tel:{width:390,height:844}}[app];
(async()=>{
  const mot=process.env.MOTEUR==='webkit'?webkit:chromium;
  const b=await mot.launch(mot===chromium?{executablePath:'/opt/pw-browsers/chromium',args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']}:{});
  const c=await b.newContext({viewport:T,deviceScaleFactor:+(process.env.DPR||1),hasTouch:app!=='ordi',isMobile:mot===chromium&&app!=='ordi',reducedMotion:process.env.REDUIT?'reduce':'no-preference'});
  const p=await c.newPage();const err=[];
  p.on('pageerror',e=>err.push('ERR '+e.message));p.on('console',m=>{if(['error','warning'].includes(m.type())&&!/GPU stall|GL Driver/.test(m.text()))err.push(m.type()+' '+m.text())});
  await p.goto('file://'+require('path').resolve(__dirname,'../../index.html')+''+(process.env.Q||'')+(id!=='-'?'#boutiques':''));
  await p.evaluate(()=>{try{SM.finIntro&&SM.finIntro()}catch(e){}});
  await p.waitForTimeout(400);
  if(id!=='-'){
    await p.evaluate(([id,n])=>{SM.poserNiveau(id,n);SM.ouvrir(id)},[id,+niv]);
    await p.waitForTimeout(500);
    if(page!=='-')await p.evaluate(([id,g])=>SM.mq[id].aller(g),[id,page]);
  }else if(page!=='-')await p.evaluate(s=>{document.querySelector(s).scrollIntoView({block:'start',behavior:'instant'})},page);
  if(code)await p.evaluate(code);
  await p.waitForTimeout(+att);
  if(process.env.HAUT)await p.evaluate(h=>{const s=document.querySelector('[data-calque-cadre]');(s&&s.offsetParent?s:document.scrollingElement).scrollTop=h},+process.env.HAUT);
  if(process.env.HAUT)await p.waitForTimeout(900);
  // NET=1 : scènes figées, à la définition de l'écran, affinées jusqu'au bout, comme sur un vrai appareil au repos
  if(process.env.NET){await p.evaluate(()=>{SM.plein=true;SM.contextes.forEach(s=>{s.vivre(false);s.jusqua=0;s.dens=0;s.n=1;s.demander()})});
    await p.waitForFunction(()=>SM.contextes.every(s=>s.fini||!s.vis||(SM.calqueMq&&!SM.calqueMq.contains(s.cv))),null,{timeout:80000}).catch(()=>err.push('affinage non fini'));await p.waitForTimeout(300)}
  if(process.env.ETAT)console.log(JSON.stringify(await p.evaluate(()=>SM.contextes.map(s=>[s.boite.className.split(' ')[0],s.etat()]))));
  await p.screenshot({path:out,timeout:90000});
  console.log(out,err.slice(0,6).join('\n')||'aucune erreur');
  await b.close();
})();

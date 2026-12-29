/* node dev/vue.js <ordi|ipad|portrait|tel|grand> <vue> [vue…] ; une vue = boutique:niveau:page:attente:sortie[:code] ; « - » pour la page elle-même, page = sélecteur */
const {chromium,webkit}=require('playwright');
const [,,app,...V]=process.argv;
const T={ordi:{width:1440,height:900},grand:{width:2560,height:1440},ipad:{width:1180,height:820},portrait:{width:834,height:1194},tel:{width:390,height:844}}[app];
(async()=>{
  const wk=process.env.MOTEUR==='webkit',b=await (wk?webkit.launch():chromium.launch({executablePath:'/opt/pw-browsers/chromium'}));
  const tactile=app!=='ordi'&&app!=='grand';
  const c=await b.newContext({viewport:T,deviceScaleFactor:+(process.env.DPR||1),hasTouch:tactile,isMobile:!wk&&tactile,javaScriptEnabled:!process.env.SANSJS,reducedMotion:process.env.REDUIT?'reduce':'no-preference'});
  await Promise.all(V.map(async v=>{
    let [id,niv,page,att,out,...code]=v.split(':');code=code.join(':');
    const p=await c.newPage(),err=[];
    p.on('pageerror',e=>err.push('ERR '+e.message+' '+(e.stack||'').split('\n')[1]));p.on('console',m=>{if(['error','warning'].includes(m.type()))err.push(m.type()+' '+m.text())});
    await p.goto('file://'+require('path').resolve(__dirname,'../../index.html')+''+(process.env.Q||'')+(id!=='-'?'#boutiques':''));
    if(!process.env.SANSJS){
      await p.evaluate(()=>{try{SM.finIntro&&SM.finIntro()}catch(e){}});await p.waitForTimeout(400);
      if(id!=='-'){await p.evaluate(([id,n])=>{SM.poserNiveau(id,n);SM.ouvrir(id)},[id,+niv]);await p.waitForTimeout(700);if(page!=='-')await p.evaluate(([id,g])=>SM.mq[id].aller(g),[id,page])}
      else if(page!=='-')await p.evaluate(s=>{document.querySelector(s).scrollIntoView({block:'start',behavior:'instant'})},page);
      if(code)await p.evaluate(code).catch(e=>err.push('code '+e.message));
    }else if(page!=='-')await p.evaluate(s=>{document.querySelector(s).scrollIntoView({block:'start',behavior:'instant'})},page);
    await p.waitForTimeout(+att);
    await p.screenshot({path:'cap/'+out+'.png',timeout:90000});
    console.log(out,err.slice(0,5).join('\n')||'aucune erreur');await p.close();
  }));
  await b.close();
})();

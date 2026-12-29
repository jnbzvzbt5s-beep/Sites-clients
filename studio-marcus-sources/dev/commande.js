/* node dev/commande.js <boutique> <ipad|tel|ordi> <sortie> [attente ms] [oui = répondre] : passe une commande et photographie le téléphone du commerçant */
const {chromium,webkit}=require('playwright');
const [,,id,app,out,att='4200',rep='']=process.argv;
const T={ordi:{width:1440,height:900},ipad:{width:1180,height:820},tel:{width:390,height:844}}[app];
const F={
 lenz:async m=>{SM.mq.lenz.aller('coffret');const z=$('.l-coffret',m);$('[data-cof-surprise]',z).click();$('[data-ruban-btn="framboise"]',z).click();const t=$('[data-cof-mot]',z);t.value='Joyeux anniversaire, Papa !';t.dispatchEvent(new Event('input',{bubbles:true}));$('[data-ag-jour="2"]',z).click();$('[data-ag-heure]:not([disabled])',z).click();$('[data-cof-ok]',z).click()},
 becker:async m=>{SM.mq.becker.aller('caisse');const z=$('.b-caisse',m);for(const k of [0,0,1,2,3,4])$$('[data-plus]',z)[k].click();$('[data-ag-jour="2"]',z).click();$('[data-ag-heure]:not([disabled])',z).click();$('[data-c-ok]',z).click()},
 minett:async m=>{SM.mq.minett.aller('reserver');const z=$('[data-page="reserver"]',m);$('[data-ag-jour="2"]',z).click();$('[data-ag-heure]:not([disabled])',z).click();$('[data-table]:not([disabled])',z).click();$('[data-m-ok]',z).click()},
 vinyl:async m=>{SM.mq.vinyl.aller('bacs');$$('[data-cote]',m)[1].click();$$('[data-cote]',m)[4].click();const z=$('[data-panier]',m);$('[data-ag-jour="2"]',z).click();$('[data-ag-heure]:not([disabled])',z).click();$('[data-pan-ok]',z).click()},
 forno:async m=>{$('[data-langue="de"]',m).click();$('[data-ing-btn="mozza"]',m).click();$('[data-ing-btn="olives"]',m).click();$('[data-enfourner]',m).click();await new Promise(r=>setTimeout(r,3600));$('[data-creneau]',m).click();$('[data-commander]',m).click()},
 thill:async m=>{$('[data-pierre-btn="rubis"]',m).click();const g=$('[data-gravure]',m);g.value='Toujours';g.dispatchEvent(new Event('input',{bubbles:true}));$('[data-jour]',m).click();$('[data-heure]',m).click();$('[data-confirmer]',m).click()}
};
(async()=>{
  const mot=process.env.MOTEUR==='webkit'?webkit:chromium;
  const b=await mot.launch(mot===chromium?{executablePath:'/opt/pw-browsers/chromium',args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']}:{});
  const c=await b.newContext({viewport:T,hasTouch:app!=='ordi',isMobile:mot===chromium&&app!=='ordi',reducedMotion:process.env.REDUIT?'reduce':'no-preference'});
  const p=await c.newPage();const err=[];p.on('pageerror',e=>err.push('ERR '+e.message));p.on('console',m=>{if(m.type()==='error')err.push(m.text())});
  await p.goto('file://'+require('path').resolve(__dirname,'../../index.html')+''+(process.env.Q||'?3d=non')+'#boutiques');await p.evaluate(()=>{try{SM.finIntro&&SM.finIntro()}catch(e){}});await p.waitForTimeout(300);
  await p.evaluate(i=>{SM.poserNiveau(i,3);SM.ouvrir(i)},id);await p.waitForTimeout(700);
  await p.evaluate(`(()=>{const $=(s,r)=>(r||document).querySelector(s),$$=(s,r)=>[...(r||document).querySelectorAll(s)];return (${F[id].toString()})($('.mq[data-mq="${id}"]'))})()`);
  await p.waitForTimeout(+att);
  if(rep){await p.click('.recu-rep');await p.waitForTimeout(3500)}
  console.log(id,await p.evaluate(()=>{const r=document.querySelector('.recu');return r?[...r.querySelectorAll('dl div')].map(d=>d.textContent).join(' | ')+' >> '+(r.querySelector('.recu-bulle')||{textContent:''}).textContent:'PAS DE REÇU '+[...document.querySelectorAll('[role=status]')].map(e=>e.textContent).join('/')}),err.join('\n'));
  await p.screenshot({path:out});await b.close();
})();

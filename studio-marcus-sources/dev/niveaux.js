// photographie une boutique dans ses trois formules : node dev/niveaux.js forno ipad  (PG=carte, ENTIER=1)
const {chromium}=require('playwright');
const T={ipad:[1180,820],tel:[390,844],port:[834,1194],bureau:[1440,900],'4k':[2560,1440]};
(async()=>{const [,,ids,f='ipad']=process.argv,[w,h]=T[f];const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium',args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 await Promise.all(ids.split(',').map(async id=>{
  const p=await b.newPage({viewport:{width:w,height:h},deviceScaleFactor:+(process.env.DPR||1),isMobile:f==='tel',hasTouch:f!=='bureau'});const er=[];
  p.on('pageerror',e=>er.push(e.message));p.on('console',m=>{if(/error|warning/.test(m.type())&&!/GPU|WebGL|GL Driver/.test(m.text()))er.push(m.text())});
  await p.goto('file://'+require('path').resolve(__dirname,'../../index.html')+'');await p.waitForTimeout(700);
  for(const n of [1,2,3]){
   await p.evaluate(([id,n])=>{if(!SM.calqueMq){SM.ouvrir(id)}SM.poserNiveau(id,n)},[id,n]);
   if(process.env.PG)await p.evaluate(([id,pg])=>{if(SM.niv(id)>1)SM.mq[id].aller(pg)},[id,process.env.PG]);
   await p.waitForTimeout(+(process.env.ATT||3500));
   if(process.env.ENTIER)await p.evaluate(()=>{const c=document.querySelector('[data-calque-cadre]');c.style.height=c.firstElementChild.offsetHeight+'px'}),await p.setViewportSize({width:w,height:Math.min(5200,await p.evaluate(()=>document.querySelector('[data-calque-cadre] .mq').offsetHeight+62))}),await p.waitForTimeout(700);
   await p.screenshot({path:`cap/n-${id}-${n}.png`});
   if(process.env.ENTIER)await p.setViewportSize({width:w,height:h});
  }
  console.log(id,er.length?er.slice(0,4):'ok');await p.close();
 }));await b.close()})();

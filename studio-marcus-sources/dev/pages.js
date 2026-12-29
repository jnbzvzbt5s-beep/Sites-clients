// node dev/pages.js boutique niveau format page,page…  -> cap/p-boutique-niveau-page.png (page entière)
const {chromium}=require('playwright');const T={ipad:[1180,820],tel:[390,844],port:[834,1194],bureau:[1440,900]};
(async()=>{const [,,id,niv,f,pgs]=process.argv,[w,h]=T[f];const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium',args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const p=await b.newPage({viewport:{width:w,height:h},isMobile:f==='tel',hasTouch:f!=='bureau'});p.on('pageerror',e=>console.log('ERR',e.message));
 await p.goto('file://'+require('path').resolve(__dirname,'../../index.html')+'');await p.waitForTimeout(500);await p.evaluate(([id,n])=>{SM.ouvrir(id);SM.poserNiveau(id,n)},[id,+niv]);await p.waitForTimeout(1200);
 for(const g of pgs.split(',')){if(+niv>1)await p.evaluate(([id,g])=>SM.mq[id].aller(g),[id,g]);await p.waitForTimeout(1200);
  const H=await p.evaluate(()=>document.querySelector('[data-calque-cadre] .mq').offsetHeight);await p.setViewportSize({width:w,height:Math.max(h,Math.min(6000,H+58))});await p.waitForTimeout(+(process.env.ATT||2500));
  await p.screenshot({path:`cap/p-${id}-${niv}-${g}${f==="tel"?"-tel":""}.png`});await p.setViewportSize({width:w,height:h})}
 console.log(id,niv,'fait');await b.close()})();

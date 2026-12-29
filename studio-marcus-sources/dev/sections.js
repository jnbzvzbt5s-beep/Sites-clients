/* node dev/sections.js <ipad|tel|ordi|portrait> <préfixe> : une image par section de l'écrin, scènes en pleine définition */
const {chromium}=require('playwright');
const [,,app,pre]=process.argv;
const T={ordi:{width:1440,height:900},ipad:{width:1180,height:820},portrait:{width:834,height:1194},tel:{width:390,height:844}}[app];
(async()=>{
  const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium',args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
  const c=await b.newContext({viewport:T,hasTouch:app!=='ordi',isMobile:app!=='ordi'}),p=await c.newPage();
  p.on('pageerror',e=>console.log('ERR',e.message));
  await p.goto('file://'+require('path').resolve(__dirname,'../../index.html')+'');await p.evaluate(()=>{try{SM.finIntro&&SM.finIntro()}catch(e){}});await p.waitForTimeout(2200);
  const n=await p.evaluate(()=>{const l=[...document.querySelectorAll('.hero,.manifeste,.rue-entree,.vt,main>section:not(.rue):not(.hero),footer')];l.forEach((e,i)=>e.setAttribute('data-vue-n',i));return l.map(e=>(e.id||e.className).toString().slice(0,30))});
  let k=0;
  for(let i=0;i<n.length;i++){
    const h=await p.evaluate(i=>{const e=document.querySelector('[data-vue-n="'+i+'"]'),r=e.getBoundingClientRect();return r.height},i);
    for(let y=0;y<Math.max(1,h-T.height*.35)&&y<T.height*3;y+=T.height*.86){
      await p.evaluate(([i,y])=>{const e=document.querySelector('[data-vue-n="'+i+'"]');scrollTo({top:e.getBoundingClientRect().top+scrollY+y-40,behavior:'instant'})},[i,y]);
      await p.waitForTimeout(900);
      const f=pre+String(k++).padStart(2,'0')+'.png';await p.screenshot({path:f,timeout:60000});console.log(f,n[i]);
    }
  }
  await b.close();
})();

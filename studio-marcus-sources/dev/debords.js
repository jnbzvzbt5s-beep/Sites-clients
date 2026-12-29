/* node dev/debords.js [largeur…] : cherche ce qui dépasse, se casse ou devient trop petit au doigt, dans chaque boutique, niveau et page */
const {chromium,webkit}=require('playwright');
const L=process.argv.slice(2).map(Number);if(!L.length)L.push(320,390,744,834,1024,1180,1366);
const MIN={lenz:1,becker:1,minett:2,vinyl:2,forno:3,thill:3};
(async()=>{
  const wk=process.env.MOTEUR==='webkit',b=await(wk?webkit:chromium).launch(wk?{}:{executablePath:'/opt/pw-browsers/chromium'});
  let total=0;
  await Promise.all(L.map(async w=>{
    const c=await b.newContext({viewport:{width:w,height:w<700?844:w<900?1100:820},reducedMotion:'reduce',hasTouch:true}),p=await c.newPage();
    p.on('pageerror',e=>console.log('ERR',e.message));
    await p.goto('file://'+require('path').resolve(__dirname,'../../index.html')+'?3d=non');await p.waitForTimeout(300);
    const r=await p.evaluate(async MIN=>{
      const out=[],att=ms=>new Promise(r=>setTimeout(r,ms)),calque=document.querySelector('[data-calque]');
      for(const id of Object.keys(MIN))for(let n=MIN[id];n<=3;n++){
        SM.poserNiveau(id,n);SM.ouvrir(id);await att(60);
        const mq=calque.querySelector('.mq'),pages=[...new Set([...mq.querySelectorAll('[data-pg-btn],[role="tab"]')].filter(e=>e.getClientRects().length).map(e=>e.getAttribute('data-pg-btn')||e.getAttribute('data-onglet')||e.getAttribute('aria-controls')||''))];
        const tabs=[...mq.querySelectorAll('[data-pg-btn],[role="tab"]')].filter(e=>e.getClientRects().length);
        for(let k=0;k<Math.max(1,tabs.length);k++){
          if(tabs[k]){tabs[k].click();await att(40)}
          const R=mq.getBoundingClientRect(),lieu=id+' '+n+' '+(tabs[k]?tabs[k].textContent.trim().slice(0,14):'-');
          const dejaVu=new Set();
          mq.querySelectorAll('*').forEach(e=>{
            if(!e.getClientRects().length||e.closest('svg')&&e.tagName!=='svg'||e.closest('[aria-hidden="true"],.sc3d,.repli,.sr'))return;
            const s=getComputedStyle(e);if(s.visibility==='hidden'||s.pointerEvents==='none'&&s.position==='absolute')return;
            // dans un rail qui défile, dépasser est voulu
            for(let q=e.parentElement;q&&q!==mq;q=q.parentElement){const o=getComputedStyle(q).overflowX;if(o==='auto'||o==='scroll')return}
            const r=e.getBoundingClientRect(),cle=e.className&&e.className.toString().slice(0,30)||e.tagName;
            if((r.right>R.right+1.5||r.left<R.left-1.5)&&r.width>4&&!dejaVu.has('D'+cle)){dejaVu.add('D'+cle);out.push(lieu+' : dépasse de '+Math.round(Math.max(r.right-R.right,R.left-r.left))+' px, '+e.tagName+'.'+cle+' « '+e.textContent.trim().slice(0,24)+' »')}
            if(e.tagName==='BUTTON'&&!e.disabled&&(r.height<30||r.width<30)&&!dejaVu.has('P'+cle)){dejaVu.add('P'+cle);out.push(lieu+' : petit au doigt '+Math.round(r.width)+'×'+Math.round(r.height)+', '+(cle||e.tagName)+' « '+(e.textContent.trim()||e.getAttribute('aria-label')||'').slice(0,20)+' »')}
            if(/logo|onglets|liens/.test(cle)&&e.children.length<3&&/logo/.test(cle)&&r.height>62&&!dejaVu.has('L')){dejaVu.add('L');out.push(lieu+' : logo sur deux lignes')}
            if(e.tagName==='BUTTON'&&e.scrollWidth>e.clientWidth+2&&s.overflow!=='visible'&&!dejaVu.has('T'+cle)){dejaVu.add('T'+cle);out.push(lieu+' : texte coupé dans '+cle+' « '+e.textContent.trim().slice(0,24)+' »')}
          });
        }
        SM.fermer();await att(20);
      }
      return out;
    },MIN);
    total+=r.length;console.log('— '+w+' px : '+(r.length||'rien')+(r.length?'\n   '+r.join('\n   '):''));
    await c.close();
  }));
  console.log(total+' défaut(s)');await b.close();
})();

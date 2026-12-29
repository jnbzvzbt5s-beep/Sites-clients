/* node dev/ecrin.js : débords, cibles trop petites, titres veufs et images de l'écrin, à toutes les largeurs */
const {chromium}=require('playwright');
const L=[320,360,390,430,600,744,834,1024,1180,1366,1680];
(async()=>{
  const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium'});let n=0;
  for(const w of L){
    const c=await b.newContext({viewport:{width:w,height:w<700?844:820},reducedMotion:'reduce',hasTouch:true}),p=await c.newPage();
    await p.goto('file://'+require('path').resolve(__dirname,'../../index.html')+'?3d=non');await p.waitForTimeout(400);
    const r=await p.evaluate(()=>{
      const out=[],W=document.documentElement.clientWidth,vu=new Set();
      if(document.documentElement.scrollWidth>W+1)out.push('la page défile en largeur : '+document.documentElement.scrollWidth);
      document.querySelectorAll('body *').forEach(e=>{
        if(e.closest('.mq,svg,[aria-hidden="true"],[data-calque],.sr')||!e.getClientRects().length)return;
        for(let q=e.parentElement;q&&q!==document.body;q=q.parentElement){const o=getComputedStyle(q).overflowX;if(o==='auto'||o==='scroll')return}
        const r=e.getBoundingClientRect(),s=getComputedStyle(e),cle=(e.className||e.tagName).toString().slice(0,40);
        if(s.visibility==='hidden'||r.width<2)return;
        if((r.right>W+1.5||r.left<-1.5)&&!vu.has(cle)&&!/rue-|halo|ambiance|passage/.test(cle)){vu.add(cle);out.push('dépasse : '+cle)}
        if(/^(BUTTON|A)$/.test(e.tagName)&&r.height<30&&s.display!=='inline'&&!vu.has('p'+cle)){vu.add('p'+cle);out.push('petit : '+cle+' '+Math.round(r.width)+'×'+Math.round(r.height)+' « '+e.textContent.trim().slice(0,22)+' »')}
        if(/^H[12]$/.test(e.tagName)&&e.textContent.trim().length>12){ // dernier mot seul sur sa ligne
          const g=document.createRange(),t=[...e.childNodes].reverse().find(x=>x.nodeType===3&&x.textContent.trim());
          if(t){const m=t.textContent.trimEnd(),i=m.search(/\S+$/);g.setStart(t,i);g.setEnd(t,m.length);const a=g.getBoundingClientRect();g.setStart(t,0);g.setEnd(t,Math.max(1,i-1));const h=g.getBoundingClientRect();
            if(i>0&&a.top>h.bottom-6&&m.length-i<8)out.push('mot seul : « '+m.slice(-26)+' »')}}
      });
      return out});
    n+=r.length;console.log(w+' px : '+(r.length?'\n   '+r.join('\n   '):'rien'));await c.close();
  }
  console.log(n+' remarque(s)');await b.close();
})();

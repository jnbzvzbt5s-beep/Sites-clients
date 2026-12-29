/* règles dont le sélecteur ne trouve rien dans la page, même en ouvrant toutes les boutiques à tous les niveaux */
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium'});const p=await b.newPage({viewport:{width:1280,height:900}});await p.goto('file://'+require('path').resolve(__dirname,'../../index.html')+'');await p.waitForTimeout(1500);
const vus=await p.evaluate(async()=>{const vu=new Set(),tous=new Map();
 const net=s=>s.replace(/::?(before|after|hover|focus-visible|focus-within|focus|active|checked|disabled|placeholder|-webkit-[\w-]+|-moz-[\w-]+|marker|first-letter|selection|target|backdrop|view-transition[\w-]*(\([^)]*\))?)/g,'');
 function regles(l){for(const r of l){if(r.selectorText){for(const s of r.selectorText.split(/,(?![^(]*\))/)){const n=net(s).trim();if(!tous.has(n))tous.set(n,s.trim()+' ['+r.cssText.length+']')}}else if(r.cssRules&&!(r instanceof CSSKeyframesRule))regles(r.cssRules)}}
 for(const s of document.styleSheets)regles(s.cssRules);
 const pass=()=>{for(const n of tous.keys())if(!vu.has(n)){try{if(!n||document.querySelector(n))vu.add(n)}catch(e){vu.add(n)}}};
 pass();const dodo=t=>new Promise(r=>setTimeout(r,t));
 for(const id of ['lenz','becker','minett','vinyl','forno','thill'])for(const n of [1,2,3]){SM.poserNiveau(id,n);SM.ouvrir(id);await dodo(250);pass();const m=SM.mq[id];if(n>1)for(const pg of document.querySelectorAll('.mq[data-mq="'+id+'"] [data-pg]')){try{m.aller(pg.getAttribute('data-pg').split(' ')[0])}catch(e){}await dodo(60);pass()}SM.fermer();await dodo(200);pass()}
 return [...tous].filter(([n])=>!vu.has(n)).map(x=>x[1])});
console.log(vus.length);console.log(vus.join('\n'));await b.close()})()

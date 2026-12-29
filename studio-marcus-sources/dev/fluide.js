/* node dev/fluide.js [fichier] [ipad|tel] : la fluidité dans le moteur de Safari, à l'accueil, devant chaque vitrine (pendant sa visite) et dans chaque boutique.
   PLAYWRIGHT_BROWSERS_PATH doit viser le dossier de WebKit ; QUOI=accueil,vitrines,sections,boutiques ; NIV=123 ; MS=durée.
   Sans carte graphique, bouger un seul carré de 10 px plafonne à « témoin » : une scène animée en continu ne peut pas faire mieux ici. */
const {webkit,devices}=require('playwright');const A=process.argv.slice(2),f=A.find(x=>x.startsWith('file:')||x.startsWith('http'))||'file://'+require('path').resolve(__dirname,'../out.html'),d=A.includes('tel')?'iPhone 13':'iPad Pro 11 landscape',Q=(process.env.QUOI||'accueil,vitrines,sections,boutiques').split(','),MS=+(process.env.MS||1500);
(async()=>{const b=await webkit.launch(),o={...devices[d],deviceScaleFactor:+(process.env.DPR||1)};delete o.defaultBrowserType;const p=await (await b.newContext(o)).newPage();p.on('pageerror',x=>console.log('ERR',x.message));
await p.goto(f);await p.waitForTimeout(3500);
await p.evaluate(()=>{window.F=(ms,car)=>new Promise(r=>{let a=[],z=performance.now(),q=z;requestAnimationFrame(function g(){const n=performance.now();a.push(n-q);q=n;if(car)car.style.transform='translateX('+n%200+'px)';if(n-z<ms)requestAnimationFrame(g);else r(String(Math.round(1000*a.length/(n-z))).padStart(3)+' i/s, pire image '+Math.round(Math.max(...a))+' ms, '+Math.round(a.reduce((s,x)=>s+Math.max(0,x-50),0)/(n-z)*100)+' % du temps bloqué')})})});
const F=(ms=MS)=>p.evaluate(ms=>F(ms),ms),dit=async(n,ms)=>console.log(n.padEnd(20),await F(ms)),va=async(s,b)=>{await p.evaluate(([s,b])=>document.querySelector(s).scrollIntoView({block:b,behavior:'instant'}),[s,b]);await p.waitForTimeout(1500)};
const V=(process.env.SEUL||'lenz,becker,minett,vinyl,forno,thill').split(',');
if(Q.includes('accueil'))await dit('accueil');
if(Q.includes('vitrines'))for(const s of V){await va('[data-vt='+s+']','center');await dit('vitrine '+s)}
if(Q.includes('sections'))for(const s of ['#vitrine','.chantier','#tarifs','#devis'])if(await p.$(s)){await va(s,'start');await dit(s)}
if(Q.includes('boutiques'))for(const s of V)for(const n of (process.env.NIV||'3').split('')){await p.evaluate(([s,n])=>{SM.poserNiveau(s,+n);SM.ouvrir(s)},[s,n]);await p.waitForTimeout(2500);await dit('boutique '+s+' '+n);
if(process.env.TEMOIN)console.log('   témoin',await p.evaluate(()=>{const e=document.querySelector('[data-calque]'),c=document.createElement('i');c.style.cssText='position:fixed;left:9px;top:300px;width:10px;height:10px;z-index:9999;will-change:transform;background:#a33';e.appendChild(c);return F(1000,c).then(x=>{c.remove();return x})}));
await p.evaluate(()=>SM.fermer());await p.waitForTimeout(400)}
await b.close()})()

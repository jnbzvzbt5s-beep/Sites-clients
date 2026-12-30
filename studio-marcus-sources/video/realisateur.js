/* Le réalisateur : doigt, caméra, légendes, formules. Tout est calé sur la musique, et chaque geste s'écrit dans R.journal pour la bande-son. */
(function(){
var $=function(s,r){return (r||document).querySelector(s)},L=[],t0=0,id=new URLSearchParams(location.search).get('m');
var ease=function(u){return u<.5?4*u*u*u:1-Math.pow(-2*u+2,3)/2},sort=function(u){return 1-Math.pow(1-u,3)},rebond=function(u){var c=1.2;return 1+(c+1)*Math.pow(u-1,3)+c*Math.pow(u-1,2)};
var R=window.R={journal:[],fini:false,pret:false,id:id};
/* ?ecran=1 : l'écran du téléphone seul, plein cadre, pour le glisser dans un autre film */
var ECRAN=/ecran=1/.test(location.search);if(ECRAN){var st=document.createElement('style');st.textContent='html,body{height:1080px!important}.plateau>:not(.tel),.coque,.eclat{display:none!important}.ecran{border-radius:0!important}';document.head.appendChild(st)}
function maint(){return performance.now()-t0}
R.maint=maint;
R.son=function(n,p){R.journal.push(Object.assign({t:Math.round(maint()*10)/10,n:n},p||{}))};
function attends(ms){return new Promise(function(ok){setTimeout(ok,Math.max(0,ms))})}
/* une animation : fn reçoit 0 → 1 à chaque image */
function anime(ms,fn,e){return new Promise(function(ok){var d=performance.now();(function f(){var u=Math.min(1,(performance.now()-d)/ms);fn((e||ease)(u));if(u<1)requestAnimationFrame(f);else ok()})()})}
R.anime=anime;R.attends=attends;
/* la grille musicale */
R.b=function(n){return attends(n*R.temps)};
R.cale=function(n,mini){var p=n*R.temps,x=maint()+(mini||0);return Math.ceil((x-2)/p)*p};
R.mesure=function(n,mini){return attends(R.cale((n||1)*R.parMesure,mini)-maint())};
/* ---- la caméra ---- */
var tel=$('.tel'),cam={z:1,but:1,x:195,y:390,d:0,b:0},HAUT=148,G=90.5;
function poseCam(){
  var z=cam.z*(1+cam.b),w=359*z,mx=Math.max(0,(w-505)/2),dx=270-w/2+Math.max(-mx,Math.min(mx,(195-cam.x)*.920513*z));
  if(ECRAN){tel.style.transform='scale('+540/359+')';return}
  tel.style.transform='translate('+dx.toFixed(2)+'px,'+(HAUT+cam.d-(z-cam.z)*300).toFixed(2)+'px) scale('+z.toFixed(4)+')';
  $('.voile-b').style.opacity=Math.max(0,Math.min(1,(cam.z-1)/.08));
}
/* hauteur de page réellement visible au-dessus du bandeau de formule */
function visible(){return Math.min(736,(866-HAUT)/(.920513*cam.but)-44)}
R.cam=function(z,ou,n){
  cam.but=z;var a=Object.assign({},cam),p=ou?(typeof ou==='string'?centre(R.el(ou)):{x:ou[0],y:ou[1]}):{x:195,y:390};
  return anime((n||2)*R.temps,function(u){cam.z=a.z+(z-a.z)*u;cam.x=a.x+(p.x-a.x)*u;cam.y=a.y+(p.y-a.y)*u;poseCam()});
};
/* ---- la maquette ---- */
var fr=$('iframe'),W,SM,doc,cadre;
R.el=function(s){var l=doc.querySelectorAll('[data-calque] '+s.split(',').join(',[data-calque] ')),i,r;for(i=0;i<l.length;i++){r=l[i].getBoundingClientRect();if(r.width&&r.height&&W.getComputedStyle(l[i]).visibility!=='hidden')return l[i]}throw new Error('introuvable à '+Math.round(maint())+' ms : '+s)};
R.la=function(s){try{return !!R.el(s)}catch(e){return false}};
function centre(e){var r=e.getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2+44}}
R.centre=centre;
/* la page défile sous le doigt, d'un mouvement souple */
R.defile=function(ou,n,sans){
  var a=cadre.scrollTop,mx=cadre.scrollHeight-cadre.clientHeight,v;
  if(typeof ou==='string'){var r=R.el(ou).getBoundingClientRect();v=a+r.top+r.height/2-visible()*.5}else v=ou<=1?ou*mx:ou;
  v=Math.max(0,Math.min(mx,v));if(Math.abs(v-a)<4)return Promise.resolve();if(!sans)R.son('glisse',{d:n*R.temps,v:Math.abs(v-a)});
  return anime(n*R.temps,function(u){cadre.scrollTop=a+(v-a)*u});
};
/* place le haut d'un élément à tant de pixels du bord */
R.haut=function(s,marge,n,sans){var r=R.el(s).getBoundingClientRect();return R.defile(Math.max(2,cadre.scrollTop+r.top-(marge||0)),n||2,sans)};
/* ---- le doigt ---- */
var doi=$('.doigt'),ond=$('.onde'),dg={x:300,y:900,o:0,s:1};
function poseDoigt(){doi.style.transform='translate('+(dg.x*.920513).toFixed(2)+'px,'+(dg.y*.920513).toFixed(2)+'px) scale('+dg.s.toFixed(3)+')';doi.style.opacity=dg.o}
var repos=0;function veille(){var j=++repos;attends(620).then(function(){if(j===repos&&dg.o>.5)R.range()})}
R.range=function(){repos++;var o=dg.o;return anime(260,function(u){dg.o=o*(1-u);poseDoigt()})};
function vaVers(p,ms){repos++;var a={x:dg.x,y:dg.y,o:dg.o},dx=p.x-a.x,dy=p.y-a.y,c=Math.min(40,Math.hypot(dx,dy)*.12);if(a.o<.1){a.x=p.x+70;a.y=p.y+150;dx=-70;dy=-150;c=10}
  return anime(ms,function(u){var s=Math.sin(u*Math.PI)*c;dg.x=a.x+dx*u+s*.5;dg.y=a.y+dy*u-s*.6;dg.o=Math.min(1,a.o+u*2.4);poseDoigt()})}
function appuie(){
  anime(70,function(u){dg.s=1-.22*u;poseDoigt()},sort).then(function(){return anime(240,function(u){dg.s=.78+.22*u;poseDoigt()},sort)});
  var X=dg.x*.920513,Y=dg.y*.920513;anime(520,function(u){ond.style.opacity=(1-u)*.95;ond.style.transform='translate('+X+'px,'+Y+'px) scale('+(.8+1.7*u)+')'},sort);
}
async function amene(e){
  var h=e.parentElement;while(h&&h!==cadre&&!(h.scrollWidth>h.clientWidth+4&&/auto|scroll/.test(W.getComputedStyle(h).overflowX)))h=h.parentElement;
  if(h&&h!==cadre){var r=e.getBoundingClientRect(),z=h.getBoundingClientRect();if(r.left<z.left+6||r.right>z.right-6){var a=h.scrollLeft,v=a+r.left-z.left-(z.width-r.width)/2;await anime(R.temps*.8,function(u){h.scrollLeft=a+(v-a)*u})}}
  if(cadre.contains(e)){var q=e.getBoundingClientRect();if(q.top<14||q.bottom>visible()-16){var b=cadre.scrollTop,w=Math.max(0,Math.min(cadre.scrollHeight-cadre.clientHeight,b+q.top+q.height/2-visible()*.55));if(Math.abs(w-b)>4){R.son('glisse',{d:R.temps*1.2,v:Math.abs(w-b)});await anime(R.temps*1.2,function(u){cadre.scrollTop=b+(w-b)*u})}}}
}
/* va, puis appuie pile sur un temps (ou un demi-temps) ; o : son, p, g grille, dx/dy, mini, sec */
R.touche=async function(s,o){
  o=o||{};var e=R.el(s);if(!o.fixe)await amene(e);
  var p=centre(e);p.x+=o.dx||0;p.y+=o.dy||0;
  var but=R.cale(o.g||1,o.mini||260),d=but-maint();await vaVers(p,Math.min(d,o.vif||620)*.999);await attends(but-maint());
  var q=centre(e);if(Math.hypot(q.x+(o.dx||0)-dg.x,q.y+(o.dy||0)-dg.y)>9&&!o.fixe){dg.x=q.x+(o.dx||0);dg.y=q.y+(o.dy||0);poseDoigt()}
  appuie();R.son('appui',{x:dg.x});if(o.son)R.son(o.son,Object.assign({x:dg.x},o.p));
  if(o.fais)o.fais();else if(o.pointe){pointe(e,'pointerdown',p);await attends(50);pointe(e,'pointerup',p)}else e.click();
  veille();
};
function pointe(e,t,p){e.dispatchEvent(new W.PointerEvent(t,{bubbles:true,cancelable:true,pointerId:7,pointerType:'touch',isPrimary:true,button:t==='pointermove'?-1:0,buttons:t==='pointerup'?0:1,clientX:p.x,clientY:p.y-44}))}
/* le doigt reste posé et suit un chemin : f(u) rend {x,y} dans la page du téléphone */
R.trace=async function(s,f,n,o){
  o=o||{};var e=R.el(s),but=R.cale(o.g||1,300);await vaVers(f(0),(but-maint())*.999);await attends(but-maint());appuie();R.son('appui',{x:dg.x});pointe(e,'pointerdown',f(0));
  if(o.son)R.son(o.son,Object.assign({d:n*R.temps},o.p));
  await anime(n*R.temps,function(u){var p=f(u);dg.x=p.x;dg.y=p.y;poseDoigt();pointe(e,'pointermove',p);if(o.suit)o.suit(u,p)},o.e||function(u){return u});
  pointe(e,'pointerup',f(1));veille();
};
/* un curseur de réglage glisse sous le doigt */
R.regle=async function(s,de,a,n,o){
  o=o||{};var e=R.el(s);await amene(e);var r=e.getBoundingClientRect(),mi=+e.min||0,mx=+e.max||100,m=13;
  function pt(v){return {x:r.left+m+(r.width-2*m)*(v-mi)/(mx-mi),y:r.top+r.height/2+44}}
  var but=R.cale(1,300);await vaVers(pt(de),(but-maint())*.999);await attends(but-maint());dg.s=.84;R.son('appui',{x:dg.x});if(o.son)R.son(o.son,Object.assign({d:n*R.temps},o.p));
  await anime(n*R.temps,function(u){var v=de+(a-de)*u,p=pt(v);e.value=v;e.dispatchEvent(new W.Event('input',{bubbles:true}));dg.x=p.x;dg.y=p.y;poseDoigt()});dg.s=1;poseDoigt();veille();
};
/* on écrit au clavier, lettre par lettre */
R.ecrit=async function(s,t,n){var e=R.el(s),i;for(i=1;i<=t.length;i++){e.value=t.slice(0,i);e.dispatchEvent(new W.Event('input',{bubbles:true}));R.son('touche');await attends(n||85)}};
/* ---- les légendes ---- */
var hh=$('.leg h1'),pp=$('.leg p'),lj=0;
function nb(t){return t.replace(/ ([?!:;»€])/g,'\u00a0$1').replace(/« /g,'«\u00a0').replace(/'/g,'\u2019')}
R.dit=async function(a,b,ens){
  var j=++lj;if(hh.textContent){await anime(230,function(u){hh.style.transform='translateY('+(-135*u)+'%)';pp.style.transform='translateY('+(-140*u)+'%)'},function(u){return u*u});if(j!==lj)return}
  hh.className=ens?'enseigne':'';hh.textContent=nb(a);pp.textContent=nb(b||'');hh.style.fontSize='';
  var w=hh.scrollWidth;if(w>492)hh.style.fontSize=(parseFloat(getComputedStyle(hh).fontSize)*492/w)+'px';if(pp.scrollWidth>494)console.warn('sous-titre trop long : '+b);
  if(!ens)R.son('mot');
  anime(560,function(u){if(j===lj)hh.style.transform='translateY('+(130*(1-u))+'%)'},sort);await attends(90);await anime(560,function(u){if(j===lj)pp.style.transform='translateY('+(130*(1-u))+'%)'},sort);
};
/* ---- la formule ---- */
var F=[0,['Vitrine',299],['Vitrine Pro',499],['Sur-mesure',649]],niv=1;
function pose(n,prix){
  $('[data-nom]').textContent=F[n][0];$('[data-prix]').textContent=prix+'\u00a0€';
  [].forEach.call(document.querySelectorAll('.amp i'),function(e,i){e.style.background=i<n?'var(--accent-clair)':'';e.style.boxShadow=i<n?'0 0 12px var(--accent-clair)':''});
}
/* on monte d'une formule, sur le premier temps d'une mesure */
R.monte=async function(n){
  R.range();var but=R.cale(R.parMesure,R.temps*1.6);R.son('_attente',{ms:but-maint(),v:n});var avant=Math.min(but-maint(),2*R.temps);R.cam(1,null,Math.min(2,(but-maint())/R.temps));
  await attends(but-avant-maint());R.son('elan',{d:avant});await attends(but-200-maint());
  SM.monterNiveau(id,n);
  await attends(but-maint());R.son('niveau',{v:n});
  var de=F[n-1][1],a=F[n][1],ec=$('.eclat'),f=$('.formule'),vu=0;niv=n;pose(n,de);
  anime(900,function(u){pose(n,Math.round(de+(a-de)*u));f.style.transform='translateX(-50%) scale('+(1+.16*Math.sin(Math.min(1,u*1.05)*Math.PI))+')'},sort);
  anime(820,function(u){ec.style.opacity=Math.sin(u*Math.PI);ec.style.left=(-70+190*u)+'%'},ease);
  anime(760,function(u){cam.b=.035*Math.sin(u*Math.PI);poseCam()},sort);
  while(SM.niv(id)<n)await attends(16);await attends(60);
};
/* la commande tombe sur le téléphone du commerçant */
R.commande=async function(){
  R.range();R.cam(1.3,null,3);for(var i=0;i<400&&!doc.querySelector('.recu.sonne');i++)await attends(1000/60);R.son('sonne');
  for(i=0;i<300&&!doc.querySelector('.recu.ouvert');i++)await attends(1000/60);R.son('ouvre');await attends(520);
};
R.repond=async function(){await R.touche('.recu-rep',{fixe:1});var i;for(i=0;i<400&&!doc.querySelector('.recu-parti');i++){if(i%5===0)R.son('touche',{f:.6});await attends(1000/60)}R.son('envoi')};
/* le plan de fin : la rue, l'enseigne libre */
R.fin=async function(){
  R.range();R.cam(1,null,1.5);var but=R.cale(R.parMesure,R.temps*1.2);R.son('_attente',{ms:but-maint(),v:9});var n=$('.noir'),fi=$('.fin'),ru=$('.rue');
  await attends(but-320-maint());await anime(300,function(u){n.style.opacity=u;cam.d=60*u;poseCam()},function(u){return u*u});
  await attends(but-maint());fi.style.visibility='visible';$('.plateau').style.visibility='hidden';R.son('fin');
  var s=[].slice.call(fi.querySelectorAll('section>*'));s.forEach(function(e){e.style.transform='translateY(46px)';e.style.opacity=0});
  s.forEach(function(e,i){attends(260+i*130).then(function(){return anime(720,function(u){e.style.transform='translateY('+(46*(1-u))+'px)';e.style.opacity=Math.min(1,u*1.6)},sort)})});
  anime(700,function(u){n.style.opacity=1-u},sort);
  var dur=Math.max(4600,R.cale(R.parMesure,4400)-maint());R.son('duree',{d:dur});
  await anime(dur,function(u){ru.style.transform='scale('+(1.12-.12*u)+')'},sort);
  R.son('bout');R.fini=true;
};
/* ---- mise en place ---- */
R.monter=async function(){
  var S=R.S=window.SCENARIOS[id],st=document.documentElement.style;R.temps=60000/S.bpm;R.parMesure=S.mesure;
  Object.keys(S.css).forEach(function(k){st.setProperty('--'+k,S.css[k])});
  $('.decor').src='/decor/'+id+'.jpg';
  fr.src='/site.html';await new Promise(function(ok){fr.onload=ok});W=fr.contentWindow;doc=W.document;
  while(!doc.documentElement.classList.contains('pret'))await attends(50);SM=R.SM=W.SM;R.W=W;R.doc=doc;
  try{Object.defineProperty(doc,'startViewTransition',{value:undefined,configurable:true})}catch(e){doc.startViewTransition=undefined}
  var c=doc.createElement('style');c.textContent='.calque-barre,[data-dock],.dock,.coin,.mot{display:none!important}*{scrollbar-width:none!important}::-webkit-scrollbar{display:none!important}.calque-cadre .mq>footer:last-child{padding-bottom:40px!important}.calque-cadre>.mq .b-temps{bottom:24px!important}.recu .btn,.recu-txt>p{display:none!important}.recu{top:12px!important;bottom:auto!important;max-height:none!important}.recu .recu-tel{height:432px!important}'+(S.style||'');doc.head.appendChild(c);
  if(S.avant)await S.avant(R);
  SM.poserNiveau(id,1);SM.ouvrir(id);while(!SM.calqueMq)await attends(50);cadre=R.cadre=doc.querySelector('.calque-cadre');
  await document.fonts.ready;await Promise.all(["44px 'Instrument Serif'","600 20px 'Instrument Sans'","700 40px 'Fraunces'"].map(function(f){return document.fonts.load(f)}));
  pose(1,299);cam.d=250;poseCam();poseDoigt();await attends(1800);
  hh.className='enseigne';hh.textContent=S.nom;pp.textContent=nb(S.sous);hh.style.transform=pp.style.transform='none';var w=hh.scrollWidth;if(w>492)hh.style.fontSize=(parseFloat(getComputedStyle(hh).fontSize)*492/w)+'px';
  R.pret=true;
};
R.tourner=function(){
  t0=performance.now();var de=$('.decor'),lu=$('.lueur');R.son('debut');
  (function f(){var t=maint()/1000;de.style.transform='translate('+(Math.sin(t*.21)*13).toFixed(2)+'px,'+(-t*.7).toFixed(2)+'px) scale(1.01)';lu.style.opacity=(.5+.12*Math.sin(t*1.7)).toFixed(3);if(!R.fini)requestAnimationFrame(f)})();
  R.son('entree');anime(1000,function(u){cam.d=250*(1-u);poseCam()},function(u){return u<0?0:rebond(u)});
  R.S.joue(R).catch(function(e){console.error('SCÉNARIO '+id+' : '+e.message);R.panne=e.message;R.fini=true});
};
R.monter();
})();

/* ---------- L'ouverture : la rue en relief ---------- */
/* noms des enseignes : rouge = lueur, vert = lettres */
SM.enseignes=function(noms){
  var a=SM.toile(512,1024),g=a.getContext('2d'),w=128,h=256,p=SM.toile(w,h),q=p.getContext('2d'),i,n;
  g.textAlign='center';g.textBaseline='middle';g.fillStyle='#fff';
  noms.forEach(function(n,i){var t=92;do{g.font='italic '+t+"px 'Instrument Serif',Georgia,serif";t-=2}while(g.measureText(n).width>352&&t>26);g.fillText(n,256,1024-(i+.5)*128)});
  q.drawImage(a,0,0,w,h);var A=g.getImageData(0,0,512,1024),B=q.getImageData(0,0,w,h),f=new Float32Array(w*h);
  for(i=0;i<w*h;i++)f[i]=B.data[i*4+3];SM.flou(f,w,h,2);
  for(i=0;i<w*h;i++){B.data[i*4]=Math.min(255,f[i]*1.9);B.data[i*4+1]=B.data[i*4+2]=0;B.data[i*4+3]=255}q.putImageData(B,0,0);
  var L=SM.toile(512,1024),l=L.getContext('2d');l.imageSmoothingEnabled=true;l.drawImage(p,0,0,512,1024);var C=l.getImageData(0,0,512,1024);
  for(i=0,n=A.data.length;i<n;i+=4){A.data[i+1]=A.data[i+3];A.data[i]=C.data[i];A.data[i+2]=0;A.data[i+3]=255}
  g.putImageData(A,0,0);return a;
};
SM.module('ouverture',function(){
  var z=$('[data-rue-3d]');if(!z)return;
  var NOMS=['Chocolaterie Lenz','Cave Becker','Brasserie Minett','Votre nom','Forno Nero','Maison Thill','Vinyl Galerie','Studio Marcus'];
  var co=[];['#D4A35A','#F2A65A','#E39B2D','#F0A344','#FF5A36','#E9CFA0','#FF4F8B','#6FBF73'].forEach(function(c){co=co.concat(SM.rvb(c))});co=new Float32Array(co);co.v3=true;
  if(SM.p.nom)NOMS[3]=SM.p.nom;
  var v={z:1.1,x:0,y:0,al:0},c={x:0,y:0,elan:0},derive=0,onde=0,op=[2,8],t0=0,fixe=SM.reduit(),bloc=z.parentNode;
  var sc=SM.scene($('canvas',z),'rue',{pixels:5.2e5,pixelsPhoto:1.1e6,min:.36,dprMax:1.5,textures:{uTxt:SM.enseignes(NOMS)},uniformes:function(set,t,dt,s){
    var y=window.pageYOffset||0,m=performance.now(),e=0;
    derive+=dt*.20;if(c.elan){var u=Math.min(1,(m-c.elan)/1700);e=26*u*u*u;if(u>=1&&m-c.elan>2600){derive+=26;c.elan=0;e=0}}
    if(!t0&&dt)t0=m;v.al=fixe?1:t0?Math.min(1,(m-t0)/3600):0;
    SM.vers(v,'x',c.x,dt,3);SM.vers(v,'y',c.y,dt,3);
    var ci=1.1+derive+y/(innerHeight||800)*10;if(fixe)v.z=1.6;else if(e)v.z=ci+e;else SM.vers(v,'z',ci,dt,5);
    if(onde){onde+=dt*1.0;if(onde>2.3)onde=0}
    var a=s.cv.width/(s.cv.height||1);set('uDec',Math.max(0,Math.min(.5,(a-1)*.9)));set('uZ',v.z);set('uP',[v.x,v.y]);set('uHaut',.10);set('uCo[0]',co);set('uOnde',onde);set('uOp',op);set('uLum',1.2);set('uPluie',.55);set('uAllume',v.al);
  }});
  if(!sc.sain&&sc.mort)return;
  sc.demarrer();sc.vivre(true);
  var att=setInterval(function(){if(sc.pret){bloc.classList.add('avec-rue');clearInterval(att)}else if(sc.mort)clearInterval(att)},60);
  function noms(){sc.texture('uTxt',SM.enseignes(NOMS))}
  SM.polices(noms);
  SM.rueNom=function(n){n=n||'Votre nom';if(n===NOMS[3])return;NOMS[3]=n;noms()};
  if(fixe)return;
  addEventListener('pointermove',function(e){if(e.pointerType!=='mouse')return;c.x=e.clientX/innerWidth*2-1;c.y=1-e.clientY/innerHeight*2},{passive:true});
  // un clic dans la rue : les fenêtres s'allument de proche en proche
  $('.hero').addEventListener('click',function(e){if(e.target.closest('a,button')||!sc.sain())return;op=[4.6-3.2*e.clientY/innerHeight,v.z+7];onde=.02});
  // « Entrer dans la rue » : on avance pour de vrai, puis la rue des vitrines s'ouvre
  var b=$('[data-bouton-principal]'),noir=$('[data-passage]');
  if(b&&noir)b.addEventListener('click',function(e){
    if(!sc.sain()||c.elan||SM.reduit()||e.ctrlKey||e.metaKey)return;e.preventDefault();
    c.elan=performance.now();setTimeout(function(){noir.classList.add('on')},900);
    setTimeout(function(){var r=$('#rue'),s=H.style.scrollBehavior;H.style.scrollBehavior='auto';r.scrollIntoView({block:'start'});H.style.scrollBehavior=s;var h=$('#rue-titre');h.setAttribute('tabindex','-1');h.focus({preventScroll:true});noir.classList.remove('on')},1320);
  });
});

/* ---------- Un nom en tubes de néon : rouge = distance au trait, vert = lueur, bleu = tube ---------- */
SM.tubes=function(txt,W,H2){
  function couche(){var k=SM.toile(W,H2),g=k.getContext('2d');g.textAlign='center';g.textBaseline='middle';g.lineJoin=g.lineCap='round';g.strokeStyle='#fff';return g}
  var A=couche(),B=couche(),l=[txt],t,i,n,m;
  if(txt.length>13){m=-1;for(i=0;i<txt.length;i++)if(txt.charAt(i)===' '&&(m<0||Math.abs(i-txt.length/2)<Math.abs(m-txt.length/2)))m=i;if(m>0)l=[txt.slice(0,m),txt.slice(m+1)]}
  t=l.length>1?H2*.40:H2*.52;
  function large(){A.font=B.font='italic '+t+"px 'Instrument Serif',Georgia,serif";return Math.max.apply(null,l.map(function(x){return A.measureText(x).width}))}
  while(large()>W*.84&&t>30)t-=4;
  function trace(g,e){g.lineWidth=e;l.forEach(function(x,i){g.strokeText(x,W/2,H2/2+(l.length>1?(i?.47:-.47)*t*.98:0))})}
  A.globalCompositeOperation='lighter';A.globalAlpha=1/6;for(i=0;i<6;i++)trace(A,11-i*1.8);trace(B,11.5);
  var a=A.getImageData(0,0,W,H2),b=B.getImageData(0,0,W,H2),w=W/4,h=H2/4,p=SM.toile(w,h),q=p.getContext('2d');
  q.drawImage(B.canvas,0,0,w,h);var P=q.getImageData(0,0,w,h),f=[3,9,21].map(function(r,j){var x=new Float32Array(w*h);for(var i=0;i<w*h;i++)x[i]=P.data[i*4+3];SM.flou(x,w,h,r);return x});
  for(i=0;i<w*h;i++){P.data[i*4]=Math.min(255,f[0][i]*.55+f[1][i]*.75+f[2][i]*1.1);P.data[i*4+1]=P.data[i*4+2]=0;P.data[i*4+3]=255}q.putImageData(P,0,0);
  var G=couche();G.drawImage(p,0,0,W,H2);var gl=G.getImageData(0,0,W,H2);
  for(i=0,n=a.data.length;i<n;i+=4){a.data[i]=a.data[i+3];a.data[i+1]=gl.data[i];a.data[i+2]=b.data[i+3];a.data[i+3]=255}
  A.globalAlpha=1;A.putImageData(a,0,0);return A.canvas;
};

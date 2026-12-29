/* ---------- Les dessins : tout est vectoriel, ces outils ne font que les animer ---------- */
/* glisse vers une valeur cible, indépendamment de la cadence ; direct en mouvement réduit */
SM.vers=function(o,k,c,dt,v){if(SM.reduit()){o[k]=c;return c}o[k]+=(c-o[k])*(1-Math.exp(-dt*(v||6)));if(Math.abs(c-o[k])<4e-4)o[k]=c;return o[k]};
SM.rvb=function(h){var n=parseInt(h.slice(1),16);return [n>>16&255,n>>8&255,n&255]};
/* une image par rafraîchissement, seulement tant que le dessin est à l'écran et qu'il bouge */
SM.boucles=[];
SM.boucle=function(root,el,fn,desNiv){
  var s={root:root,vis:false,vit:false,jusqua:0,desNiv:desNiv||1},id=0,av=0;
  function image(t){
    id=0;if(!s.vis||D.hidden||(SM.calqueMq&&root&&SM.calqueMq!==root))return;
    var dt=av&&t-av<200?Math.min(.05,(t-av)/1000):.016;av=t;fn(t/1000,dt);
    if(!SM.reduit()&&(s.vit||t<s.jusqua))lancer();
  }
  function lancer(){if(!id)id=requestAnimationFrame(image)}
  s.demander=lancer;s.animer=function(ms){s.jusqua=Math.max(s.jusqua,performance.now()+ms);lancer()};s.vivre=function(b){s.vit=b;if(b)lancer()};
  if('IntersectionObserver' in window)new IntersectionObserver(function(e){s.vis=e[e.length-1].isIntersecting;if(s.vis)lancer()},{rootMargin:'60px'}).observe(el);else s.vis=true;
  D.addEventListener('visibilitychange',function(){if(!D.hidden)lancer()});
  if(root)(root._sc=root._sc||[]).push(s);SM.boucles.push(s);return s;
};
SM.scenesMaj=function(root){
  var a=root.getAttribute('data-actif')==='true',n=+root.getAttribute('data-niv')||1;
  (root._sc||[]).forEach(function(s){s.vivre(a&&n>=s.desNiv);if(a)s.demander()});
};
SM.pointeur=function(el,fn){
  el.addEventListener('pointermove',function(e){var r=el.getBoundingClientRect();if(r.width)fn((e.clientX-r.left)/r.width*2-1,(e.clientY-r.top)/r.height*2-1,e)},{passive:true});
};
SM.glisser=function(el,o){
  var x=0,y=0,on=false;
  el.addEventListener('pointerdown',function(e){if(e.button)return;on=true;x=e.clientX;y=e.clientY;el.classList.add('glisse');try{el.setPointerCapture(e.pointerId)}catch(_){}o.debut&&o.debut(e)});
  el.addEventListener('pointermove',function(e){if(!on)return;var r=el.getBoundingClientRect(),k=1/(r.width||1);o.bouge((e.clientX-x)*k,(e.clientY-y)*k,e);x=e.clientX;y=e.clientY});
  function fin(e){if(!on)return;on=false;el.classList.remove('glisse');o.fin&&o.fin(e)}
  el.addEventListener('pointerup',fin);el.addEventListener('pointercancel',fin);el.addEventListener('lostpointercapture',fin);
};
/* les polices du dessin : on les réclame, sinon la toile écrit avec une police de secours */
SM.polices=function(fn){
  if(!D.fonts||!D.fonts.load)return;
  SM.policesP=SM.policesP||Promise.all(["italic 40px 'Instrument Serif'","400 40px 'Instrument Serif'","600 30px 'Instrument Sans'","600 40px 'Fraunces'"].map(function(f){return D.fonts.load(f,'Aé')}));
  SM.policesP.then(fn,function(){});
};
SM.toile=function(w,h){var c=D.createElement('canvas');c.width=w;c.height=h;return c};
/* un nom qui tient toujours dans son enseigne : data-l largeur, data-t taille */
SM.nomme=function(t,x){
  t.textContent=x;var l=+t.getAttribute('data-l'),b=+t.getAttribute('data-t'),w=0;t.style.fontSize=b+'px';
  try{w=t.getComputedTextLength()}catch(e){}
  if(!w)w=x.length*b*.44;
  if(w>l)t.style.fontSize=(b*l/w).toFixed(1)+'px';
};

/* l'enseigne au néon sur son mur de briques, peinte sur une toile ; la même main peint l'écran et l'image à garder */
SM.enseigne=function(cv,texte,hex,on){
  var W=cv.width,H=cv.height,g=cv.getContext('2d'),c=SM.rvb(hex),s=7,l,t,y,x,i;
  function h(){s=(s*16807)%2147483647;return s/2147483647}
  function co(b,k,a){return 'rgba('+c.map(function(v,i){return Math.round(v+(b[i]-v)*k)}).join(',')+','+(a==null?1:a)+')'}
  g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='source-over';g.shadowBlur=0;g.shadowColor='transparent';
  // le mur
  g.fillStyle='#120B08';g.fillRect(0,0,W,H);
  var bh=H/12,bw=bh*2.5,j=bh*.075,T=['#4A2A1E','#54301F','#40241A','#5C3724','#4A2C22','#38201A','#633D29'];
  for(y=0;y<13;y++)for(x=-1;x*bw<W+bw;x++){
    var X=x*bw+(y%2)*bw/2+h()*2,Y=y*bh+h()*1.5,L=bw-j*2+h()*3-1.5,A=bh-j*2;
    g.fillStyle=T[Math.floor(h()*7)];g.fillRect(X,Y,L,A);
    g.fillStyle='rgba(255,214,180,.10)';g.fillRect(X,Y,L,A*.10);g.fillStyle='rgba(0,0,0,.30)';g.fillRect(X,Y+A*.88,L,A*.12);g.fillRect(X+L-L*.02,Y,L*.02,A);
    for(i=0;i<7;i++){g.fillStyle=h()>.5?'rgba(0,0,0,.22)':'rgba(255,205,170,.09)';g.fillRect(X+h()*L*.96,Y+h()*A*.9,L*(.01+h()*.04),A*(.03+h()*.06))}
  }
  // le nom, sur une ou deux lignes
  l=[texte];if(texte.length>13&&texte.indexOf(' ')>0){var m=texte.split(' '),b=1e9;for(i=1;i<m.length;i++){var u=m.slice(0,i).join(' '),v=m.slice(i).join(' '),q=Math.max(u.length,v.length);if(q<b){b=q;l=[u,v]}}}
  t=H*(l.length>1?.36:.5);g.textAlign='center';g.textBaseline='alphabetic';g.lineJoin='round';g.lineCap='round';
  function police(){g.font='italic '+t+"px 'Instrument Serif',Georgia,serif"}
  police();var la=Math.max.apply(0,l.map(function(z){return g.measureText(z).width}));if(la>W*.84){t*=W*.84/la;police()}la=Math.min(la,W*.84);
  var cy=H*.5+t*.27-(l.length-1)*t*.47,ep=Math.max(1.6,t*.021);
  function trace(dx,dy){l.forEach(function(z,i){g.strokeText(z,W/2+dx,cy+i*t*.94+dy)})}
  // la lumière que le mur renvoie, puis les coins qui restent dans l'ombre
  function tache(o,op,r1,r2,a){g.save();g.globalCompositeOperation=op;g.translate(W/2,H*.5);g.scale(r1/r2,1);var d=g.createRadialGradient(0,0,0,0,0,r2);d.addColorStop(0,o(a));d.addColorStop(.45,o(a*.46));d.addColorStop(1,o(0));g.fillStyle=d;g.fillRect(-W*2,-H,W*4,H*2);g.restore()}
  if(on){tache(function(a){return co([255,255,255],0,a)},'color-dodge',la*.72+H*.3,H*.62,.62);tache(function(a){return co([255,255,255],0,a)},'lighter',la*.62+H*.2,H*.5,.20)}
  else tache(function(a){return 'rgba(255,190,130,'+a+')'},'lighter',W*.5,H*.7,.05);
  g.save();g.translate(W/2,H/2);g.scale(W/H,1);var om=g.createRadialGradient(0,0,H*.28,0,0,H*.72);om.addColorStop(0,'rgba(10,5,3,0)');om.addColorStop(1,'rgba(10,5,3,'+(on?.74:.82)+')');g.fillStyle=om;g.fillRect(-H,-H,H*2,H*2);g.restore();
  // l'ombre portée des tubes, leurs attaches et le fil
  g.strokeStyle='rgba(8,3,2,'+(on?.45:.6)+')';g.lineWidth=ep*2;trace(t*.028,t*.045);
  g.strokeStyle='#0C0706';g.lineWidth=ep*.9;g.beginPath();g.moveTo(W/2+la*.36,0);g.bezierCurveTo(W/2+la*.36,H*.1,W/2+la*.42,H*.1,W/2+la*.40,cy-t*.52);g.stroke();
  // les tubes : verre éteint, ou gaz allumé avec son halo
  if(on){
    [[t*.55,.55],[t*.24,.75],[t*.09,1]].forEach(function(z){g.shadowColor=co([255,255,255],0,z[1]);g.shadowBlur=z[0];g.strokeStyle=co([255,255,255],0,.9);g.lineWidth=ep*1.9;trace(0,0)});
    g.shadowBlur=0;g.shadowColor='transparent';g.strokeStyle=co([255,255,255],.12);g.lineWidth=ep*2;trace(0,0);
    g.strokeStyle=co([255,250,240],.62);g.lineWidth=ep*1.25;trace(0,0);g.strokeStyle='#FFFDF6';g.lineWidth=ep*.6;trace(0,0);
  }else{g.strokeStyle=co([40,28,24],.62);g.lineWidth=ep*2;trace(0,0);g.strokeStyle=co([150,130,120],.6);g.lineWidth=ep*.6;trace(-ep*.35,-ep*.35)}
};

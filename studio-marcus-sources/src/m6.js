/* ---------- M6 : Maison Thill ---------- */
SM.mq.thill={
  accueil:'maison',
  METAL:{jaune:890,rose:890,blanc:950},
  PIERRE:{diamant:2600,rubis:1500,emeraude:1700,morganite:520,aucune:0},
  MULT:{'0.3':.32,'0.5':.55,'0.8':.95,'1':1.3},
  ECH:{'0.3':.7,'0.5':.85,'0.8':1,'1':1.14},
  PAVE:420,COUPES:{rond:'taille brillant',emeraude:'taille émeraude',princesse:'taille princesse'},
  OR:{jaune:[1,.80,.46],rose:[1,.80,.69],blanc:[.97,.95,.91]},
  GEM:{diamant:[0,.01,.03,2.42],rubis:[.15,3.2,1.6,1.77],emeraude:[2.8,.35,.9,1.58],morganite:[.03,.26,.21,1.62],aucune:[0,.01,.03,2.42]},
  GS:{'0.3':.37,'0.5':.43,'0.8':.49,'1':.53},
  neuf:function(a){return {metal:'rose',pierre:'diamant',ct:'0.5',tour:'54',gravure:'',jour:null,heure:null,ok:false,angle:a||0,coupe:'rond',pave:false,lum:'jour'}},
  NOMS:{jaune:'or jaune',rose:'or rose',blanc:'or blanc',diamant:'diamant',rubis:'rubis',emeraude:'émeraude',morganite:'morganite'},
  init:function(root){
    var self=this;this.root=root;
    this.s=this.sC=this.neuf();this.sV=this.neuf();
    this.jours();this.relief(root);this.mesure(root);
    root.addEventListener('click',function(e){
      var t=e.target.closest('button');if(!t||!root.contains(t))return;var s=self.s;
      if(t.hasAttribute('data-metal-btn')){s.metal=t.getAttribute('data-metal-btn');self.maj(true);return}
      if(t.hasAttribute('data-pierre-btn')){s.pierre=t.getAttribute('data-pierre-btn');self.maj(true);return}
      if(t.hasAttribute('data-carat-btn')){if(t.disabled)return;s.ct=t.getAttribute('data-carat-btn');self.maj(true);return}
      if(t.hasAttribute('data-coupe')){self.tailler(t.getAttribute('data-coupe'));return}
      if(t.hasAttribute('data-pave')){s.pave=!s.pave;self.maj(true);return}
      if(t.hasAttribute('data-lum')){s.lum=t.getAttribute('data-lum');self.maj();return}
      if(t.hasAttribute('data-partir')){self.modele(t.closest('[data-modele]'));return}
      if(t.hasAttribute('data-partir-c')){self.modele($$('[data-modele]',root)[self.nC]);return}
      if(t.hasAttribute('data-c')){self.creation(+t.getAttribute('data-c'));return}
      if(t.hasAttribute('data-jour')){s.jour=+t.getAttribute('data-jour');s.ok=false;self.maj();return}
      if(t.hasAttribute('data-heure')){s.heure=t.getAttribute('data-heure');s.ok=false;self.maj();return}
      if(t.hasAttribute('data-confirmer')){self.confirmer();return}
    });
    $('[data-tour]',root).addEventListener('change',function(e){self.s.tour=e.target.value;self.s.ok=false;self.maj()});
    $('[data-gravure]',root).addEventListener('input',function(e){self.s.gravure=e.target.value.slice(0,18);self.s.ok=false;self.graver();self.maj(true);self.regarder('gravure')});
    // rotation au doigt, et lente rotation seule au repos
    var sc=$('[data-scene-bague]',root),x0=0,a0=0,appui=false,repos=0;
    sc.addEventListener('pointerdown',function(e){if(e.target.closest('button')||sc.classList.contains('avec-gl'))return;appui=true;x0=e.clientX;a0=self.s.angle;sc.classList.add('glisse');try{sc.setPointerCapture(e.pointerId)}catch(_){}});
    sc.addEventListener('pointermove',function(e){if(!appui)return;self.s.angle=a0+(e.clientX-x0)*.7;self.dessiner()});
    function fin(){appui=false;sc.classList.remove('glisse');repos=performance.now()}
    sc.addEventListener('pointerup',fin);sc.addEventListener('pointercancel',fin);sc.addEventListener('lostpointercapture',fin);
    var t0=performance.now();
    (function boucle(t){
      if(!appui&&SM.calqueMq===root&&!SM.reduit()&&t-repos>1800&&!sc.classList.contains('avec-gl')){self.s.angle+=(28*Math.sin((t-t0)/1600)-self.s.angle)*.04;self.dessiner()}
      requestAnimationFrame(boucle);
    })(t0);
    var cc=$('[data-c-choix]',root);$$('[data-modele]',root).forEach(function(li,i){var b=D.createElement('button');b.type='button';b.setAttribute('data-c',i);b.textContent=li.getAttribute('data-nom');cc.appendChild(b)});
    this.maj();
    /* sur « Créations », la scène montre une pièce de la maison ; ailleurs, la bague du client */
    this.pages=SM.pages(root,{defaut:'maison',volet:'.j-volet',mi:330,surPage:function(p,multi){self.vitrine(multi&&p==='creations');if(multi&&p==='maison')$$('[data-j-compte]',root).forEach(function(e){SM.compter(e,+e.getAttribute('data-j-compte'),1300)})}});
    this.niveau(root,SM.niv('thill'));
  },
  niveau:function(root,n){var c=this.c,v=this.v;this.pages.montrer('maison',false);c.libre=0;c.yaw=.5;c.pit=.34;c.zoom=1.12;if(n<2){this.sC=this.s=this.neuf();v.yaw=c.yaw;v.pit=c.pit}this.maj()},
  aller:function(p){this.pages.montrer(p,true)},
  vitrine:function(on){if(on===!!this.enCrea)return;this.enCrea=on;this.s=on?this.sV:this.sC;if(on)this.creation(this.nC==null?1:this.nC);else{this.plans=SM.TAILLES[this.s.coupe];this.graver();this.maj()}},
  creation:function(i){
    var li=$$('[data-modele]',this.root)[i],s=this.sV,r=this.root;this.nC=i;this.sertir(s,li);this.s=s;
    $('[data-c-nom]',r).textContent=li.getAttribute('data-nom');$('[data-c-desc]',r).textContent=$('span:not(.j-photo)',li).textContent;$('[data-c-prix]',r).textContent=$('em',li).textContent;
    SM.presse($$('[data-c]',r),function(b){return +b.getAttribute('data-c')===i});
    this.graver();if(SM.reduit()||!this.sc||!this.sc.sain())this.plans=SM.TAILLES[s.coupe];else this.c.change=performance.now();this.maj();
    if(s.gravure)this.regarder('gravure');else this.regarder('pierre');
  },
  sertir:function(s,li){var m=li.getAttribute('data-modele').split(',');s.metal=m[0];s.pierre=m[1];s.coupe=m[2];s.ct=m[3];s.pave=m[4]==='1';s.gravure=li.getAttribute('data-grav');s.ok=false},
  dessiner:function(){
    var r=this.root,a=this.s.angle*Math.PI/180,c=Math.cos(a),cx=200,cy=250,R=118,ry=44,rx=R*Math.max(.12,Math.abs(c));
    var dos='M'+(cx-rx).toFixed(1)+' '+cy+'A'+rx.toFixed(1)+' '+ry+' 0 0 1 '+(cx+rx).toFixed(1)+' '+cy;
    var face='M'+(cx-rx).toFixed(1)+' '+cy+'A'+rx.toFixed(1)+' '+ry+' 0 0 0 '+(cx+rx).toFixed(1)+' '+cy;
    $('.j-dos',r).setAttribute('d',dos);$('.j-face',r).setAttribute('d',face);
    var sh=Math.sin(a)*.5,pts=[];for(var i=0;i<=8;i++){var t=Math.PI*(.3+sh*.4)+i*.05;pts.push((cx+rx*Math.cos(t)).toFixed(1)+' '+(cy+ry*Math.sin(t)).toFixed(1))}
    $('.j-reflet',r).setAttribute('d','M'+pts.join('L'));
    $('.j-pierre',r).setAttribute('transform','translate(200 '+(cy-ry-30)+') scale('+(.75+.25*Math.abs(c)).toFixed(3)+' 1)');
    var g=$('#j-arc-gravure');if(g&&r.contains(g))g.setAttribute('d','M'+(cx-rx*.7).toFixed(1)+' '+(cy+6)+'Q'+cx+' '+(cy+ry*1.25).toFixed(1)+' '+(cx+rx*.7).toFixed(1)+' '+(cy+6));
    var tx=$('.j-gravure',r);if(tx)tx.style.opacity=Math.pow(Math.max(0,c),2).toFixed(2);
  },
  prix:function(){var s=this.s,p=this.METAL[s.metal]+this.PIERRE[s.pierre]*(s.pierre==='aucune'?0:this.MULT[s.ct])+(s.pave?this.PAVE:0)+(s.gravure.trim()?40:0);return Math.round(p/10)*10},
  /* ---- la bague en relief ---- */
  relief:function(root){
    var self=this,g=this.GEM.diamant,v=this.v={yaw:.5,pit:.34,gs:.43,pav:0,zoom:1.12,met:this.OR.rose.slice(),abs:[g[0],g[1],g[2]],ior:g[3],fond:[.969,.953,.925],lum:1},c=this.c={yaw:.5,pit:.34,zoom:1.12,libre:0,change:0};
    this.plans=SM.TAILLES.rond;this.toile=SM.toile(2048,192);this.graver();
    this.sc=SM.sceneMq(root,'[data-scene-bague]','bague',{desNiv:2,textures:{uTxt:this.toile},uniformes:function(set,t,dt){
      var s=self.s,V=SM.vers,m=performance.now(),O=self.OR[s.metal],G=self.GEM[s.pierre],F=s.lum==='soir'?[.082,.062,.052]:[.969,.953,.925],i,vif=!SM.reduit()&&dt>0;
      if(vif&&!c.tient&&m>c.libre){c.yaw+=dt*.46*SM.elan(t,7,3);c.pit+=(.34-.06*SM.pose(t,7,3)-c.pit)*Math.min(1,dt*2);c.zoom=self.sc.cv.clientHeight<460?.96:1.12}
      V(v,'yaw',c.yaw,dt,7);V(v,'pit',c.pit,dt,6);V(v,'zoom',c.zoom,dt,4);
      var cible=s.pierre==='aucune'?0:self.GS[s.ct];if(c.change){if(m-c.change<190&&vif)cible=.05;else{self.plans=SM.TAILLES[s.coupe];c.change=0}}
      V(v,'gs',cible,dt,c.change?16:9);V(v,'pav',s.pave?1:0,dt,8);V(v,'ior',G[3],dt,5);V(v,'lum',s.lum==='soir'?1.06:1,dt,5);
      for(i=0;i<3;i++){V(v.met,i,O[i],dt,5);V(v.abs,i,G[i],dt,5);V(v.fond,i,F[i],dt,5)}
      set('uA',[v.yaw,v.pit]);set('uMet',v.met);set('uAbs',v.abs);set('uIor',v.ior);set('uGs',v.gs<.012?0:v.gs);set('uPav',v.pav);set('uPl',self.plans);set('uTxtL',s.gravure.trim()?1.40:0);set('uZoom',v.zoom);set('uFond',v.fond);set('uLum',v.lum);
    },pret:function(){setTimeout(function(){self.photos()},700)}});
    var z=$('[data-scene-bague]',root);
    SM.glisser(z,{debut:function(){c.tient=true},bouge:function(x,y){if(SM.niv('thill')<2)return;c.yaw+=x*5.5;c.pit=Math.max(-.12,Math.min(1.15,c.pit+y*2.4));c.libre=performance.now()+2600;if(SM.reduit())self.sc.demander()},fin:function(){c.tient=false}});
    if('IntersectionObserver' in window)new IntersectionObserver(function(e){self.dessinVu=e[e.length-1].isIntersecting;if(self.dessinVu)self.dessin()},{rootMargin:'200px'}).observe($('[data-ecrin]',root));else this.dessinVu=true;
  },
  regarder:function(quoi){
    var c=this.c,T=2*Math.PI;if(!c||SM.reduit())return;c.libre=performance.now()+4200;
    if(quoi==='gravure'&&this.s.gravure.trim()){c.yaw=Math.round(this.v.yaw/T)*T;c.pit=.62;c.zoom=1.42}
    else if(quoi==='pierre'){c.yaw=Math.round(this.v.yaw/T)*T+.45;c.pit=.72;c.zoom=1.34}
  },
  graver:function(){
    var c=this.toile,g=c.getContext('2d'),t=this.s.gravure.trim(),z=74;g.setTransform(2,0,0,2,0,0);g.clearRect(0,0,1024,96);g.fillStyle='#fff';g.textAlign='center';g.textBaseline='middle';
    do{g.font='italic '+z+"px 'Instrument Serif',Georgia,serif";z-=3}while(g.measureText(t).width>990&&z>24);g.fillText(t,512,50);if(this.sc)this.sc.texture('uTxt',c);
  },
  tailler:function(k){if(this.s.coupe===k)return;this.s.coupe=k;if(SM.reduit()||!this.sc||!this.sc.sain())this.plans=SM.TAILLES[k];else this.c.change=performance.now();this.maj(true);this.regarder('pierre')},
  modele:function(li){
    this.enCrea=false;var s=this.s=this.sC;this.sertir(s,li);this.plans=SM.TAILLES[s.coupe];$('[data-gravure]',this.root).value=s.gravure;this.graver();this.maj(true);
    this.pages.montrer('maison',true);
  },
  /* chaque création est photographiée par la même scène */
  tirer:function(cv,W,H,o,fond){
    var self=this,G=this.GEM[o.pierre],t=o.gravure!=null?o.gravure:null;
    return this.sc.photo(cv,W,H,function(set){set('uA',o.vue||[.62,.36]);set('uMet',self.OR[o.metal]);set('uAbs',G.slice(0,3));set('uIor',G[3]);set('uGs',o.pierre==='aucune'?0:self.GS[o.ct]);set('uPav',o.pave?1:0);set('uPl',SM.TAILLES[o.coupe]);set('uTxtL',t?1.40:0);set('uZoom',o.zoom||1.12);set('uFond',fond);set('uLum',1)});
  },
  photos:function(){
    var self=this,l=$$('[data-modele]',this.root);if(this.fait||!this.sc.sain())return;this.fait=true;
    (function suite(){
      var li=l.shift();if(!li)return;if(!self.sc.sain()){self.fait=false;return}
      var m=li.getAttribute('data-modele').split(','),gr=li.getAttribute('data-grav'),av=self.s.gravure;
      if(gr){self.s.gravure=gr;self.graver()}
      var ok=self.tirer($('canvas',li),520,440,{metal:m[0],pierre:m[1],coupe:m[2],ct:m[3],pave:m[4]==='1',gravure:gr,vue:gr?[.16,.60]:m[2]==='emeraude'?[.5,.62]:[.6,.44],zoom:gr?1.30:1.18},[.937,.902,.847]);
      if(gr){self.s.gravure=av;self.graver()}
      if(ok)li.classList.add('vu');setTimeout(suite,260);
    })();
  },
  dessin:function(){
    var r=this.root,s=this.s,z=$('[data-dessin]',r),self=this;if(!z||!this.dessinVu)return;clearTimeout(this.tDes);
    this.tDes=setTimeout(function(){if(self.sc.sain()&&self.tirer($('canvas',z),640,480,{metal:s.metal,pierre:s.pierre,coupe:s.coupe,ct:s.ct,pave:s.pave,gravure:s.gravure.trim(),vue:[.55,.42],zoom:1.2},[.969,.953,.925]))z.classList.add('vu')},260);
  },
  /* ---- le baguier : une pièce de 1 € (23,25 mm) étalonne l'écran, puis une bague se mesure dessus ---- */
  mesure:function(root){
    var self=this,z=$('[data-mesure]',root),b=$('[data-mesurer]',root),ro=$('[data-mes-rond]',z),cu=$('[data-mes-curseur]',z),tx=$('[data-mes-txt]',z),su=$('[data-mes-suite]',z),etape=0,mm=0;
    function maj(){var d=etape?+cu.value/Math.PI*mm:+cu.value;ro.style.width=ro.style.height=d.toFixed(2)+'px';if(etape){var t=Math.round(+cu.value/2)*2;su.textContent=SM.fr('Taille '+t+', je la garde')}}
    function etapeA(n){
      etape=n;z.classList.toggle('bague',!!n);
      if(!n){cu.min=66;cu.max=190;cu.step=.5;cu.value=mm?mm*23.25:96;cu.setAttribute('aria-label','Taille du cercle');tx.textContent=SM.fr("Posez une pièce de 1 € sur le cercle et réglez-le pour qu'il la touche tout autour.");su.textContent="C'est la bonne taille".replace("'",'\u2019')}
      else{mm=+cu.value/23.25;cu.min=47;cu.max=63;cu.step=.5;cu.value=self.s.tour;cu.setAttribute('aria-label','Tour de doigt en millimètres');tx.textContent=SM.fr("Maintenant, posez une bague qui vous va. Réglez le cercle pour qu'il remplisse l'intérieur.")}
      maj();
    }
    b.addEventListener('click',function(){var o=z.hidden;z.hidden=!o;b.setAttribute('aria-expanded',o?'true':'false');if(o)etapeA(0)});
    cu.addEventListener('input',maj);
    su.addEventListener('click',function(){
      if(!etape){etapeA(1);return}
      var t=String(Math.max(48,Math.min(62,Math.round(+cu.value/2)*2)));self.s.tour=t;$('[data-tour]',root).value=t;self.s.ok=false;z.hidden=true;b.setAttribute('aria-expanded','false');b.focus();self.maj();SM.tressaille($('[data-tour]',root));
    });
    this.fermerMesure=function(){z.hidden=true;b.setAttribute('aria-expanded','false')};
  },
  jours:function(){
    this.dates=SM.jours([2,3,4,5,6],8);
    var z=$('[data-jours]',this.root),fj=new Intl.DateTimeFormat('fr-FR',{weekday:'short',day:'numeric',timeZone:'UTC'}),fm=new Intl.DateTimeFormat('fr-FR',{month:'short',timeZone:'UTC'}),self=this;
    z.textContent='';this.dates.forEach(function(d,i){var bt=D.createElement('button');bt.type='button';bt.setAttribute('data-jour',i);bt.setAttribute('aria-pressed','false');bt.textContent=fj.format(d).replace('.','');var sm=D.createElement('small');sm.textContent=fm.format(d).replace('.','');bt.appendChild(sm);z.appendChild(bt)});
  },
  confirmer:function(){
    var s=this.s,r=this.root,m=$('[data-j-msg]',r);
    if(s.jour==null||!s.heure){m.textContent=SM.fr(s.jour==null&&!s.heure?"Il reste à choisir : le jour et l'heure.":s.jour==null?'Il reste à choisir : le jour.':"Il reste à choisir : l'heure.");return}
    s.ok=true;this.maj();
    var q=SM.dateLongue(this.dates[s.jour])+' à '+SM.heureFr(s.heure);
    SM.recu('thill',{t:'Nouveau rendez-vous',l:[['Jour et heure',q],['La bague dessinée',$('[data-d-metal]',r).textContent+', '+$('[data-d-pierre]',r).textContent.replace(/^./,function(x){return x.toLowerCase()})+', '+$('[data-d-tour]',r).textContent.toLowerCase()],['Gravure',s.gravure.trim()&&'«\u00a0'+s.gravure.trim()+'\u00a0»']],total:SM.euros(this.prix()),r:'Bonjour, c\'est noté pour '+q+'. Le dessin de votre bague sera sur la table.'});
  },
  maj:function(anim){
    var s=this.s,r=this.root,self=this;
    r.setAttribute('data-metal',s.metal);r.setAttribute('data-pierre',s.pierre);r.style.setProperty('--ct',this.ECH[s.ct]);
    ['dos','face'].forEach(function(k){$('.j-'+k,r).setAttribute('stroke','url(#j-m-'+s.metal+')')});
    $('.j-griffes',r).style.stroke='';
    $$('[data-metal-btn]',r).forEach(function(b){b.setAttribute('aria-pressed',b.getAttribute('data-metal-btn')===s.metal?'true':'false')});
    $$('[data-pierre-btn]',r).forEach(function(b){b.setAttribute('aria-pressed',b.getAttribute('data-pierre-btn')===s.pierre?'true':'false')});
    $$('[data-carat-btn]',r).forEach(function(b){b.setAttribute('aria-pressed',b.getAttribute('data-carat-btn')===s.ct?'true':'false');b.disabled=s.pierre==='aucune'});
    var gs=$('[data-gravure-svg]',r);if(gs)gs.textContent=s.gravure;
    var pr=$('[data-j-prix]',r);pr.textContent=SM.euros(this.prix());
    if(anim&&!SM.reduit()){pr.classList.remove('tressaille');void pr.offsetWidth;pr.classList.add('tressaille')}
    $$('[data-jour]',r).forEach(function(b){b.setAttribute('aria-pressed',+b.getAttribute('data-jour')===s.jour?'true':'false')});
    $$('[data-heure]',r).forEach(function(b){b.setAttribute('aria-pressed',b.getAttribute('data-heure')===s.heure?'true':'false')});
    var eb=$('.j-ecrin-bague',r);if(eb)eb.setAttribute('stroke','url(#j-m-'+s.metal+')');
    var eg=$('.j-ecrin-gemme',r);if(eg){eg.style.fill=s.pierre==='aucune'?'transparent':getComputedStyle(r).getPropertyValue('--g1')}
    SM.presse($$('[data-coupe]',r),function(b){return b.getAttribute('data-coupe')===s.coupe});SM.presse($$('[data-lum]',r),function(b){return b.getAttribute('data-lum')===s.lum});SM.presse($$('[data-pave]',r),function(){return s.pave});
    r.setAttribute('data-lumiere',s.lum);$('[data-si-pierre]',r).classList.toggle('sans',s.pierre==='aucune');$$('[data-coupe]',r).forEach(function(b){b.disabled=s.pierre==='aucune'});
    var PI=s.pierre==='aucune'?'Sans pierre':this.NOMS[s.pierre]+' '+s.ct.replace('.',',')+'\u00a0ct, '+this.COUPES[s.coupe];PI=PI.charAt(0).toUpperCase()+PI.slice(1);
    $('[data-d-metal]',r).textContent=this.NOMS[s.metal].replace('or','Or')+(s.pave?', pavé de diamants':'');$('[data-d-pierre]',r).textContent=PI;$('[data-d-tour]',r).textContent='Taille '+s.tour;$('[data-d-grav]',r).textContent=s.gravure.trim()?'«\u00a0'+s.gravure.trim()+'\u00a0»':'Aucune';$('[data-d-prix]',r).textContent=SM.euros(this.prix());
    if(this.sc)this.sc.animer(1400);if(s===this.sC)this.dessin();
    var c=$('[data-confirmer]',r);c.classList.toggle('ok',s.ok);c.textContent=s.ok?'Rendez-vous confirmé':'Confirmer le rendez-vous';
    r.classList.toggle('reserve',s.ok);
    var rc=$('[data-j-recap]',r);
    if(s.ok){
      var dt=this.dates[s.jour],d=new Intl.DateTimeFormat('fr-FR',{weekday:'long',timeZone:'UTC'}).format(dt)+' '+(dt.getUTCDate()===1?'1er':dt.getUTCDate())+' '+new Intl.DateTimeFormat('fr-FR',{month:'long',timeZone:'UTC'}).format(dt),h=s.heure.split(':'),hh=+h[0]+'\u00a0h'+(h[1]!=='00'?'\u00a0'+h[1]:'');
      var bague=this.NOMS[s.metal]+(s.pave?' pavé':'')+(s.pierre==='aucune'?', sans pierre':', '+this.NOMS[s.pierre]+' de '+s.ct.replace('.',',')+'\u00a0ct')+', taille '+s.tour+(s.gravure.trim()?', gravée «\u00a0'+s.gravure.trim()+'\u00a0»':'');
      rc.textContent=SM.fr('Le '+d+' à '+hh+', Grand-Rue à Vianden. Votre bague : '+bague+'.');
      $('[data-j-msg]',r).textContent='';
    }else rc.textContent='';
    this.dessiner();
  },
  raz:function(){if(!this.s)return;this.sC=this.neuf(this.s.angle);this.sV=this.neuf(this.s.angle);this.s=this.sC;this.enCrea=false;this.nC=null;if(this.pages)this.pages.montrer('maison',false);this.plans=SM.TAILLES.rond;this.fermerMesure();this.graver();$('[data-gravure]',this.root).value='';$('[data-tour]',this.root).value='54';$('[data-j-msg]',this.root).textContent='';this.maj()},
  rejouer:function(){}
};

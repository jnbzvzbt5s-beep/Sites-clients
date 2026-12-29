/* ---------- M6 : Maison Thill ---------- */
SM.mq.thill={
  accueil:'maison',
  METAL:{jaune:890,rose:890,blanc:950},
  PIERRE:{diamant:2600,rubis:1500,emeraude:1700,morganite:520,aucune:0},
  MULT:{'0.3':.32,'0.5':.55,'0.8':.95,'1':1.3},
  ECH:{'0.3':.7,'0.5':.85,'0.8':1,'1':1.14},
  PAVE:420,COUPES:{rond:'taille brillant',emeraude:'taille émeraude',princesse:'taille princesse'},
  neuf:function(){return {metal:'rose',pierre:'diamant',ct:'0.5',tour:'54',gravure:'',jour:null,heure:null,ok:false,coupe:'rond',pave:false,lum:'jour'}},
  NOMS:{jaune:'or jaune',rose:'or rose',blanc:'or blanc',diamant:'diamant',rubis:'rubis',emeraude:'émeraude',morganite:'morganite'},
  init:function(root){
    var self=this;this.root=root;
    this.s=this.sC=this.neuf();this.sV=this.neuf();
    this.jours();this.eclairer(root);this.mesure(root);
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
    $('[data-gravure]',root).addEventListener('input',function(e){self.s.gravure=e.target.value.slice(0,18);self.s.ok=false;self.maj(true);self.regarder('gravure')});
    var cc=$('[data-c-choix]',root);$$('[data-modele]',root).forEach(function(li,i){var b=D.createElement('button');b.type='button';b.setAttribute('data-c',i);b.textContent=li.getAttribute('data-nom');cc.appendChild(b)});
    this.maj();
    /* sur « Créations », la scène montre une pièce de la maison ; ailleurs, la bague du client */
    this.pages=SM.pages(root,{defaut:'maison',volet:'.j-volet',mi:330,surPage:function(p,multi){self.vitrine(multi&&p==='creations');if(multi&&p==='maison')$$('[data-j-compte]',root).forEach(function(e){SM.compter(e,+e.getAttribute('data-j-compte'),1300)})}});
    this.niveau(root,SM.niv('thill'));
  },
  niveau:function(root,n){this.pages.montrer('maison',false);this.c.cadre=[60,58,280,312];if(n<2)this.sC=this.s=this.neuf();this.maj()},
  aller:function(p){this.pages.montrer(p,true)},
  vitrine:function(on){if(on===!!this.enCrea)return;this.enCrea=on;this.s=on?this.sV:this.sC;if(on)this.creation(this.nC==null?1:this.nC);else this.maj()},
  creation:function(i){
    var li=$$('[data-modele]',this.root)[i],s=this.sV,r=this.root;this.nC=i;this.sertir(s,li);this.s=s;
    $('[data-c-nom]',r).textContent=li.getAttribute('data-nom');$('[data-c-desc]',r).textContent=$('span:not(.j-photo)',li).textContent;$('[data-c-prix]',r).textContent=$('em',li).textContent;
    SM.presse($$('[data-c]',r),function(b){return +b.getAttribute('data-c')===i});
    this.maj();
    if(s.gravure)this.regarder('gravure');else this.regarder('pierre');
  },
  sertir:function(s,li){var m=li.getAttribute('data-modele').split(',');s.metal=m[0];s.pierre=m[1];s.coupe=m[2];s.ct=m[3];s.pave=m[4]==='1';s.gravure=li.getAttribute('data-grav');s.ok=false},
  prix:function(){var s=this.s,p=this.METAL[s.metal]+this.PIERRE[s.pierre]*(s.pierre==='aucune'?0:this.MULT[s.ct])+(s.pave?this.PAVE:0)+(s.gravure.trim()?40:0);return Math.round(p/10)*10},
  /* ---- la lumière : chaque facette s'allume quand elle passe devant ---- */
  eclairer:function(root){
    var self=this,z=$('[data-scene-bague]',root),b=this.svg=$('.j-cadre',z),fx=$$('.j-feu',b),v=this.v={a:.6,f:.55,x:0,y:0,q:[60,58,280,312]},c=this.c={a:.6,x:0,y:0,libre:0,retour:0,cadre:[60,58,280,312]},vu='';
    this.sc=SM.boucle(root,z,function(t,dt){
      var V=SM.vers,m=performance.now(),i,s,k,q=v.q;
      if(m>c.libre){c.a+=dt*.55;c.x=Math.sin(t*.5)*.35;c.y=Math.cos(t*.37)*.25}
      if(c.retour&&m>c.retour){c.retour=0;c.cadre=[60,58,280,312]}
      V(v,'a',c.a,dt,6);V(v,'x',c.x,dt,5);V(v,'y',c.y,dt,5);
      for(i=0;i<6;i++){k=Math.max(0,Math.cos(v.a-i*1.0472));k=(.06+.94*k*k*k).toFixed(2);if(fx[i]._o!==k){fx[i]._o=k;fx[i].style.opacity=k}}
      for(i=0;i<4;i++)V(q,i,c.cadre[i],dt,4.2);
      k=Math.min(280/q[2],312/q[3]);
      s='perspective(1350px) rotateX('+(-v.y*5).toFixed(2)+'deg) rotateY('+(v.x*8).toFixed(2)+'deg) translate('+((200-q[0]-q[2]/2)*k/4.2).toFixed(2)+'%,'+((214-q[1]-q[3]/2)*k/4.68).toFixed(2)+'%) scale('+(k/1.5).toFixed(4)+')';
      if(s!==vu){vu=s;b.style.transform=s}
      i=k>1.12;if(i!==c.pres){c.pres=i;z.classList.toggle('pres',i)}
    },2);
    function vers(e){var r=z.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*2-1,y=(e.clientY-r.top)/r.height*2-1,a=Math.atan2(y+.25,x);c.libre=performance.now()+1600;while(a-c.a>Math.PI)a-=6.28319;while(a-c.a<-Math.PI)a+=6.28319;c.a=a;c.x=x;c.y=y;self.sc.demander()}
    z.addEventListener('pointermove',function(e){if(SM.niv('thill')>1&&e.pointerType==='mouse')vers(e)},{passive:true});
    SM.glisser(z,{debut:function(e){if(SM.niv('thill')>1&&!e.target.closest('button'))vers(e)},bouge:function(x,y,e){if(SM.niv('thill')>1)vers(e)}});
  },
  /* la vue s'approche de ce qui vient de changer, puis recule */
  regarder:function(quoi){
    var c=this.c;if(!c||SM.reduit()||SM.niv('thill')<2)return;c.retour=performance.now()+3000;
    c.cadre=quoi==='gravure'&&this.s.gravure.trim()?[112,244,176,120]:[122,62,156,150];
  },
  tailler:function(k){if(this.s.coupe===k)return;this.s.coupe=k;this.maj(true);this.regarder('pierre');SM.tressaille($('.j-pierre',this.svg))},
  modele:function(li){
    this.enCrea=false;var s=this.s=this.sC;this.sertir(s,li);$('[data-gravure]',this.root).value=s.gravure;this.maj(true);
    this.pages.montrer('maison',true);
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
    r.setAttribute('data-forme',s.coupe);r.setAttribute('data-paves',s.pave?'oui':'non');
    $$('[data-metal-btn]',r).forEach(function(b){b.setAttribute('aria-pressed',b.getAttribute('data-metal-btn')===s.metal?'true':'false')});
    $$('[data-pierre-btn]',r).forEach(function(b){b.setAttribute('aria-pressed',b.getAttribute('data-pierre-btn')===s.pierre?'true':'false')});
    $$('[data-carat-btn]',r).forEach(function(b){b.setAttribute('aria-pressed',b.getAttribute('data-carat-btn')===s.ct?'true':'false');b.disabled=s.pierre==='aucune'});
    $$('[data-gravure-svg]',r).forEach(function(g){g.textContent=s.gravure.trim()});
    var pr=$('[data-j-prix]',r);pr.textContent=SM.euros(this.prix());
    if(anim&&!SM.reduit()){pr.classList.remove('tressaille');void pr.offsetWidth;pr.classList.add('tressaille')}
    $$('[data-jour]',r).forEach(function(b){b.setAttribute('aria-pressed',+b.getAttribute('data-jour')===s.jour?'true':'false')});
    $$('[data-heure]',r).forEach(function(b){b.setAttribute('aria-pressed',b.getAttribute('data-heure')===s.heure?'true':'false')});
    SM.presse($$('[data-coupe]',r),function(b){return b.getAttribute('data-coupe')===s.coupe});SM.presse($$('[data-lum]',r),function(b){return b.getAttribute('data-lum')===s.lum});SM.presse($$('[data-pave]',r),function(){return s.pave});
    r.setAttribute('data-lumiere',s.lum);$('[data-si-pierre]',r).classList.toggle('sans',s.pierre==='aucune');$$('[data-coupe]',r).forEach(function(b){b.disabled=s.pierre==='aucune'});
    var PI=s.pierre==='aucune'?'Sans pierre':this.NOMS[s.pierre]+' '+s.ct.replace('.',',')+'\u00a0ct, '+this.COUPES[s.coupe];PI=PI.charAt(0).toUpperCase()+PI.slice(1);
    $('[data-d-metal]',r).textContent=this.NOMS[s.metal].replace('or','Or')+(s.pave?', pavé de diamants':'');$('[data-d-pierre]',r).textContent=PI;$('[data-d-tour]',r).textContent='Taille '+s.tour;$('[data-d-grav]',r).textContent=s.gravure.trim()?'«\u00a0'+s.gravure.trim()+'\u00a0»':'Aucune';$('[data-d-prix]',r).textContent=SM.euros(this.prix());
    var c=$('[data-confirmer]',r);c.classList.toggle('ok',s.ok);c.textContent=s.ok?'Rendez-vous confirmé':'Confirmer le rendez-vous';
    r.classList.toggle('reserve',s.ok);
    var rc=$('[data-j-recap]',r);
    if(s.ok){
      var dt=this.dates[s.jour],d=new Intl.DateTimeFormat('fr-FR',{weekday:'long',timeZone:'UTC'}).format(dt)+' '+(dt.getUTCDate()===1?'1er':dt.getUTCDate())+' '+new Intl.DateTimeFormat('fr-FR',{month:'long',timeZone:'UTC'}).format(dt),h=s.heure.split(':'),hh=+h[0]+'\u00a0h'+(h[1]!=='00'?'\u00a0'+h[1]:'');
      var bague=this.NOMS[s.metal]+(s.pave?' pavé':'')+(s.pierre==='aucune'?', sans pierre':', '+this.NOMS[s.pierre]+' de '+s.ct.replace('.',',')+'\u00a0ct')+', taille '+s.tour+(s.gravure.trim()?', gravée «\u00a0'+s.gravure.trim()+'\u00a0»':'');
      rc.textContent=SM.fr('Le '+d+' à '+hh+', Grand-Rue à Vianden. Votre bague : '+bague+'.');
      $('[data-j-msg]',r).textContent='';
    }else rc.textContent='';
  },
  raz:function(){if(!this.s)return;this.sC=this.neuf();this.sV=this.neuf();this.s=this.sC;this.enCrea=false;this.nC=null;if(this.pages)this.pages.montrer('maison',false);this.fermerMesure();$('[data-gravure]',this.root).value='';$('[data-tour]',this.root).value='54';$('[data-j-msg]',this.root).textContent='';this.maj()},
  rejouer:function(){}
};

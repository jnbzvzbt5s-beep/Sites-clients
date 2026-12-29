/* ---------- M1 : Chocolaterie Lenz ---------- */
SM.mq.lenz={
  accueil:'maison',
  TXT:{coque:"Une coque fine de noir 70 % du Pérou, tempérée à la main sur le marbre pour ce craquant net sous la dent.",
    ganache:"Une ganache montée à la vanille de Tahiti, coulée la veille et laissée au repos douze heures.",
    coeur:"Un cœur de framboise acidulée, cuite à basse température pour garder le goût du fruit frais.",
    praline:"Un praliné à la noisette du Piémont, caramélisé à l'atelier, avec des éclats de crêpe dentelle.",
    sable:"Un sablé breton au beurre salé, cuit chaque matin, qui donne au bonbon sa base croquante."},
  SEL:{sable:1,praline:2,ganache:3,coeur:4,coque:5},
  /* coque, ganache, cœur, décor, jauges (cacao, douceur, croquant), texte, allergènes */
  R:[
    [[.15,.066,.038],[.30,.13,.075],[.62,.09,.12],1,[.95,.3,.5],"Un seul cru, une seule plantation. L'attaque est vive, presque de cerise, puis le cacao s'installe longtemps.",'Lait'],
    [[.34,.17,.085],[.60,.37,.18],[.74,.50,.24],2,[.5,.7,.95],"Noisettes entières caramélisées au cuivre, broyées gros. C'est le plus croquant de la boîte.",'Lait, noisette'],
    [[.15,.066,.038],[.74,.40,.12],[.92,.58,.18],0,[.6,.75,.35],"Un caramel poussé jusqu'à l'ambre, arrêté au beurre, avec trois grains de fleur de sel.",'Lait'],
    [[.46,.06,.15],[.48,.17,.19],[.85,.08,.22],3,[.55,.6,.3],"La framboise cuite à basse température garde son acidité. Le chocolat ne fait que l'accompagner.",'Lait'],
    [[.34,.17,.085],[.50,.55,.26],[.38,.50,.18],2,[.45,.7,.7],"La pistache de Sicile, torréfiée à cœur, sans colorant : c'est elle qui donne ce vert.",'Lait, pistache'],
    [[.15,.066,.038],[.44,.24,.11],[.95,.60,.12],0,[.8,.4,.4],"Le zeste de bergamote infuse une nuit dans la crème. Un goût d'agrume et de thé.",'Lait'],
    [[.21,.065,.12],[.30,.09,.17],[.46,.10,.30],3,[.65,.55,.25],"La quetsche du verger, réduite en pâte de fruit, entre deux couches de noir.",'Lait'],
    [[.86,.76,.58],[.90,.80,.58],[.84,.72,.30],1,[.15,.9,.3],"Une ganache blanche montée au Riesling de la Moselle, avec un raisin sec gonflé au vin.",'Lait, sulfites'],
    [[.34,.17,.085],[.34,.19,.11],[.20,.10,.05],2,[.6,.45,.65],"Un café de Colombie moulu juste avant l'infusion, dans un chocolat au lait peu sucré.",'Lait'],
    [[.38,.20,.10],[.50,.30,.16],[.60,.38,.19],0,[.45,.8,.2],"Noisette et cacao broyés ensemble pendant deux jours, jusqu'à disparaître sur la langue.",'Lait, noisette'],
    [[.58,.33,.12],[.80,.52,.18],[.96,.68,.20],1,[.35,.85,.3],"Un miel de fleurs récolté dans le Grand-Duché, à peine chauffé.",'Lait'],
    [[.15,.066,.038],[.28,.11,.06],[.85,.18,.06],3,[.85,.3,.4],"Le noir d'abord, puis une chaleur douce qui monte derrière. Rien ne brûle.",'Lait']
  ],
  init:function(root){
    var self=this;this.root=root;
    this.v={yaw:.5,pit:.30,e:.55,n:1,ouv:1,jet:0,coq:this.R[0][0].slice(),gan:[.40,.205,.115],coe:[.80,.07,.20]};
    this.c={yaw:.5,pit:.30,e:.55,sel:'ganache',bb:-1,t0:-1e9,libre:0};
    this.pages=SM.pages(root,{defaut:'maison',volet:'.l-volet',mi:300,surPage:function(p,multi){self.placer(p,multi);if(multi&&p==='maison')self.compter()}});
    root.addEventListener('click',function(e){
      var b=e.target.closest('button');if(!b||!root.contains(b))return;
      if(b.hasAttribute('data-couche-btn')){self.choisir(root,b.getAttribute('data-couche-btn'));return}
      if(b.hasAttribute('data-bb')){self.fiche(+b.getAttribute('data-bb'));return}
    });
    var fond=$('[data-l-fond]',root);this.fond=fond;this.p1=$('[data-l-place]',root);this.p2=$('[data-l-place-v]',root);
    this.sc=SM.sceneMq(root,fond,'bonbon',{desNiv:2,uniformes:function(set,t,dt){self.uniformes(set,t,dt)},apres:function(s){self.copie(s)}});
    [this.p1,this.p2].forEach(function(p){
      p.classList.add('tourne');
      SM.glisser(p,{debut:function(){self.c.libre=1e9},bouge:function(x,y){if(SM.niv('lenz')<2)return;self.c.yaw+=x*4.5;self.c.pit=Math.max(.02,Math.min(.95,self.c.pit+y*1.6));if(SM.reduit()&&self.sc)self.sc.demander()},fin:function(){self.c.libre=performance.now()+2600}});
    });
    this.coffret(root);this.niveau(root,SM.niv('lenz'));
  },
  /* l'image de la première vitrine sert aussi d'« après » dans la comparaison : une ébauche tout de suite, puis l'image affinée */
  copie:function(s){
    if(this.copiee)return;if(this.c.bb>-1||SM.niv('lenz')>1){s.force=null;return}
    var self=this,z=$('[data-aa] .l-fond');if(!z)return;
    var cv=$('canvas',z);
    try{cv.width=s.cv.width;cv.height=s.cv.height;cv.getContext('2d').drawImage(s.cv,0,0);z.classList.add('avec-gl')}catch(e){return}
    if(!s.fini)return;
    if(s.force||!('IntersectionObserver' in window)){s.force=null;this.copiee=true;return}
    // la comparaison est plus grande que la vitrine : à son approche, on recalcule l'image à sa taille exacte
    if(!this.guet){this.guet=new IntersectionObserver(function(es){
      if(!es[es.length-1].isIntersecting||self.copiee||s.vis||SM.calqueMq)return;
      var r=cv.getBoundingClientRect(),q=s.cv.getBoundingClientRect(),d=Math.min(3,window.devicePixelRatio||1),k=Math.min(d,Math.sqrt(6e6/(r.width*r.height||1)));
      if(!r.width||r.width*k<s.cv.width*1.08||Math.abs(r.width/r.height*q.height/q.width-1)>.03){self.copiee=true;return}
      s.force=[Math.round(r.width*k),Math.round(r.height*k)];s.demander();
    },{rootMargin:'300px'});this.guet.observe(z)}
  },
  uniformes:function(set,t,dt){
    var v=this.v,c=this.c,V=SM.vers,niv=SM.niv('lenz'),maint=performance.now(),place=c.bb>-1?this.p2:this.p1;
    var a=this.sc.cv.getBoundingClientRect(),b=place.getBoundingClientRect(),w=a.width||1,h=a.height||1;
    var dep=(maint-c.t0)/1000,anim=niv>1&&!SM.reduit();
    // entrée en scène : le chocolat nappe le bonbon, puis il s'ouvre
    var n=1,ouv=1,e=c.e,jet=0;
    if(anim&&dep<9){n=Math.min(1,Math.max(0,(dep-.25)/1.5));jet=dep<1.9?Math.min(1,dep*4)*Math.min(1,(1.9-dep)*5):0;ouv=dep>2.3?1:0;e=dep>2.9?c.e:0}
    if(c.bb>-1){ouv=dep>(anim?1.5:0)?1:0;e=0;n=anim?Math.min(1,Math.max(0,dep/1.1)):1;jet=anim&&dep<1.2?Math.min(1,(1.2-dep)*5):0}
    if(anim&&maint>c.libre)c.yaw+=dt*.42*SM.elan(t,7.5,2.8);
    v.n=n;v.jet=jet;V(v,'ouv',ouv,dt,4);V(v,'e',e,dt,3.6);V(v,'yaw',c.yaw,dt,9);V(v,'pit',c.pit,dt,9);
    if(niv<2){v.ouv=1;v.e=c.e;v.yaw=c.yaw;v.pit=c.pit}
    var r=c.bb>-1?this.R[c.bb]:[this.R[0][0],[.40,.205,.115],[.80,.07,.20],1];
    ['coq','gan','coe'].forEach(function(k,i){for(var j=0;j<3;j++)V(v[k],j,r[i][j],dt,9)});
    var R=c.bb<0?Math.min(b.width*.56,b.height*.52):Math.min(b.width*.42,b.height*.42);
    set('uC',[(b.left+b.width/2-a.left)/w,1-(b.top+b.height*(c.bb<0?.52:.5)-a.top)/h,R/h]);
    set('uA',[v.yaw,v.pit]);set('uE',v.e);set('uN',v.n);set('uOuv',v.ouv);set('uJet',v.jet);
    set('uSel',c.bb<0&&v.e>.3?this.SEL[c.sel]:0);set('uCoq',v.coq);set('uGan',v.gan);set('uCoe',v.coe);set('uDec',r[3]);
    set('uVague',1);set('uSombre',c.bb>-1||w/h<1?0:1);
  },
  placer:function(p,multi){
    // une seule scène 3D : elle suit la page affichée
    var v=$('[data-l-vedette]',this.root),h=$('.l-hero',this.root);
    if(multi&&p==='collection'){if(this.fond.parentNode!==v)v.insertBefore(this.fond,v.firstChild);if(this.c.bb<0)this.fiche(0);else this.c.t0=performance.now()}
    else{
      if(this.fond.parentNode!==h)h.insertBefore(this.fond,h.firstChild);
      if(this.c.bb>-1){this.c.bb=-1;this.v.ouv=0;this.v.e=0;this.c.t0=performance.now();SM.presse($$('[data-bb]',this.root),function(){return false})}
    }
    if(this.sc)this.sc.demander();
  },
  compter:function(){$$('[data-l-compte]',this.root).forEach(function(e){SM.compter(e,+e.getAttribute('data-l-compte'),1500)})},
  niveau:function(root,n){
    $$('[data-bb]',root).forEach(function(b){b.disabled=n<2});
    this.c.e=n>1?.85:.55;this.c.yaw=.5;this.c.pit=.30;this.pages.montrer('maison',false);
  },
  aller:function(p){this.pages.montrer(p,true)},
  choisir:function(root,c){
    root.setAttribute('data-couche',c);this.c.sel=c;
    SM.presse($$('[data-couche-btn]',root),function(b){return b.getAttribute('data-couche-btn')===c});
    var t=$('[data-couche-txt]',root);if(t)t.textContent=SM.fr(this.TXT[c]);
    if(this.sc)this.sc.animer(700);
  },
  fiche:function(i){
    var r=this.root,li=$('[data-bb="'+i+'"]',r),R=this.R[i];this.c.bb=i;this.c.t0=performance.now();this.v.ouv=0;this.v.e=0;
    SM.presse($$('[data-bb]',r),function(b){return b===li});
    $('[data-f-nom]',r).textContent=$('b',li).textContent;$('[data-f-sous]',r).textContent=$('span',li).textContent;
    $('[data-f-txt]',r).textContent=SM.fr(R[5]);$('[data-f-all]',r).textContent=SM.fr('Contient : '+R[6].toLowerCase()+'.');
    R[4].forEach(function(v,k){$('[data-f-j="'+k+'"]',r).style.setProperty('--v',v)});
    this.p2.textContent='';this.p2.appendChild($('svg',li).cloneNode(true));
    if(this.sc)this.sc.demander();
  },
  /* ---- le coffret, en Sur-mesure ---- */
  coffret:function(root){
    var self=this,z=$('.l-coffret',root),bo=$('[data-boite]',z),ca=$('[data-cases]',z),pa=$('[data-palette]',z),mot=$('[data-cof-mot]',z),msg=$('[data-cof-msg]',z);
    var K=this.k={t:9,l:[],ruban:'or',mode:'retrait',ok:false};
    $$('[data-bb]',root).forEach(function(b,i){var x=D.createElement('button');x.type='button';x.setAttribute('data-pal',i);x.setAttribute('aria-label','Ajouter : '+$('b',b).textContent);x.appendChild($('svg',b).cloneNode(true));var n=D.createElement('span');n.textContent=$('b',b).textContent;x.appendChild(n);pa.appendChild(x)});
    var ag=this.ag=SM.agenda($('[data-cof-agenda]',z),{ouverts:[2,3,4,5,6],nb:7,heures:['10:00','12:00','14:00','16:00','18:00'],change:function(){K.ok=false;maj()}});
    function poser(i){
      K.ok=false;
      if(K.l.length>=K.t){maj();msg.textContent=SM.fr('La boîte est pleine : touchez une case pour la vider.');return}
      K.l.push(i);maj(K.l.length-1);
    }
    this.poser=poser;
    function maj(neuf){
      var n=K.l.length,reste=K.t-n;
      bo.setAttribute('data-t',K.t);bo.setAttribute('data-ruban',K.ruban);bo.classList.toggle('ferme',K.ok);
      ca.textContent='';
      for(var i=0;i<K.t;i++){
        var c=D.createElement(i<n?'button':'span');c.className='l-case';
        if(i<n){c.type='button';c.setAttribute('data-case',i);var src=$('[data-pal="'+K.l[i]+'"]',pa);c.setAttribute('aria-label','Retirer : '+$('span',src).textContent);c.appendChild($('svg',src).cloneNode(true));if(i===neuf||neuf==='tous'){c.classList.add('tombe');c.style.setProperty('--d',(neuf==='tous'?i*55:0)+'ms')}}
        ca.appendChild(c);
      }
      SM.presse($$('[data-cof-t]',z),function(b){return +b.getAttribute('data-cof-t')===K.t});
      SM.presse($$('[data-cof-mode]',z),function(b){return b.getAttribute('data-cof-mode')===K.mode});
      SM.presse($$('[data-ruban-btn]',z),function(b){return b.getAttribute('data-ruban-btn')===K.ruban});
      var m=mot.value.trim(),crt=$('[data-carte]',z);crt.hidden=!m;crt.textContent=m;
      $('[data-cof-total]',z).textContent=SM.euros(self.total());
      $('[data-cof-etat]',z).textContent=SM.fr(K.ok?'Coffret fermé, ruban noué.':n===0?'Touchez un bonbon pour le poser dans la boîte.':reste?'Encore '+reste+(reste>1?' places':' place')+' dans la boîte.':'La boîte est pleine.');
      $('[data-cof-ok]',z).textContent=K.ok?'Commande confirmée':'Commander';$('[data-cof-ok]',z).classList.toggle('ok',K.ok);
      msg.textContent=K.ok?SM.fr('Coffret de '+K.t+', '+(K.mode==='retrait'?'à retirer':'livré')+' le '+ag.texte()+(m?', avec votre mot':'')+'. Total : '+SM.euros(self.total())+'.'):'';
    }
    this.majCoffret=maj;
    z.addEventListener('click',function(e){
      var b=e.target.closest('button');if(!b)return;
      if(b.hasAttribute('data-pal')){poser(+b.getAttribute('data-pal'));return}
      if(b.hasAttribute('data-case')){K.l.splice(+b.getAttribute('data-case'),1);K.ok=false;maj();return}
      if(b.hasAttribute('data-cof-t')){K.t=+b.getAttribute('data-cof-t');K.l=K.l.slice(0,K.t);K.ok=false;maj();SM.tressaille($('[data-cof-total]',z));return}
      if(b.hasAttribute('data-ruban-btn')){K.ruban=b.getAttribute('data-ruban-btn');maj();return}
      if(b.hasAttribute('data-cof-mode')){K.mode=b.getAttribute('data-cof-mode');K.ok=false;maj();SM.tressaille($('[data-cof-total]',z));return}
      if(b.hasAttribute('data-cof-surprise')){K.ok=false;for(var i=K.l.length;i<K.t;i++)K.l.push((i*5+3)%12);maj('tous');return}
      if(b.hasAttribute('data-cof-ok')){
        if(K.l.length<K.t){var r=K.t-K.l.length;msg.textContent=SM.fr('Il reste '+r+(r>1?' cases':' case')+' à remplir.');return}
        if(!ag.pret()){msg.textContent=SM.fr('Il reste à choisir : '+ag.manque()+'.');return}
        K.ok=true;maj();if(bo.getBoundingClientRect().top<60)bo.scrollIntoView({behavior:SM.reduit()?'auto':'smooth',block:'center'});
        var re=K.mode==='retrait',mt=mot.value.trim();
        SM.recu('lenz',{t:'Nouvelle commande',l:[['Coffret de '+K.t+', ruban '+$('[data-ruban-btn="'+K.ruban+'"]',z).getAttribute('aria-label').toLowerCase(),SM.compte(K.l.map(function(i){return $('[data-pal="'+i+'"] span',pa).textContent}))],[re?'Retrait en boutique':'Livraison',ag.texte()],['Mot à joindre',mt&&'«\u00a0'+mt+'\u00a0»']],total:SM.euros(self.total()),r:"Bonjour, c'est noté. Votre coffret "+(re?'vous attend ':'arrive ')+ag.texte()+'. Merci !'});
      }
    });
    mot.addEventListener('input',function(){K.ok=false;maj()});
    $('[data-f-ajout]',root).addEventListener('click',function(){poser(self.c.bb<0?0:self.c.bb);this.textContent=SM.fr(K.l.length+(K.l.length>1?' bonbons':' bonbon')+' dans mon coffret');SM.tressaille(this)});
    maj();
  },
  total:function(){var K=this.k;return (K.t===9?19:32)+(K.mode==='livraison'?6:0)+($('[data-cof-mot]',this.root).value.trim()?2:0)},
  raz:function(){
    if(!this.k)return;var K=this.k;K.t=9;K.l=[];K.ruban='or';K.mode='retrait';K.ok=false;$('[data-cof-mot]',this.root).value='';this.ag.raz();this.majCoffret();
    $('[data-f-ajout]',this.root).textContent='Ajouter à mon coffret';this.choisir(this.root,'ganache');
  },
  rejouer:function(root){
    if(!this.pages)return;if(this.pages.courante()!=='maison')this.pages.montrer('maison',false);
    this.c.t0=performance.now();if(SM.niv('lenz')>1){this.v.ouv=0;this.v.e=0}if(this.sc)this.sc.demander();
  }
};

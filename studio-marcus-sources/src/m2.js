/* ---------- M2 : Cave Becker ---------- */
SM.mq.becker={
  accueil:'domaine',
  ACC:{judd:[['pinotgris'],"Le Pinot gris, rond et légèrement fumé, répond au collet de porc et aux fèves."],
    poisson:[['riesling','rivaner'],"Le Riesling Grand Premier Cru, ou le Rivaner pour un déjeuner en terrasse."],
    fromage:[['pinotnoir'],"Le Pinot noir : ses tanins souples tiennent tête aux fromages affinés."],
    quetsche:[['cremant'],"Le Crémant : ses bulles fines allègent la tarte, et c'est une fête."],
    apero:[['cremant','rivaner'],"Le Crémant pour trinquer, le Rivaner pour la deuxième tournée."]},
  /* n : étiquette, d : dessous, p : prix, f : forme, g : verre, v : vin, c : capsule, j : jauges, t : texte */
  V:{
    rivaner:{n:'Rivaner',d:'2023',p:9.5,f:0,g:[1.5,.75,2.6],v:[.75,.66,.16],c:[.36,.50,.20],j:[.85,.35,.4],deg:'8 °C',garde:"À boire jeune",sol:'Marnes légères',t:"Fleur de sureau, raisin frais, une finale nette. C'est le vin qu'on ouvre sans attendre une occasion.",s:{repas:1,apero:3,cadeau:0,vif:3,rond:1,rouge:0}},
    pinotgris:{n:'Pinot gris',d:'2022',p:13,f:0,g:[1.4,.8,2.5],v:[.82,.58,.14],c:[.72,.46,.20],j:[.4,.9,.65],deg:'10 °C',garde:"Cinq ans",sol:'Marnes profondes',t:"Poire mûre, miel, une pointe de fumé. Il a la rondeur qu'il faut pour les plats en sauce.",s:{repas:3,apero:1,cadeau:1,vif:0,rond:3,rouge:0}},
    riesling:{n:'Riesling',d:'Grand Premier Cru 2021',p:19,f:0,g:[1.6,.72,2.8],v:[.78,.66,.12],c:[.82,.60,.24],j:[.95,.4,.95],deg:'9 °C',garde:"Dix ans et plus",sol:'Calcaire coquillier',t:"Citron confit, pierre mouillée, une longueur qui surprend. La parcelle la plus raide du domaine, et la plus fière.",s:{repas:2,apero:1,cadeau:3,vif:3,rond:0,rouge:0}},
    cremant:{n:'Crémant',d:'de Luxembourg, brut',p:16,f:1,g:[2.2,1.1,3.2],v:[.80,.62,.16],c:[.86,.64,.28],b:1,j:[.75,.6,.6],deg:'7 °C',garde:"Trois ans",sol:'Assemblage de trois coteaux',t:"Des bulles fines, de la brioche, de la pomme. Deux ans sur lattes dans la cave, sous la maison.",s:{repas:0,apero:3,cadeau:3,vif:2,rond:2,rouge:0}},
    pinotnoir:{n:'Pinot noir',d:'2021',p:21,f:2,g:[1.1,3.4,3.0],v:[.56,.05,.07],c:[.42,.07,.12],j:[.55,.7,.75],deg:'15 °C',garde:"Sept ans",sol:'Coteau plein sud',t:"Cerise noire, épices douces, des tanins souples. Élevé un an en fût, dans la partie fraîche du caveau.",s:{repas:3,apero:0,cadeau:2,vif:1,rond:1,rouge:5}}
  },
  ORDRE:['rivaner','pinotgris','riesling','cremant','pinotnoir'],
  SAISON:{printemps:[[.32,.46,.12],[.46,.54,.20],[.46,.33,.22],0,.75],ete:[[.24,.34,.10],[.36,.42,.13],[.46,.32,.22],0,1],automne:[[.70,.32,.08],[.78,.52,.12],[.42,.27,.18],0,1],hiver:[[.30,.24,.18],[.34,.28,.20],[.40,.30,.24],1,.2]},
  HEURES:["L'aube",'Midi','Le soir','La nuit'],
  nom:function(k){var b=$('.b-bout[data-vin="'+k+'"] b',this.root);return b?b.textContent:k},
  init:function(root){
    var self=this;this.root=root;
    root.addEventListener('click',function(e){
      var b=e.target.closest('button');if(!b||!root.contains(b))return;
      if(b.hasAttribute('data-plat')){self.plat(root,b.getAttribute('data-plat'));return}
      if(b.hasAttribute('data-vin-btn')){self.fiche(b.getAttribute('data-vin-btn'));if(self.pages.courante()!=='vins')self.pages.montrer('vins',true);return}
      if(b.hasAttribute('data-saison')){self.saison(b.getAttribute('data-saison'));self.c.auto=false}
    });
    // parallaxe : suit le défilement du conteneur qui porte la maquette
    var plans=$$('.b-plan',root),soleil=$('.b-soleil',root),hero=$('.b-hero',root),att=false,sc=null;
    function maj(){att=false;var r=hero.getBoundingClientRect(),c=sc?sc.getBoundingClientRect():{top:0};var y=Math.max(0,c.top-r.top);
      plans.forEach(function(p,i){p.style.setProperty('--py',(y*(.08+i*.1)).toFixed(1)+'px')});soleil.style.setProperty('--py-s',(y*.45).toFixed(1)+'px');self.c.def=Math.min(1,y/(r.height||1))}
    function brancher(){var n=root.parentElement&&root.parentElement.closest('.calque-cadre,.telephone-ecran');if(n===sc)return;if(sc)sc.removeEventListener('scroll',onScroll);sc=n;if(sc)sc.addEventListener('scroll',onScroll,{passive:true});maj()}
    function onScroll(){if(!att){att=true;requestAnimationFrame(maj)}}
    this.brancher=brancher;
    // la vallée
    var S=this.SAISON.ete;
    this.v={h:2,px:0,py:0,def:0,neige:0,feuil:1,a:S[0].slice(),b:S[1].slice(),s:S[2].slice()};
    this.c={h:2,px:0,py:0,def:0,s:S,auto:true,t:0};
    this.ciel=SM.sceneMq(root,'[data-b-ciel]','vallee',{desNiv:2,uniformes:function(set,t,dt){
      var v=self.v,c=self.c,V=SM.vers,i;
      if(c.auto&&SM.niv('becker')>1&&!SM.reduit()){c.t+=dt;var J=[2,2.75,1.75,1],q=c.t/8.5,z=Math.floor(q),f=Math.max(0,(q-z)*8.5-6.2)/2.3;f=f*f*(3-2*f);c.h=J[z%4]+(J[(z+1)%4]-J[z%4])*f;self.curseur()}
      V(v,'h',c.h,dt,3);V(v,'px',c.px,dt,3);V(v,'py',c.py,dt,3);V(v,'def',c.def,dt,8);V(v,'neige',c.s[3],dt,1.6);V(v,'feuil',c.s[4],dt,1.6);
      for(i=0;i<3;i++){V(v.a,i,c.s[0][i],dt,1.6);V(v.b,i,c.s[1][i],dt,1.6);V(v.s,i,c.s[2][i],dt,1.6)}
      set('uP',[v.px,v.py]);set('uH',v.h);set('uVert',v.a);set('uVert2',v.b);set('uSol',v.s);set('uNeige',v.neige);set('uFeuil',v.feuil);
      set('uAv',(SM.niv('becker')>1?.12:0)+v.def*.5);
    }});
    SM.pointeur(hero,function(x,y){if(SM.niv('becker')>1){self.c.px=x*1.1;self.c.py=-y}});
    var cur=this.cur=$('[data-b-heure]',root);
    cur.addEventListener('input',function(){self.c.auto=false;self.c.h=+cur.value;self.curseur(true);if(SM.reduit()&&self.ciel)self.ciel.demander()});
    // la bouteille
    var z=$('[data-b-bout]',root),R=this.V.riesling;
    this.bv={yaw:-.35,pit:.09,f:0,niv:2.4,b:0,g:R.g.slice(),v:R.v.slice(),c:R.c.slice(),mont:0};this.bc={yaw:-.35,pit:.09,k:'riesling',libre:0};
    this.toile=SM.toile(1536,1024);this.etiquette('riesling');
    this.bo=SM.sceneMq(root,z,'bouteille',{desNiv:2,apartir:2,textures:{uTxt:this.toile},uniformes:function(set,t,dt){
      var v=self.bv,c=self.bc,W=self.V[c.k],V=SM.vers,i;
      if(performance.now()>c.libre&&!SM.reduit())c.yaw+=(SM.pose(t,6.5,2.4)*.42-c.yaw)*(1-Math.exp(-dt*3));
      V(v,'yaw',c.yaw,dt,8);V(v,'pit',c.pit,dt,8);V(v,'f',W.f,dt,5);V(v,'b',W.b||0,dt,4);V(v,'niv',W.f===1?2.2:W.f===2?2.28:2.4,dt,5);
      for(i=0;i<3;i++){V(v.g,i,W.g[i],dt,5);V(v.v,i,W.v[i],dt,5);V(v.c,i,W.c[i],dt,5)}
      var r=z.getBoundingClientRect(),k=Math.min(.40,.40*r.width/(r.height||1)*1.35);
      set('uC',[.5,.5,k]);set('uFond',[.16,.07,.10]);set('uHalo',SM.mel([.95,.50,.24],v.v,.35));
      set('uA',[v.yaw,v.pit]);set('uF',v.f);set('uAbs',v.g);set('uVin',v.v);set('uCap',v.c);set('uNiv',v.niv);set('uBul',v.b);
    }});
    SM.glisser(z,{debut:function(){self.bc.libre=1e12},bouge:function(x,y){self.bc.yaw-=x*5;self.bc.pit=Math.max(.0,Math.min(.5,self.bc.pit+y*.8));if(SM.reduit()&&self.bo)self.bo.demander()},fin:function(){self.bc.libre=performance.now()+2400}});
    SM.polices(function(){self.etiquette(self.bc.k)});
    this.pages=SM.pages(root,{defaut:'domaine',volet:'.b-volet',mi:320,surPage:function(p,multi){
      if(multi&&p==='domaine')$$('[data-b-compte]',root).forEach(function(e){SM.compter(e,+e.getAttribute('data-b-compte'),1400)});
      if(p!=='table'&&multi)self.raz(root,true);
      if(self.bo&&p==='vins')self.bo.demander();
    }});
    $('[data-w-ajout]',root).addEventListener('click',function(){self.ajouter(self.bc.k,this)});
    this.sommelier(root);this.reserver(root);this.caisse(root);
    this.fiche('riesling');this.niveau(root,SM.niv('becker'));
  },
  /* étiquette dessinée, au nom du commerce */
  etiquette:function(k){
    var c=this.toile,g=c.getContext('2d'),W=this.V[k],nom=SM.p.nom&&SM.p.vitrine==='becker'?SM.p.nom:'Cave Becker',i;
    var SE="'Instrument Serif',Georgia,serif",FR="Fraunces,Georgia,serif";
    g.setTransform(2,0,0,2,0,0);g.clearRect(0,0,768,512);g.fillStyle='#F6EAD2';g.beginPath();var x=8,y=8,w=752,h=496,r=20;g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.fill();
    g.strokeStyle='#B07F3C';g.lineWidth=5;g.strokeRect(32,32,704,448);g.lineWidth=1.5;g.strokeRect(42,42,684,428);
    // les coteaux gravés
    g.strokeStyle='#8A4A3A';g.lineWidth=2;
    for(i=0;i<9;i++){g.beginPath();for(var q=0;q<=640;q+=16){var yy=226-i*5-Math.sin(q*.0082+i*.12)*26-Math.sin(q*.021+1)*9;q?g.lineTo(64+q,yy):g.moveTo(64,yy)}g.stroke()}
    g.fillStyle='#D9705A';g.beginPath();g.arc(628,128,26,0,7);g.fill();
    function cale(t,police,max,taille){do{g.font=police.replace('#',taille);taille-=2}while(g.measureText(t).width>max&&taille>18);g.fillText(t,384,0)}
    g.textAlign='center';g.fillStyle='#4A1F35';
    g.save();g.translate(0,112);cale(nom,"600 #px "+FR,360,46);g.restore();
    g.save();g.translate(0,340);cale(W.n,"#px "+SE,640,124);g.restore();
    g.save();g.translate(0,408);cale(W.d,"#px "+SE,620,46);g.restore();
    g.save();g.translate(0,452);cale('Remich, Moselle luxembourgeoise',"#px "+SE,600,30);g.restore();
    if(this.bo)this.bo.texture('uTxt',c);
  },
  curseur:function(main){
    var c=this.c,l=$('[data-b-heure-nom]',this.root),n=this.HEURES[Math.round(Math.max(0,Math.min(3,c.h)))],t=SM.fr(n);
    if(!main)this.cur.value=c.h;if(l.textContent!==t)l.textContent=t;this.cur.setAttribute('aria-valuetext',n);
  },
  saison:function(k){this.c.s=this.SAISON[k];SM.presse($$('[data-saison]',this.root),function(b){return b.getAttribute('data-saison')===k});if(this.ciel)this.ciel.demander()},
  heure:function(h){this.c.auto=false;this.c.h=h;this.curseur()},
  niveau:function(root,n){
    $$('[data-vin-btn]',root).forEach(function(b){b.disabled=n<2});
    this.c.auto=true;this.c.t=0;this.c.h=2;this.v.h=2;this.curseur();this.saison('ete');this.pages.montrer('domaine',false);
  },
  aller:function(p){this.pages.montrer(p,true)},
  fiche:function(k){
    var r=this.root,W=this.V[k],self=this;this.bc.k=k;this.etiquette(k);
    SM.presse($$('[data-vin-btn]',r),function(b){return b.getAttribute('data-vin-btn')===k});
    $('[data-w-nom]',r).textContent=this.nom(k);$('[data-w-txt]',r).textContent=SM.fr(W.t);
    W.j.forEach(function(v,i){$('[data-w-j="'+i+'"]',r).style.setProperty('--v',v)});
    $('[data-w-deg]',r).textContent=W.deg.replace(' ','\u00a0');$('[data-w-garde]',r).textContent=W.garde;$('[data-w-sol]',r).textContent=W.sol;$('[data-w-prix]',r).textContent=SM.euros(W.p);
    var z=$('[data-b-repli]',r);z.textContent='';z.appendChild($('.b-bout[data-vin="'+k+'"] svg',r).cloneNode(true));
    this.bc.libre=0;if(!SM.reduit()&&this.bv)this.bv.yaw+=1.9;if(this.bo)this.bo.demander();
  },
  plat:function(root,p){
    var a=this.ACC[p];if(!a)return;
    root.setAttribute('data-plat',p);
    $$('[data-plat]',root).forEach(function(b){if(b.tagName==='BUTTON')b.setAttribute('aria-pressed',b.getAttribute('data-plat')===p?'true':'false')});
    $$('.b-bout',root).forEach(function(b){b.classList.toggle('accord',a[0].indexOf(b.getAttribute('data-vin'))>-1)});
    $('[data-accord-txt]',root).textContent=SM.fr(a[1]);
  },
  /* ---- le sommelier ---- */
  sommelier:function(root){
    var self=this,z=$('.b-sommelier',root),rep=this.rep=[null,null,null],choix=null,bt=$('[data-conseil-ajout]',z);
    var maj=this.majSommelier=function(){
      $$('[data-q]',z).forEach(function(b){b.setAttribute('aria-pressed',rep[+b.getAttribute('data-q')]===b.getAttribute('data-v')?'true':'false')});
      var n=rep.filter(Boolean).length,b=$('[data-conseil-b]',z);
      if(!n){choix=null;b.textContent='';$('[data-conseil-nom]',z).textContent='Répondez, je choisis.';$('[data-conseil-txt]',z).textContent=SM.fr('Le conseil change à chaque réponse.');bt.hidden=true;return}
      var best=null,mx=-99;
      self.ORDRE.forEach(function(k){var W=self.V[k],s=(rep[0]?W.s[rep[0]]:0)+(rep[1]?W.s[rep[1]]*1.3:0)-(rep[2]&&W.p>+rep[2]?3.5:0)+(rep[2]==='99'?W.p*.03:0);if(s>mx){mx=s;best=k}});
      var W=self.V[best],raisons={repas:'il tient à table',apero:"il ouvre l'appétit",cadeau:'il fait un beau cadeau',vif:'il est vif et sec',rond:'il est rond',rouge:"c'est notre rouge"},l=[];
      if(rep[0]&&W.s[rep[0]]>1)l.push(raisons[rep[0]]);if(rep[1]&&W.s[rep[1]]>1)l.push(raisons[rep[1]]);
      if(rep[2]&&W.p>+rep[2])l.push('il dépasse un peu votre budget, mais rien ne lui ressemble en dessous');
      if(best!==choix){b.textContent='';b.appendChild($('.b-bout[data-vin="'+best+'"] svg',root).cloneNode(true));SM.tressaille(b)}
      choix=best;$('[data-conseil-nom]',z).textContent=self.nom(best)+', '+SM.euros(W.p);
      var p=l.join(', et ');$('[data-conseil-txt]',z).textContent=SM.fr((p?p.charAt(0).toUpperCase()+p.slice(1)+'. ':'')+W.t);bt.hidden=false;bt.textContent='Ajouter à ma caisse';
    };
    z.addEventListener('click',function(e){var b=e.target.closest('[data-q]');if(b){var i=+b.getAttribute('data-q'),v=b.getAttribute('data-v');rep[i]=rep[i]===v?null:v;maj()}});
    bt.addEventListener('click',function(){if(choix)self.ajouter(choix,bt)});
  },
  /* ---- la table au caveau ---- */
  reserver:function(root){
    var z=$('.b-reserver',root),s=this.res={n:2,lg:'français',ok:false},msg=$('[data-billet-msg]',z);
    var ag=this.agR=SM.agenda($('[data-b-agenda]',z),{ouverts:[3,4,5,6],nb:7,heures:['10:00','11:30','14:00','15:30','17:00'],change:function(){s.ok=false;maj()}});
    function maj(){
      $('[data-pers-nb]',z).textContent=s.n;$('[data-billet-prix]',z).textContent=SM.euros(s.n*12);
      SM.presse($$('[data-lg]',z),function(b){return b.getAttribute('data-lg')===s.lg});
      var qui=s.n+(s.n>1?' personnes':' personne')+', en '+s.lg;
      $('[data-billet-txt]',z).textContent=SM.fr(ag.pret()?ag.texte().replace(/^./,function(c){return c.toUpperCase()})+'. '+qui+'.':qui+'. Choisissez un jour et une heure.');
      $('[data-billet]',z).classList.toggle('ok',s.ok);$('[data-b-reserver]',z).textContent=s.ok?'Table réservée':'Réserver';
      msg.textContent=s.ok?SM.fr('Six vins vous attendent. Le montant est offert pour tout achat d\'un carton.'):'';
    }
    this.majRes=maj;
    z.addEventListener('click',function(e){
      var b=e.target.closest('button');if(!b)return;
      if(b.hasAttribute('data-pers')){s.n=Math.max(1,Math.min(9,s.n+ +b.getAttribute('data-pers')));s.ok=false;maj();SM.tressaille($('[data-billet-prix]',z))}
      else if(b.hasAttribute('data-lg')){s.lg=b.getAttribute('data-lg');s.ok=false;maj()}
      else if(b.hasAttribute('data-b-reserver')){if(!ag.pret()){msg.textContent=SM.fr('Il reste à choisir : '+ag.manque()+'.');return}s.ok=true;maj();SM.recu('becker',{t:'Nouvelle réservation',l:[['Dégustation au caveau',s.n+(s.n>1?' personnes':' personne')+', en '+s.lg],['Jour et heure',ag.texte()]],total:SM.euros(s.n*12),r:'Bonjour, la table est à votre nom. Nous vous attendons '+ag.texte()+'.'})}
    });
    maj();
  },
  /* ---- la caisse de vins ---- */
  caisse:function(root){
    var self=this,z=$('.b-caisse',root),K=this.k={t:6,l:[],mode:'caveau',ok:false},ul=$('[data-lignes]',z),rg=$('[data-bois-r]',z),msg=$('[data-c-msg]',z);
    this.ORDRE.forEach(function(k){
      var li=D.createElement('li'),n=D.createElement('span'),b=D.createElement('b'),p=D.createElement('small'),q=D.createElement('i');
      b.textContent=self.nom(k);p.textContent=SM.euros(self.V[k].p);n.appendChild(b);n.appendChild(p);q.setAttribute('data-l-nb',k);
      function bt(v,t,l){var x=D.createElement('button');x.type='button';x.setAttribute(v,k);x.textContent=t;x.setAttribute('aria-label',l+' : '+self.nom(k));return x}
      li.appendChild(n);li.appendChild(bt('data-moins','−','Retirer une bouteille'));li.appendChild(q);li.appendChild(bt('data-plus','+','Ajouter une bouteille'));ul.appendChild(li);
    });
    var ag=this.agC=SM.agenda($('[data-c-agenda]',z),{ouverts:[3,4,5,6],nb:7,heures:['10:00','12:00','14:00','16:00','17:00'],change:function(){K.ok=false;maj()}});
    function maj(neuf){
      var n=K.l.length,reste=K.t-n;
      $('[data-bois]',z).setAttribute('data-t',K.t);$('[data-bois]',z).classList.toggle('ferme',K.ok);
      rg.textContent='';
      for(var i=0;i<K.t;i++){var s=D.createElement('span');s.className='b-place';if(i<n){s.appendChild($('.b-bout[data-vin="'+K.l[i]+'"] svg',root).cloneNode(true));if(i===neuf)s.classList.add('tombe')}rg.appendChild(s)}
      self.ORDRE.forEach(function(k){var c=K.l.filter(function(x){return x===k}).length;$('[data-l-nb="'+k+'"]',ul).textContent=c;$('[data-moins="'+k+'"]',ul).disabled=!c;$('[data-plus="'+k+'"]',ul).disabled=reste<=0});
      $$('[data-b-nb]',root).forEach(function(e){e.textContent=n});
      SM.presse($$('[data-c-t]',z),function(b){return +b.getAttribute('data-c-t')===K.t});SM.presse($$('[data-c-mode]',z),function(b){return b.getAttribute('data-c-mode')===K.mode});
      var c=self.compte();
      $('[data-c-sous]',z).textContent=SM.euros(c.sous);$('[data-c-rem]',z).textContent=c.rem?'− '+SM.euros(c.rem):(K.t===12?'10':'5')+' % à la caisse pleine';
      $('[data-c-liv-l]',z).hidden=K.mode!=='livraison';$('[data-c-liv]',z).textContent=c.liv?SM.euros(c.liv):'offerte';$('[data-c-total]',z).textContent=SM.euros(c.total);
      $('[data-c-etat]',z).textContent=SM.fr(K.ok?'Caisse clouée, à votre nom.':n===0?'La caisse est vide : ajoutez une première bouteille.':reste?'Encore '+reste+(reste>1?' places':' place')+' dans la caisse.':'La caisse est pleine, la remise est comptée.');
      $('[data-c-ok]',z).textContent=K.ok?'Commande confirmée':'Commander';$('[data-c-ok]',z).classList.toggle('ok',K.ok);
      msg.textContent=K.ok?SM.fr((K.mode==='caveau'?'À retirer au caveau le ':'Livrée le ')+ag.texte()+'. Total : '+SM.euros(c.total)+'.'):'';
    }
    this.majCaisse=maj;
    z.addEventListener('click',function(e){
      var b=e.target.closest('button');if(!b)return;
      if(b.hasAttribute('data-plus')){if(K.l.length<K.t){K.l.push(b.getAttribute('data-plus'));K.ok=false;maj(K.l.length-1)}}
      else if(b.hasAttribute('data-moins')){var i=K.l.lastIndexOf(b.getAttribute('data-moins'));if(i>-1)K.l.splice(i,1);K.ok=false;maj()}
      else if(b.hasAttribute('data-c-t')){K.t=+b.getAttribute('data-c-t');K.l=K.l.slice(0,K.t);K.ok=false;maj()}
      else if(b.hasAttribute('data-c-mode')){K.mode=b.getAttribute('data-c-mode');K.ok=false;maj()}
      else if(b.hasAttribute('data-c-ok')){
        var r=K.t-K.l.length;if(r>0){msg.textContent=SM.fr('Il reste '+r+(r>1?' bouteilles':' bouteille')+' à choisir.');return}
        if(!ag.pret()){msg.textContent=SM.fr('Il reste à choisir : '+ag.manque()+'.');return}
        K.ok=true;maj();var co=self.compte(),ca=K.mode==='caveau';
        SM.recu('becker',{t:'Nouvelle commande',l:[['Caisse de '+K.t,SM.compte(K.l.slice().sort().map(function(k){return self.nom(k)}))],['Remise',co.rem?'− '+SM.euros(co.rem):''],[ca?'Retrait au caveau':'Livraison',ag.texte()]],total:SM.euros(co.total),r:'Bonjour, votre caisse est clouée. '+(ca?'Elle vous attend ':'Elle arrive ')+ag.texte()+'. Bonne dégustation !'});
        var q=$('[data-bois]',z);if(q.getBoundingClientRect().top<60)q.scrollIntoView({behavior:SM.reduit()?'auto':'smooth',block:'center'});
      }
    });
    maj();
  },
  compte:function(){
    var K=this.k,V=this.V,s=K.l.reduce(function(a,k){return a+V[k].p},0),plein=K.l.length===K.t,rem=plein?Math.round(s*(K.t===12?10:5))/100:0,liv=K.mode==='livraison'&&K.t<12?9:0;
    return {sous:s,rem:rem,liv:liv,total:s-rem+liv};
  },
  ajouter:function(k,bt){
    var K=this.k;if(K.l.length>=K.t&&K.t===6)K.t=12;if(K.l.length<K.t){K.l.push(k);K.ok=false}
    this.majCaisse(K.l.length-1);bt.textContent=SM.fr('Dans la caisse : '+K.l.length+(K.l.length>1?' bouteilles':' bouteille'));SM.tressaille(bt);SM.tressaille($('[data-b-nb]',this.root));
  },
  raz:function(root,plats){
    root.removeAttribute('data-plat');$$('[data-plat]',root).forEach(function(b){if(b.tagName==='BUTTON')b.setAttribute('aria-pressed','false')});$$('.b-bout',root).forEach(function(b){b.classList.remove('accord')});$('[data-accord-txt]',root).textContent=SM.fr("Chaque vin a son plat. Essayez.");
    if(plats||!this.k)return;
    var K=this.k;K.t=6;K.l=[];K.mode='caveau';K.ok=false;this.agC.raz();this.majCaisse();
    this.res.n=2;this.res.lg='français';this.res.ok=false;this.agR.raz();this.majRes();
    this.rep[0]=this.rep[1]=this.rep[2]=null;this.majSommelier();$('[data-w-ajout]',root).textContent='Ajouter à ma caisse';this.fiche('riesling');
  },
  rejouer:function(root){if(this.brancher)this.brancher();if(this.pages&&this.pages.courante()!=='domaine')this.pages.montrer('domaine',false)}
};

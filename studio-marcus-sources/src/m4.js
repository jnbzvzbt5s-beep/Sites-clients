/* ---------- M4 : Vinyl Galerie ---------- */
SM.mq.vinyl={
  accueil:'platine',
  PISTES:[['Moselle Blues','Trio Kaiser, 1972','#FF4F8B'],['Minuit à Esch','Les Ondes Rouges, 1984','#FF6B2C'],["Saudade d'hiver",'Nadia Ferreira, 1979','#FFD23F'],['Hochofen','Kraftfeld, 1981','#3DDC97']],
  PANNES:{courroie:["La courroie a lâché, c'est la panne la plus courante. Remplacement : 35 €, prête en deux jours."],cellule:["Le diamant est usé. Cellule et diamant neufs : dès 60 €, réglage compris."],reglage:["Le bras a perdu son équilibre. Réglage complet : 45 €, pendant que vous fouillez les bacs."],cable:["Un câble ou une masse a cédé. Diagnostic gratuit, réparation souvent sous 40 €."],menage:["Nettoyage, courroie, diamant, réglage : la remise en route complète tourne autour de 120 €, devis avant."]},
  init:function(root){
    var self=this;this.root=root;this.n=0;
    this.o=SM.onglets(root,{volet:'.v-volet',mi:300,surPage:function(id){if(id!=='platine'&&self.sc)self.sc.demander()}});
    root.addEventListener('click',function(e){
      var t=e.target.closest('button');if(!t||!root.contains(t))return;
      if(t.hasAttribute('data-lecture')){self.lecture(root.getAttribute('data-joue')!=='oui',e.isTrusted);return}
      if(t.hasAttribute('data-suivant')){self.suivant(e.isTrusted);return}
      if(t.hasAttribute('data-genre')){self.genre(t.getAttribute('data-genre'));return}
      if(t.hasAttribute('data-ecoute')){self.o.montrer('platine',true);self.piste(+t.getAttribute('data-ecoute'),e.isTrusted);return}
      if(t.hasAttribute('data-tours')){self.tours(+t.getAttribute('data-tours'));return}
      if(t.classList.contains('v-carte')){t.setAttribute('aria-pressed',t.getAttribute('aria-pressed')==='true'?'false':'true');return}
    });
    // la platine : le disque et le bras sont des calques, seule leur rotation change
    this.sp=new Float32Array(32);
    this.v={ang:.35,vit:0,bras:0,f:0};this.c={main:false,t33:1,t0:0};
    var z=this.z=$('[data-v-platine]',root),so=$('[data-v-socle]',z);
    this.t={d:$('.v-disque',so),b:$('.v-bras',so),o:$('[data-ondes]',so)};
    this.sc=SM.boucle(root,z,function(t,dt){self.image(t,dt)},2);
    this.rond(0);SM.polices(function(){self.rond(self.n)});
    // le doigt freine et fait tourner le disque ; en Sur-mesure, le son suit
    var angAv=0,tAv=0,arr=0;
    function angle(e){var r=so.getBoundingClientRect();return Math.atan2(e.clientY-r.top-r.height*.4712,e.clientX-r.left-r.width*.4167)}
    SM.glisser(so,{
      debut:function(e){if(SM.niv('vinyl')<2)return;self.c.main=true;angAv=angle(e);tAv=performance.now();if(self.sonore())SM.son.vitesse(0,.004)},
      bouge:function(x,y,e){
        if(!self.c.main)return;
        var a=angle(e),m=performance.now(),d=a-angAv;if(d>Math.PI)d-=2*Math.PI;if(d<-Math.PI)d+=2*Math.PI;
        var dt=Math.max(4,m-tAv)/1000,w=Math.max(-6,Math.min(6,d/dt/3.4907));angAv=a;tAv=m;
        if(self.sonore()){SM.son.vitesse(w,.006);clearTimeout(arr);arr=setTimeout(function(){if(self.c.main)SM.son.vitesse(0,.004)},50)}
        else{self.v.ang+=d;self.v.vit=w}
        self.sc.demander();
      },
      fin:function(){if(!self.c.main)return;self.c.main=false;clearTimeout(arr);if(self.sonore())SM.son.vitesse(self.c.t33,.0005)}
    });
    $('[data-vol]',root).addEventListener('input',function(){SM.son.volume(+this.value)});
    this.cote(root);this.diag(root);this.niveau(root,SM.niv('vinyl'));
  },
  sonore:function(){return SM.niv('vinyl')>2&&this.root.getAttribute('data-son')==='oui'},
  image:function(t,dt){
    var v=this.v,c=this.c,T=this.t,V=SM.vers,j=this.root.getAttribute('data-joue')==='oui',son=SM.niv('vinyl')>2,S=SM.son,i,k,s='';
    if(son){v.ang=S.angle();v.vit=S.allure()}
    else if(!c.main){V(v,'vit',j&&!SM.reduit()?c.t33:0,dt,1.6);if(!j&&Math.abs(v.vit)<.015)v.vit=0;v.ang+=v.vit*dt*3.49}
    // le bras : au repos, puis posé sur le premier sillon ; il avance avec le morceau
    V(v,'bras',j?21.5+(son?22*S.position():9*((t*.02)%1)):0,dt,2.6);
    T.d.style.transform='rotate('+v.ang.toFixed(4)+'rad)';T.b.style.transform='rotate('+v.bras.toFixed(2)+'deg)';
    // le son dessine une couronne autour du plateau
    if(son&&S.actif&&S.spectre(this.sp))V(v,'f',1,dt,3);
    else{for(i=0;i<32;i++){k=j&&!son?(.16+.62*Math.pow(Math.abs(Math.sin(t*(1.1+i*.13)+i*1.7)*Math.cos(t*.7+i*.4)),1.4))*(1-i*.01):0;this.sp[i]+=(k-this.sp[i])*(1-Math.exp(-dt*7))}V(v,'f',j&&!SM.reduit()?.85:0,dt,2)}
    if(v.f>.01)for(i=0;i<64;i++){k=218+2+this.sp[i<32?i:63-i]*v.f*44;var a=(i+.5)/64*6.2832+1.5708,x=Math.cos(a),y=Math.sin(a);s+='M'+(x*217).toFixed(1)+' '+(y*217).toFixed(1)+'L'+(x*k).toFixed(1)+' '+(y*k).toFixed(1)}
    if(s!==this.sa){this.sa=s;T.o.setAttribute('d',s)}
  },
  /* l'étiquette ronde du disque */
  rond:function(n){
    var p=this.PISTES[n],d=this.t.d,nom=SM.p.nom&&SM.p.vitrine==='vinyl'?SM.p.nom:'Vinyl Galerie';
    SM.nomme($('[data-l-nom]',d),nom.toUpperCase());SM.nomme($('[data-l-titre]',d),SM.fr(p[0]));SM.nomme($('[data-l-art]',d),p[1]);
  },
  lecture:function(on,geste){
    var r=this.root,son=SM.niv('vinyl')>2,self=this;
    if(son&&on&&!geste)on=false;
    r.setAttribute('data-joue',on?'oui':'non');this.c.t0=performance.now();
    var b=$('[data-lecture]',r);b.textContent=on?'Pause':son?'Écouter':'Lecture';b.setAttribute('aria-pressed',on?'true':'false');
    if(son&&on){
      var n=this.n,gr=$('[data-gratte]',r);r.setAttribute('data-son','attente');gr.textContent='Le bras se pose…';
      setTimeout(function(){
        SM.son.jouer(n,self.c.t33).then(function(){if(r.getAttribute('data-joue')!=='oui'||SM.calqueMq!==r){SM.son.arreter(true);r.setAttribute('data-son','non');return}r.setAttribute('data-son','oui');gr.textContent='Freinez le disque du doigt.'}).catch(function(){r.setAttribute('data-son','non');$('[data-gratte]',r).textContent=SM.fr("Ce navigateur ne sait pas jouer le son.")});
      },this.c.dejaPose?250:30);this.c.dejaPose=true;
    }else{r.setAttribute('data-son','non');SM.son.arreter()}
    if(this.sc)this.sc.demander();
  },
  tours:function(v){this.c.t33=v===45?1.35:1;this.root.setAttribute('data-t',v);SM.presse($$('[data-tours]',this.root),function(b){return +b.getAttribute('data-tours')===v});if(!this.c.main)SM.son.vitesse(this.c.t33,.0004)},
  piste:function(n,geste){
    var r=this.root;this.n=n;var p=this.PISTES[n];
    $('[data-titre]',r).textContent=SM.fr(p[0]);$('[data-artiste]',r).textContent=p[1];r.style.setProperty('--lab',p[2]);this.rond(n);
    if(SM.niv('vinyl')>2){if(geste)this.lecture(true,true);else if(this.sc)this.sc.demander()}
    else if(r.getAttribute('data-joue')!=='oui')this.lecture(true);
  },
  suivant:function(geste){this.piste((this.n+1)%this.PISTES.length,geste)},
  genre:function(g){
    var r=this.root;
    $$('[data-genre]',r).forEach(function(b){b.setAttribute('aria-pressed',b.getAttribute('data-genre')===g?'true':'false')});
    $$('.v-poch',r).forEach(function(li){var ok=g==='tous'||li.getAttribute('data-g')===g;li.classList.toggle('cache',!ok);li.classList.remove('filtre');if(ok){void li.offsetWidth;li.classList.add('filtre')}});
  },
  /* ---- disques mis de côté ---- */
  cote:function(root){
    var K=this.k={l:[],ok:false},z=$('[data-panier]',root),ul=$('[data-pan-liste]',z),msg=$('[data-pan-msg]',z);
    var ag=this.agP=SM.agenda($('[data-v-agenda]',z),{ouverts:[2,3,4,5,6],nb:7,libJour:'Je passe les prendre',heures:['11:00','13:00','15:00','17:00','18:30'],complets:function(){return false},change:function(){K.ok=false;maj()}});
    function info(i){var l=$$('.v-poch',root)[i],v=$('.v-verso',l);return {t:$('b',v).textContent,a:$('span',v).textContent,p:parseInt($('em',v).textContent,10)}}
    function maj(){
      ul.textContent='';var tot=0;
      K.l.forEach(function(i){var d=info(i),li=D.createElement('li'),s=$('.v-recto svg',$$('.v-poch',root)[i]).cloneNode(true),n=D.createElement('span'),b=D.createElement('b'),m=D.createElement('small'),e=D.createElement('em'),x=D.createElement('button');tot+=d.p;b.textContent=d.t;m.textContent=d.a;n.appendChild(b);n.appendChild(m);e.textContent=SM.euros(d.p);x.type='button';x.setAttribute('data-retirer',i);x.textContent='Retirer';x.setAttribute('aria-label','Retirer '+d.t);[s,n,e,x].forEach(function(k){li.appendChild(k)});ul.appendChild(li)});
      $('[data-pan-vide]',z).hidden=K.l.length>0;$('[data-pan-total]',z).textContent=SM.euros(tot);
      $$('[data-cote]',root).forEach(function(b){var on=K.l.indexOf(+b.getAttribute('data-cote'))>-1;b.setAttribute('aria-pressed',on?'true':'false');b.textContent=on?'Mis de côté':'Mettre de côté'});
      $('[data-pan-ok]',z).textContent=K.ok?'Réservé':'Réserver ces disques';$('[data-pan-ok]',z).classList.toggle('ok',K.ok);
      msg.textContent=K.ok?SM.fr((K.l.length>1?'Vos '+K.l.length+' disques vous attendent':'Votre disque vous attend')+' le '+ag.texte()+'.'):'';
    }
    this.majCote=maj;
    root.addEventListener('click',function(e){
      var b=e.target.closest('button');if(!b)return;
      if(b.hasAttribute('data-cote')||b.hasAttribute('data-retirer')){var i=+(b.getAttribute('data-cote')||b.getAttribute('data-retirer')),p=K.l.indexOf(i);if(p>-1)K.l.splice(p,1);else K.l.push(i);K.ok=false;maj();SM.tressaille(b)}
      else if(b.hasAttribute('data-pan-ok')){if(!K.l.length){msg.textContent=SM.fr('Mettez au moins un disque de côté.');return}if(!ag.pret()){msg.textContent=SM.fr('Il reste à choisir : '+ag.manque()+'.');return}K.ok=true;maj();var ds=K.l.map(info),un=ds.length<2;SM.recu('vinyl',{t:un?'Un disque à mettre de côté':ds.length+' disques à mettre de côté',l:[[un?'Disque':'Disques',ds.map(function(d){return d.t+', '+d.a}).join('\u00a0; ')],['Passage en boutique',ag.texte()]],total:SM.euros(ds.reduce(function(a,d){return a+d.p},0)),r:un?'Bonjour, votre disque est derrière le comptoir. À '+ag.texte().split(' ')[0]+' !':'Bonjour, vos disques sont derrière le comptoir. À '+ag.texte().split(' ')[0]+' !'})}
    });
    maj();
  },
  diag:function(root){
    var self=this,K=this.d={p:null,ok:false},z=$('[data-diag]',root),msg=$('[data-diag-msg]',z);
    var ag=this.agD=SM.agenda($('[data-d-agenda]',z),{ouverts:[2,3,4,5,6],nb:7,libJour:'Je la dépose',heures:['11:00','13:00','15:00','17:00'],change:function(){K.ok=false;maj()}});
    function maj(){
      SM.presse($$('[data-panne]',z),function(b){return b.getAttribute('data-panne')===K.p});
      $('[data-diag-txt]',z).textContent=SM.fr(K.p?self.PANNES[K.p][0]:'Choisissez un symptôme, je vous dis ce que ça coûte.');
      $('[data-diag-ok]',z).textContent=K.ok?'Dépôt confirmé':'Déposer ma platine';$('[data-diag-ok]',z).classList.toggle('ok',K.ok);
      msg.textContent=K.ok?SM.fr("L'établi est réservé le "+ag.texte()+'.'):'';
    }
    this.majDiag=maj;
    z.addEventListener('click',function(e){
      var b=e.target.closest('button');if(!b)return;
      if(b.hasAttribute('data-panne')){K.p=b.getAttribute('data-panne');K.ok=false;maj();SM.tressaille($('[data-diag-txt]',z))}
      else if(b.hasAttribute('data-diag-ok')){if(!K.p){msg.textContent=SM.fr("Il reste à dire ce qu'elle a.");return}if(!ag.pret()){msg.textContent=SM.fr('Il reste à choisir : '+ag.manque()+'.');return}K.ok=true;maj();SM.recu('vinyl',{t:'Une platine à réparer',l:[['Ce que dit le client',$('[data-panne="'+K.p+'"]',z).textContent],['Ce que le site a annoncé',self.PANNES[K.p][0]],['Dépôt',ag.texte()]],r:"Bonjour, l'établi est réservé. Je regarde votre platine dès "+ag.texte().split(' ')[0]+'.'})}
    });
    maj();
  },
  niveau:function(root,n){SM.son.arreter(true);if(n<2){this.t.d.style.transform='';this.t.b.style.transform='';this.t.o.setAttribute('d','');this.v.ang=.35;this.v.bras=0}this.c.t33=1;this.tours(33);$$('.v-carte',root).forEach(function(c){c.disabled=n<2;c.setAttribute('aria-pressed','false')});this.genre('tous');this.lecture(n===2);if(n>2&&!SM.reduit())setTimeout(function(){if(SM.niv('vinyl')>2)SM.son.presser(0).catch(function(){})},2600);if(this.o)this.o.montrer('platine',false)},
  aller:function(p){this.o.montrer(p,true)},
  silence:function(){if(SM.niv('vinyl')>2)this.lecture(false);SM.son.arreter(true)},
  raz:function(){
    var r=this.root;if(!r)return;this.silence();this.n=0;this.piste(0);this.lecture(SM.niv('vinyl')===2);this.genre('tous');$$('.v-carte',r).forEach(function(c){c.setAttribute('aria-pressed','false')});
    if(this.k){this.k.l=[];this.k.ok=false;this.agP.raz();this.majCote();this.d.p=null;this.d.ok=false;this.agD.raz();this.majDiag();this.tours(33)}
  },
  rejouer:function(root){if(this.o)this.o.montrer('platine',false);if(this.v)this.v.bras=0}
};

/* ---------- M1 : Chocolaterie Lenz ---------- */
SM.mq.lenz={
  accueil:'maison',
  TXT:{coque:"Une coque fine de noir 70 % du Pérou, tempérée à la main sur le marbre pour ce craquant net sous la dent.",
    ganache:"Une ganache montée à la vanille de Tahiti, coulée la veille et laissée au repos douze heures.",
    coeur:"Un cœur de framboise acidulée, cuite à basse température pour garder le goût du fruit frais.",
    praline:"Un praliné à la noisette du Piémont, caramélisé à l'atelier, avec des éclats de crêpe dentelle.",
    sable:"Un sablé breton au beurre salé, cuit chaque matin, qui donne au bonbon sa base croquante."},
  /* jauges (cacao, douceur, croquant), texte, allergènes ; les couleurs sont dans le dessin de chaque bonbon */
  R:[
    [[.95,.3,.5],"Un seul cru, une seule plantation. L'attaque est vive, presque de cerise, puis le cacao s'installe longtemps.",'Lait'],
    [[.5,.7,.95],"Noisettes entières caramélisées au cuivre, broyées gros. C'est le plus croquant de la boîte.",'Lait, noisette'],
    [[.6,.75,.35],"Un caramel poussé jusqu'à l'ambre, arrêté au beurre, avec trois grains de fleur de sel.",'Lait'],
    [[.55,.6,.3],"La framboise cuite à basse température garde son acidité. Le chocolat ne fait que l'accompagner.",'Lait'],
    [[.45,.7,.7],"La pistache de Sicile, torréfiée à cœur, sans colorant : c'est elle qui donne ce vert.",'Lait, pistache'],
    [[.8,.4,.4],"Le zeste de bergamote infuse une nuit dans la crème. Un goût d'agrume et de thé.",'Lait'],
    [[.65,.55,.25],"La quetsche du verger, réduite en pâte de fruit, entre deux couches de noir.",'Lait'],
    [[.15,.9,.3],"Une ganache blanche montée au Riesling de la Moselle, avec un raisin sec gonflé au vin.",'Lait, sulfites'],
    [[.6,.45,.65],"Un café de Colombie moulu juste avant l'infusion, dans un chocolat au lait peu sucré.",'Lait'],
    [[.45,.8,.2],"Noisette et cacao broyés ensemble pendant deux jours, jusqu'à disparaître sur la langue.",'Lait, noisette'],
    [[.35,.85,.3],"Un miel de fleurs récolté dans le Grand-Duché, à peine chauffé.",'Lait'],
    [[.85,.3,.4],"Le noir d'abord, puis une chaleur douce qui monte derrière. Rien ne brûle.",'Lait']
  ],
  init:function(root){
    var self=this;this.root=root;this.c={ec:.62,bb:-1};
    var p=this.p1=$('[data-l-place]',root),dess=this.dess=$('.l-bonbon',p);
    this.pages=SM.pages(root,{defaut:'maison',volet:'.l-volet',mi:300,surPage:function(p,multi){if(multi&&p==='collection')self.fiche(Math.max(0,self.c.bb));if(multi&&p==='maison')self.compter()}});
    root.addEventListener('click',function(e){
      var b=e.target.closest('button');if(!b||!root.contains(b))return;
      if(b.hasAttribute('data-couche-btn')){self.choisir(root,b.getAttribute('data-couche-btn'));return}
      if(b.hasAttribute('data-bb')){self.fiche(+b.getAttribute('data-bb'));return}
    });
    /* un doigt sur une couche la nomme, un doigt à côté ouvre ou referme ; en glissant, on dose l'écart */
    var bouge=0,cible=null;
    SM.glisser(p,{
      debut:function(e){bouge=0;cible=e.target},
      bouge:function(x,y){if(SM.niv('lenz')<2)return;bouge+=Math.abs(x)+Math.abs(y);if(bouge>.02)self.ouvrir(self.c.ec+(x-y)*1.8)},
      fin:function(e){
        if(SM.niv('lenz')<2||bouge>.02||e.type!=='pointerup')return;
        var g=cible&&cible.closest&&cible.closest('[data-c]');
        if(g&&self.c.ec>.5)self.choisir(root,g.getAttribute('data-c'));else self.ouvrir(self.c.ec>.5?0:1);
      }
    });
    this.coffret(root);this.niveau(root,SM.niv('lenz'));
  },
  ouvrir:function(v){this.c.ec=Math.max(0,Math.min(1,v));this.dess.style.setProperty('--ec',this.c.ec.toFixed(3))},
  compter:function(){$$('[data-l-compte]',this.root).forEach(function(e){SM.compter(e,+e.getAttribute('data-l-compte'),1500)})},
  niveau:function(root,n){
    $$('[data-bb]',root).forEach(function(b){b.disabled=n<2});
    clearTimeout(this.tOuv);this.ouvrir(n>1?1:.62);this.pages.montrer('maison',false);
  },
  aller:function(p){this.pages.montrer(p,true)},
  choisir:function(root,c){
    root.setAttribute('data-couche',c);
    SM.presse($$('[data-couche-btn]',root),function(b){return b.getAttribute('data-couche-btn')===c});
    var t=$('[data-couche-txt]',root);if(t)t.textContent=SM.fr(this.TXT[c]);
  },
  fiche:function(i){
    var r=this.root,li=$('[data-bb="'+i+'"]',r),R=this.R[i],neuf=i!==this.c.bb;this.c.bb=i;
    SM.presse($$('[data-bb]',r),function(b){return b===li});
    $('[data-f-nom]',r).textContent=$('b',li).textContent;$('[data-f-sous]',r).textContent=$('span',li).textContent;
    $('[data-f-txt]',r).textContent=SM.fr(R[1]);$('[data-f-all]',r).textContent=SM.fr('Contient : '+R[2].toLowerCase()+'.');
    R[0].forEach(function(v,k){$('[data-f-j="'+k+'"]',r).style.setProperty('--v',v)});
    var z=$('[data-l-vedette]',r),d=$('[data-l-demi]',z);
    $('[data-l-entier]',z).setAttribute('href','#bb'+i);['--q','--g','--c'].forEach(function(k){d.style.setProperty(k,li.style.getPropertyValue(k))});
    if(neuf){z.classList.remove('neuf');void z.offsetWidth;z.classList.add('neuf')}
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
    var self=this;clearTimeout(this.tOuv);
    if(SM.niv('lenz')>1&&!SM.reduit()){this.ouvrir(0);this.tOuv=setTimeout(function(){self.ouvrir(1)},900)}
  }
};

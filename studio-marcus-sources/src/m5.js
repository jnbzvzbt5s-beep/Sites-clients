/* ---------- M5 : Forno Nero ---------- */
(function(){
var T={
fr:{loc:'fr-FR',nav_carte:'La carte',nav_composer:'Composer',appeler:'Appeler',langue:'Langue',hero_sur:'Pizzeria au feu de bois, Dudelange',hero_titre:'Votre pizza, au feu de bois.',hero_intro:"Une pâte qui lève quarante-huit heures, un four à 450 °C, quatre-vingt-dix secondes de cuisson. Composez la vôtre, on l'enfourne.",hero_btn:'Composer ma pizza',compo_titre:'Composez votre pizza.',taille:'Taille',base:'Base',tomate:'Tomate San Marzano',creme:'Crème fraîche',ingredients:'Ingrédients',
 i_mozza:'Mozzarella',i_champi:'Champignons',i_jambon:'Jambon cuit',i_olives:'Olives noires',i_poivrons:'Poivrons',i_oignons:'Oignons rouges',i_salami:'Salami piquant',i_roquette:'Roquette',i_burrata:'Burrata',
 total:'Total',enfourner:'Enfourner',cuisson:'Au four…',prete:'Prête ! Choisissez votre créneau.',emporter:'À emporter',livraison:'Livraison (+3 €)',mode:'Retrait',creneau:'Créneau',commander:'Commander',confirme:'Commande confirmée',manque_four:"Enfournez d'abord votre pizza.",manque_creneau:'Choisissez un créneau.',
 recap:'Pizza de {taille} cm, {n}, {mode}, à {heure}. Total : {total}.',ing1:'1 ingrédient',ingN:'{n} ingrédients',ing0:'sans ingrédient',m_emporter:'à emporter',m_livraison:'livrée',
 carte_titre:'Les classiques',c1:'Margherita',c1_d:'Tomate, mozzarella fior di latte, basilic.',c2:'Diavola',c2_d:'Tomate, mozzarella, salami piquant, piment.',c3:'Quattro formaggi',c3_d:'Crème, mozzarella, gorgonzola, parmesan, chèvre.',c4:'La Minett',c4_d:'Tomate, jambon, champignons, oignons rouges.',horaires:'Du mardi au dimanche, de 11 h 30 à 14 h et de 18 h à 22 h'},
de:{loc:'de-DE',nav_carte:'Speisekarte',nav_composer:'Selbst zusammenstellen',appeler:'Anrufen',langue:'Sprache',hero_sur:'Holzofenpizzeria in Düdelingen',hero_titre:'Ihre Pizza, aus dem Holzofen.',hero_intro:'Ein Teig, der achtundvierzig Stunden reift, ein Ofen mit 450 °C, neunzig Sekunden Backzeit. Stellen Sie Ihre Pizza zusammen, wir schieben sie ein.',hero_btn:'Meine Pizza zusammenstellen',compo_titre:'Stellen Sie Ihre Pizza zusammen.',taille:'Größe',base:'Grundlage',tomate:'Tomate San Marzano',creme:'Sahne',ingredients:'Zutaten',
 i_mozza:'Mozzarella',i_champi:'Pilze',i_jambon:'Kochschinken',i_olives:'Schwarze Oliven',i_poivrons:'Paprika',i_oignons:'Rote Zwiebeln',i_salami:'Scharfe Salami',i_roquette:'Rucola',i_burrata:'Burrata',
 total:'Gesamt',enfourner:'In den Ofen',cuisson:'Im Ofen …',prete:'Fertig! Wählen Sie Ihre Uhrzeit.',emporter:'Zum Mitnehmen',livraison:'Lieferung (+3 €)',mode:'Abholung',creneau:'Uhrzeit',commander:'Bestellen',confirme:'Bestellung bestätigt',manque_four:'Schieben Sie Ihre Pizza zuerst in den Ofen.',manque_creneau:'Bitte wählen Sie eine Uhrzeit.',
 recap:'Pizza mit {taille} cm, {n}, {mode}, um {heure} Uhr. Gesamt: {total}.',ing1:'1 Zutat',ingN:'{n} Zutaten',ing0:'ohne Zutaten',m_emporter:'zum Mitnehmen',m_livraison:'geliefert',
 carte_titre:'Die Klassiker',c1:'Margherita',c1_d:'Tomate, Mozzarella fior di latte, Basilikum.',c2:'Diavola',c2_d:'Tomate, Mozzarella, scharfe Salami, Chili.',c3:'Quattro formaggi',c3_d:'Sahne, Mozzarella, Gorgonzola, Parmesan, Ziegenkäse.',c4:'La Minett',c4_d:'Tomate, Schinken, Pilze, rote Zwiebeln.',horaires:'Dienstag bis Sonntag, 11:30 bis 14 Uhr und 18 bis 22 Uhr'},
en:{loc:'en-GB',nav_carte:'Menu',nav_composer:'Build your own',appeler:'Call',langue:'Language',hero_sur:'Wood-fired pizzeria in Dudelange',hero_titre:'Your pizza, wood-fired.',hero_intro:"Dough that proves for forty-eight hours, an oven at 450 °C, ninety seconds of baking. Build yours and we'll fire it.",hero_btn:'Build my pizza',compo_titre:'Build your pizza.',taille:'Size',base:'Base',tomate:'San Marzano tomato',creme:'Fresh cream',ingredients:'Toppings',
 i_mozza:'Mozzarella',i_champi:'Mushrooms',i_jambon:'Cooked ham',i_olives:'Black olives',i_poivrons:'Peppers',i_oignons:'Red onions',i_salami:'Spicy salami',i_roquette:'Rocket',i_burrata:'Burrata',
 total:'Total',enfourner:'Into the oven',cuisson:'In the oven…',prete:'Ready! Pick your time slot.',emporter:'Takeaway',livraison:'Delivery (+€3)',mode:'Collection',creneau:'Time slot',commander:'Order',confirme:'Order confirmed',manque_four:'Put your pizza in the oven first.',manque_creneau:'Please pick a time slot.',
 recap:'{taille} cm pizza, {n}, {mode}, at {heure}. Total: {total}.',ing1:'1 topping',ingN:'{n} toppings',ing0:'no toppings',m_emporter:'takeaway',m_livraison:'delivered',
 carte_titre:'The classics',c1:'Margherita',c1_d:'Tomato, fior di latte mozzarella, basil.',c2:'Diavola',c2_d:'Tomato, mozzarella, spicy salami, chilli.',c3:'Quattro formaggi',c3_d:"Cream, mozzarella, gorgonzola, parmesan, goat's cheese.",c4:'La Minett',c4_d:'Tomato, ham, mushrooms, red onions.',horaires:'Tuesday to Sunday, 11.30 am to 2 pm and 6 pm to 10 pm'},
pt:{loc:'pt-PT',nav_carte:'Ementa',nav_composer:'Compor',appeler:'Ligar',langue:'Idioma',hero_sur:'Pizzaria a lenha em Dudelange',hero_titre:'A sua pizza, em forno a lenha.',hero_intro:'Uma massa que leveda quarenta e oito horas, um forno a 450 °C, noventa segundos de cozedura. Componha a sua, nós levamo-la ao forno.',hero_btn:'Compor a minha pizza',compo_titre:'Componha a sua pizza.',taille:'Tamanho',base:'Base',tomate:'Tomate San Marzano',creme:'Natas frescas',ingredients:'Ingredientes',
 i_mozza:'Mozzarella',i_champi:'Cogumelos',i_jambon:'Fiambre',i_olives:'Azeitonas pretas',i_poivrons:'Pimentos',i_oignons:'Cebola roxa',i_salami:'Salame picante',i_roquette:'Rúcula',i_burrata:'Burrata',
 total:'Total',enfourner:'Ao forno',cuisson:'No forno…',prete:'Pronta! Escolha o seu horário.',emporter:'Para levar',livraison:'Entrega (+3 €)',mode:'Levantamento',creneau:'Horário',commander:'Encomendar',confirme:'Encomenda confirmada',manque_four:'Leve primeiro a sua pizza ao forno.',manque_creneau:'Escolha um horário.',
 recap:'Pizza de {taille} cm, {n}, {mode}, às {heure}. Total: {total}.',ing1:'1 ingrediente',ingN:'{n} ingredientes',ing0:'sem ingredientes',m_emporter:'para levar',m_livraison:'entregue',
 carte_titre:'Os clássicos',c1:'Margherita',c1_d:'Tomate, mozzarella fior di latte, manjericão.',c2:'Diavola',c2_d:'Tomate, mozzarella, salame picante, malagueta.',c3:'Quattro formaggi',c3_d:'Natas, mozzarella, gorgonzola, parmesão, queijo de cabra.',c4:'La Minett',c4_d:'Tomate, fiambre, cogumelos, cebola roxa.',horaires:'De terça a domingo, das 11h30 às 14h e das 18h às 22h'}
};
var BASE={26:9,31:11,36:13};
SM.mq.forno={
  T:T,
  init:function(root){
    var self=this;this.root=root;
    this.s={langue:'fr',taille:31,base:'tomate',ing:{},etat:'cru',mode:'emporter',creneau:null,ok:false};
    root.addEventListener('click',function(e){
      var t=e.target.closest('button');if(!t||!root.contains(t))return;
      var s=self.s;
      if(t.hasAttribute('data-langue')){s.langue=t.getAttribute('data-langue');self.maj();return}
      if(t.hasAttribute('data-taille-btn')){s.taille=+t.getAttribute('data-taille-btn');self.change();return}
      if(t.hasAttribute('data-base-btn')){s.base=t.getAttribute('data-base-btn');self.change();return}
      if(t.hasAttribute('data-ing-btn')){var k=t.getAttribute('data-ing-btn');if(s.ing[k])delete s.ing[k];else s.ing[k]=+t.getAttribute('data-prix');self.change(k);return}
      if(t.hasAttribute('data-enfourner')){self.enfourner();return}
      if(t.hasAttribute('data-mode-btn')){s.mode=t.getAttribute('data-mode-btn');s.ok=false;self.maj(true);return}
      if(t.hasAttribute('data-creneau')){s.creneau=t.getAttribute('data-creneau');s.ok=false;self.maj();return}
      if(t.hasAttribute('data-commander')){self.commander();return}
    });
    this.creneaux();this.maj();
  },
  L:function(){var L=T[this.s.langue];if(this.s.langue!=='fr')return L;var o={};for(var k in L)o[k]=k==='loc'?L[k]:SM.fr(L[k]);return o},
  prix:function(v){var L=T[this.s.langue];try{return new Intl.NumberFormat(L.loc,{style:'currency',currency:'EUR',minimumFractionDigits:v%1?2:0,maximumFractionDigits:2}).format(v).replace(/\u202f/g,'\u00a0')}catch(e){return SM.euros(v)}},
  total:function(){var s=this.s,t=BASE[s.taille]+(s.mode==='livraison'?3:0);for(var k in s.ing)t+=s.ing[k];return Math.round(t*100)/100},
  heure:function(h,m){var l=this.s.langue,mm=(m<10?'0':'')+m;return l==='fr'?h+'\u00a0h\u00a0'+mm:l==='pt'?h+'h'+mm:h+':'+mm},
  creneaux:function(){
    var d=new Date(),h=d.getHours(),m=d.getMinutes();
    try{var p={};new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Luxembourg',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(d).forEach(function(x){p[x.type]=+x.value});h=p.hour%24;m=p.minute}catch(e){}
    var t=h*60+m+25;t=Math.ceil(t/15)*15;this.slots=[];
    for(var i=0;i<6;i++){var v=(t+i*15)%(24*60);this.slots.push([Math.floor(v/60),v%60])}
  },
  change:function(k){var s=this.s;if(s.etat!=='cru'){s.etat='cru';clearInterval(this.minu)}s.ok=false;s.creneau=null;this.maj(true,k)},
  enfourner:function(){
    var s=this.s,self=this,r=this.root,m=$('[data-minuteur]',r),L=this.L();
    if(s.etat==='four')return;
    s.etat='four';s.ok=false;this.maj();
    if(SM.reduit()){s.etat='cuit';m.textContent=L.prete;this.maj();return}
    var t0=Date.now();clearInterval(this.minu);
    this.minu=setInterval(function(){var e=Math.min(1,(Date.now()-t0)/3000),sec=Math.round(90*(1-e));m.textContent=Math.floor(sec/60)+':'+(sec%60<10?'0':'')+sec%60;if(e>=1){clearInterval(self.minu);s.etat='cuit';m.textContent=self.L().prete;self.maj()}},80);
  },
  commander:function(){
    var s=this.s,L=this.L(),r=this.root,msg=$('[data-p-msg]',r);
    if(s.etat!=='cuit'){msg.textContent=L.manque_four;return}
    if(!s.creneau){msg.textContent=L.manque_creneau;return}
    s.ok=true;this.maj();
  },
  recap:function(){
    var s=this.s,L=this.L(),n=Object.keys(s.ing).length,sl=s.creneau.split(':');
    return L.recap.replace('{taille}',s.taille).replace('{n}',n===0?L.ing0:n===1?L.ing1:L.ingN.replace('{n}',n)).replace('{mode}',s.mode==='livraison'?L.m_livraison:L.m_emporter).replace('{heure}',this.heure(+sl[0],+sl[1])).replace('{total}',this.prix(this.total()));
  },
  maj:function(anim,nouveau){
    var s=this.s,r=this.root,L=this.L(),self=this;
    r.setAttribute('lang',s.langue);r.setAttribute('data-taille',s.taille);r.setAttribute('data-base',s.base);r.setAttribute('data-etat',s.etat);
    $$('[data-t]',r).forEach(function(e){var k=e.getAttribute('data-t');if(L[k]!=null)e.textContent=L[k]});
    $$('[data-ta]',r).forEach(function(e){var k=e.getAttribute('data-ta');if(L[k]!=null)e.setAttribute('aria-label',L[k])});
    $$('[data-langue]',r).forEach(function(b){b.setAttribute('aria-pressed',b.getAttribute('data-langue')===s.langue?'true':'false')});
    $$('[data-taille-btn]',r).forEach(function(b){b.setAttribute('aria-pressed',+b.getAttribute('data-taille-btn')===s.taille?'true':'false')});
    $$('[data-base-btn]',r).forEach(function(b){b.setAttribute('aria-pressed',b.getAttribute('data-base-btn')===s.base?'true':'false')});
    $$('[data-mode-btn]',r).forEach(function(b){b.setAttribute('aria-pressed',b.getAttribute('data-mode-btn')===s.mode?'true':'false')});
    $$('[data-ing-btn]',r).forEach(function(b){var k=b.getAttribute('data-ing-btn');b.setAttribute('aria-pressed',s.ing[k]?'true':'false');$('small',b).textContent='+'+self.prix(+b.getAttribute('data-prix'))});
    $$('.p-ing',r).forEach(function(g){var k=g.getAttribute('data-ing'),on=!!s.ing[k];if(on&&k===nouveau){g.classList.remove('on');void g.getBoundingClientRect()}g.classList.toggle('on',on)});
    var cb=$('[data-creneaux]',r);cb.textContent='';
    this.slots.forEach(function(sl){var b=D.createElement('button');b.type='button';var v=sl[0]+':'+sl[1];b.setAttribute('data-creneau',v);b.setAttribute('aria-pressed',s.creneau===v?'true':'false');b.textContent=self.heure(sl[0],sl[1]);cb.appendChild(b)});
    var tot=$('[data-total]',r);tot.textContent=this.prix(this.total());
    if(anim&&!SM.reduit()){tot.classList.remove('tressaille');void tot.offsetWidth;tot.classList.add('tressaille')}
    var m=$('[data-minuteur]',r);if(s.etat==='cru')m.textContent='';else if(s.etat==='cuit')m.textContent=L.prete;
    var c=$('[data-commander]',r);c.classList.toggle('ok',s.ok);$('span',c).textContent=s.ok?L.confirme:L.commander;
    var msg=$('[data-p-msg]',r);if(s.ok)msg.textContent=this.recap();else if(s.etat==='cuit'&&s.creneau)msg.textContent='';
    if(s.etat==='cru'&&!s.ok)msg.textContent='';
    var fb=$('[data-enfourner]',r);fb.textContent=s.etat==='four'?L.cuisson:L.enfourner;
  },
  raz:function(){if(!this.s)return;clearInterval(this.minu);var l=this.s.langue;this.s={langue:l,taille:31,base:'tomate',ing:{},etat:'cru',mode:'emporter',creneau:null,ok:false};this.maj()},
  rejouer:function(){}
};
})();

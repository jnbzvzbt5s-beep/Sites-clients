/* ---------- M5 : Forno Nero ---------- */
(function(){
var T={
fr:{loc:'fr-FR',autre:'Ajouter une autre pizza',retirer:'Retirer',part:'Touchez une part.',prendre:'Partir de celle-ci',suivi:'Votre commande en direct.',accelere:'Démonstration en accéléré.',e1:'Pâte étalée',e2:'Garniture posée',e3:'Au four',e4_l:'En route',e4_r:'Au comptoir',eta:'Arrivée dans {n} min',eta_r:'Prête dans {n} min',fin_l:'Livrée. Bon appétit !',fin_r:'Elle vous attend au comptoir. Bon appétit !',recapN:'{p} pizzas, {mode}, à {heure}. Total : {total}.',nav_carte:'La carte',nav_composer:'Composer',appeler:'Appeler',langue:'Langue',hero_sur:'Pizzeria au feu de bois, Dudelange',hero_titre:'Votre pizza, au feu de bois.',hero_intro:"Une pâte qui lève quarante-huit heures, un four à 450 °C, quatre-vingt-dix secondes de cuisson. Composez la vôtre, on l'enfourne.",hero_btn:'Composer ma pizza',compo_titre:'Composez votre pizza.',taille:'Taille',base:'Base',tomate:'Tomate San Marzano',creme:'Crème fraîche',ingredients:'Ingrédients',
 i_mozza:'Mozzarella',i_champi:'Champignons',i_jambon:'Jambon cuit',i_olives:'Olives noires',i_poivrons:'Poivrons',i_oignons:'Oignons rouges',i_salami:'Salami piquant',i_roquette:'Roquette',i_burrata:'Burrata',
 total:'Total',enfourner:'Enfourner',cuisson:'Au four…',prete:'Prête ! Choisissez votre créneau.',emporter:'À emporter',livraison:'Livraison (+3 €)',mode:'Retrait',creneau:'Créneau',commander:'Commander',confirme:'Commande confirmée',manque_four:"Enfournez d'abord votre pizza.",manque_creneau:'Choisissez un créneau.',
 recap:'Pizza de {taille} cm, {n}, {mode}, à {heure}. Total : {total}.',ing1:'1 ingrédient',ingN:'{n} ingrédients',ing0:'sans ingrédient',m_emporter:'à emporter',m_livraison:'livrée',
 carte_titre:'Les classiques',c1:'Margherita',c1_d:'Tomate, mozzarella fior di latte, basilic.',c2:'Diavola',c2_d:'Tomate, mozzarella, salami piquant.',c3:'Bianca',c3_d:'Crème, mozzarella, roquette, burrata.',c4:'La Minett',c4_d:'Tomate, mozzarella, jambon, champignons, oignons rouges.',horaires:'Du mardi au dimanche, de 11 h 30 à 14 h et de 18 h à 22 h'},
de:{loc:'de-DE',autre:'Weitere Pizza hinzufügen',retirer:'Entfernen',part:'Nehmen Sie ein Stück.',prendre:'Damit beginnen',suivi:'Ihre Bestellung, live.',accelere:'Vorführung im Zeitraffer.',e1:'Teig ausgezogen',e2:'Belegt',e3:'Im Ofen',e4_l:'Unterwegs',e4_r:'An der Theke',eta:'Ankunft in {n} Min.',eta_r:'Fertig in {n} Min.',fin_l:'Geliefert. Guten Appetit!',fin_r:'Sie wartet an der Theke. Guten Appetit!',recapN:'{p} Pizzas, {mode}, um {heure} Uhr. Gesamt: {total}.',nav_carte:'Speisekarte',nav_composer:'Selbst zusammenstellen',appeler:'Anrufen',langue:'Sprache',hero_sur:'Holzofenpizzeria in Düdelingen',hero_titre:'Ihre Pizza, aus dem Holzofen.',hero_intro:'Ein Teig, der achtundvierzig Stunden reift, ein Ofen mit 450 °C, neunzig Sekunden Backzeit. Stellen Sie Ihre Pizza zusammen, wir schieben sie ein.',hero_btn:'Meine Pizza zusammenstellen',compo_titre:'Stellen Sie Ihre Pizza zusammen.',taille:'Größe',base:'Grundlage',tomate:'Tomate San Marzano',creme:'Sahne',ingredients:'Zutaten',
 i_mozza:'Mozzarella',i_champi:'Pilze',i_jambon:'Kochschinken',i_olives:'Schwarze Oliven',i_poivrons:'Paprika',i_oignons:'Rote Zwiebeln',i_salami:'Scharfe Salami',i_roquette:'Rucola',i_burrata:'Burrata',
 total:'Gesamt',enfourner:'In den Ofen',cuisson:'Im Ofen …',prete:'Fertig! Wählen Sie Ihre Uhrzeit.',emporter:'Zum Mitnehmen',livraison:'Lieferung (+3 €)',mode:'Abholung',creneau:'Uhrzeit',commander:'Bestellen',confirme:'Bestellung bestätigt',manque_four:'Schieben Sie Ihre Pizza zuerst in den Ofen.',manque_creneau:'Bitte wählen Sie eine Uhrzeit.',
 recap:'Pizza mit {taille} cm, {n}, {mode}, um {heure} Uhr. Gesamt: {total}.',ing1:'1 Zutat',ingN:'{n} Zutaten',ing0:'ohne Zutaten',m_emporter:'zum Mitnehmen',m_livraison:'geliefert',
 carte_titre:'Die Klassiker',c1:'Margherita',c1_d:'Tomate, Mozzarella fior di latte, Basilikum.',c2:'Diavola',c2_d:'Tomate, Mozzarella, scharfe Salami.',c3:'Bianca',c3_d:'Sahne, Mozzarella, Rucola, Burrata.',c4:'La Minett',c4_d:'Tomate, Mozzarella, Schinken, Pilze, rote Zwiebeln.',horaires:'Dienstag bis Sonntag, 11:30 bis 14 Uhr und 18 bis 22 Uhr'},
en:{loc:'en-GB',autre:'Add another pizza',retirer:'Remove',part:'Take a slice.',prendre:'Start from this one',suivi:'Your order, live.',accelere:'Sped-up demonstration.',e1:'Dough stretched',e2:'Toppings on',e3:'In the oven',e4_l:'On its way',e4_r:'At the counter',eta:'Arriving in {n} min',eta_r:'Ready in {n} min',fin_l:'Delivered. Enjoy!',fin_r:'Waiting for you at the counter. Enjoy!',recapN:'{p} pizzas, {mode}, at {heure}. Total: {total}.',nav_carte:'Menu',nav_composer:'Build your own',appeler:'Call',langue:'Language',hero_sur:'Wood-fired pizzeria in Dudelange',hero_titre:'Your pizza, wood-fired.',hero_intro:"Dough that proves for forty-eight hours, an oven at 450 °C, ninety seconds of baking. Build yours and we'll fire it.",hero_btn:'Build my pizza',compo_titre:'Build your pizza.',taille:'Size',base:'Base',tomate:'San Marzano tomato',creme:'Fresh cream',ingredients:'Toppings',
 i_mozza:'Mozzarella',i_champi:'Mushrooms',i_jambon:'Cooked ham',i_olives:'Black olives',i_poivrons:'Peppers',i_oignons:'Red onions',i_salami:'Spicy salami',i_roquette:'Rocket',i_burrata:'Burrata',
 total:'Total',enfourner:'Into the oven',cuisson:'In the oven…',prete:'Ready! Pick your time slot.',emporter:'Takeaway',livraison:'Delivery (+€3)',mode:'Collection',creneau:'Time slot',commander:'Order',confirme:'Order confirmed',manque_four:'Put your pizza in the oven first.',manque_creneau:'Please pick a time slot.',
 recap:'{taille} cm pizza, {n}, {mode}, at {heure}. Total: {total}.',ing1:'1 topping',ingN:'{n} toppings',ing0:'no toppings',m_emporter:'takeaway',m_livraison:'delivered',
 carte_titre:'The classics',c1:'Margherita',c1_d:'Tomato, fior di latte mozzarella, basil.',c2:'Diavola',c2_d:'Tomato, mozzarella, spicy salami.',c3:'Bianca',c3_d:'Cream, mozzarella, rocket, burrata.',c4:'La Minett',c4_d:'Tomato, mozzarella, ham, mushrooms, red onions.',horaires:'Tuesday to Sunday, 11.30 am to 2 pm and 6 pm to 10 pm'},
pt:{loc:'pt-PT',autre:'Juntar outra pizza',retirer:'Retirar',part:'Tire uma fatia.',prendre:'Começar por esta',suivi:'A sua encomenda, em direto.',accelere:'Demonstração acelerada.',e1:'Massa estendida',e2:'Ingredientes postos',e3:'No forno',e4_l:'A caminho',e4_r:'Ao balcão',eta:'Chega em {n} min',eta_r:'Pronta em {n} min',fin_l:'Entregue. Bom apetite!',fin_r:'Está à sua espera ao balcão. Bom apetite!',recapN:'{p} pizzas, {mode}, às {heure}. Total: {total}.',nav_carte:'Ementa',nav_composer:'Compor',appeler:'Ligar',langue:'Idioma',hero_sur:'Pizzaria a lenha em Dudelange',hero_titre:'A sua pizza, em forno a lenha.',hero_intro:'Uma massa que leveda quarenta e oito horas, um forno a 450 °C, noventa segundos de cozedura. Componha a sua, nós levamo-la ao forno.',hero_btn:'Compor a minha pizza',compo_titre:'Componha a sua pizza.',taille:'Tamanho',base:'Base',tomate:'Tomate San Marzano',creme:'Natas frescas',ingredients:'Ingredientes',
 i_mozza:'Mozzarella',i_champi:'Cogumelos',i_jambon:'Fiambre',i_olives:'Azeitonas pretas',i_poivrons:'Pimentos',i_oignons:'Cebola roxa',i_salami:'Salame picante',i_roquette:'Rúcula',i_burrata:'Burrata',
 total:'Total',enfourner:'Ao forno',cuisson:'No forno…',prete:'Pronta! Escolha o seu horário.',emporter:'Para levar',livraison:'Entrega (+3 €)',mode:'Levantamento',creneau:'Horário',commander:'Encomendar',confirme:'Encomenda confirmada',manque_four:'Leve primeiro a sua pizza ao forno.',manque_creneau:'Escolha um horário.',
 recap:'Pizza de {taille} cm, {n}, {mode}, às {heure}. Total: {total}.',ing1:'1 ingrediente',ingN:'{n} ingredientes',ing0:'sem ingredientes',m_emporter:'para levar',m_livraison:'entregue',
 carte_titre:'Os clássicos',c1:'Margherita',c1_d:'Tomate, mozzarella fior di latte, manjericão.',c2:'Diavola',c2_d:'Tomate, mozzarella, salame picante.',c3:'Bianca',c3_d:'Natas, mozzarella, rúcula, burrata.',c4:'La Minett',c4_d:'Tomate, mozzarella, fiambre, cogumelos, cebola roxa.',horaires:'De terça a domingo, das 11h30 às 14h e das 18h às 22h'}
};
var BASE={26:9,31:11,36:13};
SM.mq.forno={
  T:T,
  neuf:function(l){return {langue:l,taille:31,base:'tomate',ing:{},etat:'cru',mode:'emporter',creneau:null,ok:false,panier:[],vierge:false}},
  init:function(root){
    var self=this;this.root=root;
    this.s=this.neuf('fr');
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
      if(t.hasAttribute('data-autre')){self.autre();return}
      if(t.hasAttribute('data-ret')){s.panier.splice(+t.getAttribute('data-ret'),1);s.ok=false;self.suivre(false);self.maj(true);return}
      if(t.hasAttribute('data-prendre')){self.recette(t.closest('[data-recette]'));return}
    });
    this.relief(root);
    this.creneaux();this.maj();
  },
  L:function(){var L=T[this.s.langue];if(this.s.langue!=='fr')return L;var o={};for(var k in L)o[k]=k==='loc'?L[k]:SM.fr(L[k]);return o},
  prix:function(v){var L=T[this.s.langue];try{return new Intl.NumberFormat(L.loc,{style:'currency',currency:'EUR',minimumFractionDigits:v%1?2:0,maximumFractionDigits:2}).format(v).replace(/\u202f/g,'\u00a0')}catch(e){return SM.euros(v)}},
  seule:function(){var s=this.s,t=BASE[s.taille];for(var k in s.ing)t+=s.ing[k];return Math.round(t*100)/100},
  vide:function(){var s=this.s;return s.vierge&&s.panier.length>0},
  total:function(){var s=this.s,t=(this.vide()?0:this.seule())+(s.mode==='livraison'?3:0);s.panier.forEach(function(p){t+=p.prix});return Math.round(t*100)/100},
  autre:function(){
    var s=this.s;if(s.etat!=='cuit'){$('[data-p-msg]',this.root).textContent=this.L().manque_four;return}
    s.panier.push({taille:s.taille,base:s.base,ing:Object.keys(s.ing),prix:this.seule()});s.ing={};s.base='tomate';s.taille=31;this.change();s.vierge=true;this.maj(true);
  },
  recette:function(li){
    var s=this.s,self=this;s.ing={};s.base=li.getAttribute('data-r-base');s.taille=31;s.basilic=li.getAttribute('data-recette')==='margherita';this.change();
    li.getAttribute('data-r-ing').split(' ').forEach(function(k){var b=$('[data-ing-btn="'+k+'"]',self.root);s.ing[k]=+b.getAttribute('data-prix')});this.change();
    var a=$('.p-atelier',this.root);if(SM.calqueMq===this.root&&a.scrollIntoView)a.scrollIntoView({behavior:SM.reduit()?'auto':'smooth',block:'start'});
  },
  /* ---- la pizza et le four en relief ---- */
  RANG:{mozza:[1,9],salami:[7,7],jambon:[3,6],champi:[2,8],oignons:[6,8],poivrons:[5,8],olives:[4,8],basilic:[10,5],roquette:[8,8],burrata:[9,1]},
  semer:function(k,deja){
    var R=this.RANG[k],t=R[0],g=t*7919+13,pts=[],i,j,b,A,q,x,y,d,m,av=deja.filter(function(p){return p.t!==1&&p.t!==9});
    function h(){g=(g*16807)%2147483647;return g/2147483647}
    for(i=0;i<R[1];i++){b=null;for(j=0;j<14;j++){A=h()*6.283;q=Math.sqrt(h())*.65;x=Math.cos(A)*q;y=Math.sin(A)*q;m=9;pts.forEach(function(p){m=Math.min(m,Math.hypot(p.x-x,p.y-y))});av.forEach(function(p){m=Math.min(m,Math.hypot(p.x-x,p.y-y)*1.5)});if(!b||m>b.m)b={x:x,y:y,m:m}}
      if(t===9)b={x:0,y:0};pts.push({k:k,t:t,x:b.x,y:b.y,r:h()*6.28,dl:i*48})}
    return pts;
  },
  accorder:function(){
    var s=this.s,G=this.garni,self=this,m=performance.now(),fixe=SM.reduit()||!this.sc||!this.sc.sain(),veut=Object.keys(s.ing);if(s.basilic&&s.ing.mozza)veut.push('basilic');
    G.forEach(function(p){if(veut.indexOf(p.k)<0&&!p.fin)p.fin=fixe?1:m});
    veut.forEach(function(k){if(G.some(function(p){return p.k===k&&!p.fin}))return;var l=self.semer(k,G.filter(function(p){return !p.fin}));l.forEach(function(p){p.nee=fixe?-1e9:m+p.dl;G.push(p)})});
    var ordre=Object.keys(this.RANG);G.sort(function(a,b){return ordre.indexOf(a.k)-ordre.indexOf(b.k)});
  },
  poser:function(l,m){
    var a=this.uG,n=0;a.fill(0);
    l.forEach(function(p){if(n>63)return;var c=0;if(p.fin){c=Math.pow((m-p.fin)/260,2);if(c>=1)return}else if(p.nee>0){var u=(m-p.nee)/360;if(u<0)return;c=u<1?1-u*u:0}a[n*4]=p.x;a[n*4+1]=p.y;a[n*4+2]=p.r;a[n*4+3]=p.t+Math.min(.93,c*.93);n++});return a;
  },
  SAUCE:{tomate:[.74,.135,.06],creme:[.95,.89,.76]},
  relief:function(root){
    var self=this,v=this.v={cuit:0,four:0,coupe:0,vap:0,tai:.88,sau:[.74,.135,.06],feu:1};
    this.garni=[];this.parts=[0,0,0,0,0,0,0,0];this.cib=[0,0,0,0,0,0,0,0];this.uG=new Float32Array(256);this.uG.mat=true;this.uPa=new Float32Array(8);this.uPa.mat=true;
    var TAI={26:.76,31:.87,36:.98};
    this.sc=SM.sceneMq(root,'[data-plan]','pizza',{desNiv:9,pixels:3.6e5,pixelsPhoto:8e5,min:.36,uniformes:function(set,t,dt){
      var s=self.s,V=SM.vers,m=performance.now(),S=self.SAUCE[s.base],i;
      V(v,'four',s.etat==='four'?1:0,dt,s.etat==='four'?3:1.6);
      if(s.etat==='four')v.cuit=Math.min(1,v.cuit+dt/2.7);else V(v,'cuit',s.etat==='cuit'?1:0,dt,5);
      V(v,'coupe',s.etat==='cuit'&&(m-(self.sortie||0)>700||SM.reduit())?1:0,dt,5);V(v,'vap',s.etat==='cuit'&&m-(self.sortie||0)<9000&&!SM.reduit()?1:0,dt,1.4);
      V(v,'tai',TAI[s.taille],dt,7);for(i=0;i<3;i++)V(v.sau,i,S[i],dt,6);for(i=0;i<8;i++){V(self.parts,i,self.cib[i],dt,5);self.uPa[i]=self.parts[i]}
      self.garni=self.garni.filter(function(p){return !p.fin||m-p.fin<260});
      set('uG',self.poser(self.garni,m));set('uTai',v.tai);set('uSau',v.sau);set('uCuit',v.cuit);set('uFour',v.four);set('uCoupe',v.coupe);set('uFond',[.15,.135,.125]);set('uVap',v.vap);set('uPa',self.uPa);
    },pret:function(){setTimeout(function(){self.vignettes()},900)}});
    this.feu=SM.sceneMq(root,'[data-four]','four',{desNiv:2,pixels:3.4e5,min:.4,uniformes:function(set,t,dt,s){
      SM.vers(v,'feu',1,dt,1.1);var a=s.cv.width/(s.cv.height||1);
      set('uC',[a>1.25?.57:.5,.30,Math.min(.5,.47*a)]);set('uFeu',v.feu);set('uFond',[.11,.098,.09]);
    }});
    $('[data-four]',root).addEventListener('pointerdown',function(){v.feu=2;self.feu.demander()});
    var z=$('[data-plan]',root);
    z.addEventListener('click',function(e){
      if(self.s.etat!=='cuit'||!self.sc.sain())return;var r=z.getBoundingClientRect(),m=Math.min(r.width,r.height),x=(e.clientX-r.left-r.width/2)*2/m*1.16,y=-(e.clientY-r.top-r.height/2)*2/m*1.16;
      if(Math.hypot(x,y)>v.tai*1.06)return;var i=((Math.floor((Math.atan2(y,x)+Math.PI/8)/(Math.PI/4))%8)+8)%8;
      if(self.cib[i])return;self.cib[i]=1;z.classList.add('entamee');if(self.cib.every(function(q){return q}))setTimeout(function(){self.cib=[0,0,0,0,0,0,0,0];self.sc.animer(1200)},900);self.sc.animer(1200);
    });
  },
  vignettes:function(){
    var self=this,l=$$('[data-recette]',this.root);if(!this.sc.sain()||this.vigOk)return;this.vigOk=true;
    (function suite(){var li=l.shift();if(!li)return;if(!self.sc.sain()){self.vigOk=false;return}
      var G=[];li.getAttribute('data-r-ing').split(' ').concat(li.getAttribute('data-recette')==='margherita'?['basilic']:[]).forEach(function(k){self.semer(k,G).forEach(function(p){G.push(p)})});
      var ok=self.sc.photo($('.p-vig',li),360,360,function(set){self.uPa.fill(0);set('uG',self.poser(G,0));set('uTai',.94);set('uSau',self.SAUCE[li.getAttribute('data-r-base')]);set('uCuit',.92);set('uFour',0);set('uCoupe',0);set('uVap',0);set('uPa',self.uPa)});
      if(ok)li.classList.add('vu');setTimeout(suite,220);
    })();
  },
  /* ---- le suivi : quatre étapes, puis le scooter sur le plan ---- */
  suivre:function(on){
    var r=this.root,z=$('[data-suivi]',r),self=this;clearTimeout(this.tSuivi);cancelAnimationFrame(this.rSuivi);
    this.etape=on?0:-1;this.k=0;z.hidden=!on;if(!on)return;
    z.classList.toggle('sans-route',this.s.mode!=='livraison');
    if(SM.reduit()){this.etape=4;this.k=1;this.dessinerSuivi();return}
    this.dessinerSuivi();
    function pas(){self.etape++;self.dessinerSuivi();if(self.etape<3)self.tSuivi=setTimeout(pas,1500);else if(self.s.mode==='livraison')rouler();else self.tSuivi=setTimeout(function(){self.etape=4;self.dessinerSuivi()},1800)}
    function rouler(){var t0=performance.now();(function f(t){var u=Math.min(1,(t-t0)/9000);self.k=u<.5?2*u*u:1-2*(1-u)*(1-u);if(u>=1)self.etape=4;self.dessinerSuivi();if(u<1)self.rSuivi=requestAnimationFrame(f)})(t0)}
    this.tSuivi=setTimeout(pas,1300);
    if(SM.calqueMq===r&&z.scrollIntoView)setTimeout(function(){z.scrollIntoView({behavior:'smooth',block:'center'})},500);
  },
  dessinerSuivi:function(){
    var r=this.root,z=$('[data-suivi]',r);if(z.hidden)return;var L=this.L(),liv=this.s.mode==='livraison',e=this.etape,self=this;
    $('[data-e4]',z).textContent=liv?L.e4_l:L.e4_r;
    $$('.p-etapes li',z).forEach(function(li,i){li.classList.toggle('fait',i<e||e>=4);li.classList.toggle('ici',i===e&&e<4)});
    var ro=$('[data-route]',z),sc=$('[data-scooter]',z);ro.style.strokeDasharray='1';ro.style.strokeDashoffset=1-this.k;
    if(ro.getTotalLength){this.lon=this.lon||(function(){var c=ro.cloneNode();c.removeAttribute('pathLength');return c.getTotalLength()})();try{var c=this.ro2=this.ro2||(function(){var c=ro.cloneNode();c.removeAttribute('pathLength');return c})(),p=c.getPointAtLength(this.lon*this.k);sc.setAttribute('transform','translate('+p.x.toFixed(1)+' '+p.y.toFixed(1)+')')}catch(_){}}
    var n=e<3?26-e*4:Math.max(1,Math.round(14*(1-this.k))),tx=e>=4?(liv?L.fin_l:L.fin_r):(liv?L.eta:L.eta_r).replace('{n}',liv?n:Math.max(1,12-e*3)),b=$('[data-eta]',z);if(b.textContent!==tx)b.textContent=tx;
  },
  heure:function(h,m){var l=this.s.langue,mm=(m<10?'0':'')+m;return l==='fr'?h+'\u00a0h\u00a0'+mm:l==='pt'?h+'h'+mm:h+':'+mm},
  creneaux:function(){
    var d=new Date(),h=d.getHours(),m=d.getMinutes();
    try{var p={};new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Luxembourg',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(d).forEach(function(x){p[x.type]=+x.value});h=p.hour%24;m=p.minute}catch(e){}
    // seulement pendant les heures d'ouverture : aujourd'hui s'il reste du temps, sinon le prochain jour ouvert
    var t=Math.ceil((h*60+m+25)/15)*15,j=SM.aujourdhui(),i,v,l=[],q;this.slots=l;this.jourSlot=null;
    for(i=0;i<6&&!l.length;i++){q=new Date(j.getTime()+i*864e5);if(q.getUTCDay()===1||SM.ferie(q))continue;[[705,840],[1095,1320]].forEach(function(o){for(v=Math.max(o[0],i?0:t);v<=o[1]&&l.length<6;v+=15)l.push([Math.floor(v/60),v%60])});if(l.length&&i)this.jourSlot=q}
  },
  change:function(k){var s=this.s;if(s.etat!=='cru'){s.etat='cru';clearInterval(this.minu);this.cib=[0,0,0,0,0,0,0,0]}if(!s.ing.mozza)s.basilic=false;s.vierge=false;s.ok=false;s.creneau=null;this.suivre(false);this.maj(true,k)},
  enfourner:function(){
    var s=this.s,self=this,r=this.root,m=$('[data-minuteur]',r),L=this.L();
    if(s.etat==='four')return;
    s.etat='four';s.vierge=false;s.ok=false;this.suivre(false);this.maj();if(this.sc)this.sc.animer(3300);
    if(SM.reduit()){s.etat='cuit';m.textContent=L.prete;this.maj();return}
    var t0=Date.now();clearInterval(this.minu);
    this.minu=setInterval(function(){var e=Math.min(1,(Date.now()-t0)/3000),sec=Math.round(90*(1-e));m.textContent=Math.floor(sec/60)+':'+(sec%60<10?'0':'')+sec%60;if(e>=1){clearInterval(self.minu);s.etat='cuit';self.sortie=performance.now();if(self.sc)self.sc.animer(11000);m.textContent=self.L().prete;self.maj()}},80);
  },
  commander:function(){
    var s=this.s,L=this.L(),r=this.root,msg=$('[data-p-msg]',r);
    if(s.etat!=='cuit'&&!this.vide()){msg.textContent=L.manque_four;return}
    if(!s.creneau){msg.textContent=L.manque_creneau;return}
    s.ok=true;this.maj();this.suivre(true);this.prevenir();
  },
  /* le pizzaïolo lit toujours en français, et répond dans la langue du client */
  prevenir:function(){
    var s=this.s,F=T.fr,sl=s.creneau.split(':'),liv=s.mode==='livraison',h=this.heure(+sl[0],+sl[1]),l=s.panier.map(function(p){return [p.taille,p.base,p.ing]});
    if(!this.vide())l.push([s.taille,s.base,Object.keys(s.ing)]);
    var R={fr:['Bonjour, c\'est au four. '+(liv?'Livraison à ':'À tout de suite, à ')+h+'.'],de:['Guten Tag, Ihre Bestellung ist im Ofen. '+(liv?'Lieferung um ':'Bis gleich, um ')+h+' Uhr.','allemand'],en:['Hello, your order is in the oven. '+(liv?'Delivery at ':'See you at ')+h+'.','anglais'],pt:['Olá, a sua encomenda está no forno. '+(liv?'Entrega às ':'Até já, às ')+h+'.','portugais']}[s.langue];
    SM.recu('forno',{t:l.length>1?'Nouvelle commande, '+l.length+' pizzas':'Nouvelle commande',l:l.map(function(p,i){return [(l.length>1?'Pizza '+(i+1)+', ':'Pizza de ')+p[0]+' cm',[F[p[1]==='creme'?'creme':'tomate']].concat(p[2].map(function(k){return F['i_'+k].charAt(0).toLowerCase()+F['i_'+k].slice(1)})).join(', ')]}).concat([[liv?'Livraison':'À emporter',(+sl[0])+' h '+sl[1].replace(/^(\d)$/,'0$1')],['Langue du client',R[1]||'']]),total:SM.euros(this.total()),r:R[0]});
  },
  recap:function(){
    var s=this.s,L=this.L(),n=Object.keys(s.ing).length,sl=s.creneau.split(':');
    var np=s.panier.length+(this.vide()?0:1);if(np>1||this.vide())return (np>1?L.recapN.replace('{p}',np):L.recapN.replace('{p} pizzas','1 pizza').replace('{p} Pizzas','1 Pizza')).replace('{mode}',s.mode==='livraison'?L.m_livraison:L.m_emporter).replace('{heure}',this.heure(+sl[0],+sl[1])).replace('{total}',this.prix(this.total()));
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
    if(this.jourSlot)$('[data-t="creneau"]',r).textContent=L.creneau+', '+new Intl.DateTimeFormat(L.loc,{weekday:'long',day:'numeric',month:'long',timeZone:'UTC'}).format(this.jourSlot);
    var cb=$('[data-creneaux]',r);cb.textContent='';
    this.slots.forEach(function(sl){var b=D.createElement('button');b.type='button';var v=sl[0]+':'+sl[1];b.setAttribute('data-creneau',v);b.setAttribute('aria-pressed',s.creneau===v?'true':'false');b.textContent=self.heure(sl[0],sl[1]);cb.appendChild(b)});
    this.accorder();if(this.sc)this.sc.animer(1100);
    var ul=$('[data-p-panier]',r);ul.textContent='';
    s.panier.forEach(function(p,i){var li=D.createElement('li'),a=D.createElement('span'),e=D.createElement('em'),x=D.createElement('button');a.textContent=p.taille+'\u00a0cm, '+(p.base==='creme'?L.creme:L.tomate).toLowerCase()+(p.ing.length?', '+p.ing.map(function(k){return L['i_'+k].toLowerCase()}).join(', '):'');e.textContent=self.prix(p.prix);x.type='button';x.setAttribute('data-ret',i);x.textContent=L.retirer;li.appendChild(a);li.appendChild(e);li.appendChild(x);ul.appendChild(li)});
    r.classList.toggle('p-plusieurs',s.panier.length>0);
    $$('[data-recette]',r).forEach(function(li){var t=BASE[31];li.getAttribute('data-r-ing').split(' ').forEach(function(k){t+=+$('[data-ing-btn="'+k+'"]',r).getAttribute('data-prix')});$('em',li).textContent=self.prix(t)});
    this.dessinerSuivi();
    var tot=$('[data-total]',r);tot.textContent=this.prix(this.total());
    if(anim&&!SM.reduit()){tot.classList.remove('tressaille');void tot.offsetWidth;tot.classList.add('tressaille')}
    var m=$('[data-minuteur]',r);if(s.etat==='cru')m.textContent='';else if(s.etat==='cuit')m.textContent=L.prete;
    var c=$('[data-commander]',r);c.classList.toggle('ok',s.ok);$('span',c).textContent=s.ok?L.confirme:L.commander;
    var msg=$('[data-p-msg]',r);if(s.ok)msg.textContent=this.recap();else if(s.etat==='cuit'&&s.creneau)msg.textContent='';
    if(s.etat==='cru'&&!s.ok)msg.textContent='';
    var fb=$('[data-enfourner]',r);fb.textContent=s.etat==='four'?L.cuisson:L.enfourner;
  },
  raz:function(){if(!this.s)return;clearInterval(this.minu);var l=this.s.langue;this.s=this.neuf(l);this.garni=[];this.parts=[0,0,0,0,0,0,0,0];this.cib=[0,0,0,0,0,0,0,0];this.suivre(false);this.maj()},
  rejouer:function(){}
};
})();

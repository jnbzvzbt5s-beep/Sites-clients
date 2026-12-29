/* ---------- M3 : Brasserie Minett ---------- */
SM.mq.minett={
  accueil:'bieres',
  B:{blonde:{ibu:18,abv:'5,2',ebc:8,note:"Céréale fraîche, miel d'acacia, une finale sèche qui appelle la deuxième gorgée.",c:[1,.66,.14],a:[.05,.35,1.7],m:[1,.95,.80],h:.34},
    ambree:{ibu:28,abv:'6,1',ebc:32,note:"Malt caramel, écorce d'orange, une rondeur de pain grillé.",c:[.95,.40,.08],a:[.12,.9,2.6],m:[1,.92,.74],h:.32},
    ipa:{ibu:62,abv:'6,8',ebc:16,note:"Pamplemousse, résine de pin, une amertume franche qui tient la route.",c:[1,.54,.10],a:[.08,.58,2.1],m:[1,.93,.77],h:.40},
    stout:{ibu:40,abv:'7,4',ebc:90,note:"Café torréfié, cacao amer, une mousse beige épaisse comme une crème.",c:[.16,.055,.022],a:[2.4,4.2,5.5],m:[.92,.74,.50],h:.30}},
  init:function(root){
    var self=this;this.root=root;
    this.v={inc:0,vx:0,vz:0,niv:.78,jet:0,hm:.32,c:this.B.ambree.c.slice(),a:this.B.ambree.a.slice(),m:this.B.ambree.m.slice(),yaw:0,x:0,vit:0};
    this.c={k:'ambree',t0:-1e9,inc:0,tenu:false};
    var z=$('[data-m-verre]',root);
    this.sc=SM.sceneMq(root,z,'biere',{desNiv:2,uniformes:function(set,t,dt){self.uniformes(set,t,dt)}});
    SM.glisser(z,{debut:function(){self.c.tenu=true},bouge:function(x,y){if(SM.niv('minett')<2)return;self.c.inc=Math.max(-.62,Math.min(.62,self.c.inc-x*1.5));if(SM.reduit()&&self.sc)self.sc.demander()},fin:function(){self.c.tenu=false;self.c.inc=0}});
    this.o=SM.onglets(root,{volet:'.m-volet',mi:300,surPage:function(id){if(id==='brasserie')self.compteurs(root)}});
    root.addEventListener('click',function(e){var b=e.target.closest('[data-biere-btn]');if(b&&root.contains(b))self.servir(b.getAttribute('data-biere-btn'),true)});
    this.dates(root);this.reservation(root);
    this.servir(root.getAttribute('data-biere')||'ambree',false);this.niveau(root,SM.niv('minett'));
  },
  /* le verre obéit : inclinaison amortie, liquide qui ballotte, tireuse qui remplit */
  uniformes:function(set,t,dt){
    var v=this.v,c=this.c,B=this.B[c.k],V=SM.vers,i,n=.78,jet=0,dep=(performance.now()-c.t0)/1000,red=SM.reduit();
    dt=Math.min(dt,.05);
    if(red){v.inc=c.inc;v.vx=0}else{
      var acc=(c.inc-v.inc)*70-v.vit*9;v.vit+=acc*dt;v.inc+=v.vit*dt;
      // la surface veut rester horizontale : ressort peu amorti
      v.vx+=(v.x*-46-v.vx*2.1-v.vit*7)*dt;v.x+=v.vx*dt;v.x=Math.max(-.55,Math.min(.55,v.x));
      if(dep<3.2){n=.78*Math.min(1,Math.max(0,(dep-.35)/1.9));jet=dep>.15&&dep<2.3?Math.min(1,(dep-.15)*7)*Math.min(1,(2.3-dep)*7):0;if(dep<.3)n=Math.max(0,v.niv-dt*4)}
    }
    if(SM.niv('minett')<2){n=.78;jet=0;v.hm=B.h}
    v.niv=n;v.jet=jet;
    for(i=0;i<3;i++){V(v.c,i,B.c[i],dt,7);V(v.a,i,B.a[i],dt,7);V(v.m,i,B.m[i],dt,7)}
    var hm=B.h*(n/.78)*(dep<2.3&&dep>=0&&!red?1.25:1);V(v,'hm',hm,dt,3);
    var r=this.sc.cv.getBoundingClientRect(),k=Math.min(.42,.42*(r.width/(r.height||1))/.78);
    set('uC',[.5,.49,k]);set('uA',[.0,.10]);set('uInc',[v.inc,0]);set('uVag',[v.x,Math.sin(t*1.3)*.004]);
    set('uNiv',v.niv);set('uCol',v.c);set('uAbs',v.a);set('uMou',v.m);set('uHm',v.hm);set('uJet',v.jet);set('uFond',[.095,.075,.066]);set('uFe',1);
  },
  servir:function(k,anim){
    var r=this.root,b=this.B[k];if(!b)return;
    r.setAttribute('data-biere',k);this.c.k=k;if(anim){this.c.t0=performance.now()}if(this.sc)this.sc.demander();
    $$('[data-biere-btn]',r).forEach(function(x){x.setAttribute('aria-pressed',x.getAttribute('data-biere-btn')===k?'true':'false')});
    var j={ibu:b.ibu/70,abv:parseFloat(b.abv.replace(',','.'))/9,ebc:b.ebc/100};
    $$('[data-j]',r).forEach(function(x){x.style.setProperty('--v',Math.min(1,j[x.getAttribute('data-j')]).toFixed(2))});
    $('[data-v="ibu"]',r).textContent=b.ibu;$('[data-v="abv"]',r).textContent=b.abv;$('[data-v="ebc"]',r).textContent=b.ebc;
    $('[data-note]',r).textContent=SM.fr(b.note);
    var l=$('.m-liquide',r);if(anim&&l&&!SM.reduit()){l.classList.remove('verse');void l.getBoundingClientRect();l.classList.add('verse')}
  },
  /* l'agenda ne vieillit pas : les dates se calculent à partir d'aujourd'hui */
  dates:function(root){
    var J=[[5,3],[4,8],[0,14],[6,20]],av=0,mois=['janv.','févr.','mars','avril','mai','juin','juil.','août','sept.','oct.','nov.','déc.'];
    $$('.m-date',root).forEach(function(e,i){var l=SM.jours([J[i][0]],6),lim=Date.now()+J[i][1]*864e5,d=l.filter(function(x){return x.getTime()>lim&&x.getTime()>av})[0];if(!d)return;av=d.getTime();e.textContent='';var b=D.createElement('b');b.textContent=d.getUTCDate();e.appendChild(b);e.appendChild(D.createTextNode(mois[d.getUTCMonth()]))});
  },
  /* ---- plan du taproom et planche, en Sur-mesure ---- */
  TAB:[['A',2,58,140,'r'],['B',2,58,250,'r'],['C',2,58,360,'r'],['D',4,190,175,'q'],['E',4,190,330,'q'],['F',4,335,175,'r'],['G',6,350,340,'q'],['H',4,480,235,'r'],['I',8,560,365,'q'],['J',2,668,262,'r']],
  CHOIX:[['blonde','Belval','#E9A93A'],['ambree','Rout Äerd','#B8561E'],['ipa','Hauts-Fourneaux','#D98A26'],['stout','Schmelz','#3a1a0e'],['rhubarbe','Rhubarbe acidulée','#E07A6E'],['blanche','Blanche au sureau','#F0D37A']],
  dessinTable:function(n,f){
    var s='http://www.w3.org/2000/svg',g=D.createElementNS(s,'svg'),w=f==='r'?90:n===4?110:n===6?140:178,h=90,i;
    function el(t,a){var e=D.createElementNS(s,t);Object.keys(a).forEach(function(k){e.setAttribute(k,a[k])});g.appendChild(e);return e}
    g.setAttribute('viewBox','0 0 '+w+' '+h);g.setAttribute('aria-hidden','true');
    if(f==='r'){for(i=0;i<n;i++){var a=i/n*6.283+(n===2?0:.785);el('circle',{cx:45+Math.cos(a)*33,cy:45+Math.sin(a)*33,r:9,'class':'ch'})}el('circle',{cx:45,cy:45,r:n===2?19:24,'class':'ta'});el('circle',{cx:45,cy:45,r:n===2?12:16,'class':'ce'})}
    else{var c=n/2,pas=(w-24)/c;for(i=0;i<c;i++){el('rect',{x:12+pas*(i+.5)-10,y:4,width:20,height:13,rx:5,'class':'ch'});el('rect',{x:12+pas*(i+.5)-10,y:73,width:20,height:13,rx:5,'class':'ch'})}el('rect',{x:10,y:22,width:w-20,height:46,rx:7,'class':'ta'});el('path',{d:'M16 37H'+(w-16)+'M16 53H'+(w-16),'class':'ce'})}
    return [g,w,h];
  },
  reservation:function(root){
    var self=this,z=$('[data-page="reserver"]',root),K=this.k={n:2,table:null,pl:['blonde','ambree','ipa','stout'],ok:false};
    var ag=this.ag=SM.agenda($('[data-m-agenda]',z),{ouverts:[2,3,4,5,6,0],nb:7,heures:['17:00','18:30','20:00','21:30'],complets:function(){return false},change:function(){K.ok=false;maj()}});
    var zt=$('[data-m-tables]',z),pl=$('[data-m-planche]',z),ch=$('[data-m-choix]',z),msg=$('[data-m-msg]',z);
    this.TAB.forEach(function(T){var b=D.createElement('button'),d=self.dessinTable(T[1],T[4]);b.type='button';b.className='m-table';b.setAttribute('data-table',T[0]);b.style.left=(T[2]/760*100)+'%';b.style.top=(T[3]/470*100)+'%';b.style.width=(d[1]/760*100)+'%';b.appendChild(d[0]);var s=D.createElement('span');s.textContent=T[1];b.appendChild(s);zt.appendChild(b)});
    this.CHOIX.forEach(function(c){var b=D.createElement('button');b.type='button';b.setAttribute('data-pl',c[0]);var i=D.createElement('i');i.style.setProperty('--c',c[2]);b.appendChild(i);b.appendChild(D.createTextNode(c[1]));ch.appendChild(b)});
    function prise(T,i){return ag.pret()&&((ag.jour*5+parseInt(ag.heure,10)*3+i*7+i*i)%10)<4}
    function maj(neuf){
      $('[data-m-nb]',z).textContent=K.n;
      var ta=null;
      self.TAB.forEach(function(T,i){
        var b=$('[data-table="'+T[0]+'"]',zt),oc=prise(T,i),pt=T[1]<K.n;if(K.table===T[0]&&(oc||pt))K.table=null;
        var moi=K.table===T[0];if(moi)ta=T;
        b.disabled=oc||pt;b.setAttribute('data-etat',moi?'moi':oc?'occupee':pt?'petite':'libre');b.setAttribute('aria-pressed',moi?'true':'false');
        b.setAttribute('aria-label','Table '+T[0]+', '+T[1]+' places'+(oc?', occupée':pt?', trop petite':''));
      });
      pl.textContent='';
      for(var i=0;i<4;i++){var g=D.createElement('span');g.className='m-petit';var k=K.pl[i],c=self.CHOIX.filter(function(x){return x[0]===k})[0];if(c){g.style.setProperty('--c',c[2]);g.classList.add('plein');if(neuf===i)g.classList.add('verse');var s=D.createElement('small');s.textContent=c[1];g.appendChild(s)}pl.appendChild(g)}
      SM.presse($$('[data-pl]',ch),function(b){return K.pl.indexOf(b.getAttribute('data-pl'))>-1});
      var t=[];if(ag.pret())t.push(ag.texte().replace(/^./,function(c){return c.toUpperCase()}));if(ta)t.push('table '+ta[0]+' pour '+K.n);if(K.pl.length===4)t.push('une planche de quatre bières, 11 €');
      $('[data-m-resume]',z).textContent=SM.fr(ag.pret()||ta?t.join(', ')+'.':'Choisissez un jour, une heure et une table.');
      $('[data-m-ok]',z).textContent=K.ok?'Table réservée':'Réserver';$('[data-m-ticket]',z).classList.toggle('ok',K.ok);
      msg.textContent=K.ok?SM.fr("C'est noté. La planche sera servie à votre arrivée."):'';
    }
    this.majRes=maj;
    z.addEventListener('click',function(e){
      var b=e.target.closest('button');if(!b)return;
      if(b.hasAttribute('data-m-pers')){K.n=Math.max(1,Math.min(8,K.n+ +b.getAttribute('data-m-pers')));K.ok=false;maj();return}
      if(b.hasAttribute('data-table')){var t=b.getAttribute('data-table');K.table=K.table===t?null:t;K.ok=false;maj();SM.tressaille($('svg',b));return}
      if(b.hasAttribute('data-pl')){var k=b.getAttribute('data-pl'),i=K.pl.indexOf(k);K.ok=false;if(i>-1){K.pl.splice(i,1);maj()}else{if(K.pl.length>3)K.pl.shift();K.pl.push(k);maj(K.pl.length-1)}return}
      if(b.hasAttribute('data-m-ok')){
        if(!ag.pret()){msg.textContent=SM.fr('Il reste à choisir : '+ag.manque()+'.');return}
        if(!K.table){msg.textContent='Touchez une table libre sur le plan.';return}
        if(K.pl.length&&K.pl.length<4){msg.textContent=SM.fr('Votre planche a '+K.pl.length+(K.pl.length>1?' bières':' bière')+' sur quatre.');return}
        K.ok=true;maj();var pb=K.pl.map(function(k){return self.CHOIX.filter(function(x){return x[0]===k})[0][1]});
        SM.recu('minett',{t:'Nouvelle réservation',l:[['Table '+K.table,K.n+(K.n>1?' personnes':' personne')],['Jour et heure',ag.texte()],[pb.length?'Planche à préparer':'',pb.join(', ')]],total:pb.length?SM.euros(11):'',r:'Bonjour, la table '+K.table+' est à vous '+ag.texte()+'. '+(pb.length?'La planche sera prête. ':'')+'À bientôt !'});
      }
    });
    maj();
  },
  compteurs:function(root){setTimeout(function(){$$('[data-compte]',root).forEach(function(e){var c=+e.getAttribute('data-compte');if(c>999){var t0=null;if(SM.reduit()){e.textContent=SM.num(c);return}(function pas(t){if(t0===null)t0=t;var k=Math.min(1,(t-t0)/1500);e.textContent=SM.num(Math.round(c*(1-Math.pow(1-k,3))));if(k<1)requestAnimationFrame(pas)})(performance.now())}else SM.compter(e,c,1300)})},300)},
  niveau:function(root,n){$$('[data-biere-btn]',root).forEach(function(b){b.disabled=n<2});if(this.o)this.o.montrer('bieres',false)},
  aller:function(p){this.o.montrer(p,true)},
  raz:function(){if(!this.k)return;var K=this.k;K.n=2;K.table=null;K.pl=['blonde','ambree','ipa','stout'];K.ok=false;this.ag.raz();this.majRes()},
  rejouer:function(root){if(this.o)this.o.montrer('bieres',false);if(SM.niv('minett')<2)return;this.c.t0=performance.now();var l=$('.m-liquide',root);if(l&&!SM.reduit()){l.classList.remove('verse');void l.getBoundingClientRect();l.classList.add('verse')}}
};

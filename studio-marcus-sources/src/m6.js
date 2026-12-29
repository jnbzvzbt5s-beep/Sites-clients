/* ---------- M6 : Maison Thill ---------- */
SM.mq.thill={
  METAL:{jaune:890,rose:890,blanc:950},
  PIERRE:{diamant:2600,rubis:1500,emeraude:1700,morganite:520,aucune:0},
  MULT:{'0.3':.32,'0.5':.55,'0.8':.95,'1':1.3},
  ECH:{'0.3':.7,'0.5':.85,'0.8':1,'1':1.14},
  NOMS:{jaune:'or jaune',rose:'or rose',blanc:'or blanc',diamant:'diamant',rubis:'rubis',emeraude:'émeraude',morganite:'morganite'},
  init:function(root){
    var self=this;this.root=root;
    this.s={metal:'rose',pierre:'diamant',ct:'0.5',tour:'54',gravure:'',jour:null,heure:null,ok:false,angle:0};
    this.jours();
    root.addEventListener('click',function(e){
      var t=e.target.closest('button');if(!t||!root.contains(t))return;var s=self.s;
      if(t.hasAttribute('data-metal-btn')){s.metal=t.getAttribute('data-metal-btn');self.maj(true);return}
      if(t.hasAttribute('data-pierre-btn')){s.pierre=t.getAttribute('data-pierre-btn');self.maj(true);return}
      if(t.hasAttribute('data-carat-btn')){if(t.disabled)return;s.ct=t.getAttribute('data-carat-btn');self.maj(true);return}
      if(t.hasAttribute('data-jour')){s.jour=+t.getAttribute('data-jour');s.ok=false;self.maj();return}
      if(t.hasAttribute('data-heure')){s.heure=t.getAttribute('data-heure');s.ok=false;self.maj();return}
      if(t.hasAttribute('data-confirmer')){self.confirmer();return}
    });
    $('[data-tour]',root).addEventListener('change',function(e){self.s.tour=e.target.value;self.s.ok=false;self.maj()});
    $('[data-gravure]',root).addEventListener('input',function(e){self.s.gravure=e.target.value.slice(0,18);self.s.ok=false;self.maj(true)});
    // rotation au doigt, et lente rotation seule au repos
    var sc=$('[data-scene-bague]',root),x0=0,a0=0,appui=false,repos=0;
    sc.addEventListener('pointerdown',function(e){appui=true;x0=e.clientX;a0=self.s.angle;sc.classList.add('glisse');try{sc.setPointerCapture(e.pointerId)}catch(_){}});
    sc.addEventListener('pointermove',function(e){if(!appui)return;self.s.angle=a0+(e.clientX-x0)*.7;self.dessiner()});
    function fin(){appui=false;sc.classList.remove('glisse');repos=performance.now()}
    sc.addEventListener('pointerup',fin);sc.addEventListener('pointercancel',fin);sc.addEventListener('lostpointercapture',fin);
    var t0=performance.now();
    (function boucle(t){
      if(!appui&&SM.calqueMq===root&&!SM.reduit()&&t-repos>1800){self.s.angle+=(28*Math.sin((t-t0)/1600)-self.s.angle)*.04;self.dessiner()}
      requestAnimationFrame(boucle);
    })(t0);
    this.maj();
  },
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
  prix:function(){var s=this.s,p=this.METAL[s.metal]+this.PIERRE[s.pierre]*(s.pierre==='aucune'?0:this.MULT[s.ct])+(s.gravure.trim()?40:0);return Math.round(p/10)*10},
  jours:function(){
    var b=new Date();try{var p={};new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Luxembourg',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(b).forEach(function(x){p[x.type]=x.value});b=new Date(Date.UTC(+p.year,+p.month-1,+p.day,12))}catch(e){b=new Date(Date.UTC(b.getFullYear(),b.getMonth(),b.getDate(),12))}
    this.dates=[];for(var i=1;this.dates.length<8&&i<20;i++){var d=new Date(b.getTime()+i*864e5),w=d.getUTCDay();if(w>=2&&w<=6)this.dates.push(d)}
    var z=$('[data-jours]',this.root),fj=new Intl.DateTimeFormat('fr-FR',{weekday:'short',day:'numeric',timeZone:'UTC'}),fm=new Intl.DateTimeFormat('fr-FR',{month:'short',timeZone:'UTC'}),self=this;
    z.textContent='';this.dates.forEach(function(d,i){var bt=D.createElement('button');bt.type='button';bt.setAttribute('data-jour',i);bt.setAttribute('aria-pressed','false');bt.textContent=fj.format(d).replace('.','');var sm=D.createElement('small');sm.textContent=fm.format(d).replace('.','');bt.appendChild(sm);z.appendChild(bt)});
  },
  confirmer:function(){
    var s=this.s,r=this.root,m=$('[data-j-msg]',r);
    if(s.jour==null||!s.heure){m.textContent=SM.fr(s.jour==null&&!s.heure?"Il reste à choisir : le jour et l'heure.":s.jour==null?'Il reste à choisir : le jour.':"Il reste à choisir : l'heure.");return}
    s.ok=true;this.maj();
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
    var c=$('[data-confirmer]',r);c.classList.toggle('ok',s.ok);c.textContent=s.ok?'Rendez-vous confirmé':'Confirmer le rendez-vous';
    r.classList.toggle('reserve',s.ok);
    var rc=$('[data-j-recap]',r);
    if(s.ok){
      var dt=this.dates[s.jour],d=new Intl.DateTimeFormat('fr-FR',{weekday:'long',timeZone:'UTC'}).format(dt)+' '+(dt.getUTCDate()===1?'1er':dt.getUTCDate())+' '+new Intl.DateTimeFormat('fr-FR',{month:'long',timeZone:'UTC'}).format(dt),h=s.heure.split(':'),hh=+h[0]+'\u00a0h'+(h[1]!=='00'?'\u00a0'+h[1]:'');
      var bague=this.NOMS[s.metal]+(s.pierre==='aucune'?', sans pierre':', '+this.NOMS[s.pierre]+' de '+s.ct.replace('.',',')+'\u00a0ct')+', taille '+s.tour+(s.gravure.trim()?', gravée «\u00a0'+s.gravure.trim()+'\u00a0»':'');
      rc.textContent=SM.fr('Le '+d+' à '+hh+', Grand-Rue à Vianden. Votre bague : '+bague+'.');
      $('[data-j-msg]',r).textContent='';
    }else rc.textContent='';
    this.dessiner();
  },
  raz:function(){if(!this.s)return;var a=this.s.angle;this.s={metal:'rose',pierre:'diamant',ct:'0.5',tour:'54',gravure:'',jour:null,heure:null,ok:false,angle:a};$('[data-gravure]',this.root).value='';$('[data-tour]',this.root).value='54';$('[data-j-msg]',this.root).textContent='';this.maj()},
  rejouer:function(){}
};

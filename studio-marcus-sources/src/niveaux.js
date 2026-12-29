/* ---------- Niveaux : la même boutique passe de Vitrine à Vitrine Pro, puis à Sur-mesure ---------- */
SM.FORMULES=[null,{nom:'Vitrine',prix:299},{nom:'Vitrine Pro',prix:549},{nom:'Sur-mesure',prix:599}];
SM.MIN={lenz:1,becker:1,minett:2,vinyl:2,forno:3,thill:3};
SM.NOMS={lenz:'Chocolaterie Lenz',becker:'Cave Becker',minett:'Brasserie Minett',vinyl:'Vinyl Galerie',forno:'Forno Nero',thill:'Maison Thill'};
SM.CHANGE={
  lenz:{
    2:{l:["Cinq pages : la maison, la collection, les ateliers, les avis et la boutique","Le bonbon tourne sous le doigt et s'ouvre couche par couche","Chacun des douze bonbons a sa fiche en volume","Les chiffres et les avis de la maison"],essai:"Essayez : ouvrez la page Collection et choisissez un bonbon.",pg:'collection',bt:'Voir la collection'},
    3:{l:["Le client remplit son coffret case par case","Ruban, mot à joindre, retrait en boutique ou livraison","Le total se calcule et la commande se confirme","Chaque demande arrive complète dans votre boîte e-mail"],essai:"Essayez : composez un coffret et fermez le couvercle.",pg:'coffret',bt:'Composer un coffret'}},
  becker:{
    2:{l:["Quatre pages : le domaine, les vins, à table, le caveau","La vallée vit : de l'aube à la nuit, du printemps à l'hiver","Une fiche complète pour chaque vin","Les chiffres et les avis du domaine"],essai:"Essayez : faites passer la vallée de l'aube à la nuit.",pg:'domaine',bt:'Voir la vallée'},
    3:{l:["Trois questions, et le site conseille une bouteille","Le client compose sa caisse, la remise se calcule seule","La dégustation se réserve, jour et heure compris","Chaque demande arrive complète dans votre boîte e-mail"],essai:"Essayez : composez une caisse de six.",pg:'caisse',bt:'Composer une caisse'}},
  minett:{
    2:{l:["Quatre pages : les bières, la brasserie, l'agenda, le taproom","Le verre se remplit et penche sous le doigt","Les chiffres de la brasserie se comptent"],essai:"Essayez : changez de bière, le verre se remplit.",pg:'bieres',bt:'Voir les bières'},
    3:{l:["Le client choisit sa table sur le plan du taproom","Il compose sa planche de quatre bières","Jour, heure et nombre de personnes, tout est confirmé","Chaque demande arrive complète dans votre boîte e-mail"],essai:"Essayez : réservez une table sur le plan.",pg:'reserver',bt:'Réserver une table'}},
  vinyl:{
    2:{l:["Quatre pages : la platine, les bacs, les concerts, l'atelier","La platine tourne en volume, le bras se pose","Les pochettes se retournent et se trient par genre"],essai:"Essayez : retournez une pochette.",pg:'platine',bt:'Voir la platine'},
    3:{l:["La platine joue vraiment : quatre morceaux, en 33 ou en 45 tours","Le disque se freine et se remonte au doigt","Les disques se mettent de côté, à retirer en boutique","Chaque demande arrive complète dans votre boîte e-mail"],essai:"Essayez : lancez la musique, puis freinez le disque du doigt.",pg:'platine',bt:'Écouter un disque'}},
  forno:{3:{l:[],pg:'',bt:''}},thill:{3:{l:[],pg:'',bt:''}}
};
SM.niv=function(id){var r=$('.mq[data-mq="'+id+'"]');return r?+r.getAttribute('data-niv')||1:1};
SM.module('niveaux',function(){
  var c=$('[data-calque]'),scene=$('[data-scene]',c),barre=$('[data-niveaux]',c),btn=$('[data-monter]',c),veux=$('[data-veux]',c),direct=$('[data-niv-dit]',c);
  var courant=null,enTravaux=false,panneau=null;
  function mq(id){return $('.mq[data-mq="'+id+'"]')}
  function vt(id){return $('.vt[data-vt="'+id+'"]')}
  function nom(id){return SM.p.nom&&SM.p.vitrine===id?SM.p.nom:SM.NOMS[id]}
  function ampoules(z,n){$$('i',z).forEach(function(i,k){i.classList.toggle('on',k<n)});z.setAttribute('aria-label','Niveau '+n+' sur 3')}
  function mailto(id,n){
    var f=SM.FORMULES[n],perso=SM.p.nom&&SM.p.vitrine===id;
    var corps='Bonjour Marcus,\r\n\r\nje suis entré dans la boutique « '+SM.NOMS[id]+' » et la version '+f.nom+' à '+f.prix+' € me plaît.\r\n\r\nMon commerce : '+(perso?SM.p.nom:'')+'\r\nMa ville : '+(SM.p.ville||'')+'\r\nCe que je voudrais changer : ';
    return 'mailto:studio.marcus.web@gmail.com?subject='+encodeURIComponent(SM.fr('Je veux une '+(n<3?f.nom:'vitrine Sur-mesure')+', comme '+SM.NOMS[id]))+'&body='+encodeURIComponent(SM.fr(corps));
  }
  /* met à jour la plaque de la rue */
  function plaque(id){
    var v=vt(id),n=SM.niv(id),f=SM.FORMULES[n];if(!v)return;
    var t=$('[data-vt-formule]',v);if(t)t.textContent=f.nom+', '+SM.euros(f.prix);
    var a=$('.vt-formule .ampoules',v);if(a)ampoules(a,n);
    $$('[data-niv-btn]',v).forEach(function(b){b.setAttribute('aria-pressed',+b.getAttribute('data-niv-btn')===n?'true':'false')});
    var m=$('[data-monter]',v);if(m){m.hidden=n>=3;if(n<3)libelle(m,n)}
    var ch=SM.CHANGE[id][n],e=$('.vt-essai',v);if(e&&!e._base)e._base=e.textContent;
    if(e)e.textContent=n===SM.MIN[id]?e._base:SM.fr(ch.essai);
  }
  function libelle(b,n){
    var s=SM.FORMULES[n+1],d=s.prix-SM.FORMULES[n].prix;
    b.textContent='Passer en '+s.nom+' ';var p=D.createElement('small');p.textContent='+ '+SM.euros(d);b.appendChild(p);
  }
  /* met à jour la barre et le pied du calque */
  function calque(){
    if(!courant)return;
    var n=SM.niv(courant),min=SM.MIN[courant];
    barre.hidden=min>=3;
    $$('[data-niv-btn]',barre).forEach(function(b){var k=+b.getAttribute('data-niv-btn');b.hidden=k<min;b.setAttribute('aria-pressed',k===n?'true':'false')});
    btn.hidden=n>=3;if(n<3)libelle(btn,n);
    veux.hidden=n<3;veux.setAttribute('href',mailto(courant,n));
    $('[data-calque-nom]',c).textContent=nom(courant)+', '+SM.FORMULES[n].nom;
  }
  function fermerPanneau(){if(panneau&&panneau.parentNode)panneau.parentNode.removeChild(panneau);panneau=null}
  function ouvrirPanneau(id,n){
    fermerPanneau();var ch=SM.CHANGE[id][n];if(!ch||!ch.l.length||SM.enFilm)return;
    var p=panneau=D.createElement('section');p.className='change';p.setAttribute('aria-label','Ce qui change');
    var h=D.createElement('h3');h.className='change-t';h.textContent=SM.fr('Ce qui change en '+SM.FORMULES[n].nom);p.appendChild(h);
    var u=D.createElement('ul');ch.l.forEach(function(t){var l=D.createElement('li');l.textContent=SM.fr(t);u.appendChild(l)});p.appendChild(u);
    var z=D.createElement('div');z.className='change-actions';
    var b=D.createElement('button');b.type='button';b.className='btn btn--plein';b.textContent=ch.bt;b.addEventListener('click',function(){fermerPanneau();var m=SM.mq[id];if(m.aller)m.aller(ch.pg)});z.appendChild(b);
    var a=D.createElement('a');a.className='btn btn--trait';a.textContent='Je veux cette version';a.href=mailto(id,n);z.appendChild(a);p.appendChild(z);
    var f=D.createElement('button');f.type='button';f.className='change-fermer';f.setAttribute('aria-label','Fermer');
    var s=D.createElementNS('http://www.w3.org/2000/svg','svg');s.setAttribute('viewBox','0 0 16 16');var q=D.createElementNS('http://www.w3.org/2000/svg','path');q.setAttribute('d','M3 3l10 10M13 3L3 13');q.setAttribute('stroke','currentColor');q.setAttribute('stroke-width','2');q.setAttribute('stroke-linecap','round');s.appendChild(q);f.appendChild(s);
    f.addEventListener('click',fermerPanneau);p.appendChild(f);
    scene.appendChild(p);
  }
  /* change le contenu de la boutique, sans décor */
  function poser(id,n){
    var r=mq(id);if(!r)return;
    n=Math.max(SM.MIN[id],Math.min(3,n));r.setAttribute('data-niv',n);
    var m=SM.mq[id];
    try{if(m.niveau)m.niveau(r,n)}catch(e){if(window.console)console.warn(e)}
    SM.scenesMaj(r);if(SM.visiteReset)SM.visiteReset(r);
    plaque(id);if(courant===id)calque();
  }
  /* le rideau de fer tombe, on installe, il se relève */
  function travaux(z,id,de,vers,fin){
    var F=SM.FORMULES,o=D.createElement('div'),monte=vers>de;o.className='travaux descend';o.setAttribute('aria-hidden','true');
    o.innerHTML='<div class="travaux-rideau"><div class="travaux-affiche"><p class="travaux-nom"></p><p class="travaux-prix"></p><span class="ampoules"><i></i><i></i><i></i></span><p class="travaux-quoi"></p></div></div>';
    var pn=$('.travaux-nom',o),pp=$('.travaux-prix',o),pq=$('.travaux-quoi',o),am=$$('.ampoules i',o);
    pn.textContent=F[de].nom;pp.textContent=SM.euros(F[de].prix);am.forEach(function(i,k){i.classList.toggle('on',k<de)});
    z.appendChild(o);
    var ch=SM.CHANGE[id][vers],l=monte?ch.l:['On range les outils'];
    function plus(t,f){setTimeout(f,t)}
    plus(500,function(){o.className='travaux pose';poser(id,vers);SM.rejouer(mq(id))});
    plus(640,function(){
      pn.textContent=F[vers].nom;am.forEach(function(i,k){i.classList.toggle('on',k<vers)});
      var t0=performance.now();(function pas(t){var k=Math.min(1,Math.max(0,(t-t0)/620)),v=Math.round(F[de].prix+(F[vers].prix-F[de].prix)*(1-Math.pow(1-k,3)));pp.textContent=SM.euros(v);if(k<1)requestAnimationFrame(pas)})(t0);
    });
    l.slice(0,3).forEach(function(t,i){plus(560+i*330,function(){pq.textContent=SM.fr(t)})});
    var d=560+Math.min(3,l.length)*330+140;
    plus(d,function(){o.className='travaux monte';SM.rejouer(mq(id))});
    plus(d+720,function(){if(o.parentNode)o.parentNode.removeChild(o);fin()});
  }
  /* n : niveau voulu ; ou : 'calque' ou 'rue' */
  SM.monterNiveau=function(id,n,ou){
    var de=SM.niv(id);n=Math.max(SM.MIN[id],Math.min(3,n));
    if(enTravaux||n===de)return;
    fermerPanneau();
    var focusMonter=D.activeElement===btn;
    function apres(){
      enTravaux=false;
      if(direct)direct.textContent=nom(id)+' : version '+SM.FORMULES[n].nom+', '+SM.euros(SM.FORMULES[n].prix)+'.';
      if(ou==='calque'&&courant===id){if(n>de)ouvrirPanneau(id,n);if(focusMonter)(n<3?btn:veux).focus({preventScroll:true})}
    }
    var z=ou==='calque'?scene:$('.vt-vitre',vt(id));
    if(SM.reduit()||!z){poser(id,n);SM.rejouer(mq(id));apres();return}
    enTravaux=true;travaux(z,id,de,n,apres);
  };
  SM.poserNiveau=poser;
  SM.surBoutique=function(id){courant=id;fermerPanneau();if(id)calque();else SM.contextes.forEach(function(s){s.demander()})};
  btn.addEventListener('click',function(){if(courant)SM.monterNiveau(courant,SM.niv(courant)+1,'calque')});
  barre.addEventListener('click',function(e){var b=e.target.closest('[data-niv-btn]');if(b&&courant)SM.monterNiveau(courant,+b.getAttribute('data-niv-btn'),'calque')});
  $('[data-calque-cadre]',c).addEventListener('pointerdown',function(){if(panneau)fermerPanneau()});
  $$('.vt').forEach(function(v){
    var id=v.getAttribute('data-vt');
    v.addEventListener('click',function(e){
      var b=e.target.closest('.vt-plaque [data-niv-btn],.vt-plaque [data-monter]');if(!b)return;
      SM.monterNiveau(id,b.hasAttribute('data-monter')?SM.niv(id)+1:+b.getAttribute('data-niv-btn'),'rue');
      var r=$('.vt-cadre',v).getBoundingClientRect();if(r.bottom<120||r.top>innerHeight-160)$('.vt-cadre',v).scrollIntoView({behavior:SM.reduit()?'auto':'smooth',block:'center'});
    });
    plaque(id);
  });
  if(SM.p.niveau&&SM.p.vitrine)poser(SM.p.vitrine,SM.p.niveau);
});

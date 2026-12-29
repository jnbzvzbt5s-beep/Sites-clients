/* ---------- Niveaux : la même boutique passe d'une formule à l'autre, depuis le coin de l'écran ---------- */
SM.FORMULES=[null,{nom:'Vitrine',prix:{{P1}}},{nom:'Vitrine Pro',prix:{{P2}}},{nom:'Sur-mesure',prix:{{P3}}}];
/* la formule de départ de chaque boutique : elle la retrouve quand on en sort */
SM.BASE={lenz:1,becker:1,minett:2,vinyl:2,forno:3,thill:3};
SM.NOMS={lenz:'Chocolaterie Lenz',becker:'Cave Becker',minett:'Brasserie Minett',vinyl:'Vinyl Galerie',forno:'Forno Nero',thill:'Maison Thill'};
/* ce que la formule apporte : une phrase, et le bouton qui y mène */
SM.CHANGE={
  lenz:{2:["Cinq pages, et le bonbon s'ouvre sous le doigt.",'Voir la collection','collection'],3:["Le client remplit son coffret et le commande.",'Composer un coffret','coffret']},
  becker:{2:["Quatre pages, et la vallée passe de l'aube à la nuit.",'Voir les vins','vins'],3:["Le client compose sa caisse, la remise se calcule seule.",'Composer une caisse','caisse']},
  minett:{2:["Quatre pages, et le verre se remplit de la bière choisie.",'Voir la brasserie','brasserie'],3:["Le client réserve sa table sur le plan de la salle.",'Réserver une table','reserver']},
  vinyl:{2:["Quatre pages, la platine tourne et les pochettes se retournent.",'Voir les bacs','bacs'],3:["La platine joue vraiment, et le client met ses disques de côté.",'Choisir un disque','bacs']},
  forno:{2:["Quatre pages, deux langues, et chaque pizza passe au feu devant vous.",'Voir la carte','carte'],3:["Le client compose sa pizza, la fait cuire et la commande.",'Composer une pizza','composer']},
  thill:{2:["Quatre pages, et la pierre brille sous le doigt.",'Voir les créations','creations'],3:["Le client dessine sa bague, le prix suit, il prend rendez-vous.",'Prendre rendez-vous','venir']}
};
SM.niv=function(id){var r=$('.mq[data-mq="'+id+'"]');return r?+r.getAttribute('data-niv')||1:1};
SM.module('niveaux',function(){
  var c=$('[data-calque]'),scene=$('[data-scene]',c),cadre=$('[data-calque-cadre]',c),dock=$('[data-dock]',c),coin=dock.parentNode,direct=$('[data-niv-dit]',c);
  var courant=null,occupe=false,mot=null,tMot;
  function mq(id){return $('.mq[data-mq="'+id+'"]')}
  function nom(id){return SM.p.nom&&SM.p.vitrine===id?SM.p.nom:SM.NOMS[id]}
  function ampoules(z,n){$$('i',z).forEach(function(i,k){i.classList.toggle('on',k<n)});z.setAttribute('aria-label','Niveau '+n+' sur 3')}
  function el(t,cl,tx,pere){var e=D.createElement(t);if(cl)e.className=cl;if(tx)e.textContent=SM.fr(tx);if(pere)pere.appendChild(e);return e}
  function pagesDe(id){var m=SM.mq[id];return m&&(m.pages||m.o)}
  function mailto(id,n){
    var f=SM.FORMULES[n],perso=SM.p.nom&&SM.p.vitrine===id;
    var corps='Bonjour Marcus,\r\n\r\nje suis entré dans la boutique « '+SM.NOMS[id]+' » et la version '+f.nom+' à '+f.prix+' € me plaît.\r\n\r\nMon commerce : '+(perso?SM.p.nom:'')+'\r\nMa ville : '+(SM.p.ville||'')+'\r\nCe que je voudrais changer : ';
    return 'mailto:studio.marcus.web@gmail.com?subject='+encodeURIComponent(SM.fr('Je veux une '+(n<3?f.nom:'vitrine Sur-mesure')+', comme '+SM.NOMS[id]))+'&body='+encodeURIComponent(SM.fr(corps));
  }
  /* la plaque de la rue suit la formule de départ */
  function plaque(id){
    var v=$('.vt[data-vt="'+id+'"]'),n=SM.niv(id),f=SM.FORMULES[n];if(!v)return;
    $('[data-vt-formule]',v).textContent=f.nom+', '+SM.euros(f.prix);ampoules($('.vt-formule .ampoules',v),n);
  }
  /* le coin : la formule en cours, et un bouton pour chacune des deux autres */
  function coins(){
    if(!courant)return;
    var n=SM.niv(courant),F=SM.FORMULES,l=n===1?[2,3]:n===2?[3,1]:[2,1];
    $('[data-dock-nom]',dock).textContent=F[n].nom;$('[data-dock-prix]',dock).textContent=SM.euros(F[n].prix);ampoules($('.ampoules',dock),n);dock.classList.toggle('haut',n===3);
    $$('[data-vers]',dock).forEach(function(b,i){
      var k=l[i],e=F[k].prix-F[n].prix,p=(e>0?'+ ':'\u2212 ')+SM.euros(Math.abs(e));
      b.setAttribute('data-vers',k);b.className='dock-b '+(!i&&e>0?'dock-b--monte':'dock-b--autre');b.setAttribute('aria-label','Passer en '+F[k].nom+', '+p);
      b.textContent='';var s=el('span','','',b);el('i','','Passer en ',s);s.appendChild(D.createTextNode(F[k].nom));el('small','',p,b);
    });
    $$('[data-veux]',c).forEach(function(a){a.setAttribute('href',mailto(courant,n))});
  }
  function taire(){clearTimeout(tMot);if(mot&&mot.parentNode)mot.parentNode.removeChild(mot);mot=null}
  function dire(id,n){
    taire();var ch=SM.CHANGE[id][n];if(!ch||SM.enFilm)return;
    mot=el('div','mot');el('p','',ch[0],mot);var b=el('button','',ch[1],mot);b.type='button';
    b.addEventListener('click',function(){taire();SM.mq[id].aller(ch[2])});
    coin.insertBefore(mot,dock);tMot=setTimeout(taire,12000);
  }
  /* change le contenu de la boutique, sans décor */
  function poser(id,n){
    var r=mq(id);if(!r)return;SM.eveiller(r);
    n=Math.max(1,Math.min(3,n));r.setAttribute('data-niv',n);
    var m=SM.mq[id];
    try{if(m.niveau)m.niveau(r,n)}catch(e){if(window.console)console.warn(e)}
    SM.scenesMaj(r);if(SM.visiteReset)SM.visiteReset(r);
    plaque(id);if(courant===id)coins();
  }
  /* où en est le visiteur, pour le retrouver au même endroit dans l'autre formule */
  function endroit(id,n){
    if(n>1){var p=pagesDe(id);return p&&p.courante()}
    var h=cadre.getBoundingClientRect(),lim=h.top+h.height*.35,ici=null;
    $$('[data-pg],[data-page]',mq(id)).forEach(function(s){if(s.getClientRects().length&&s.getBoundingClientRect().top<=lim)ici=(s.getAttribute('data-pg')||s.getAttribute('data-page')).split(' ')[0]});
    return ici;
  }
  function replacer(id,n,pg){
    var p=pagesDe(id),r=mq(id),s;if(!pg||!p)return;
    s=$$('[data-pg],[data-page]',r).filter(function(e){return (e.getAttribute('data-pg')||e.getAttribute('data-page')).split(' ').indexOf(pg)>-1&&!(+e.getAttribute('data-des')>n)&&!(+(e.getAttribute('data-jusque')||9)<n)})[0];
    if(!s)return;
    if(n>1){if(p.courante()!==pg)p.montrer(pg,false)}
    else if(s!==$$('[data-pg],[data-page]',r)[0]){var sc=s.closest('.telephone-ecran')||cadre;sc.scrollTop+=s.getBoundingClientRect().top-sc.getBoundingClientRect().top}
  }
  SM.monterNiveau=function(id,n){
    var de=SM.niv(id),r=mq(id),monte=n>de;n=Math.max(1,Math.min(3,n));
    if(occupe||n===de||courant!==id)return;
    taire();if(SM.fermerRecu)SM.fermerRecu();
    function faire(){var ou=endroit(id,de);r.classList.add('net');poser(id,n);replacer(id,n,ou);if(n>1&&pagesDe(id).courante()===SM.mq[id].accueil)SM.rejouer(r)}
    function fin(){
      occupe=false;H.classList.remove('niv-passe','niv-descend');scene.classList.remove('fondu');
      direct.textContent=SM.fr(nom(id)+' : version '+SM.FORMULES[n].nom+', '+SM.euros(SM.FORMULES[n].prix)+'.');
      if(monte&&courant===id)dire(id,n);
    }
    if(SM.reduit()){faire();fin();return}
    occupe=true;
    if(D.startViewTransition){
      H.classList.add('niv-passe');H.classList.toggle('niv-descend',!monte);
      try{var t=D.startViewTransition(faire);t.ready.catch(function(){});t.updateCallbackDone.catch(function(){});t.finished.then(fin,fin)}catch(e){faire();fin()}
    }else{scene.classList.add('fondu');setTimeout(function(){faire();scene.classList.remove('fondu');setTimeout(fin,260)},200)}
  };
  SM.poserNiveau=poser;
  SM.surBoutique=function(id){
    var av=courant;courant=id;taire();
    if(av&&av!==id&&SM.niv(av)!==SM.BASE[av])poser(av,SM.BASE[av]);
    if(id){coins();dock.classList.remove('court')}else SM.boucles.forEach(function(s){s.demander()});
  };
  dock.addEventListener('click',function(e){
    if(e.target.closest('[data-dock-plus]')){dock.classList.remove('court');$('[data-vers]',dock).focus({preventScroll:true});return}
    var b=e.target.closest('[data-vers]');if(b&&courant)SM.monterNiveau(courant,+b.getAttribute('data-vers'));
  });
  if(matchMedia('(hover:hover) and (pointer:fine)').matches)dock.addEventListener('pointerenter',function(){dock.classList.remove('court')});
  /* un geste dans la boutique range la phrase ; sur téléphone, le coin se fait petit quand on descend */
  var hy=0;cadre.addEventListener('pointerdown',function(){if(mot)taire();if(innerWidth>760)dock.classList.add('court')});
  cadre.addEventListener('scroll',function(){var y=cadre.scrollTop;if(Math.abs(y-hy)<10)return;if(innerWidth>760){if(y<12)dock.classList.remove('court');else if(y>60)dock.classList.add('court')}else dock.classList.toggle('court',y>hy&&y>60);hy=y},{passive:true});
  Object.keys(SM.BASE).forEach(function(id){if(SM.p.niveau&&SM.p.vitrine===id){SM.BASE[id]=SM.p.niveau;poser(id,SM.p.niveau)}});
});

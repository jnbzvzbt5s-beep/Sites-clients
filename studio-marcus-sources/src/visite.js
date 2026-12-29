/* ---------- Visites automatiques des vitrines : chaque miniature montre plusieurs pages, selon son niveau ---------- */
(function(){
  var etats=new Map();
  function k(root){var e=root.closest('.vt-ecran');return e?parseFloat(e.style.getPropertyValue('--k'))||.5:1}
  function hautEcran(root){var e=root.closest('.vt-ecran');return e&&e.style.getPropertyValue('--mq-w')==='390px'?720:800}
  function panMax(root){return Math.max(0,root.offsetHeight-hautEcran(root))}
  function pan(root,px){root.style.setProperty('--pan',Math.round(Math.max(0,Math.min(panMax(root),px)))+'px')}
  function versSection(root,sel,marge){var el=$(sel,root);if(!el)return;var y=(el.getBoundingClientRect().top-root.getBoundingClientRect().top)/k(root);pan(root,y-(marge==null?24:marge))}
  function M(r){return SM.mq[r.getAttribute('data-mq')]}
  function niv(r){return +r.getAttribute('data-niv')||1}
  function onglet(id){return function(r){pan(r,0);M(r).o.montrer(id,true)}}
  function clic(){var l=arguments;return function(r){Array.prototype.forEach.call(l,function(s){var b=$(s,r);if(b)b.click()})}}
  /* une section en Vitrine, une page à partir de la Vitrine Pro */
  function vers(pg,sel){return function(r){if(niv(r)>1){pan(r,0);M(r).aller(pg)}else versSection(r,sel)}}
  function page(p){return function(r){pan(r,0);M(r).aller(p)}}
  function va(sel,m){return function(r){versSection(r,sel,m)}}
  function bas(r){pan(r,1e5)}
  function R(r){SM.visiteReset(r)}
  function f(nom,a,b){return function(r){M(r)[nom](a,b)}}
  function fr(nom,a){return function(r){M(r)[nom](r,a)}}
  /* chaque étape : durée d'affichage, puis ce qu'elle montre */
  var V={
    lenz:function(n){
      var l=[[2600,R],[1700,fr('choisir','coque')],[1700,fr('choisir','coeur')],[1700,fr('choisir','praline')],[2800,vers('collection','.l-collection')]];
      if(n>1)l.push([1600,f('fiche',4)],[1600,f('fiche',9)]);
      l.push([2600,vers('ateliers','.l-ateliers')]);
      if(n<2)l.push([2400,bas]);else l.push([2400,f('aller','avis')]);
      if(n>2)l.push([1500,f('aller','coffret')],[2600,clic('[data-cof-surprise]')]);
      return l;
    },
    becker:function(n){
      var l=[[2600,R]];
      if(n>1)l.push([1900,f('saison','automne')],[1900,f('saison','hiver')]);
      l.push([2200,vers('vins','.b-vins')]);
      if(n>1)l.push([1600,f('fiche','cremant')],[1600,f('fiche','pinotnoir')],[500,f('aller','table')]);
      l.push([1800,fr('plat','judd')],[1800,fr('plat','fromage')],[1800,fr('plat','apero')],[2600,vers('caveau','.b-degustation')]);
      if(n<2)l.push([2200,bas]);
      if(n>2)l.push([1000,f('aller','caisse')],[2800,function(r){$$('.b-caisse [data-plus]',r).slice(0,4).forEach(function(b,i){setTimeout(function(){b.click()},i*380)})}]);
      return l;
    },
    minett:function(n){
      if(n<2)return [[2600,R],[2600,va('.m-page[data-page="brasserie"]',0)],[2600,va('.m-page[data-page="taproom"]',0)]];
      var l=[[3400,function(r){R(r);M(r).o.montrer('bieres',true)}],[2400,f('servir','blonde',true)],[2400,f('servir','stout',true)],[2400,f('servir','ipa',true)],[3200,onglet('brasserie')],[3000,onglet('agenda')],[2600,onglet('taproom')]];
      if(n>2)l.push([1200,onglet('reserver')],[800,clic('[data-ag-jour="2"]')],[900,clic('[data-ag-heure="20:00"]')],[2600,clic('.m-table[data-etat="libre"]')]);
      return l;
    },
    vinyl:function(n){if(n<2)return [[2600,R],[3000,va('.v-page[data-page="bacs"]',0)],[2600,va('.v-page[data-page="atelier"]',0)]];return [[3600,function(r){R(r);M(r).o.montrer('platine',true)}],[1900,f('suivant')],[1900,f('suivant')],[2400,onglet('bacs')],[1200,clic('.v-poch:nth-child(1) .v-carte')],[1200,clic('.v-poch:nth-child(4) .v-carte')],[1600,f('genre','jazz')],[1600,f('genre','tous')],[3000,onglet('concerts')],[3000,onglet('atelier')]]},
    forno:function(n){
      if(n<2)return [[2600,R],[2600,va('.p-carte')],[2600,va('.p-pate')],[2600,va('.p-venir')]];
      var l=[[2600,R],[5200,page('carte')],[5200,f('vedette','diavola',true)]];
      if(n<3)return l.concat([[5200,f('vedette','bianca',true)],[2600,page('pate')],[2600,page('venir')]]);
      return l.concat([[1500,page('composer')],[800,clic('[data-ing-btn="mozza"]')],[800,clic('[data-ing-btn="salami"]')],[800,clic('[data-ing-btn="champi"]')],[1100,clic('[data-ing-btn="roquette"]')],[5600,clic('[data-enfourner]')],[1000,clic('[data-mode-btn="livraison"]','[data-creneau]')],[1200,clic('[data-commander]')],[9000,va('.p-suivi',10)],[2600,page('venir')]]);
    },
    thill:function(n){
      if(n<2)return [[2600,R],[2600,va('.j-creations')],[2600,va('.j-metier')],[2600,va('.j-venir')]];
      if(n<3)return [[2600,R],[2600,page('creations')],[2600,f('creation',2)],[2600,f('creation',0)],[2600,page('metier')],[2600,page('venir')]];
      return [[2600,R],[1700,clic('[data-metal-btn="jaune"]')],[1900,clic('[data-pierre-btn="rubis"]')],[1900,clic('[data-coupe="princesse"]')],[2600,clic('[data-metal-btn="blanc"]','[data-pierre-btn="emeraude"]','[data-coupe="emeraude"]','[data-lum="soir"]')],[2200,clic('[data-pave]')],[2600,function(r){clic('[data-lum="jour"]')(r);var i=$('[data-gravure]',r);i.value='Pour toujours';i.dispatchEvent(new Event('input',{bubbles:true}))}],[2600,page('creations')],[2600,f('creation',2)],[1500,page('venir')],[1100,clic('[data-jour="1"]')],[1000,clic('[data-heure="14:00"]')],[2600,clic('[data-confirmer]')],[2600,page('metier')]];
    }
  };
  SM.visiteReset=function(root,garderPan){
    if(SM.fermerRecu)SM.fermerRecu();
    var e=etats.get(root);if(e){e.i=0;e.t=0}
    if(!garderPan)root.style.setProperty('--pan','0px');
    var id=root.getAttribute('data-mq'),m=SM.mq[id];if(!m)return;
    try{
      if(id==='lenz'){m.choisir(root,'ganache');m.raz();if(niv(root)>1)m.pages.montrer('maison',false)}
      else if(id==='minett'){m.servir('ambree',false);m.raz();m.o.montrer('bieres',false)}
      else if(m.raz)m.raz(root);
    }catch(err){}
  };
  SM.visites=V;
  SM.module('visite',function(){
    if(SM.reduit())return;
    $$('.vt .mq[data-mq]').forEach(function(r){etats.set(r,{i:0,t:0});r.classList.add('en-visite')});
    var avant=performance.now();
    setInterval(function(){
      var n=performance.now(),dt=n-avant;avant=n;
      etats.forEach(function(e,r){
        var g=V[r.getAttribute('data-mq')];if(!g)return;
        if(r.getAttribute('data-actif')!=='true'||!r.closest('.vt-ecran')||!r.closest('.vt.allumee'))return;
        var pas=g(niv(r));if(e.i>=pas.length)e.i=0;e.t+=dt;
        if(e.t>=pas[e.i][0]){e.t=0;e.i=(e.i+1)%pas.length;try{pas[e.i][1](r)}catch(err){}}
      });
    },200);
  });
})();

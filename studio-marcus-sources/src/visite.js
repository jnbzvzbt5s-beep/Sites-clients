/* ---------- Visites automatiques des vitrines : chaque miniature montre plusieurs pages ---------- */
(function(){
  var etats=new Map();
  function k(root){var e=root.closest('.vt-ecran');return e?parseFloat(e.style.getPropertyValue('--k'))||.5:1}
  function hautEcran(root){var e=root.closest('.vt-ecran');return e&&e.style.getPropertyValue('--mq-w')==='390px'?720:800}
  function panMax(root){return Math.max(0,root.offsetHeight-hautEcran(root))}
  function pan(root,px){root.style.setProperty('--pan',Math.round(Math.max(0,Math.min(panMax(root),px)))+'px')}
  function versSection(root,sel,marge){var el=$(sel,root);if(!el)return;var y=(el.getBoundingClientRect().top-root.getBoundingClientRect().top)/k(root);pan(root,y-(marge||24))}
  function onglet(root,id){var m=SM.mq[root.getAttribute('data-mq')];if(m&&m.o)m.o.montrer(id,true)}
  function clic(r,sel){var b=$(sel,r);if(b)b.click()}
  function M(r){return SM.mq[r.getAttribute('data-mq')]}
  var V={
    lenz:[[2400,function(r){SM.visiteReset(r)}],[1700,function(r){M(r).choisir(r,'coque')}],[1700,function(r){M(r).choisir(r,'coeur')}],[1700,function(r){M(r).choisir(r,'praline')}],[2800,function(r){versSection(r,'.l-collection')}],[2600,function(r){versSection(r,'.l-ateliers')}],[2400,function(r){pan(r,1e5)}]],
    becker:[[2600,function(r){SM.visiteReset(r)}],[2000,function(r){versSection(r,'.b-vins')}],[1800,function(r){M(r).plat(r,'judd')}],[1800,function(r){M(r).plat(r,'fromage')}],[1800,function(r){M(r).plat(r,'apero')}],[2600,function(r){versSection(r,'.b-degustation')}],[2200,function(r){pan(r,1e5)}]],
    minett:[[3400,function(r){onglet(r,'bieres')}],[1700,function(r){M(r).servir('blonde',true)}],[1700,function(r){M(r).servir('stout',true)}],[1700,function(r){M(r).servir('ipa',true)}],[3200,function(r){onglet(r,'brasserie')}],[3000,function(r){onglet(r,'agenda')}],[3000,function(r){onglet(r,'taproom')}]],
    vinyl:[[3600,function(r){onglet(r,'platine')}],[1700,function(r){M(r).suivant()}],[1700,function(r){M(r).suivant()}],[2400,function(r){onglet(r,'bacs')}],[1200,function(r){clic(r,'.v-poch:nth-child(1) .v-carte')}],[1200,function(r){clic(r,'.v-poch:nth-child(4) .v-carte')}],[1600,function(r){M(r).genre('jazz')}],[1600,function(r){M(r).genre('tous')}],[3000,function(r){onglet(r,'concerts')}],[3000,function(r){onglet(r,'atelier')}]],
    forno:[[2600,function(r){SM.visiteReset(r)}],[1500,function(r){versSection(r,'.p-atelier')}],[700,function(r){clic(r,'[data-ing-btn="mozza"]')}],[700,function(r){clic(r,'[data-ing-btn="salami"]')}],[700,function(r){clic(r,'[data-ing-btn="champi"]')}],[700,function(r){clic(r,'[data-ing-btn="roquette"]')}],[900,function(r){clic(r,'[data-ing-btn="olives"]')}],[3800,function(r){clic(r,'[data-enfourner]')}],[1400,function(r){clic(r,'[data-creneau]')}],[2400,function(r){clic(r,'[data-commander]')}],[2600,function(r){versSection(r,'.p-carte')}]],
    thill:[[2600,function(r){SM.visiteReset(r)}],[1800,function(r){clic(r,'[data-metal-btn="jaune"]')}],[1800,function(r){clic(r,'[data-pierre-btn="rubis"]')}],[1800,function(r){clic(r,'[data-carat-btn="1"]')}],[1800,function(r){clic(r,'[data-metal-btn="blanc"]');clic(r,'[data-pierre-btn="emeraude"]')}],[1800,function(r){var i=$('[data-gravure]',r);if(i){i.value='Pour toujours';i.dispatchEvent(new Event('input',{bubbles:true}))}}],[2400,function(r){versSection(r,'.j-rdv')}],[1300,function(r){clic(r,'[data-jour="1"]')}],[1200,function(r){clic(r,'[data-heure="14:00"]')}],[2600,function(r){clic(r,'[data-confirmer]')}],[2600,function(r){versSection(r,'.j-creations')}]]
  };
  function emb(r,v){var i=$('input[value="'+v+'"]',r);if(i){i.checked=true;i.dispatchEvent(new Event('change',{bubbles:true}))}}
  SM.visiteReset=function(root,garderPan){
    var e=etats.get(root);if(e){e.i=0;e.t=0}
    if(!garderPan)root.style.setProperty('--pan','0px');
    var id=root.getAttribute('data-mq'),m=SM.mq[id];if(!m)return;
    try{
      if(id==='lenz')m.choisir(root,'ganache');
      if(id==='becker'&&m.raz)m.raz(root);
      if(id==='minett'&&m.servir)m.servir('ambree',false);
      if((id==='vinyl'||id==='forno'||id==='thill')&&m.raz)m.raz();
    }catch(err){}
  };
  SM.module('visite',function(){
    if(SM.reduit())return;
    $$('.vt .mq[data-mq]').forEach(function(r){etats.set(r,{i:0,t:0});r.classList.add('en-visite')});
    var avant=performance.now();
    setInterval(function(){
      var n=performance.now(),dt=n-avant;avant=n;
      etats.forEach(function(e,r){
        var pas=V[r.getAttribute('data-mq')];if(!pas)return;
        if(r.getAttribute('data-actif')!=='true'||!r.closest('.vt-ecran')||!r.closest('.vt.allumee'))return;
        e.t+=dt;
        if(e.t>=pas[e.i][0]){e.t=0;e.i=(e.i+1)%pas.length;try{pas[e.i][1](r)}catch(err){}}
      });
    },200);
  });
})();

/* ---------- La façade des quatre étapes : elle se construit quand on descend ---------- */
SM.module('chantier',function(){
  var c=$('[data-chantier]');if(!c)return;
  var pas=$$('.etape'),etat=0,vif=false,att=false;
  pas.forEach(function(e){e.classList.add('etape--j')});
  SM.nomFacade=function(n){
    n=n||'Votre commerce';var l=$$('[data-ch-nom]',c);
    l.forEach(function(t){t.textContent=n});c.style.setProperty('--ch-t','38px');
    // largeur mesurée : même le nom le plus large tient sur le bandeau
    var w=0;try{w=l[0].getComputedTextLength()}catch(e){}
    if(w>364)c.style.setProperty('--ch-t',Math.floor(38*364/w*10)/10+'px');
  };
  function maj(){
    att=false;var r=c.getBoundingClientRect(),h=innerHeight,v=r.bottom>0&&r.top<h;
    if(v!==vif){vif=v;c.classList.toggle('vif',v)}
    // sur grand écran la façade est à côté ; sur téléphone elle est au-dessus du texte
    var seuil=innerWidth>=900?h*.6:Math.min(h*.84,Math.max(r.bottom,0)+h*.27),n=1;
    pas.forEach(function(p,i){if(p.getBoundingClientRect().top<seuil)n=i+1});
    if(n===etat)return;etat=n;c.setAttribute('data-etat',n);
    pas.forEach(function(p,i){p.classList.toggle('fait',i<n)});
  }
  addEventListener('scroll',function(){if(!att){att=true;requestAnimationFrame(maj)}},{passive:true});
  addEventListener('resize',maj);SM.nomFacade(SM.p.nom);SM.polices&&SM.polices(function(){SM.nomFacade($('[data-ch-nom]',c).textContent)});maj();
});

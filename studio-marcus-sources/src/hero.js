/* ---------- L'ouverture : la rue dessinée ---------- */
SM.module('ouverture',function(){
  var z=$('[data-rue-decor]');if(!z)return;
  var ru=$('.ru-cam',z),noms=$$('[data-rue-nom]',z),noir=$('[data-passage]'),v={x:0,y:0},c={x:0,y:0},elan=false;
  SM.rueNom=function(n){noms.forEach(function(t){SM.nomme(t,n||'Votre nom')})};
  if(SM.p.nom)SM.rueNom(SM.p.nom);
  SM.polices(function(){SM.rueNom(SM.p.nom)});
  /* les fenêtres s'allument de proche en proche autour du doigt */
  $('.hero').addEventListener('click',function(e){
    if(e.target.closest('a,button'))return;
    var f=$$('.fen',z).map(function(w){var r=w.getBoundingClientRect();return [w,Math.hypot(r.left+r.width/2-e.clientX,r.top+r.height/2-e.clientY)]});
    if(SM.reduit()){f.forEach(function(p){p[0].classList.remove('eteinte')});return}
    f.forEach(function(p){p[0].classList.add('eteinte')});f.forEach(function(p){setTimeout(function(){p[0].classList.remove('eteinte')},250+p[1]*1.5)});
  });
  if(SM.reduit())return;
  /* on avance d'un pas en faisant défiler ; à la souris, la rue suit un peu le regard. Seul le calque de la rue bouge. */
  var tic=0,k=0,fin=matchMedia('(hover:hover) and (pointer:fine)').matches;
  function camera(){ru.style.transform=(fin?'translate('+(-v.x*14).toFixed(1)+'px,'+(-v.y*6).toFixed(1)+'px) ':'')+'scale('+(1+(fin?.03:0)+k*.16).toFixed(4)+')'}
  addEventListener('scroll',function(){if(tic||elan)return;tic=requestAnimationFrame(function(){tic=0;var n=Math.min(1.6,(window.pageYOffset||0)/(innerHeight||800));if(n!==k){k=n;camera()}})},{passive:true});
  if(fin){
    camera();
    var b=SM.boucle(null,z,function(t,dt){SM.vers(v,'x',c.x,dt,3);SM.vers(v,'y',c.y,dt,3);if(!elan)camera()});
    addEventListener('pointermove',function(e){if(e.pointerType!=='mouse'||(window.pageYOffset||0)>innerHeight)return;c.x=e.clientX/innerWidth*2-1;c.y=e.clientY/innerHeight*2-1;b.animer(1200)},{passive:true});
  }
  /* « Entrer dans la rue » : on avance entre les vitrines, puis la vraie rue s'ouvre */
  var a=$('[data-bouton-principal]');
  if(a&&noir)a.addEventListener('click',function(e){
    if(elan||SM.reduit()||e.ctrlKey||e.metaKey)return;e.preventDefault();elan=true;z.classList.add('elan');
    setTimeout(function(){noir.classList.add('on')},620);
    setTimeout(function(){var r=$('#rue'),s=H.style.scrollBehavior;H.style.scrollBehavior='auto';r.scrollIntoView({block:'start'});H.style.scrollBehavior=s;var h=$('#rue-titre');h.setAttribute('tabindex','-1');h.focus({preventScroll:true});noir.classList.remove('on');setTimeout(function(){z.classList.remove('elan');elan=false},500)},1120);
  });
});

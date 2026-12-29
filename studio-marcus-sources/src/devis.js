/* ---------- Devis en dix secondes ---------- */
SM.module('devis',function(){
  var z=$('[data-devis]');if(!z)return;
  var F=[null,{nom:'Vitrine',prix:{{P1}},delai:'En ligne en 7 jours, maquette gratuite sous 48 h.',ex:['lenz','Chocolaterie Lenz']},
    {nom:'Vitrine Pro',prix:{{P2}},delai:'En ligne en 10 jours, maquette gratuite sous 48 h.',ex:['minett','Brasserie Minett']},
    {nom:'Sur-mesure',prix:{{P3}},delai:'En ligne en 14 jours, maquette gratuite sous 48 h.',ex:['forno','Forno Nero']}];
  var prixE=$('[data-devis-prix]'),nomE=$('[data-devis-formule]'),amp=$('[data-devis-amp]'),del=$('[data-devis-delai]'),ex=$('[data-devis-ex]'),mail=$('[data-devis-mail]'),mt=$('[data-devis-maint]');
  var affiche={{P1}},anim=null;
  function compte(cible){
    if(SM.reduit()){prixE.textContent=SM.euros(cible);affiche=cible;return}
    var de=affiche,t0=null;cancelAnimationFrame(anim);
    (function pas(t){if(t0===null)t0=t;var k=Math.min(1,(t-t0)/600),v=Math.round(de+(cible-de)*(1-Math.pow(1-k,3)));prixE.textContent=SM.euros(v);affiche=v;if(k<1)anim=requestAnimationFrame(pas)})(performance.now());
    prixE.classList.remove('saute');void prixE.offsetWidth;prixE.classList.add('saute');
  }
  function maj(){
    var choix=$$('.besoin[aria-pressed="true"]',z),niv=1;
    choix.forEach(function(b){niv=Math.max(niv,+b.getAttribute('data-niv'))});
    var f=F[niv],maint=!!$('[data-besoin="maintenance"][aria-pressed="true"]',z);
    nomE.textContent=f.nom;
    if(affiche!==f.prix)compte(f.prix);
    mt.textContent=maint?SM.fr('+ 19 € par mois'):'';
    del.textContent=SM.fr(f.delai);
    $$('i',amp).forEach(function(i,k){i.classList.toggle('on',k<niv)});amp.setAttribute('aria-label','Niveau '+niv+' sur 3');
    ex.textContent=f.ex[1];ex.setAttribute('href','#voir-'+f.ex[0]);ex.setAttribute('data-ouvrir',f.ex[0]);
    var liste=choix.map(function(b){return '- '+$('b',b).textContent}).join('\r\n');
    var corps="Bonjour Marcus,\r\n\r\nvoici ce dont mon commerce a besoin :\r\n"+(liste||'- Une page complète')+"\r\n\r\nFormule proposée : "+f.nom+", "+f.prix+" €"+(maint?", avec la maintenance à 19 € par mois":'')+".\r\n\r\nMon commerce : \r\nMa ville : ";
    mail.setAttribute('href','mailto:studio.marcus.web@gmail.com?subject='+encodeURIComponent(SM.fr('Mon devis : '+f.nom))+'&body='+encodeURIComponent(SM.fr(corps)));
  }
  z.addEventListener('click',function(e){
    var b=e.target.closest('.besoin');if(!b)return;
    var on=b.getAttribute('aria-pressed')!=='true';b.setAttribute('aria-pressed',on?'true':'false');
    if(on&&b.getAttribute('data-besoin')==='langues4'){var d=$('[data-besoin="langues2"]',z);d.setAttribute('aria-pressed','false')}
    if(on&&b.getAttribute('data-besoin')==='langues2'){var q=$('[data-besoin="langues4"]',z);q.setAttribute('aria-pressed','false')}
    maj();
  });
  maj();
});

/* ---------- Vitrines inclinées au survol, fenêtres qu'on allume ---------- */
SM.module('relief',function(){
  if(SM.fin()&&!SM.reduit()){
    $$('.vt .vt-cadre').forEach(function(c){
      c.addEventListener('pointermove',function(e){if(e.pointerType!=='mouse')return;var r=c.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;c.style.setProperty('--ty',(x*7).toFixed(2)+'deg');c.style.setProperty('--tx',(-y*5).toFixed(2)+'deg')},{passive:true});
      c.addEventListener('pointerleave',function(){c.style.setProperty('--ty','0deg');c.style.setProperty('--tx','0deg')});
    });
  }
  $$('.rue-silhouette .fen').forEach(function(f){f.addEventListener('click',function(){f.classList.toggle('eteinte')})});
});

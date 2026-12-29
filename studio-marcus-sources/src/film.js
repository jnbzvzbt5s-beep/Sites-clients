/* ---------- La visite en une minute : une boutique monte de {{P1}} à {{P3}} € sous les yeux du commerçant ---------- */
SM.module('film',function(){
  var c=$('[data-calque]'),cadre=$('[data-calque-cadre]',c),scene=$('[data-scene]',c),jeton=0,bo=null,doigt=null,txt=null,pas=0,TOTAL=10;
  function el(t,cl,tx,pere){var e=D.createElement(t);e.className=cl;if(tx)e.textContent=SM.fr(tx);if(pere)pere.appendChild(e);return e}
  function ote(){[bo,doigt].forEach(function(e){if(e&&e.parentNode)e.parentNode.removeChild(e)});bo=doigt=null;c.classList.remove('en-film')}
  function stop(){if(!SM.enFilm&&!bo)return;jeton++;SM.enFilm=false;ote()}
  function dort(j,ms){return new Promise(function(ok,non){setTimeout(function(){j===jeton&&SM.calqueMq&&!c.hidden?ok():non(0)},ms)})}
  async function dire(j,t,ms){txt.textContent=SM.fr(t);txt.classList.remove('dit');void txt.offsetWidth;txt.classList.add('dit');bo.style.setProperty('--p',++pas/TOTAL);await dort(j,ms||0)}
  /* le doigt va jusqu'au bouton, appuie, et attend */
  async function touche(j,s,apres){
    var e=typeof s==='string'?$(s,SM.calqueMq)||$(s,c):s;if(!e)return;
    var r=e.getBoundingClientRect(),z=cadre.getBoundingClientRect(),bas=cadre.contains(e)&&(r.top>z.bottom-190||r.bottom<z.top+4);
    if(bas||r.left<0||r.right>innerWidth){e.scrollIntoView({behavior:SM.reduit()?'auto':'smooth',block:bas?'center':'nearest',inline:'center'});await dort(j,750);r=e.getBoundingClientRect()}
    doigt.style.transform='translate('+(r.left+r.width/2)+'px,'+(r.top+r.height/2)+'px)';doigt.classList.add('la');await dort(j,600);
    doigt.classList.remove('appuie');void doigt.offsetWidth;doigt.classList.add('appuie');await dort(j,160);e.click();await dort(j,apres||450);
  }
  async function monte(j,n,t){
    await dire(j,t,900);await touche(j,$('[data-vers="'+n+'"]',c),300);doigt.classList.remove('la');
    for(var i=0;i<60&&(SM.niv('lenz')<n||H.classList.contains('niv-passe'));i++)await dort(j,150);
    await dort(j,1100);
  }
  async function jouer(){
    stop();var j=++jeton,i;pas=0;SM.enFilm=true;
    if(SM.calqueMq)SM.fermer();
    SM.poserNiveau('lenz',1);SM.ouvrir('lenz',$('[data-film]'));
    for(i=0;i<50&&!SM.calqueMq;i++)await new Promise(function(ok){setTimeout(ok,80)});
    if(j!==jeton||!SM.calqueMq)return stop();
    c.classList.add('en-film');doigt=el('span','film-doigt','',c);doigt.setAttribute('aria-hidden','true');
    bo=el('div','film','',scene);txt=el('p','film-txt','',bo);txt.setAttribute('role','status');
    var b=el('button','film-stop','Arrêter',bo);b.type='button';b.addEventListener('click',stop);
    try{
      await dire(j,"Une chocolaterie, en Vitrine à {{P1}} €. Une page où tout est à sa place.",3300);
      await dire(j,"Le visiteur touche le bonbon, et le bonbon s'ouvre.",300);await touche(j,'[data-couche-btn="coeur"]',1100);await touche(j,'[data-couche-btn="praline"]',1200);
      await monte(j,2,"La boutique grandit : on passe en Vitrine Pro, à {{P2}} €.");
      await dire(j,"Cinq pages. Chaque bonbon a la sienne, et tourne sous le doigt.",300);await touche(j,'[data-pg-btn="collection"]',900);await touche(j,'[data-bb="4"]',1300);await touche(j,'[data-bb="9"]',1500);
      await dire(j,"Les avis et les chiffres de la maison rassurent le client.",200);await touche(j,'[data-pg-btn="avis"]',2300);
      await monte(j,3,"Dernière marche : le Sur-mesure, à {{P3}} €.");
      await dire(j,"Le client remplit son coffret, case par case.",200);await touche(j,'[data-pg-btn="coffret"]',900);
      for(i=0;i<3;i++)await touche(j,'[data-pal="'+[0,5,8][i]+'"]',60);
      await touche(j,'[data-cof-surprise]',800);
      await dire(j,"Un ruban, un jour, une heure.",100);await touche(j,'[data-ruban-btn="framboise"]',500);await touche(j,'.l-coffret [data-ag-jour="2"]',300);await touche(j,'.l-coffret [data-ag-heure]:not([disabled])',400);
      await dire(j,"La commande part. Le chocolatier n'a pas décroché le téléphone.",100);await touche(j,'[data-cof-ok]',1500);
      doigt.classList.remove('la');await dire(j,"Elle arrive sur son écran, complète. Une réponse, et c'est réglé.",2900);
      if($('.recu-rep',c))await touche(j,'.recu-rep',3400);
      doigt.classList.remove('la');SM.fermerRecu();SM.enFilm=false;
      bo.textContent='';bo.className='film film--fin';el('p','film-txt','La même boutique, trois formules. Et la vôtre ?',bo);
      var z=el('div','film-actions','',bo),a=el('button','btn btn--plein','Mettre mon nom sur une vitrine',z),k=el('button','btn btn--trait','Rester dans la boutique',z);a.type=k.type='button';
      a.addEventListener('click',function(){stop();SM.fermer();var v=$('#vitrine'),n=$('#vitrine input');v.scrollIntoView({behavior:SM.reduit()?'auto':'smooth'});if(n)n.focus({preventScroll:true})});
      k.addEventListener('click',stop);a.focus({preventScroll:true});
    }catch(e){if(e&&window.console)console.warn(e);if(j===jeton)stop()}
  }
  SM.jouerFilm=jouer;
  /* un vrai geste reprend la main */
  c.addEventListener('pointerdown',function(e){if(e.isTrusted&&(SM.enFilm||bo)&&!e.target.closest('.film,.recu'))stop()},true);
  D.addEventListener('keydown',function(e){if(e.key==='Escape')stop()},true);
  $$('[data-film]').forEach(function(b){b.addEventListener('click',jouer)});
  if(SM.p.film)setTimeout(jouer,SM.reduit()?300:2600);
});

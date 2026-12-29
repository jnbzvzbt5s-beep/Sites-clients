/* ---------- M2 : Cave Becker ---------- */
SM.mq.becker={
  ACC:{judd:[['pinotgris'],"Le Pinot gris, rond et légèrement fumé, répond au collet de porc et aux fèves."],
    poisson:[['riesling','rivaner'],"Le Riesling Grand Premier Cru, ou le Rivaner pour un déjeuner en terrasse."],
    fromage:[['pinotnoir'],"Le Pinot noir : ses tanins souples tiennent tête aux fromages affinés."],
    quetsche:[['cremant'],"Le Crémant : ses bulles fines allègent la tarte, et c'est une fête."],
    apero:[['cremant','rivaner'],"Le Crémant pour trinquer, le Rivaner pour la deuxième tournée."]},
  init:function(root){
    var self=this;
    root.addEventListener('click',function(e){var b=e.target.closest('button[data-plat]');if(b&&root.contains(b))self.plat(root,b.getAttribute('data-plat'))});
    // parallaxe : suit le défilement du conteneur qui porte la maquette
    var plans=$$('.b-plan',root),soleil=$('.b-soleil',root),hero=$('.b-hero',root),att=false,sc=null;
    function maj(){att=false;var r=hero.getBoundingClientRect(),c=sc?sc.getBoundingClientRect():{top:0};var y=Math.max(0,c.top-r.top);
      plans.forEach(function(p,i){p.style.setProperty('--py',(y*(.08+i*.1)).toFixed(1)+'px')});soleil.style.setProperty('--py-s',(y*.45).toFixed(1)+'px')}
    function brancher(){var n=root.parentElement&&root.parentElement.closest('.calque-cadre,.telephone-ecran');if(n===sc)return;if(sc)sc.removeEventListener('scroll',onScroll);sc=n;if(sc)sc.addEventListener('scroll',onScroll,{passive:true});maj()}
    function onScroll(){if(!att){att=true;requestAnimationFrame(maj)}}
    this.brancher=brancher;
  },
  plat:function(root,p){
    var a=this.ACC[p];if(!a)return;
    root.setAttribute('data-plat',p);
    $$('[data-plat]',root).forEach(function(b){if(b.tagName==='BUTTON')b.setAttribute('aria-pressed',b.getAttribute('data-plat')===p?'true':'false')});
    $$('.b-bout',root).forEach(function(b){b.classList.toggle('accord',a[0].indexOf(b.getAttribute('data-vin'))>-1)});
    $('[data-accord-txt]',root).textContent=SM.fr(a[1]);
  },
  raz:function(root){root.removeAttribute('data-plat');$$('[data-plat]',root).forEach(function(b){if(b.tagName==='BUTTON')b.setAttribute('aria-pressed','false')});$$('.b-bout',root).forEach(function(b){b.classList.remove('accord')});$('[data-accord-txt]',root).textContent=SM.fr("Chaque vin a son plat. Essayez.")},
  rejouer:function(root){if(this.brancher)this.brancher()}
};

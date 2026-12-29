/* l'icône d'onglet est la même image que l'icône d'écran d'accueil, écrite une seule fois dans la page */
(function(){var a=$('link[rel="apple-touch-icon"]'),i=D.createElement('link');if(a){i.rel='icon';i.type='image/png';i.href=a.href;D.head.appendChild(i)}})();
/* ---------- Démarrage : chaque module dans son try/catch ---------- */
/* par tranches : entre deux, la page s'affiche et répond au doigt */
SM.rang=0;
(function suite(){
  var t=performance.now(),m;
  while((m=SM.mods[SM.rang])&&performance.now()-t<9){SM.rang++;try{m[1]()}catch(e){if(window.console)console.warn('Module '+m[0]+' :',e)}}
  if(m)setTimeout(suite);else{SM.pret=true;D.documentElement.classList.add('pret')}
})();
})();

/* ---------- L'autre côté du comptoir : quand un client commande, on montre ce que reçoit le commerçant ---------- */
/* SM.recu(boutique, {t:titre de l'e-mail, l:[[libellé, valeur]…], total, r:réponse toute prête}) */
SM.module('recu',function(){
  var c=$('[data-calque]'),scene=$('[data-scene]',c),z=null,min=[],frappe=0;
  var CHEZ={lenz:['chez le chocolatier','#3A1D12','#E7C36A','L'],becker:['chez le vigneron','#4A2039','#F0A45C','B'],minett:['à la brasserie','#5A2413','#E8A32C','M'],vinyl:['chez le disquaire','#4A1530','#FFD23F','V'],forno:['à la pizzeria','#5C1D10','#FF9A57','F'],thill:['chez le joaillier','#4A1622','#D9B25C','T']};
  function el(n,cl,t,p){var e=D.createElement(n);if(cl)e.className=cl;if(t)e.textContent=SM.fr(t);if(p)p.appendChild(e);return e}
  function dans(ms,f){if(SM.reduit())f();else min.push(setTimeout(f,ms))}
  function fermer(){
    min.forEach(clearTimeout);min=[];clearInterval(frappe);
    if(!z)return;var e=z;z=null;e.classList.remove('la');e.inert=true;setTimeout(function(){if(e.parentNode)e.parentNode.removeChild(e)},SM.reduit()?0:380);
  }
  function monter(id,o){
    var q=CHEZ[id],nom=SM.p.nom&&SM.p.vitrine===id?SM.p.nom:SM.NOMS[id];
    z=el('section','recu');z.setAttribute('aria-label','Ce que reçoit le commerçant');z.style.setProperty('--rf',q[1]);z.style.setProperty('--ra',q[2]);
    var t=el('div','recu-tel','',z),e=el('div','recu-ecran','',t);
    el('p','recu-heure',new Intl.DateTimeFormat('fr-FR',{hour:'2-digit',minute:'2-digit',timeZone:'Europe/Luxembourg'}).format(new Date()),e);
    var n=el('div','recu-notif','',e),ic=el('i','',nom.charAt(0).toUpperCase(),n),nt=el('p','','',n);ic.setAttribute('aria-hidden','true');el('b','',o.t,nt);el('span','',nom+(o.total?', '+o.total:''),nt);
    var m=el('div','recu-mail','',e);el('p','recu-a','À : '+nom,m);el('h3','',o.t,m);
    var dl=el('dl','','',m);o.l.forEach(function(x){if(!x[1])return;var d=el('div','','',dl);el('dt','',x[0],d);el('dd','',x[1],d)});
    if(o.total){var d=el('div','recu-total','',dl);el('dt','','Total',d);el('dd','',o.total,d)}
    var b=el('button','recu-rep','Répondre',m);b.type='button';
    b.addEventListener('click',function(){
      var p=el('p','recu-bulle','',m),r=SM.fr(o.r),i=0;m.replaceChild(p,b);
      function envoye(){el('p','recu-parti','Envoyé au client',m).setAttribute('role','status');m.scrollTop=9999}
      if(SM.reduit()){p.textContent=r;envoye();return}
      frappe=setInterval(function(){i+=2;p.textContent=r.slice(0,i);m.scrollTop=9999;if(i>=r.length){clearInterval(frappe);dans(260,envoye)}},24);
    });
    var x=el('div','recu-txt','',z);el('h3','recu-titre','Au même moment, '+q[0].replace(/ /g,' ')+'.',x);
    el('p','','Voilà ce que vous recevriez : tout est écrit, vous répondez d\'un doigt.',x);el('p','recu-vrai','Démonstration : aucun e-mail ne part.',x);
    var f=el('button','btn btn--trait','Revenir à la boutique',x);f.type='button';f.addEventListener('click',fermer);
    scene.appendChild(z);void z.offsetWidth;z.classList.add('la');
    dans(620,function(){if(z)z.classList.add('sonne')});dans(2000,function(){if(z)z.classList.add('ouvert')});
  }
  SM.fermerRecu=fermer;
  SM.recu=function(id,o){
    var mq=SM.calqueMq;if(!mq||c.hidden||mq.getAttribute('data-mq')!==id)return;
    fermer();min.push(setTimeout(function(){if(SM.calqueMq===mq&&!c.hidden)monter(id,o)},1500));
  };
  D.addEventListener('keydown',function(e){if(e.key==='Escape'&&z&&!SM.enFilm){e.preventDefault();e.stopImmediatePropagation();fermer()}},true);
});

/* ---------- Pages d'une boutique qui n'en avait qu'une : dès la Vitrine Pro, chaque section devient une page ---------- */
SM.pages=function(root,o){
  var cour=o.defaut,min;
  function appliquer(){
    var multi=(+root.getAttribute('data-niv')||1)>1;
    $$('[data-pg]',root).forEach(function(s){
      var on=!multi||s.getAttribute('data-pg').split(' ').indexOf(cour)>-1;
      s.classList.toggle('hors',!on);s.classList.remove('pg-vu');if(on&&multi){if(SM.pret)void s.offsetWidth;s.classList.add('pg-vu')}
    });
    $$('[data-pg-btn]',root).forEach(function(b){b.setAttribute('aria-selected',b.getAttribute('data-pg-btn')===cour?'true':'false')});
    // sur téléphone, l'onglet ouvert reste visible dans la barre qui défile
    var on=$('[data-pg-btn="'+cour+'"]',root),ba=on&&on.parentNode;
    if(ba&&ba.scrollWidth>ba.clientWidth+2)ba.scrollLeft=on.offsetLeft-ba.offsetLeft-(ba.clientWidth-on.offsetWidth)/2;
    root.setAttribute('data-page-vue',multi?cour:'tout');
    if(o.surPage)o.surPage(cour,multi);
  }
  function montrer(id,anim){
    cour=id;clearTimeout(min);if(anim)root.classList.remove('net');
    var v=o.volet&&$(o.volet,root),sc=root.parentElement&&root.parentElement.closest('.calque-cadre,.telephone-ecran');
    function bascule(){appliquer();if(sc&&sc.scrollTop>0)sc.scrollTop=0}
    if(anim&&v&&!SM.reduit()){v.classList.remove('balaye');void v.offsetWidth;v.classList.add('balaye');min=setTimeout(bascule,o.mi||260)}else bascule();
  }
  root.addEventListener('click',function(e){var b=e.target.closest('[data-pg-btn]');if(b&&root.contains(b)&&b.getAttribute('data-pg-btn')!==cour)montrer(b.getAttribute('data-pg-btn'),true)});
  return {montrer:montrer,appliquer:appliquer,courante:function(){return cour}};
};

/* ---------- Dates du Luxembourg et agenda de réservation ---------- */
/* jours fériés fixes du Luxembourg */
var FERIES=['1-1','5-1','5-9','6-23','8-15','11-1','12-25','12-26'];
SM.aujourdhui=function(){
  var b=new Date();
  try{var p={};new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Luxembourg',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(b).forEach(function(x){p[x.type]=x.value});b=new Date(Date.UTC(+p.year,+p.month-1,+p.day,12))}catch(e){b=new Date(Date.UTC(b.getFullYear(),b.getMonth(),b.getDate(),12))}
  return b;
};
SM.ferie=function(d){return FERIES.indexOf((d.getUTCMonth()+1)+'-'+d.getUTCDate())>-1};
SM.jours=function(ouverts,nb){
  var b=SM.aujourdhui(),l=[];
  for(var i=1;l.length<nb&&i<40;i++){var d=new Date(b.getTime()+i*864e5);if(ouverts.indexOf(d.getUTCDay())>-1&&!SM.ferie(d))l.push(d)}
  return l;
};
SM.compte=function(l){var n={},o=[];l.forEach(function(x){if(!n[x]){n[x]=0;o.push(x)}n[x]++});return o.map(function(x){return (n[x]>1?n[x]+'\u00a0':'')+x}).join(', ')};
SM.dateLongue=function(d){return new Intl.DateTimeFormat('fr-FR',{weekday:'long',timeZone:'UTC'}).format(d)+' '+(d.getUTCDate()===1?'1er':d.getUTCDate())+' '+new Intl.DateTimeFormat('fr-FR',{month:'long',timeZone:'UTC'}).format(d)};
SM.heureFr=function(h){var a=h.split(':');return +a[0]+'\u00a0h'+(a[1]!=='00'?'\u00a0'+a[1]:'')};
/* z : conteneur ; o : {ouverts, nb, heures, complets(i,h), change} */
SM.agenda=function(z,o){
  var a={jour:null,heure:null,dates:SM.jours(o.ouverts,o.nb||7)};
  var fj=new Intl.DateTimeFormat('fr-FR',{weekday:'short',timeZone:'UTC'}),fm=new Intl.DateTimeFormat('fr-FR',{month:'short',timeZone:'UTC'});
  z.textContent='';z.classList.add('ag');
  function groupe(lib,cl){var p=D.createElement('p');p.className='ag-lib';p.textContent=lib;var g=D.createElement('div');g.className=cl;g.setAttribute('role','group');g.setAttribute('aria-label',lib);z.appendChild(p);z.appendChild(g);return g}
  var gj=groupe(o.libJour||'Jour','ag-jours'),gh=groupe(o.libHeure||'Heure','ag-heures');
  a.dates.forEach(function(d,i){
    var b=D.createElement('button');b.type='button';b.setAttribute('data-ag-jour',i);b.setAttribute('aria-label',SM.dateLongue(d));
    [['small',fj.format(d).replace('.','')],['b',String(d.getUTCDate())],['small',fm.format(d).replace('.','')]].forEach(function(x){var e=D.createElement(x[0]);e.textContent=x[1];b.appendChild(e)});gj.appendChild(b)});
  o.heures.forEach(function(h){var b=D.createElement('button');b.type='button';b.setAttribute('data-ag-heure',h);b.textContent=SM.heureFr(h);gh.appendChild(b)});
  a.maj=function(){
    $$('button',gj).forEach(function(b,i){b.setAttribute('aria-pressed',a.jour===i?'true':'false')});
    $$('button',gh).forEach(function(b){var h=b.getAttribute('data-ag-heure'),c=a.jour!==null&&(o.complets||function(i,h){return (i*7+parseInt(h,10)*3)%6===0})(a.jour,h);b.disabled=c;if(c&&a.heure===h)a.heure=null;b.setAttribute('aria-pressed',a.heure===h?'true':'false')});
  };
  z.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;if(b.hasAttribute('data-ag-jour'))a.jour=+b.getAttribute('data-ag-jour');else if(b.hasAttribute('data-ag-heure'))a.heure=b.getAttribute('data-ag-heure');a.maj();if(o.change)o.change(a)});
  a.pret=function(){return a.jour!==null&&!!a.heure};
  a.manque=function(){return a.jour===null&&!a.heure?"le jour et l'heure":a.jour===null?'le jour':"l'heure"};
  a.texte=function(){return SM.dateLongue(a.dates[a.jour])+' à '+SM.heureFr(a.heure)};
  a.raz=function(){a.jour=a.heure=null;a.maj()};
  a.maj();return a;
};
SM.presse=function(l,test){l.forEach(function(x){x.setAttribute('aria-pressed',test(x)?'true':'false')})};
SM.tressaille=function(e){if(!e||SM.reduit())return;e.classList.remove('tressaut');void e.offsetWidth;e.classList.add('tressaut')};

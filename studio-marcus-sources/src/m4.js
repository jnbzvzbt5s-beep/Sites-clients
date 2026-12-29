/* ---------- M4 : Vinyl Galerie ---------- */
SM.mq.vinyl={
  PISTES:[['Moselle Blues','Trio Kaiser, 1972','#FF4F8B'],['Minuit à Esch','Les Ondes Rouges, 1984','#FF6B2C'],["Saudade d'hiver",'Nadia Ferreira, 1979','#FFD23F'],['Hochofen','Kraftfeld, 1981','#3DDC97']],
  init:function(root){
    var self=this;this.root=root;this.n=0;
    this.o=SM.onglets(root,{volet:'.v-volet',mi:300});
    var bras=$('.v-bras',root);
    if(bras)bras.addEventListener('animationend',function(){bras.style.animation='none'});
    root.addEventListener('click',function(e){
      var t=e.target.closest('button');if(!t||!root.contains(t))return;
      if(t.hasAttribute('data-lecture')){self.lecture(root.getAttribute('data-joue')!=='oui');return}
      if(t.hasAttribute('data-suivant')){self.suivant();return}
      if(t.hasAttribute('data-genre')){self.genre(t.getAttribute('data-genre'));return}
      if(t.classList.contains('v-carte')){t.setAttribute('aria-pressed',t.getAttribute('aria-pressed')==='true'?'false':'true');return}
    });
  },
  lecture:function(on){
    var r=this.root;r.setAttribute('data-joue',on?'oui':'non');
    var b=$('[data-lecture]',r);b.textContent=on?'Pause':'Lecture';b.setAttribute('aria-pressed',on?'true':'false');
  },
  suivant:function(){
    var r=this.root;this.n=(this.n+1)%this.PISTES.length;var p=this.PISTES[this.n];
    $('[data-titre]',r).textContent=SM.fr(p[0]);$('[data-artiste]',r).textContent=p[1];r.style.setProperty('--lab',p[2]);
    if(r.getAttribute('data-joue')!=='oui')this.lecture(true);
  },
  genre:function(g){
    var r=this.root;
    $$('[data-genre]',r).forEach(function(b){b.setAttribute('aria-pressed',b.getAttribute('data-genre')===g?'true':'false')});
    $$('.v-poch',r).forEach(function(li){var ok=g==='tous'||li.getAttribute('data-g')===g;li.classList.toggle('cache',!ok);li.classList.remove('filtre');if(ok){void li.offsetWidth;li.classList.add('filtre')}});
  },
  raz:function(){var r=this.root;if(!r)return;this.n=0;var p=this.PISTES[0];$('[data-titre]',r).textContent=p[0];$('[data-artiste]',r).textContent=p[1];r.style.setProperty('--lab',p[2]);this.lecture(true);this.genre('tous');$$('.v-carte',r).forEach(function(c){c.setAttribute('aria-pressed','false')})},
  rejouer:function(root){if(this.o)this.o.montrer('platine',false);var b=$('.v-bras',root);if(b)b.style.animation=''}
};

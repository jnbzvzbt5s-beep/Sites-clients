/* ---------- M1 : Chocolaterie Lenz ---------- */
SM.mq.lenz={
  TXT:{coque:"Une coque fine de noir 70 % du Pérou, tempérée à la main sur le marbre pour ce craquant net sous la dent.",
    ganache:"Une ganache montée à la vanille de Tahiti, coulée la veille et laissée au repos douze heures.",
    coeur:"Un cœur de framboise acidulée, cuite à basse température pour garder le goût du fruit frais.",
    praline:"Un praliné à la noisette du Piémont, caramélisé à l'atelier, avec des éclats de crêpe dentelle.",
    sable:"Un sablé breton au beurre salé, cuit chaque matin, qui donne au bonbon sa base croquante."},
  init:function(root){
    var self=this;
    root.addEventListener('click',function(e){var b=e.target.closest('[data-couche-btn]');if(b&&root.contains(b))self.choisir(root,b.getAttribute('data-couche-btn'))});
  },
  choisir:function(root,c){
    root.setAttribute('data-couche',c);
    $$('[data-couche-btn]',root).forEach(function(b){b.setAttribute('aria-pressed',b.getAttribute('data-couche-btn')===c?'true':'false')});
    var t=$('[data-couche-txt]',root);if(t)t.textContent=SM.fr(this.TXT[c]);
  },
  rejouer:function(){}
};

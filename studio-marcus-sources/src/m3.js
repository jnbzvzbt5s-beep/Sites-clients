/* ---------- M3 : Brasserie Minett ---------- */
SM.mq.minett={
  B:{blonde:{ibu:18,abv:'5,2',ebc:8,note:"Céréale fraîche, miel d'acacia, une finale sèche qui appelle la deuxième gorgée."},
    ambree:{ibu:28,abv:'6,1',ebc:32,note:"Malt caramel, écorce d'orange, une rondeur de pain grillé."},
    ipa:{ibu:62,abv:'6,8',ebc:16,note:"Pamplemousse, résine de pin, une amertume franche qui tient la route."},
    stout:{ibu:40,abv:'7,4',ebc:90,note:"Café torréfié, cacao amer, une mousse beige épaisse comme une crème."}},
  init:function(root){
    var self=this;this.root=root;
    this.o=SM.onglets(root,{volet:'.m-volet',mi:300,surPage:function(id){if(id==='brasserie')self.compteurs(root)}});
    root.addEventListener('click',function(e){var b=e.target.closest('[data-biere-btn]');if(b&&root.contains(b))self.servir(b.getAttribute('data-biere-btn'),true)});
    this.servir(root.getAttribute('data-biere')||'ambree',false);
  },
  servir:function(k,anim){
    var r=this.root,b=this.B[k];if(!b)return;
    r.setAttribute('data-biere',k);
    $$('[data-biere-btn]',r).forEach(function(x){x.setAttribute('aria-pressed',x.getAttribute('data-biere-btn')===k?'true':'false')});
    var j={ibu:b.ibu/70,abv:parseFloat(b.abv.replace(',','.'))/9,ebc:b.ebc/100};
    $$('[data-j]',r).forEach(function(x){x.style.setProperty('--v',Math.min(1,j[x.getAttribute('data-j')]).toFixed(2))});
    $('[data-v="ibu"]',r).textContent=b.ibu;$('[data-v="abv"]',r).textContent=b.abv;$('[data-v="ebc"]',r).textContent=b.ebc;
    $('[data-note]',r).textContent=SM.fr(b.note);
    var l=$('.m-liquide',r);if(anim&&l&&!SM.reduit()){l.classList.remove('verse');void l.getBoundingClientRect();l.classList.add('verse')}
  },
  compteurs:function(root){setTimeout(function(){$$('[data-compte]',root).forEach(function(e){var c=+e.getAttribute('data-compte');if(c>999){var t0=null;if(SM.reduit()){e.textContent=SM.num(c);return}(function pas(t){if(t0===null)t0=t;var k=Math.min(1,(t-t0)/1500);e.textContent=SM.num(Math.round(c*(1-Math.pow(1-k,3))));if(k<1)requestAnimationFrame(pas)})(performance.now())}else SM.compter(e,c,1300)})},300)},
  rejouer:function(root){if(this.o)this.o.montrer('bieres',false);var l=$('.m-liquide',root);if(l&&!SM.reduit()){l.classList.remove('verse');void l.getBoundingClientRect();l.classList.add('verse')}}
};

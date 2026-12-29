/* ---------- La vallée : l'heure et la saison donnent chaque teinte du dessin ---------- */
SM.vallee=(function(){
  /* par heure (aube, midi, soir, nuit) : ciel en quatre bandes, soleil, lumière, brume du lointain, force de la brume, nuages, murs, fenêtres */
  var H=[
    {c:['#6B3A5C','#C46A78','#F2A98C','#FFE0B0'],so:'#FFD9A0',d:'#FFF3D4',lu:[1.02,.84,.80],ha:'#EDB09C',k:.30,n:['#E89A92','#FFC9A6'],fe:'#FFC868',ec:.8,om:.20},
    {c:['#7DB8A6','#A9D3B8','#DCE8C6','#FBF0CE'],so:'#FFF6CF',d:'#FFFDF0',lu:[1.10,1.06,.88],ha:'#D2DDB8',k:.30,n:['#FFFFFF','#FFF9EA'],fe:'#6B4A3E',ec:.35,om:0},
    {c:['#4A1C40','#A63A4C','#F07C48','#FFD07A'],so:'#FFB45A',d:'#FFF0B4',lu:[1.06,.74,.56],ha:'#E0785A',k:.26,n:['#D85A50','#FFA860'],fe:'#FFD880',ec:1,om:.14},
    {c:['#120A18','#24122C','#43203C','#6B3444'],so:'#F2C99A',d:'#FFE9C4',lu:[.44,.33,.38],ha:'#4A2840',k:.34,n:['#3A1C34','#532A42'],fe:'#FFC04E',ec:.30,om:.5}];
  /* par saison : vigne, vigne au soleil, sol, arbres (deux tons), chemin, neige */
  var S={printemps:['#6F9436','#B4CE5E','#A88458','#E99AAA','#FFD0D0','#E6CFA0',0],ete:['#3F6B26','#8FB53C','#97733F','#33592A','#5E8A38','#E3C48E',0],automne:['#C0501E','#F2A02E','#8E5E36','#A83E1E','#E8862A','#DDB880',0],hiver:['#5E4638','#8C7260','#F2E6DA','#5A463C','#F7EEE4','#E4D2C2',1]};
  function rv(h){var n=parseInt(h.slice(1),16);return [n>>16&255,n>>8&255,n&255]}
  function mx(a,b,k){return [a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k,a[2]+(b[2]-a[2])*k]}
  function mu(a,l){return [a[0]*l[0],a[1]*l[1],a[2]*l[2]]}
  function s(c){var r=c.map(function(x){return Math.max(0,Math.min(255,Math.round(x)))});r[2]=Math.min(r[2],Math.max(r[0],r[1]));return 'rgb('+r.join(',')+')'}
  /* h de 0 à 3 ; sa : saison déjà mêlée, voir SM.vallee.saison */
  function teintes(h,sa){
    h=Math.max(0,Math.min(2.999,h));var i=Math.floor(h),f=h-i,A=H[i],B=H[i+1],o={};f=f*f*(3-2*f);
    function c(x,y){return mx(rv(x),rv(y),f)}function v(k){return A[k]+(B[k]-A[k])*f}
    var ci=A.c.map(function(x,j){return c(x,B.c[j])}),so=c(A.so,B.so),d=c(A.d,B.d),lu=mx(A.lu,B.lu,f),ha=c(A.ha,B.ha),k=v('k'),nu=sa.neige,cl=(lu[0]+lu[1]+lu[2])/3;lu=mx(lu,[cl*1.03,cl,cl*.97],nu*(h<1.6&&h>.5?.8:.35));
    function pl(b,p){return s(mx(mu(b,lu),ha,p*k*2.2))}
    ci.forEach(function(x,j){o['--c'+j]=s(x)});o['--so']=s(so);o['--so2']=s(d);
    o['--l1']=s(mx(mu(mx(sa.a,[150,110,110],.5),lu),ha,.72));o['--l2']=s(mx(mu(mx(sa.a,[110,90,80],.4),lu),ha,.52));
    [[1,0],[2,.34],[3,.62]].forEach(function(q){o['--a'+q[0]]=pl(mx(sa.a,[40,30,30],q[0]===1?.18:0),q[1]);o['--b'+q[0]]=pl(sa.b,q[1]);o['--s'+q[0]]=pl(sa.s,q[1])});
    o['--t1']=pl(sa.t1,.3);o['--t2']=pl(sa.t2,.3);o['--ch']=pl(sa.ch,.3);
    o['--m1']=pl([250,232,204],.24);o['--m2']=pl([206,170,140],.24);o['--r1']=pl(mx([92,58,62],[244,232,220],nu*.86),.2);o['--r2']=pl(mx([150,72,50],[244,232,220],nu*.86),.2);
    o['--e0']=s(mx(ci[3],[255,255,240],.05));o['--e1']=s(mx(ci[2],mu([170,130,110],lu),.34));o['--e2']=s(mx(ci[0],mu([120,84,84],lu),.45));o['--e3']=s(mx(ci[3],[255,250,236],.3));o['--om']=s(mu([90,54,50],lu));
    o['--n1']=s(c(A.n[0],B.n[0]));o['--n2']=s(c(A.n[1],B.n[1]));o['--fe']=s(c(A.fe,B.fe));o['--fv']=s(c(A.fe,B.fe));o['--ba']=pl([255,246,230],.05);o['--rb']=pl([206,72,48],.05);o['--br']=s(mx(ha,ci[3],.5));o['--oi']=s(mu([110,60,60],lu));
    var nuit=Math.max(0,h-2.25)/.75,p=Math.max(-.1,Math.min(1.15,h/2.32));
    // la course du soleil : bas à gauche à l'aube, haut à midi, bas à droite le soir
    o['--sx']=(560+p*470).toFixed(1);o['--sy']=(520-Math.sin(Math.max(0,Math.min(1,(p+.06)/1.02))*Math.PI)*390+(h>2?(h-2)*190:0)).toFixed(1);
    o['--mx']='1070';o['--my']=(330-Math.min(1,Math.max(0,h-2.2)/.8)*170).toFixed(1);
    o['--nuit']=Math.min(1,nuit).toFixed(3);o['--ec']=v('ec').toFixed(2);o['--brume']=(h<1?1-h:h>2.4?(h-2.4)*.5:0).toFixed(3);o['--neige']=nu.toFixed(3);
    return o;
  }
  teintes.saison=function(n){var q=S[n];return {a:rv(q[0]),b:rv(q[1]),s:rv(q[2]),t1:rv(q[3]),t2:rv(q[4]),ch:rv(q[5]),neige:q[6]}};
  /* le peintre : deux vallées superposées, l'une fond dans l'autre ; le dessin n'est peint qu'une fois par changement */
  teintes.peintre=function(va){
    var A=[$('.va-ciel',va),$('.va-terre',va)],B=null,mob=$$('.cq',va),t=0,cle='',suite=null;
    function double(e){
      var d=e.cloneNode(true);d.classList.add('va-double');
      [d].concat($$('*',d)).forEach(function(n){['id','fill','href','clip-path'].forEach(function(a){var v=n.getAttribute(a);if(v&&v.indexOf('va-')>-1)n.setAttribute(a,v.replace('va-','vb-'))})});
      va.appendChild(d);return d;
    }
    function teindre(l,o){l.forEach(function(e){for(var k in o)e.style.setProperty(k,o[k])})}
    function etage(P,z){P[0].style.zIndex=z;P[1].style.zIndex=3+z}
    function poser(h,s,ms){
      var o=teintes(h,s);va.style.setProperty('--fd',ms+'ms');va.classList.toggle('neige',s.neige>0||va.classList.contains('neige')&&ms>0);
      va.style.setProperty('--c1',o['--c1']);teindre(mob,o);
      if(!ms){teindre(A,o);if(!s.neige)va.classList.remove('neige');return}
      if(!B)B=A.map(double);
      teindre(B,o);etage(A,0);etage(B,1);
      B.forEach(function(e){e.style.transition='none';e.style.opacity=0;e.style.visibility='inherit'});
      requestAnimationFrame(function(){requestAnimationFrame(function(){B.forEach(function(e){e.style.transition='opacity '+ms+'ms linear';e.style.opacity=1})})});
      t=setTimeout(function(){A.forEach(function(e){e.style.visibility='hidden'});var x=A;A=B;B=x;t=0;if(!s.neige)va.classList.remove('neige');if(suite){var q=suite;suite=null;aller.apply(null,q)}},ms+90);
    }
    function aller(h,n,ms){
      var k=h.toFixed(2)+n;if(t){suite=[h,n,ms];return}if(k===cle)return;cle=k;poser(h,teintes.saison(n),SM.reduit()?0:ms);
    }
    return aller;
  };
  return teintes;
})();

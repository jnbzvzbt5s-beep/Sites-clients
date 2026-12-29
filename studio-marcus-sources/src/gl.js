/* ---------- Moteur WebGL maison : une scène = un triangle plein écran + un shader ---------- */
SM.sh=SM.sh||{};SM.contextes=[];
SM.glOk=(function(){var r=null;return function(){if(r!==null)return r;try{var c=D.createElement('canvas'),g=c.getContext('webgl');r=!!(g&&g.getShaderPrecisionFormat(g.FRAGMENT_SHADER,g.HIGH_FLOAT).precision>0);var x=g&&g.getExtension('WEBGL_lose_context');x&&x.loseContext()}catch(e){r=false}return r}})();
/* Chaque image calcule une partie des points exacts de l'écran (un sur n × n, en damier tournant) et les range dans une mémoire à la définition réelle.
   Ce qui ne bouge pas atteint la définition de l'écran, puis chaque point est affiné plusieurs fois ; ce qui bouge est repéré et redessiné aussitôt. */
SM.shRepere='uniform sampler2D uH,uB;uniform vec2 uN,uW,uE;uniform float uD,uX;vec3 lo,hi;void v(vec3 c){lo=min(lo,c);hi=max(hi,c);}float hors(vec3 c,float k){vec3 e=(hi-lo)*k,d=max(lo-e-c,c-hi-e);return max(d.r,max(d.g,d.b));}'+
'void main(){vec2 p=gl_FragCoord.xy,q=((p-.5)*uD+uE+.5)/uN;vec3 a=texture2D(uB,p/uW).rgb;vec4 h=texture2D(uH,q);lo=hi=a;for(int i=0;i<4;i++){vec2 o=i<2?vec2(i==0?-1.:1.,0.):vec2(0.,i==2?-1.:1.);v(texture2D(uB,(p+o)/uW).rgb);v(texture2D(uB,(p+o+o.yx)/uW).rgb);}'+
'float d=uX>.5?hors(h.rgb,.3):0.;if(h.a>.002){lo=hi=h.rgb;for(int i=0;i<4;i++){vec2 o=i<2?vec2(i==0?-1.:1.,0.):vec2(0.,i==2?-1.:1.);v(texture2D(uH,q+o/uN).rgb);v(texture2D(uH,q+(o+o.yx)/uN).rgb);}d=max(d,hors(a,1.)-.012);}gl_FragColor=vec4(smoothstep(.012,.05,d));}';
SM.shMemoire='uniform sampler2D uH,uB,uM;uniform vec2 uN,uW,uE,uJ;uniform float uD,uX,uV;vec3 B(float x,float y){return texture2D(uB,vec2(x,y)).rgb;}'+
'void main(){vec2 p=gl_FragCoord.xy,q=(p-.5-uE)/uD;vec4 h=texture2D(uH,p/uN);float n=floor(h.a*255.+.5),m=uV>1.5?0.:uV>.5?1.:texture2D(uM,(q+.5)/uW).r;vec2 r=abs(q-floor(q+.5))*uD;'+
'if(max(r.x,r.y)<.25&&(m<.35||uD<1.5)){vec3 a=texture2D(uB,(floor(q+.5)+.5)/uW).rgb;if(m>.35||uV>2.5)n=0.;gl_FragColor=vec4(mix(h.rgb,a,1./(n+1.)),min(n+1.,uX)/255.);return;}'+
'if(n>.5&&m<.35){gl_FragColor=h;return;}'+
'vec2 v=q+.5-uJ/uD,c=floor(v-.5)+.5,f=v-c,a=f*(-.5+f*(1.-.5*f)),b=1.+f*f*(-2.5+1.5*f),d=f*(.5+f*(2.-1.5*f)),e=f*f*(-.5+.5*f),g=b+d,s=(c+d/g)/uW,i=(c-1.)/uW,j=(c+2.)/uW;'+
'vec3 o=B(s.x,s.y)*g.x*g.y+B(s.x,i.y)*g.x*a.y+B(s.x,j.y)*g.x*e.y+B(i.x,s.y)*a.x*g.y+B(j.x,s.y)*e.x*g.y;o=clamp(o/(g.x*g.y+g.x*a.y+g.x*e.y+a.x*g.y+e.x*g.y),0.,1.);o.b=min(o.b,max(o.r,o.g));gl_FragColor=vec4(uV>.5&&uV<1.5?o:mix(h.rgb,o,.55),0.);}';
/* sortie : la mémoire, plus un voile léger redessiné à chaque image quand la scène en a un (la pluie) */
SM.shSortie=function(v){return 'uniform sampler2D uS;uniform vec2 uN;'+(v||'')+'void main(){vec3 c=texture2D(uS,gl_FragCoord.xy/uN).rgb;'+(v?'c=voile(gl_FragCoord.xy,uN,c);c.b=min(c.b,max(c.r,c.g));':'')+'gl_FragColor=vec4(c,1.);}'};
/* o : {uniformes(set,t,dt), textures:{nom:canvas}, affine (échantillons par point au repos), apres(s)} */
SM.scene=function(cv,nom,o){
  o=o||{};
  var gl,lx=null,prog,loc={},tx={},rAF=0,fin=null,derniere=0,demande=true,bouge=false,prochaine=0,calme=false,raz=false;
  // N : points de l'écran ; W : points calculés par image ; rang : image en cours dans le damier
  var N=[8,8],W=[8,8],rang=0,neuf=true,remue=0,memo={},brut={},cout=0,frais=0,mesures=0,vues=0,avis=0,releves=[[],[]];
  var s={vit:false,pret:false,mort:false,vis:!('IntersectionObserver' in window),libre:false,jusqua:0,t:0,n:3,dens:0,fini:false,images:0};
  var boite=cv.parentNode;s.boite=boite;
  function rate(){s.mort=true;boite&&boite.classList.add('sans-gl');boite&&boite.classList.remove('avec-gl')}
  s.sain=function(){return s.pret&&!s.mort};
  // rien ne tourne derrière une boutique ouverte en plein écran
  function vif(){return s.vis&&!D.hidden&&(!SM.calqueMq||SM.calqueMq.contains(cv))&&(s.vit||performance.now()<s.jusqua)}
  if(!SM.glOk()||SM.sansGl){rate();s.demander=s.vivre=s.texture=s.demarrer=s.animer=s.liberer=s.photo=function(){};return s}
  function shader(type,src){var h=gl.createShader(type);gl.shaderSource(h,src);gl.compileShader(h);return h}
  var ext=null,vs,fs,px1=new Uint8Array(4);
  function toile(u,filtre){
    var t=gl.createTexture(),f=gl.createFramebuffer();gl.activeTexture(gl.TEXTURE0+u);gl.bindTexture(gl.TEXTURE_2D,t);
    [[gl.TEXTURE_MIN_FILTER,filtre],[gl.TEXTURE_MAG_FILTER,filtre],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]].forEach(function(k){gl.texParameteri(gl.TEXTURE_2D,k[0],k[1])});
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,8,8,0,gl.RGBA,gl.UNSIGNED_BYTE,null);gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);
    return {u:u,f:f,w:8,h:8,ok:gl.checkFramebufferStatus(gl.FRAMEBUFFER)===gl.FRAMEBUFFER_COMPLETE};
  }
  /* les passes de mémoire ; si l'appareil les refuse, la scène se dessine directement */
  function passes(){
    fin=null;
    function p(src){var q=gl.createProgram();gl.attachShader(q,vs);gl.attachShader(q,shader(gl.FRAGMENT_SHADER,'precision highp float;'+src));gl.bindAttribLocation(q,0,'p');gl.linkProgram(q);
      if(!gl.getProgramParameter(q,gl.LINK_STATUS)){if(window.console)console.warn('Passe refusée');return null}
      var l={q:q};['uS','uH','uB','uM','uN','uW','uE','uJ','uD','uX','uV'].forEach(function(k){l[k]=gl.getUniformLocation(q,k)});
      // le voile reprend tels quels les réglages de la scène
      l.v=(src.match(/uniform (float|vec[234]) u\w+/g)||[]).map(function(x){return x.split(' ')[2]}).filter(function(n){return n==='uH'?/float uH/.test(src):!(n in l)}).map(function(n){return [n,gl.getUniformLocation(q,n)]});return l}
    var r=p(SM.shRepere),m=p(SM.shMemoire),z=p(SM.shSortie(SM.sh[nom+'_v'])),b=toile(4,gl.LINEAR),q=toile(5,gl.LINEAR),h=toile(6,gl.NEAREST),g=toile(7,gl.NEAREST);
    gl.bindFramebuffer(gl.FRAMEBUFFER,null);if(r&&m&&z&&b.ok&&q.ok&&h.ok)fin={r:r,m:m,z:z,b:b,q:q,h:h,g:g};
  }
  function vers(c,w,h){
    if(c&&(c.w!==w||c.h!==h)){c.w=w;c.h=h;gl.activeTexture(gl.TEXTURE0+c.u);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null)}
    gl.bindFramebuffer(gl.FRAMEBUFFER,c?c.f:null);gl.viewport(0,0,w,h);
  }
  function u2(l,v){if(l)gl.uniform2f(l,v[0],v[1])}
  function u1(l,v){if(l)gl.uniform1f(l,v)}
  function trait(){gl.drawArrays(gl.TRIANGLES,0,3)}
  function attends(){gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px1);return performance.now()}
  /* une image du damier ; fige : rien ne bouge, on ne fait qu'affiner ; chrono : on mesure le vrai temps de calcul */
  function dessiner(regler,n,k,fige,chrono){
    var n2=n*n,c=k%n2,pas=n===2?3:n===3?4:n===4?7:n===5?7:1,i=c*pas%n2,tour=Math.floor(k/n2),E=[i%n,Math.floor(i/n)],am=fige?1:.5,J=tour?[((.5+tour*.7549)%1-.5)*am,((.5+tour*.5698)%1-.5)*am]:[0,0],t0,t1;
    W=[Math.max(4,Math.ceil(N[0]/n)),Math.max(4,Math.ceil(N[1]/n))];
    gl.useProgram(prog);
    if(!fin){vers(null,N[0],N[1]);set('uR',N);set('uDam',[1,0,0,k%64]);regler();trait();return}
    vers(fin.b,W[0],W[1]);set('uR',N);set('uDam',[n,E[0]+.5+J[0]-n*.5,E[1]+.5+J[1]-n*.5,k%64]);if(chrono)t0=attends();regler();trait();if(chrono)t1=attends();
    if(!neuf&&!fige){vers(fin.q,W[0],W[1]);gl.useProgram(fin.r.q);gl.uniform1i(fin.r.uH,fin.h.u);gl.uniform1i(fin.r.uB,4);u2(fin.r.uN,N);u2(fin.r.uW,W);u2(fin.r.uE,E);u1(fin.r.uD,n);u1(fin.r.uX,remue||o.fluide?1:0);trait()}
    var g=fin.g,m=fin.m;vers(g,N[0],N[1]);if(neuf)vers(fin.h,N[0],N[1]),vers(g,N[0],N[1]);
    gl.useProgram(m.q);gl.uniform1i(m.uH,fin.h.u);gl.uniform1i(m.uB,4);gl.uniform1i(m.uM,5);u2(m.uN,N);u2(m.uW,W);u2(m.uE,E);u2(m.uJ,J);u1(m.uD,n);u1(m.uX,fige?(tour?64:1):7);u1(m.uV,neuf?1:fige?(tour?2:3):0);trait();
    fin.g=fin.h;fin.h=g;neuf=false;
    if(chrono){var t2=attends(),a=(t1-t0)/(W[0]*W[1])*1e6,b=(t2-t1)/(N[0]*N[1])*1e6;noter(a,b)}
  }
  /* la première image compte la mise en route de l'appareil : elle ne dit rien de sa vitesse. Ensuite, la médiane des cinq dernières mesures */
  function noter(a,b){
    if(vues<2&&!releves[0].length&&!releves.chaud){releves.chaud=true;return}
    [a,b].forEach(function(x,i){releves[i].push(x);if(releves[i].length>5)releves[i].shift()});
    function med(l){return l.slice().sort(function(x,y){return x-y})[l.length-1>>1]}
    cout=med(releves[0]);frais=med(releves[1]);mesures++;
  }
  function sortie(){if(!fin)return;vers(null,N[0],N[1]);gl.useProgram(fin.z.q);gl.uniform1i(fin.z.uS,fin.h.u);u2(fin.z.uN,N);fin.z.v.forEach(function(x){var v=brut[x[0]];if(v!=null)poser(x[1],v)});trait();gl.useProgram(prog)}
  function monter(){
    gl=cv.getContext('webgl',{alpha:false,antialias:false,depth:false,stencil:false,powerPreference:'high-performance'});
    if(!gl){rate();return}
    lx=gl.getExtension('WEBGL_lose_context');
    var l=SM.contextes;if(l.indexOf(s)<0)l.push(s);
    if(l.length>(SM.maxContextes||7)){var v=l.filter(function(x){return x!==s&&!x.vis&&!x.libre})[0];if(v)v.liberer()}
    ext=gl.getExtension('KHR_parallel_shader_compile');
    vs=shader(gl.VERTEX_SHADER,'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}');
    // le grain d'un demi-niveau supprime les bandes dans les dégradés sombres
    fs=shader(gl.FRAGMENT_SHADER,'precision highp float;uniform vec2 uR;uniform vec4 uDam;uniform float uT;\n'+SM.sh[nom]+'\nvoid main(){vec4 c=image(gl_FragCoord.xy*uDam.x+uDam.yz);c.rgb+=(h2(gl_FragCoord.xy+uDam.w*7.31+uDam.yz)-.5)/255.;c.b=min(c.b,max(c.r,c.g));gl_FragColor=vec4(c.rgb,1.);}');
    prog=gl.createProgram();gl.attachShader(prog,vs);gl.attachShader(prog,fs);gl.bindAttribLocation(prog,0,'p');gl.linkProgram(prog);
    attendre();
  }
  function attendre(){
    if(s.mort)return;
    if(ext&&!gl.getProgramParameter(prog,ext.COMPLETION_STATUS_KHR)&&!gl.isContextLost()){setTimeout(attendre,30);return}
    if(!gl.getProgramParameter(prog,gl.LINK_STATUS)){if(window.console)console.warn('Scène '+nom+' :',(gl.getShaderInfoLog(fs)||gl.getProgramInfoLog(prog)||'contexte perdu').slice(0,600));rate();return}
    passes();gl.useProgram(prog);
    var b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
    loc={};s.pret=true;neuf=true;rang=0;boite&&boite.classList.add('avec-gl');
    if(o.textures)Object.keys(o.textures).forEach(function(k,i){var src=tx[k]&&tx[k].src||o.textures[k];tx[k]={u:i,t:null};s.texture(k,src)});
    if(o.pret)o.pret(s);
    demande=true;lancer();
  }
  function L(n){return n in loc?loc[n]:(loc[n]=gl.getUniformLocation(prog,n))}
  /* un écart plus petit qu'un quart de point ne compte pas : sans ce seuil, un réglage qui s'approche sans fin de sa cible empêcherait l'affinage */
  function change(n,v){
    var m=memo[n],i;
    if(typeof v==='number'){if(typeof m==='number'&&Math.abs(m-v)<4e-4)return false;memo[n]=v;return true}
    if(m&&m.length===v.length){for(i=0;i<v.length;i++)if(Math.abs(m[i]-v[i])>4e-4)break;if(i===v.length)return false}
    memo[n]=Array.prototype.slice.call(v);return true;
  }
  function set(n,v){
    var l=L(n);if(!l)return;
    // un réglage qui change (angle, caméra, heure) : la scène remue vraiment ; sinon seul le temps passe
    if(n!=='uT'&&n!=='uDam'&&change(n,v)&&n!=='uR')remue=3;
    brut[n]=v;poser(l,v);
  }
  function poser(l,v){
    if(typeof v==='number')gl.uniform1f(l,v);else if(v.v3)gl.uniform3fv(l,v);
    else if(v.length===2)gl.uniform2f(l,v[0],v[1]);
    else if(v.length===3)gl.uniform3f(l,v[0],v[1],v[2]);
    else if(v.length===4&&!v.mat)gl.uniform4f(l,v[0],v[1],v[2],v[3]);
    else gl.uniform4fv(l,v);
  }
  s.set=set;
  s.texture=function(k,src){
    if(!tx[k])tx[k]={u:Object.keys(tx).length,t:null};
    tx[k].src=src;if(!s.pret)return;var e=tx[k];
    gl.activeTexture(gl.TEXTURE0+e.u);if(!e.t)e.t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,e.t);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,src);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
    gl.useProgram(prog);var l=L(k);if(l){gl.uniform1i(l,e.u)}demande=raz=true;s.fini=false;lancer();
  };
  /* la toile a toujours la définition réelle de l'écran, jusqu'à la 4K ; seul un appareil vraiment lent descend, et jamais sous un point par pixel */
  function taille(){
    var r=cv.getBoundingClientRect(),w=r.width,h=r.height;if(w<2||h<2)return false;
    var dr=Math.max(1,Math.min(3,window.devicePixelRatio||1)),d=Math.min(dr,Math.sqrt(8.4e6/(w*h)));
    if(!SM.plein&&s.dens)d=Math.min(d,s.dens);
    // force : une taille imposée, le temps de calculer une image pour un autre endroit de la page
    var a=s.force?s.force[0]:Math.max(8,Math.round(w*d)),b=s.force?s.force[1]:Math.max(8,Math.round(h*d));
    if(Math.abs(N[0]-a)>1||Math.abs(N[1]-b)>1||cv.width!==N[0]||cv.height!==N[1]){N=[a,b];cv.width=a;cv.height=b;neuf=true;rang=0}
    return true;
  }
  /* le temps mesuré décide de la part de points calculée par image */
  function doser(){
    // une image immobile qui s'affine garde son damier jusqu'au bout
    if(SM.plein||!mesures||(calme&&rang>=s.n*s.n))return;
    var P=N[0]*N[1]/1e6,v=cout*P/9,n=Math.max(1,Math.min(5,Math.ceil(Math.sqrt(v)-.12)));
    if(n!==s.n){if(++avis>1||mesures<3){s.n=n;rang=0;avis=0}}else avis=0;
    // trop lourd pour l'appareil pendant une animation : on réduit la toile ; dès que ça va mieux, ou à l'arrêt, elle retrouve la définition de l'écran
    if(!s.vit||mesures<4)return;
    var tot=frais*P+cout*P/25,d=N[0]/(cv.getBoundingClientRect().width||1),plein=Math.min(3,window.devicePixelRatio||1);
    if(tot>38&&s.dens!==1){s.dens=Math.max(1,d*Math.max(.5,Math.sqrt(30/tot)));avis=0}
    else if(s.dens&&s.dens<plein&&tot*Math.pow(plein/s.dens,2)<24)s.dens=0;
  }
  function image(t){
    rAF=0;if(s.mort||!s.pret)return;
    var v=vif(),m=performance.now();
    // appareil très lent : la page garde la priorité
    if(m<prochaine){lancer();return}
    if(!s.vis&&!demande&&s.fini)return;
    var dt=derniere?Math.min(100,t-derniere):16;derniere=t;
    if(v){s.t+=dt/1000;bouge=true;s.fini=false}
    else if(bouge||raz){bouge=raz=calme=false;s.fini=false}
    demande=false;
    if(!taille())return;
    var regler=function(){set('uT',s.t);brut.uT=s.t;if(o.uniformes)o.uniformes(set,s.t,dt/1000,s);dt=0},n=s.n,n2=n*n;
    vues++;var chrono=!SM.plein&&fin&&(vues<7||vues===12||vues%90===0);
    // la scène s'arrête, mais ses réglages glissent parfois encore : on n'affine qu'une image vraiment immobile
    if(!v){gl.useProgram(prog);var r0=remue;remue=0;regler();v=remue===3;if(!v)remue=r0}
    if(v){calme=false;dessiner(regler,n,rang++,false,chrono)}
    else{
      if(!calme){calme=true;rang=0}
      // au repos : autant d'images du damier que le temps le permet, jusqu'à l'affinage complet
      var total=n2*(fin?o.affine||(N[0]/(cv.clientWidth||1)>1.6?6:9):1),un=mesures?cout*W[0]*W[1]/1e6+frais*N[0]*N[1]/1e6:20,nb=SM.plein?4:Math.max(1,Math.min(12,Math.floor(14/Math.max(.5,un))));
      while(nb-- >0&&rang<total){dessiner(regler,n,rang++,true,chrono);chrono=false}
      if(rang>=total)s.fini=true;
    }
    sortie();s.images++;if(remue)remue--;
    var duree=mesures?cout*W[0]*W[1]/1e6+frais*N[0]*N[1]/1e6:0;prochaine=duree>26?performance.now()+duree*.55:0;
    doser();
    if(o.apres&&(s.images<2||s.fini))o.apres(s);
    if(v||demande||!s.fini||vif())lancer();
  }
  /* tire une image à part, dans une petite toile 2D : vignettes, récapitulatifs */
  s.photo=function(cible,lw,lh,fn){
    if(!s.pret||s.mort)return false;
    N=[lw,lh];cv.width=lw;cv.height=lh;neuf=true;
    for(var k=0;k<(fin?5:1);k++)dessiner(function(){set('uT',s.t);if(o.uniformes)o.uniformes(set,s.t,0,s);if(fn)fn(set)},1,k,true,false);
    sortie();cible.width=lw;cible.height=lh;var ok=true;try{cible.getContext('2d').drawImage(cv,0,0)}catch(e){ok=false}
    neuf=true;N=[0,0];s.demander();return ok;
  };
  function lancer(){if(!rAF&&!s.mort)rAF=requestAnimationFrame(image)}
  s.demander=function(){demande=true;s.fini=false;if(s.pret)lancer()};
  // quelques instants de mouvement, puis l'image se fige et s'affine
  s.animer=function(ms){if(!SM.reduit())s.jusqua=Math.max(s.jusqua,performance.now()+ms);derniere=0;s.demander()};
  s.vivre=function(v){v=!!v&&!SM.reduit();if(v===s.vit)return;s.vit=v;if(!v)s.dens=0;derniere=0;s.demander()};
  s.demarrer=function(){if(s.libre){s.libre=false;SM.contextes.push(s);try{lx.restoreContext()}catch(e){rate()}return}if(gl||s.mort)return;monter()};
  s.liberer=function(){if(!s.pret||!lx)return;s.libre=true;var i=SM.contextes.indexOf(s);if(i>-1)SM.contextes.splice(i,1);lx.loseContext()};
  if('IntersectionObserver' in window)new IntersectionObserver(function(es){var e=es[es.length-1];s.vis=e.isIntersecting;if(s.vis){derniere=0;if(s.pret&&(vif()||!s.fini))lancer()}},{rootMargin:'60px'}).observe(cv);
  D.addEventListener('visibilitychange',function(){derniere=0;if(s.pret&&vif())lancer()});
  cv.addEventListener('webglcontextlost',function(e){e.preventDefault();s.pret=false;boite&&boite.classList.remove('avec-gl')});
  cv.addEventListener('webglcontextrestored',function(){loc={};Object.keys(tx).forEach(function(k){tx[k].t=null});monter()});
  if('ResizeObserver' in window)new ResizeObserver(function(){s.demander()}).observe(cv);
  s.cv=cv;s.etat=function(){return {N:N,W:W,n:s.n,dens:s.dens,cout:+cout.toFixed(1),frais:+frais.toFixed(1),rang:rang,fini:s.fini,images:s.images}};return s;
};
/* glisse vers une valeur cible, indépendamment de la cadence ; direct en mouvement réduit */
SM.vers=function(o,k,c,dt,v){if(SM.reduit()){o[k]=c;return c}o[k]+=(c-o[k])*(1-Math.exp(-dt*(v||6)));if(Math.abs(c-o[k])<4e-4)o[k]=c;return o[k]};
/* un présentoir : il tourne (elan > 0 pendant d secondes), puis il s'arrête le temps qu'on regarde */
SM.elan=function(t,cycle,d){var p=t%cycle/d;return p<1?1-Math.cos(p*6.2832):0};
SM.pose=function(t,cycle,d){var k=Math.floor(t/cycle),p=Math.min(1,t%cycle/d),e=p*p*p*(10-15*p+6*p*p);return (k%2?1:-1)*(1-2*e)};
SM.rvb=function(h){var n=parseInt(h.slice(1),16);return [(n>>16&255)/255,(n>>8&255)/255,(n&255)/255]};
SM.mel=function(a,b,k){return a.map(function(x,i){return x+(b[i]-x)*k})};
/* scènes d'une maquette : elles démarrent quand la boutique s'anime, et ne vivent qu'à partir d'un niveau */
SM.sceneMq=function(root,sel,nom,o){
  var h=typeof sel==='string'?$(sel,root):sel,cv=h&&$('canvas',h);if(!cv)return null;
  o=o||{};var s=SM.scene(cv,nom,o);s.desNiv=o.desNiv||1;s.apartir=o.apartir||1;(root._sc=root._sc||[]).push(s);return s;
};
SM.scenesMaj=function(root){
  var a=root.getAttribute('data-actif')==='true',n=+root.getAttribute('data-niv')||1;
  (root._sc||[]).forEach(function(s){if(a&&n>=s.apartir)s.demarrer();s.vivre(a&&n>=s.desNiv);if(a)s.demander()});
};
/* une boutique incline sa scène avec la souris, le doigt ou le téléphone */
SM.pointeur=function(el,fn){
  el.addEventListener('pointermove',function(e){var r=el.getBoundingClientRect();if(r.width)fn((e.clientX-r.left)/r.width*2-1,(e.clientY-r.top)/r.height*2-1,e)},{passive:true});
};
SM.glisser=function(el,o){
  var x=0,y=0,on=false;
  el.addEventListener('pointerdown',function(e){if(e.button)return;on=true;x=e.clientX;y=e.clientY;el.classList.add('glisse');try{el.setPointerCapture(e.pointerId)}catch(_){}o.debut&&o.debut(e)});
  el.addEventListener('pointermove',function(e){if(!on)return;var r=el.getBoundingClientRect(),k=1/(r.width||1);o.bouge((e.clientX-x)*k,(e.clientY-y)*k,e);x=e.clientX;y=e.clientY});
  function fin(e){if(!on)return;on=false;el.classList.remove('glisse');o.fin&&o.fin(e)}
  el.addEventListener('pointerup',fin);el.addEventListener('pointercancel',fin);el.addEventListener('lostpointercapture',fin);
};
/* flou sans ctx.filter (absent de Safari) : trois passes de moyenne sur une petite image */
SM.flou=function(d,w,h,r){
  var a=d,b=new Float32Array(w*h),p,x,y,s,n=2*r+1;
  for(p=0;p<3;p++){
    for(y=0;y<h;y++){s=0;for(x=-r;x<=r;x++)s+=a[y*w+Math.min(w-1,Math.max(0,x))];for(x=0;x<w;x++){b[y*w+x]=s/n;s+=a[y*w+Math.min(w-1,x+r+1)]-a[y*w+Math.max(0,x-r)]}}
    for(x=0;x<w;x++){s=0;for(y=-r;y<=r;y++)s+=b[Math.min(h-1,Math.max(0,y))*w+x];for(y=0;y<h;y++){a[y*w+x]=s/n;s+=b[Math.min(h-1,y+r+1)*w+x]-b[Math.max(0,y-r)*w+x]}}
  }
  return a;
};
/* les polices des étiquettes : on les réclame, sinon la toile dessine avec une police de secours */
SM.polices=function(fn){
  if(!D.fonts||!D.fonts.load)return;
  SM.policesP=SM.policesP||Promise.all(["italic 40px 'Instrument Serif'","400 40px 'Instrument Serif'","600 30px 'Instrument Sans'","600 40px 'Fraunces'"].map(function(f){return D.fonts.load(f,'Aé')}));
  SM.policesP.then(fn,function(){});
};
SM.toile=function(w,h){var c=D.createElement('canvas');c.width=w;c.height=h;return c};
/* petit bruit partagé, ajouté en tête des shaders qui le demandent */
SM.shBruit='float h1(float n){return fract(sin(n)*43758.5453);}float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*vn(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}\n';

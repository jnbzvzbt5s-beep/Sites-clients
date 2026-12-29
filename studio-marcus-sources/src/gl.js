/* ---------- Moteur WebGL maison : une scène = un triangle plein écran + un shader ---------- */
SM.sh=SM.sh||{};SM.contextes=[];
SM.glOk=(function(){var r=null;return function(){if(r!==null)return r;try{var c=D.createElement('canvas'),g=c.getContext('webgl');r=!!(g&&g.getShaderPrecisionFormat(g.FRAGMENT_SHADER,g.HIGH_FLOAT).precision>0);var x=g&&g.getExtension('WEBGL_lose_context');x&&x.loseContext()}catch(e){r=false}return r}})();
/* après chaque scène : contours lissés (recherche le long des bords), puis agrandissement net à la densité de l'écran */
SM.shLisse='uniform sampler2D uS;uniform vec2 uPx;vec4 T(vec2 p){return texture2D(uS,p);}float L(vec4 c){return dot(c.rgb,vec3(.3,.59,.11))+c.a*.6;}'+
'void main(){vec2 v=gl_FragCoord.xy*uPx,X=vec2(uPx.x,0.),Y=vec2(0.,uPx.y);vec4 c=T(v);float M=L(c),N=L(T(v+Y)),S=L(T(v-Y)),E=L(T(v+X)),W=L(T(v-X)),h=max(M,max(max(N,S),max(E,W))),b=min(M,min(min(N,S),min(E,W))),g=h-b;'+
'if(g<max(.03,h*.09)){gl_FragColor=c;return;}float NE=L(T(v+uPx)),SO=L(T(v-uPx)),NO=L(T(v+Y-X)),SE=L(T(v-Y+X));'+
'bool H=abs(NO+SO-2.*W)+2.*abs(N+S-2.*M)+abs(NE+SE-2.*E)>=abs(NO+NE-2.*N)+2.*abs(W+E-2.*M)+abs(SO+SE-2.*S);'+
'float a=H?S:W,d=H?N:E,k=.25*max(abs(a-M),abs(d-M)),m;vec2 s=H?Y:X;if(abs(a-M)>=abs(d-M)){s=-s;m=.5*(a+M);}else m=.5*(d+M);'+
'vec2 o=H?X:Y,p=v+s*.5,q=p+o;p-=o;float e=L(T(p))-m,f=L(T(q))-m;bool u=abs(e)>=k,w=abs(f)>=k;'+
'for(int i=0;i<9;i++){if(u&&w)break;float z=i<4?1.:i<7?2.:4.;if(!u){p-=o*z;e=L(T(p))-m;u=abs(e)>=k;}if(!w){q+=o*z;f=L(T(q))-m;w=abs(f)>=k;}}'+
'float A=H?v.x-p.x:v.y-p.y,B=H?q.x-v.x:q.y-v.y,D=((A<B?e:f)<0.)!=(M<m)?.5-min(A,B)/(A+B):0.,j=smoothstep(0.,1.,abs((2.*(N+S+E+W)+NE+NO+SE+SO)/12.-M)/g);gl_FragColor=T(v+s*max(D,j*j*.4));}';
SM.shNet='uniform sampler2D uS;uniform vec2 uPx,uR;void main(){vec2 v=gl_FragCoord.xy/uR/uPx,c=floor(v-.5)+.5,f=v-c,a=f*(-.5+f*(1.-.5*f)),b=1.+f*f*(-2.5+1.5*f),d=f*(.5+f*(2.-1.5*f)),e=f*f*(-.5+.5*f),g=b+d,h=(c+d/g)*uPx,i=(c-1.)*uPx,j=(c+2.)*uPx;'+
'vec4 o=texture2D(uS,vec2(h.x,h.y))*g.x*g.y+texture2D(uS,vec2(h.x,i.y))*g.x*a.y+texture2D(uS,vec2(h.x,j.y))*g.x*e.y+texture2D(uS,vec2(i.x,h.y))*a.x*g.y+texture2D(uS,vec2(j.x,h.y))*e.x*g.y;'+
'o/=g.x*g.y+g.x*a.y+g.x*e.y+a.x*g.y+e.x*g.y;o=clamp(o,0.,1.);o.b=min(o.b,max(o.r,o.g));gl_FragColor=o;}';
/* o : {uniformes(set,t,dt), pixels (plafond), dprMax, min (échelle mini), textures:{nom:canvas}, vie:bool} */
SM.scene=function(cv,nom,o){
  o=o||{};
  var gl,lx=null,prog,loc={},s={vit:false,pret:false,mort:false,vis:!('IntersectionObserver' in window),libre:false,jusqua:0,ech:1,t:0},tx={},derniere=0,ema=16,compte=0,plafond=o.max||1.5,rAF=0,fin=null,W=8,H=8,demande=true,saut=0,bouge=false;
  var boite=cv.parentNode;s.boite=boite;
  function rate(){s.mort=true;boite&&boite.classList.add('sans-gl');boite&&boite.classList.remove('avec-gl')}
  s.sain=function(){return s.pret&&!s.mort};
  // rien ne tourne derrière une boutique ouverte en plein écran
  function vif(){return s.vis&&!D.hidden&&(!SM.calqueMq||SM.calqueMq.contains(cv))&&(s.vit||performance.now()<s.jusqua)}
  if(!SM.glOk()||SM.sansGl){rate();s.demander=s.vivre=s.texture=s.demarrer=s.animer=s.liberer=s.photo=function(){};return s}
  function shader(type,src){var h=gl.createShader(type);gl.shaderSource(h,src);gl.compileShader(h);return h}
  var ext=null,vs,fs;
  /* les deux passes finales ; si l'appareil les refuse, la scène se dessine directement */
  function passes(){
    fin=null;
    function p(src){var q=gl.createProgram();gl.attachShader(q,vs);gl.attachShader(q,shader(gl.FRAGMENT_SHADER,'precision highp float;'+src));gl.bindAttribLocation(q,0,'p');gl.linkProgram(q);
      if(!gl.getProgramParameter(q,gl.LINK_STATUS))return null;gl.useProgram(q);var l={px:gl.getUniformLocation(q,'uPx'),r:gl.getUniformLocation(q,'uR'),q:q};l.s=gl.getUniformLocation(q,'uS');return l}
    function c(u){var t=gl.createTexture(),f=gl.createFramebuffer();gl.activeTexture(gl.TEXTURE0+u);gl.bindTexture(gl.TEXTURE_2D,t);
      [[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]].forEach(function(k){gl.texParameteri(gl.TEXTURE_2D,k[0],k[1])});
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,8,8,0,gl.RGBA,gl.UNSIGNED_BYTE,null);gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);
      return {u:u,f:f,w:8,h:8,ok:gl.checkFramebufferStatus(gl.FRAMEBUFFER)===gl.FRAMEBUFFER_COMPLETE}}
    var a=p(SM.shLisse),b=p(SM.shNet),t=c(6),v=c(7);gl.bindFramebuffer(gl.FRAMEBUFFER,null);if(a&&b&&t.ok&&v.ok)fin={a:a,b:b,t:t,v:v};
  }
  function vers(c){
    if(!c){gl.bindFramebuffer(gl.FRAMEBUFFER,null);return}
    if(c.w!==W||c.h!==H){c.w=W;c.h=H;gl.activeTexture(gl.TEXTURE0+c.u);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,W,H,0,gl.RGBA,gl.UNSIGNED_BYTE,null)}
    gl.bindFramebuffer(gl.FRAMEBUFFER,c.f);
  }
  function passe(q,c,w,h){gl.useProgram(q.q);gl.uniform1i(q.s,c.u);gl.uniform2f(q.px,1/W,1/H);if(q.r)gl.uniform2f(q.r,w,h);gl.viewport(0,0,w,h);gl.drawArrays(gl.TRIANGLES,0,3)}
  /* la scène est calculée en W×H, puis lissée et portée à la taille de la toile */
  function dessiner(regler){
    vers(fin&&fin.t);gl.viewport(0,0,W,H);set('uR',[W,H]);regler();gl.drawArrays(gl.TRIANGLES,0,3);
    if(!fin)return;
    var w=cv.width,h=cv.height;
    if(w<=W*1.02){vers(null);passe(fin.a,fin.t,w,h)}else{vers(fin.v);passe(fin.a,fin.t,W,H);vers(null);passe(fin.b,fin.v,w,h)}
    gl.useProgram(prog);
  }
  function monter(){
    gl=cv.getContext('webgl',{alpha:!!o.alpha,premultipliedAlpha:true,antialias:false,depth:false,stencil:false,powerPreference:'high-performance'});
    if(!gl){rate();return}
    lx=gl.getExtension('WEBGL_lose_context');
    var l=SM.contextes;if(l.indexOf(s)<0)l.push(s);
    if(l.length>(SM.maxContextes||7)){var v=l.filter(function(x){return x!==s&&!x.vis&&!x.libre})[0];if(v)v.liberer()}
    ext=gl.getExtension('KHR_parallel_shader_compile');
    vs=shader(gl.VERTEX_SHADER,'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}');
    fs=shader(gl.FRAGMENT_SHADER,'precision highp float;uniform vec2 uR;uniform float uT;\n'+SM.sh[nom]+'\nvoid main(){vec4 c=image(gl_FragCoord.xy);c.b=min(c.b,max(c.r,c.g));gl_FragColor=c;}');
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
    loc={};s.pret=true;boite&&boite.classList.add('avec-gl');
    if(o.textures)Object.keys(o.textures).forEach(function(k,i){var src=tx[k]&&tx[k].src||o.textures[k];tx[k]={u:i,t:null};s.texture(k,src)});
    if(o.pret)o.pret(s);
    demande=true;lancer();
  }
  function L(n){return n in loc?loc[n]:(loc[n]=gl.getUniformLocation(prog,n))}
  function set(n,v){
    var l=L(n);if(!l)return;
    if(typeof v==='number')gl.uniform1f(l,v);else if(v.v3)gl.uniform3fv(l,v);
    else if(v.length===2)gl.uniform2f(l,v[0],v[1]);
    else if(v.length===3)gl.uniform3f(l,v[0],v[1],v[2]);
    else if(v.length===4&&!v.mat)gl.uniform4f(l,v[0],v[1],v[2],v[3]);
    else if(v.v3)gl.uniform3fv(l,v);else gl.uniform4fv(l,v);
  }
  s.set=set;
  s.texture=function(k,src){
    if(!tx[k])tx[k]={u:Object.keys(tx).length,t:null};
    tx[k].src=src;if(!s.pret)return;var e=tx[k];
    gl.activeTexture(gl.TEXTURE0+e.u);if(!e.t)e.t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,e.t);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,src);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
    var l=L(k);if(l){gl.uniform1i(l,e.u)}demande=true;lancer();
  };
  function taille(){
    var r=cv.getBoundingClientRect(),w=r.width,h=r.height;if(w<2||h<2)return false;
    // l'échelle s'applique après le plafond : c'est elle qui allège les grandes scènes sur un appareil lent
    var v=s.vit||performance.now()<s.jusqua,dr=window.devicePixelRatio||1,d=Math.min(dr,o.dprMax||1.75),max=v?(o.pixels||6e5):(o.pixelsPhoto||1.4e6);
    var k=Math.min(d,Math.sqrt(max/(w*h)))*(v?s.ech:Math.sqrt(s.ech));k=Math.min(k,dr);W=Math.max(8,Math.round(w*k));H=Math.max(8,Math.round(h*k));
    // la toile suit la densité de l'écran ; un appareil qui peine reste à un point par pixel
    var z=fin?Math.max(k,Math.min(dr,s.ech<=.6?1:2,Math.sqrt(2.6e6/(w*h)))):k,lw=Math.max(8,Math.round(w*z)),lh=Math.max(8,Math.round(h*z));
    if(Math.abs(cv.width-lw)>1||Math.abs(cv.height-lh)>1){cv.width=lw;cv.height=lh}
    return true;
  }
  function image(t){
    rAF=0;if(s.mort||!s.pret)return;
    var dt=derniere?Math.min(100,t-derniere):16;derniere=t;
    if(vif()){
      // définition adaptative : on vise 40 images par seconde au moins
      ema+=(dt-ema)*(dt>60?.16:.08);compte++;
      if((compte>24&&ema>26||compte>4&&ema>52)&&s.ech>(o.min||.34)){plafond=s.ech*.86;s.ech=Math.max(o.min||.34,s.ech*(ema>52?.58:.78));compte=0;ema=20}
      else if(compte>160&&ema<17.6&&s.ech<plafond){s.ech=Math.min(plafond,s.ech*1.12);compte=0}
      // appareil très lent : une image sur deux ou trois, la page garde la priorité
      if(s.ech<=(o.min||.34)&&ema>44){saut=(saut+1)%3;if(saut){lancer();return}}
      s.t+=dt/1000;
    }
    if(!taille())return;
    demande=false;
    dessiner(function(){set('uT',s.t);if(o.uniformes)o.uniformes(set,s.t,dt/1000,s)});
    s.images=(s.images||0)+1;if(o.apres)o.apres(s);
    if(vif()){bouge=true;lancer()}else if(demande)lancer();else if(bouge){bouge=false;demande=true;lancer()}
  }
  /* tire une image à part, dans une petite toile 2D : vignettes, récapitulatifs */
  s.photo=function(cible,lw,lh,fn){
    if(!s.pret||s.mort)return false;
    W=cv.width=lw;H=cv.height=lh;
    dessiner(function(){set('uT',s.t);if(o.uniformes)o.uniformes(set,s.t,0,s);if(fn)fn(set)});cible.width=lw;cible.height=lh;var ok=true;try{cible.getContext('2d').drawImage(cv,0,0)}catch(e){ok=false}
    s.demander();return ok;
  };
  function lancer(){if(!rAF&&!s.mort)rAF=requestAnimationFrame(image)}
  s.demander=function(){demande=true;if(s.pret)lancer()};
  // quelques instants de mouvement, puis l'image se fige
  s.animer=function(ms){if(!SM.reduit())s.jusqua=Math.max(s.jusqua,performance.now()+ms);derniere=0;s.demander()};
  s.vivre=function(v){v=!!v&&!SM.reduit();if(v===s.vit)return;s.vit=v;derniere=0;compte=0;demande=true;if(s.pret)lancer()};
  s.demarrer=function(){if(s.libre){s.libre=false;SM.contextes.push(s);try{lx.restoreContext()}catch(e){rate()}return}if(gl||s.mort)return;monter()};
  s.liberer=function(){if(!s.pret||!lx)return;s.libre=true;var i=SM.contextes.indexOf(s);if(i>-1)SM.contextes.splice(i,1);lx.loseContext()};
  if('IntersectionObserver' in window)new IntersectionObserver(function(es){var e=es[es.length-1];s.vis=e.isIntersecting;if(s.vis){derniere=0;if(s.pret&&(vif()||demande))lancer()}},{rootMargin:'60px'}).observe(cv);
  D.addEventListener('visibilitychange',function(){derniere=0;if(s.pret&&vif())lancer()});
  cv.addEventListener('webglcontextlost',function(e){e.preventDefault();s.pret=false;boite&&boite.classList.remove('avec-gl')});
  cv.addEventListener('webglcontextrestored',function(){loc={};Object.keys(tx).forEach(function(k){tx[k].t=null});monter()});
  if('ResizeObserver' in window)new ResizeObserver(function(){s.demander()}).observe(cv);
  s.cv=cv;return s;
};
/* glisse vers une valeur cible, indépendamment de la cadence ; direct en mouvement réduit */
SM.vers=function(o,k,c,dt,v){if(SM.reduit()){o[k]=c;return c}o[k]+=(c-o[k])*(1-Math.exp(-dt*(v||6)));if(Math.abs(c-o[k])<1e-4)o[k]=c;return o[k]};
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

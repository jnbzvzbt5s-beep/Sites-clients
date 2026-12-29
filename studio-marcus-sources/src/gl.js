/* ---------- Moteur WebGL maison : une scène = un triangle plein écran + un shader ---------- */
SM.sh=SM.sh||{};
SM.glOk=(function(){var r=null;return function(){if(r!==null)return r;try{var c=D.createElement('canvas'),g=c.getContext('webgl');r=!!(g&&g.getShaderPrecisionFormat(g.FRAGMENT_SHADER,g.HIGH_FLOAT).precision>0);var x=g&&g.getExtension('WEBGL_lose_context');x&&x.loseContext()}catch(e){r=false}return r}})();
/* o : {uniformes(set,t,dt), pixels (plafond), dprMax, min (échelle mini), textures:{nom:canvas}, vie:bool} */
SM.scene=function(cv,nom,o){
  o=o||{};
  var gl,prog,loc={},s={vit:false,pret:false,mort:false,ech:1,t:0},tx={},derniere=0,ema=16,compte=0,plafond=1,rAF=0,demande=true,saut=0;
  var boite=cv.parentNode;
  function rate(){s.mort=true;boite&&boite.classList.add('sans-gl');boite&&boite.classList.remove('avec-gl')}
  s.sain=function(){return s.pret&&!s.mort};
  if(!SM.glOk()||SM.sansGl){rate();s.demander=s.vivre=s.texture=s.demarrer=function(){};return s}
  function shader(type,src){var h=gl.createShader(type);gl.shaderSource(h,src);gl.compileShader(h);return h}
  var ext=null,vs,fs;
  function monter(){
    gl=cv.getContext('webgl',{alpha:!!o.alpha,premultipliedAlpha:true,antialias:false,depth:false,stencil:false,powerPreference:'high-performance'});
    if(!gl){rate();return}
    ext=gl.getExtension('KHR_parallel_shader_compile');
    vs=shader(gl.VERTEX_SHADER,'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}');
    fs=shader(gl.FRAGMENT_SHADER,'precision highp float;uniform vec2 uR;uniform float uT;\n'+SM.sh[nom]+'\nvoid main(){vec4 c=image(gl_FragCoord.xy);c.b=min(c.b,max(c.r,c.g));gl_FragColor=c;}');
    prog=gl.createProgram();gl.attachShader(prog,vs);gl.attachShader(prog,fs);gl.linkProgram(prog);
    attendre();
  }
  function attendre(){
    if(s.mort)return;
    if(ext&&!gl.getProgramParameter(prog,ext.COMPLETION_STATUS_KHR)&&!gl.isContextLost()){setTimeout(attendre,30);return}
    if(!gl.getProgramParameter(prog,gl.LINK_STATUS)){if(window.console)console.warn('Scène '+nom+' :',(gl.getShaderInfoLog(fs)||gl.getProgramInfoLog(prog)||'contexte perdu').slice(0,600));rate();return}
    gl.useProgram(prog);
    var b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
    var a=gl.getAttribLocation(prog,'p');gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0);
    loc={};s.pret=true;boite&&boite.classList.add('avec-gl');
    if(o.textures)Object.keys(o.textures).forEach(function(k,i){tx[k]={u:i,t:null};s.texture(k,o.textures[k])});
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
    var d=Math.min(window.devicePixelRatio||1,o.dprMax||1.75)*s.ech,max=(s.vit?(o.pixels||6e5):(o.pixelsPhoto||1.4e6));
    var W=w*d,H=h*d,k=Math.sqrt(Math.min(1,max/(W*H)));W=Math.max(8,Math.round(W*k));H=Math.max(8,Math.round(H*k));
    if(Math.abs(cv.width-W)>1||Math.abs(cv.height-H)>1){cv.width=W;cv.height=H}
    return true;
  }
  function image(t){
    rAF=0;if(s.mort||!s.pret)return;
    var dt=derniere?Math.min(100,t-derniere):16;derniere=t;
    if(s.vit){
      // définition adaptative : on vise 40 images par seconde au moins
      if(dt<90){ema+=(dt-ema)*.08;compte++}
      if(compte>24&&ema>26&&s.ech>(o.min||.34)){plafond=s.ech*.86;s.ech=Math.max(o.min||.34,s.ech*.78);compte=0;ema=20}
      else if(compte>160&&ema<17.6&&s.ech<plafond){s.ech=Math.min(plafond,s.ech*1.12);compte=0}
      // appareil très lent : une image sur deux ou trois, la page garde la priorité
      if(s.ech<=(o.min||.34)&&ema>44){saut=(saut+1)%3;if(saut){lancer();return}}
      s.t+=dt/1000;
    }
    if(!taille()){if(s.vit)lancer();return}
    demande=false;
    gl.viewport(0,0,cv.width,cv.height);set('uR',[cv.width,cv.height]);set('uT',s.t);
    if(o.uniformes)o.uniformes(set,s.t,dt/1000,s);
    gl.drawArrays(gl.TRIANGLES,0,3);
    s.images=(s.images||0)+1;
    if(s.vit||demande)lancer();
  }
  function lancer(){if(!rAF&&!s.mort)rAF=requestAnimationFrame(image)}
  s.demander=function(){demande=true;if(s.pret)lancer()};
  s.vivre=function(v){v=!!v&&!SM.reduit();if(v===s.vit)return;s.vit=v;derniere=0;compte=0;demande=true;if(s.pret)lancer()};
  s.demarrer=function(){if(gl||s.mort)return;monter()};
  cv.addEventListener('webglcontextlost',function(e){e.preventDefault();s.pret=false;boite&&boite.classList.remove('avec-gl')});
  cv.addEventListener('webglcontextrestored',function(){loc={};Object.keys(tx).forEach(function(k){tx[k].t=null});monter()});
  if('ResizeObserver' in window)new ResizeObserver(function(){s.demander()}).observe(cv);
  s.cv=cv;return s;
};
/* petit bruit partagé, ajouté en tête des shaders qui le demandent */
SM.shBruit='float h1(float n){return fract(sin(n)*43758.5453);}float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*vn(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}\n';

/* ---------- Le son de la platine : quatre morceaux composés et joués par la page, aucun fichier ---------- */
SM.son=(function(){
  var ac=null,sortie,volume,ana,moulin=null,cache={},etat={p:0,r:0,sr:1,n:1},spec=null,S={actif:false};
  var FB=33.333/60*2*Math.PI;
  /* lecture d'un disque : la vitesse suit le plateau, craquements compris. Partagé entre l'AudioWorklet et le repli. */
  function lire(e,L,R,taux){
    var b=e.b;if(!b){return}var n=b[0].length,q=e.sr/taux,i,x,f,j,g;
    for(i=0;i<L.length;i++){
      e.r+=(e.c-e.r)*e.k;e.t+=1/taux;e.p+=e.r*q*(1+.0011*Math.sin(e.t*3.49)+.0004*Math.sin(e.t*41));
      if(e.p>=n)e.p-=n;if(e.p<0)e.p+=n;
      j=e.p|0;f=e.p-j;g=j+1<n?j+1:0;x=Math.abs(e.r);var v=Math.min(1,x*2.2);
      if(Math.random()<.00016*x)e.cr=(Math.random()-.5)*.34*Math.random();
      e.cr*=.72;var h=(Math.random()-.5)*.0045*v+e.cr;
      L[i]=(b[0][j]+(b[0][g]-b[0][j])*f)*v+h;R[i]=(b[1][j]+(b[1][g]-b[1][j])*f)*v+h*.8;
    }
  }
  var CODE='var lire='+lire.toString()+';class Sillon extends AudioWorkletProcessor{constructor(){super();var e=this.e={b:null,sr:1,p:0,r:0,c:0,k:.0006,t:0,cr:0};this.m=0;this.port.onmessage=function(x){for(var k in x.data)e[k]=x.data[k]}}process(i,o){var c=o[0];lire(this.e,c[0],c[1]||new Float32Array(c[0].length),sampleRate);if(++this.m%6===0)this.port.postMessage({p:this.e.p,r:this.e.r});return true}}registerProcessor("sillon",Sillon);';
  function repli(){
    var e={b:null,sr:1,p:0,r:0,c:0,k:.0006,t:0,cr:0},n=ac.createScriptProcessor(2048,0,2);
    n.onaudioprocess=function(x){lire(e,x.outputBuffer.getChannelData(0),x.outputBuffer.getChannelData(1),ac.sampleRate);etat.p=e.p;etat.r=e.r};
    return {dire:function(d){for(var k in d)e[k]=d[k]},noeud:n};
  }
  function ouvrir(){
    if(ac){if(ac.state!=='running')ac.resume();return Promise.resolve()}
    var C=window.AudioContext||window.webkitAudioContext;if(!C)return Promise.reject();
    try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch(e){}
    ac=new C({latencyHint:'interactive'});ac.resume();
    volume=ac.createGain();volume.gain.value=.8;ana=ac.createAnalyser();ana.fftSize=2048;ana.smoothingTimeConstant=.78;sortie=ac.createDynamicsCompressor();sortie.threshold.value=-10;sortie.ratio.value=4;
    volume.connect(ana);ana.connect(sortie);sortie.connect(ac.destination);spec=new Uint8Array(ana.frequencyBinCount);
    var pr;
    try{
      if(!ac.audioWorklet)throw 0;
      var u=URL.createObjectURL(new Blob([CODE],{type:'text/javascript'}));
      pr=ac.audioWorklet.addModule(u).then(function(){
        var n=new AudioWorkletNode(ac,'sillon',{numberOfInputs:0,numberOfOutputs:1,outputChannelCount:[2]});
        n.port.onmessage=function(x){etat.p=x.data.p;etat.r=x.data.r};
        moulin={dire:function(d){n.port.postMessage(d)},noeud:n};URL.revokeObjectURL(u);
      }).catch(function(){moulin=repli()});
    }catch(e){moulin=repli();pr=Promise.resolve()}
    return pr.then(function(){moulin.noeud.connect(volume)});
  }

  /* ---- l'orchestre ---- */
  function hz(m){return 440*Math.pow(2,(m-69)/12)}
  function Orchestre(o,maitre){
    var bruit=o.createBuffer(1,o.sampleRate,o.sampleRate),d=bruit.getChannelData(0),g=1;for(var i=0;i<d.length;i++){g=(g*16807)%2147483647;d[i]=g/1073741823-1}
    function env(t,a,v,dec,dest,pan){var e=o.createGain();e.gain.setValueAtTime(.0001,t);e.gain.linearRampToValueAtTime(v,t+a);e.gain.exponentialRampToValueAtTime(.0001,t+a+dec);if(pan&&o.createStereoPanner){var p=o.createStereoPanner();p.pan.value=pan;e.connect(p);p.connect(dest||maitre)}else e.connect(dest||maitre);return e}
    function osc(type,f,t,fin,dest,det){var x=o.createOscillator();x.type=type;x.frequency.value=f;if(det)x.detune.value=det;x.connect(dest);x.start(t);x.stop(fin);return x}
    function filtre(type,f,q,dest){var x=o.createBiquadFilter();x.type=type;x.frequency.value=f;x.Q.value=q||.7;x.connect(dest);return x}
    function souffle(t,dur,dest){var s=o.createBufferSource();s.buffer=bruit;s.loop=true;s.connect(dest);s.start(t,(t*7.13)%1);s.stop(t+dur);return s}
    var A={
      contrebasse:function(t,m,dur,v){var e=env(t,.012,v,dur,null,-.08),f=filtre('lowpass',680,.8,e);osc('triangle',hz(m),t,t+dur+.1,f);osc('sine',hz(m),t,t+dur+.1,f);souffle(t,.02,filtre('bandpass',900,1,env(t,.001,v*.35,.03)))},
      basse:function(t,m,dur,v,co,q){var e=env(t,.004,v,dur),f=filtre('lowpass',co,q||2,e);f.frequency.setValueAtTime(co,t);f.frequency.exponentialRampToValueAtTime(Math.max(90,co*.25),t+dur);osc('sawtooth',hz(m),t,t+dur+.05,f);osc('square',hz(m-12),t,t+dur+.05,f)},
      piano:function(t,m,dur,v,pan){var e=env(t,.004,v,dur,null,pan||.22);osc('triangle',hz(m),t,t+dur+.1,e);osc('sine',hz(m)*2.003,t,t+dur+.1,env(t,.002,v*.28,dur*.35,null,pan||.22));osc('sine',hz(m)*4.01,t,t+.3,env(t,.001,v*.10,.12,null,pan||.22))},
      electrique:function(t,m,dur,v,pan){var e=env(t,.006,v,dur,null,pan||-.2),p=osc('sine',hz(m),t,t+dur+.1,e),md=o.createGain();md.gain.setValueAtTime(hz(m)*1.6,t);md.gain.exponentialRampToValueAtTime(hz(m)*.05,t+dur*.6);md.connect(p.frequency);osc('sine',hz(m)*1.0,t,t+dur+.1,md);osc('sine',hz(m)*7,t,t+.2,env(t,.001,v*.09,.09,null,pan||-.2))},
      nylon:function(t,m,dur,v){var e=env(t,.003,v,dur,null,.3),f=filtre('lowpass',2400,.7,e);f.frequency.exponentialRampToValueAtTime(500,t+dur);osc('triangle',hz(m),t,t+dur+.05,f);osc('sawtooth',hz(m),t,t+dur+.05,filtre('lowpass',900,.7,env(t,.002,v*.3,dur*.4,null,.3)))},
      souffleur:function(t,m,dur,v,type,co){var e=o.createGain(),f=filtre('lowpass',co||1500,1.2,e);e.connect(maitre);e.gain.setValueAtTime(.0001,t);e.gain.linearRampToValueAtTime(v,t+.045);e.gain.setValueAtTime(v*.86,t+Math.max(.05,dur*.75));e.gain.linearRampToValueAtTime(.0001,t+dur+.09);var x=osc(type||'sawtooth',hz(m),t,t+dur+.12,f);x.frequency.setValueAtTime(hz(m)*.965,t);x.frequency.linearRampToValueAtTime(hz(m),t+.05);var l=o.createOscillator(),lg=o.createGain();l.frequency.value=5.3;lg.gain.setValueAtTime(0,t);lg.gain.linearRampToValueAtTime(hz(m)*.012,t+Math.min(dur,.4));l.connect(lg);lg.connect(x.frequency);l.start(t);l.stop(t+dur+.12);souffle(t,dur,filtre('bandpass',hz(m)*2,2,env(t,.03,v*.10,dur)))},
      grosse:function(t,v,f0){var e=env(t,.002,v,.30),x=osc('sine',f0||120,t,t+.4,e);x.frequency.setValueAtTime(f0||120,t);x.frequency.exponentialRampToValueAtTime(44,t+.09);souffle(t,.012,filtre('lowpass',2500,.7,env(t,.001,v*.35,.012)))},
      claire:function(t,v,c){souffle(t,.25,filtre('bandpass',c||1900,.6,env(t,.001,v,.16)));souffle(t,.2,filtre('highpass',4200,.7,env(t,.001,v*.5,.11)));var x=osc('triangle',190,t,t+.15,env(t,.001,v*.6,.09));x.frequency.exponentialRampToValueAtTime(120,t+.08)},
      balai:function(t,v){souffle(t,.2,filtre('bandpass',3200,.4,env(t,.02,v,.13,null,-.15)))},
      charley:function(t,v,dec,pan){souffle(t,dec+.05,filtre('highpass',7600,.8,env(t,.001,v,dec,null,pan||.25)))},
      ride:function(t,v){var e=env(t,.001,v*.5,.42,null,.35),h=filtre('highpass',5200,.7,e);[3170,4211,5493,6420].forEach(function(f){osc('square',f,t,t+.5,h)});souffle(t,.4,filtre('highpass',8000,.8,env(t,.001,v*.7,.26,null,.35)))},
      cercle:function(t,v){osc('triangle',1720,t,t+.05,env(t,.001,v,.028,null,-.3));souffle(t,.02,filtre('bandpass',2600,3,env(t,.001,v*.6,.018,null,-.3)))},
      enclume:function(t,v){var e=env(t,.001,v,.55,null,.4);[523,1187,1741,2963,4120].forEach(function(f,i){osc('sine',f,t,t+.6,env(t,.001,v/(1+i*.7),.5/(1+i*.4),null,i%2?.4:-.4))});souffle(t,.03,filtre('highpass',3000,1,e))},
      accord:function(t,l,dur,v,saturee){l.forEach(function(m,i){osc('sawtooth',hz(m),t,t+dur,saturee,i%2?6:-5)});},
      nappe:function(t,l,dur,v){l.forEach(function(m,i){var e=o.createGain(),f=filtre('lowpass',900,.8,e);e.connect(maitre);e.gain.setValueAtTime(.0001,t);e.gain.linearRampToValueAtTime(v,t+dur*.4);e.gain.linearRampToValueAtTime(.0001,t+dur);osc('sawtooth',hz(m),t,t+dur,f,i*4-6);osc('sawtooth',hz(m),t,t+dur,f,6-i*3)})},
      env:env,osc:osc,filtre:filtre,o:o
    };
    return A;
  }
  var MORCEAUX=[
    /* Moselle Blues : douze mesures en fa, balais et contrebasse */
    {bpm:126,tps:48,jouer:function(A,T){
      var G=[[53,57,60,63],[58,62,65,68],[53,57,60,63],[53,57,60,63],[58,62,65,68],[58,62,65,68],[53,57,60,63],[50,54,57,60],[55,58,62,65],[48,52,58,62],[53,57,60,63],[48,52,58,64]];
      G.forEach(function(c,m){
        var r=c[0]-12,p=m%2?[r,r+10,r+9,r+7]:[r,r+4,r+7,r+9],s=G[(m+1)%12][0]-12;p[3]=s+(m%3?1:-1);
        p.forEach(function(n,i){A.contrebasse(T(m*4+i),n,.42,.52)});
        [0,1,1.667,2,3,3.667].forEach(function(b,i){A.ride(T(m*4+b),i%3===0?.13:.085)});A.balai(T(m*4+1),.20);A.balai(T(m*4+3),.22);A.charley(T(m*4+1),.05,.04);A.charley(T(m*4+3),.05,.04);
        if(m%4===0)A.grosse(T(m*4),.28,90);
        (m%2?[.667,2.667]:[1.667,3]).forEach(function(b,i){[c[1]+0,c[2]+0,c[3]+0,c[0]+14].forEach(function(n){A.piano(T(m*4+b),n,.55,.085)})});
      });
      var R=[[0,65,.5],[.667,68,.25],[1,70,.8],[2,71,.25],[2.333,72,.5],[3,68,.3],[3.667,65,1.1],[5.667,63,.25],[6,65,1.2]],B=[[0,72,.5],[.667,75,.25],[1,77,.8],[2,75,.3],[2.667,72,.5],[3.333,70,.25],[4,68,.5],[4.667,65,.3],[5,63,.7],[6,65,1.6],[9.667,60,.25],[10,63,.3],[10.667,65,1.2]];
      [[0,R],[16,R],[32,B]].forEach(function(x){x[1].forEach(function(n){A.souffleur(T(x[0]+n[0]),n[1],n[2]*60/126,.17,'sawtooth',1500)})});
      [[8.667,72],[9,75],[9.667,72],[10,70],[10.667,68],[11,65],[24.667,77],[25,75],[25.667,72],[26.333,75],[27,72]].forEach(function(n){A.piano(T(n[0]),n[1],.7,.15,.1)});
    }},
    /* Minuit à Esch : guitare saturée, batterie droite */
    {bpm:132,tps:32,jouer:function(A,T){
      var o=A.o,sat=o.createWaveShaper(),c=new Float32Array(1024),i;for(i=0;i<1024;i++){var x=i/512-1;c[i]=Math.tanh(x*7)}sat.curve=c;sat.oversample='2x';
      var am=o.createGain();am.gain.value=.16;var ba=A.filtre('lowpass',3400,.8,am);am.connect(A.maitre);sat.connect(A.filtre('highpass',110,.7,ba));
      [40,36,43,38,40,36,43,38].forEach(function(r,m){
        for(var e=0;e<8;e++){var t=T(m*4+e*.5),ac=e===0||e===3||e===6,g=o.createGain();g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(ac?.34:.20,t+.004);g.gain.exponentialRampToValueAtTime(.0001,t+(ac?.42:.12));g.connect(sat);[r,r+7,r+12].forEach(function(n,k){A.osc('sawtooth',440*Math.pow(2,(n+12-69)/12),t,t+.45,g,k*5-4)});A.basse(t,r,.2,.30,700,1);A.charley(t,e%2?.07:.11,e===7?.16:.035)}
        A.grosse(T(m*4),.8);A.grosse(T(m*4+2),.72);A.grosse(T(m*4+2.5),.6);A.claire(T(m*4+1),.42);A.claire(T(m*4+3),.44);
        if(m%4===0)A.charley(T(m*4),.22,1.1,-.3);if(m===7)[2.5,2.75,3,3.25,3.5,3.75].forEach(function(b,k){A.claire(T(28+b),.2+.04*k,1400+k*120)});
      });
      [[0,76,1],[1,79,.5],[1.5,78,.5],[2,76,1],[3,74,.5],[3.5,71,.5],[4,72,1.5],[5.5,74,.5],[6,76,2],[8,74,1],[9,79,1],[10,83,1.5],[11.500,81,.5],[12,78,2],[14,74,1],[15,71,1],[16,76,1],[17,79,.5],[17.5,81,.5],[18,83,1.5],[19.5,81,.5],[20,79,1.5],[21.5,76,.5],[22,72,1.5],[24,74,1],[25,79,1],[26,83,2],[28,81,1.5],[29.5,78,.5],[30,74,1.5]].forEach(function(n){var t=T(n[0]),d=n[2]*60/132,g=o.createGain();g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(.16,t+.02);g.gain.setValueAtTime(.13,t+d*.8);g.gain.linearRampToValueAtTime(.0001,t+d);g.connect(sat);A.osc('sawtooth',440*Math.pow(2,(n[1]-69)/12),t,t+d,g)});
    }},
    /* Saudade d'hiver : bossa lente, piano électrique et flûte */
    {bpm:76,tps:32,jouer:function(A,T){
      var C=[[50,65,69,72,76],[43,65,71,74,76],[48,64,67,71,74],[45,61,67,71,76],[50,65,69,72,76],[43,65,69,71,76],[52,62,67,71,74],[45,61,67,70,76]];
      C.forEach(function(c,m){
        [0,1.5,2,3.5].forEach(function(b,i){A.contrebasse(T(m*4+b),(i%2?c[0]+7:c[0])-12+(c[0]<46?12:0),.6,.40)});
        [0,1.5,3].forEach(function(b){c.slice(1).forEach(function(n,k){A.electrique(T(m*4+b)+k*.012,n,1.5,.062)})});
        [.5,1,1.75,2.5,3.25,3.75].forEach(function(b,i){A.nylon(T(m*4+b),c[1+(i*2+m)%4]+(i%3?0:12),.5,.11)});
        for(var e=0;e<16;e++)A.charley(T(m*4+e*.25),e%4===2?.045:.022,.03,-.35);
        (m%2?[1,2.5]:[0,1.5,3]).forEach(function(b){A.cercle(T(m*4+b),.20)});A.grosse(T(m*4),.36,85);A.grosse(T(m*4+1.5),.18,80);A.grosse(T(m*4+2),.30,85);
      });
      [[.5,81,1],[1.5,79,.5],[2,76,1.5],[4,77,.5],[4.5,76,.5],[5,74,1],[6.5,71,1.2],[8,72,.5],[8.5,74,.5],[9,76,2],[11.5,79,.4],[12,78,.5],[12.5,76,.5],[13,73,2.2],[16.5,81,1],[17.5,84,.5],[18,83,.5],[18.5,81,1.2],[20,79,.5],[20.5,77,.5],[21,76,.5],[21.5,74,1.6],[24,71,.5],[24.5,74,.5],[25,79,1.5],[27,76,.8],[28,77,.5],[28.5,76,.5],[29,73,.5],[29.5,74,2]].forEach(function(n){A.souffleur(T(n[0]),n[1],n[2]*60/76,.15,'triangle',2600)});
    }},
    /* Hochofen : machine, enclume et basse séquencée */
    {bpm:122,tps:32,jouer:function(A,T){
      var S=[33,33,45,33,36,33,45,40,33,33,45,43,31,33,43,45],m,i;
      for(m=0;m<8;m++){
        var d=m>=4&&m<6?-4:m===6||m===7?-2:0;
        for(i=0;i<16;i++){var k=(m*16+i)/128;A.basse(T(m*4+i*.25),S[i]+d,.15,i%4===0?.30:.22,260+1900*Math.pow(Math.sin(k*3.14159),2)+(i%4===0?300:0),7)}
        for(i=0;i<4;i++){A.grosse(T(m*4+i),.95,150);A.charley(T(m*4+i+.5),.15,.09);if(i%2)A.claire(T(m*4+i),.26,2300)}
        for(i=0;i<16;i++)if(i%2===0||i===11)A.charley(T(m*4+i*.25),.04,.02,-.4);
        A.enclume(T(m*4+1.75),.10);if(m%2)A.enclume(T(m*4+3.25),.13);
        A.nappe(T(m*4),[57+d,60+d,64+d,67+d],60/122*4.2,.022);
        if(m>1)for(i=0;i<8;i++)A.electrique(T(m*4+i*.5+(i%2?.0:.0)),[69,76,72,81,79,72,76,84][i]+d,.28,.07,i%2?.5:-.5);
      }
    }}
  ];
  function presser(n){
    if(cache[n])return cache[n];
    var M=MORCEAUX[n],sr=32000,noire=60/M.bpm,dur=M.tps*noire,C=window.OfflineAudioContext||window.webkitOfflineAudioContext;
    var o=new C(2,Math.ceil((dur+2)*sr),sr),mt=o.createGain(),cp=o.createDynamicsCompressor();mt.gain.value=.72;cp.threshold.value=-15;cp.ratio.value=3.5;cp.attack.value=.004;cp.release.value=.14;mt.connect(cp);cp.connect(o.destination);
    // petite pièce : deux échos courts qui donnent de l'air
    [[.031,.12],[.053,.09],[.117,.05]].forEach(function(r){var l=o.createDelay(.3),g=o.createGain();l.delayTime.value=r[0];g.gain.value=r[1];mt.connect(l);l.connect(g);g.connect(cp)});
    var A=Orchestre(o,mt);A.maitre=mt;M.jouer(A,function(b){return .02+b*noire});
    return cache[n]=new Promise(function(ok,non){o.oncomplete=function(e){ok(e.renderedBuffer)};var p=o.startRendering();if(p&&p.catch)p.catch(non)}).then(function(b){
      // la queue du morceau retombe sur son début : la boucle est sans couture
      var N=Math.round(dur*sr),l=[0,1].map(function(c){var s=b.getChannelData(c),x=new Float32Array(s.subarray(0,N));for(var i=N;i<s.length;i++)x[i-N]+=s[i];return x}),mx=0;
      l.forEach(function(x){for(var i=0;i<x.length;i+=3){var a=Math.abs(x[i]);if(a>mx)mx=a}});if(mx>0)l.forEach(function(x){for(var i=0;i<x.length;i++)x[i]*=.86/mx});
      return {l:l,sr:sr,n:N};
    });
  }
  S.jouer=function(n,vit){
    return Promise.all([ouvrir(),presser(n)]).then(function(r){
      var m=r[1];etat.sr=m.sr;etat.n=m.n;etat.p=0;S.actif=true;S.piste=n;
      moulin.dire({b:m.l,sr:m.sr,p:0,r:0,c:0,k:.0006});moulin.dire({c:vit||1,k:.00022});
    });
  };
  S.vitesse=function(v,k){if(moulin&&S.actif)moulin.dire({c:v,k:k||.0006})};
  S.arreter=function(vite){if(!S.actif)return;S.actif=false;if(moulin)moulin.dire({c:0,k:vite?.004:.00012});if(ac)setTimeout(function(){if(!S.actif&&ac.state==='running')ac.suspend()},vite?250:1900)};
  S.volume=function(v){S.vol=v;if(volume)volume.gain.setTargetAtTime(v,ac.currentTime,.03)};
  S.position=function(){return etat.p/etat.n};S.angle=function(){return etat.p/etat.sr*FB};S.allure=function(){return S.actif||Math.abs(etat.r)>.01?etat.r:0};
  /* 32 bandes, du grave à l'aigu */
  S.spectre=function(d){
    if(!ana)return false;ana.getByteFrequencyData(spec);var N=spec.length,i,k,a,b,m;
    for(i=0;i<32;i++){a=Math.floor(2*Math.pow(N*.62/2,i/32));b=Math.max(a+1,Math.floor(2*Math.pow(N*.62/2,(i+1)/32)));m=0;for(k=a;k<b;k++)m=Math.max(m,spec[k]);d[i]+=(Math.pow(m/255,1.5)*(.85+i*.012)-d[i])*.45}
    return true;
  };
  S.etat=function(){return {ctx:ac?ac.state:'aucun',p:etat.p,r:etat.r,actif:S.actif,worklet:!!(moulin&&window.AudioWorkletNode&&moulin.noeud instanceof AudioWorkletNode)}};
  S.presser=presser;
  D.addEventListener('visibilitychange',function(){if(D.hidden)S.arreter(true)});
  return S;
})();

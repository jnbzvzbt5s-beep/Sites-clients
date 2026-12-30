/* Petite boîte à dessin : tout le film est une fonction du temps, dessinée sur une toile de 1080 × 1920. */
const W=1080,H=1920,PI=Math.PI,TAU=PI*2;let g;
const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),lin=(a,b,u)=>a+(b-a)*u,seg=(t,a,b)=>cl((t-a)/(b-a));
const io=u=>u<.5?4*u*u*u:1-Math.pow(-2*u+2,3)/2,io2=u=>u<.5?2*u*u:1-Math.pow(-2*u+2,2)/2,out=u=>1-Math.pow(1-u,3),out5=u=>1-Math.pow(1-u,5),inn=u=>u*u*u;
const back=(u,c=1.7)=>1+(c+1)*Math.pow(u-1,3)+c*Math.pow(u-1,2),ressort=(u,f=3,a=6)=>u<=0?0:u>=1?1:1-Math.exp(-a*u)*Math.cos(u*f*TAU*.5);
const bosse=u=>Math.sin(PI*cl(u)),ha=n=>{const x=Math.sin(n*127.1+31.7)*43758.5453;return x-Math.floor(x)};
/* une valeur qui passe par des points : cle(t,[[0,1],[2,5,io]]) */
function cle(t,k){if(t<=k[0][0])return k[0][1];for(let i=1;i<k.length;i++)if(t<k[i][0])return lin(k[i-1][1],k[i][1],(k[i][2]||io2)(seg(t,k[i-1][0],k[i][0])));return k[k.length-1][1]}
const _c={};function rvb(h){if(_c[h])return _c[h];const n=parseInt(h.slice(1),16);return _c[h]=[n>>16,n>>8&255,n&255]}
function mel(a,b,u){const x=rvb(a),y=rvb(b);u=cl(u);return '#'+x.map((v,i)=>Math.round(lin(v,y[i],u)).toString(16).padStart(2,'0')).join('')}
const al=(h,a)=>{const c=rvb(h);return `rgba(${c[0]},${c[1]},${c[2]},${cl(a)})`};
const garde=f=>{g.save();f();g.restore()};
const en=(x,y,s,r,f)=>{g.save();g.translate(x,y);if(r)g.rotate(r);if(Array.isArray(s))g.scale(s[0],s[1]);else if(s!==1)g.scale(s,s);f();g.restore()};
const plein=(c,p)=>{g.fillStyle=c;p?g.fill(p):g.fill()},trait=(c,l,p)=>{g.strokeStyle=c;g.lineWidth=l;p?g.stroke(p):g.stroke()};
const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)},rr=(x,y,w,h,r,c)=>{g.beginPath();g.roundRect(x,y,w,h,r);if(c)plein(c)};
const rond=(x,y,r,c)=>{g.beginPath();g.arc(x,y,Math.max(0,r),0,TAU);if(c)plein(c)},ov=(x,y,a,b,c,r=0)=>{g.beginPath();g.ellipse(x,y,Math.max(0,a),Math.max(0,b),r,0,TAU);if(c)plein(c)};
const poly=(l,c)=>{g.beginPath();l.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.closePath();if(c)plein(c)};
const tr=(s,c)=>{const p=new Path2D(s);if(c)plein(c,p);return p};
const dv=(y0,y1,...c)=>{const d=g.createLinearGradient(0,y0,0,y1);c.forEach((x,i)=>Array.isArray(x)?d.addColorStop(x[0],x[1]):d.addColorStop(i/(c.length-1),x));return d};
const dh=(x0,x1,...c)=>{const d=g.createLinearGradient(x0,0,x1,0);c.forEach((x,i)=>Array.isArray(x)?d.addColorStop(x[0],x[1]):d.addColorStop(i/(c.length-1),x));return d};
/* une lueur additive */
function lueur(x,y,r,c,a,sx=1,sy=1){if(a<=.003||r<=0)return;g.save();g.globalCompositeOperation='screen';g.translate(x,y);g.scale(sx,sy);const d=g.createRadialGradient(0,0,0,0,0,r);d.addColorStop(0,al(c,a));d.addColorStop(.25,al(c,a*.58));d.addColorStop(.55,al(c,a*.2));d.addColorStop(1,al(c,0));g.fillStyle=d;g.fillRect(-r,-r,2*r,2*r);g.restore()}
/* ---- les titres : chaque mot monte de derrière une ligne, puis repart ---- */
const SERIF="'Instrument Serif'",SANS="'Instrument Sans'";
function mots(txt,x,y,t,t0,t1,o={}){
  const s=o.s||138,c=o.c||'#FBF0DC',po=o.po||SERIF,gr=o.gr||400,il=(o.il||1.0)*s;if(t<t0||t>t1+.5)return;
  g.save();g.font=`${gr} ${s}px ${po}`;g.letterSpacing=(o.es??-.018)*s+'px';g.textBaseline='alphabetic';const L=txt.split('\n');let n=0;
  L.forEach((l,i)=>{const m=l.split(' '),e=g.measureText(' ').width,la=m.map(w=>g.measureText(w).width),tot=la.reduce((a,b)=>a+b,0)+e*(m.length-1);let X=o.g?x:x-tot/2;const Y=y+i*il;
    m.forEach((w,k)=>{const d=(o.d??.055)*n++,u=out5(seg(t,t0+d,t0+d+.62)),v=t1>1e3?0:inn(seg(t,t1+d*.35,t1+d*.35+.3));
      if(u>0&&v<1){const fini=t>t0+d+.62&&t<t1+d*.35,om=seg(t,t0+d+.62,t0+d+.9)*(t1>1e3?1:1-seg(t,t1+d*.35-.18,t1+d*.35));g.save();if(!fini){g.beginPath();g.rect(X-s*.2,Y-s*1.12,la[k]+s*.4,s*1.46);g.clip()}g.translate(X,Y+(1-u)*s*1.5-v*s*1.55);g.rotate((1-u)*.07);
        if(o.om&&om>0&&fini){g.shadowColor=o.om.replace(/[\d.]+\)$/,x=>(parseFloat(x)*om).toFixed(3)+')');g.shadowBlur=s*.32}g.fillStyle=c;g.fillText(w,0,0);g.restore()}
      X+=la[k]+e});});g.restore()}
function texte(s,x,y,t,c,o={}){g.save();g.font=`${o.gr||500} ${t}px ${o.po||SANS}`;g.letterSpacing=(o.es||0)*t+'px';g.textAlign=o.a||'left';g.textBaseline=o.b||'alphabetic';g.fillStyle=c;g.fillText(s,x,y);const w=g.measureText(s).width;g.restore();return w}
/* une toile de côté, gardée en mémoire */
const _t={};function toile(n,w,h,f){if(_t[n])return _t[n];const c=document.createElement('canvas');c.width=w;c.height=h;const v=g;g=c.getContext('2d',{willReadFrequently:true});f();g=v;return _t[n]=c}

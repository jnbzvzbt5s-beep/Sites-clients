/* Le film « Vos excuses ? » : 25,6 secondes, 150 battements par minute. Un temps = 0,4 s = 24 images. Tout cogne dessus. */
const TP=.4,ANTON='Anton',NOIR='#140909',ROUGE='#E0182D',JAUNE='#FFC21A',PAPIER='#FFF1D8',BRAISE='#FF5A1F',EMAIL='studio.marcus.web@gmail.com';
{const p0=FILM.prepare;FILM.prepare=async function(e){await p0.call(this,e);await document.fonts.load('400 100px Anton','ÉÀÇ€«»')};
/* le flou de mouvement : plusieurs instants dans la même image, comme un obturateur ouvert */
FILM.image=async function(t,q){const e=this.e,c=this.c,n=this.e<.5?1:flou(t),x=c.getContext('2d');let A=this.acc;if(n>1&&!A){A=this.acc=document.createElement('canvas');A.width=c.width;A.height=c.height}
  for(let i=0;i<n;i++){g=x;g.setTransform(e,0,0,e,0,0);g.globalAlpha=1;g.globalCompositeOperation='source-over';g.filter='none';await cogneScene(t+i/n*.8/60);if(n>1){const a=A.getContext('2d');a.globalAlpha=1/(i+1);a.drawImage(c,0,0)}}
  return (n>1?A:c).toDataURL('image/jpeg',q||.9)}}
const flou=t=>[[.33,.5],[.73,.9],[1.3,1.6],[1.88,2.1],[2.35,2.5],[2.75,2.95],[3.15,4.12],[4.75,5],[6.35,6.65],[7.95,8.15],[9.2,9.75],[10.1,11],[12,12.15],[12.3,13.4],[14.4,14.5],[14.9,15.9],[16.35,16.55],[17.55,18.6],[19.55,21.8],[22.35,22.55],[23.95,24.1]].some(p=>t>=p[0]&&t<p[1])?10:1;

/* ---- les outils qui cognent ---- */
const CAP=(()=>{const m={};return s=>{if(!m[s]){g.save();g.font=`400 ${s}px ${ANTON}`;m[s]=g.measureText('H').actualBoundingBoxAscent;g.restore()}return m[s]}})();
/* la taille qui remplit une largeur */
function cale(txt,w,max=900){g.save();g.font=`400 100px ${ANTON}`;g.letterSpacing='1.2px';const l=g.measureText(txt).width;g.restore();return Math.min(max,w/l*100)}
/* Dans Anton, les accents touchent presque les capitales : on les pose à part, plus haut. */
const NUES={'É':'E','È':'E','Ê':'E','À':'A','Î':'I'};
function ligne(txt,s,x,y,ha2){const nu=[...txt].map(c=>NUES[c]||c).join(''),w=g.measureText(nu).width,x0=x-w/2;g.textAlign='left';g.fillText(nu,x0,y);
  [...txt].forEach((c,i)=>{if(!NUES[c])return;const lc=g.measureText(nu[i]).width-parseFloat(g.letterSpacing),m=x0+g.measureText(nu.slice(0,i)).width+lc/2,l=s*(c==='Î'?.06:.045),k=c==='Î'?.72:1;g.save();g.translate(m,y-l);g.scale(k,1);g.beginPath();g.rect(-s,-s*1.6,2*s,s*1.6-ha2*1.012);g.clip();g.fillText(c,-lc/2,0);g.restore()})}
/* un mot tombe de très près et s'écrase à sa place ; y : milieu des capitales */
function cogne(txt,x,y,s,t,t0,o={}){const q=t-t0+.05;if(q<0)return;const z=q<.05?lin(o.de||2.1,.93,q/.05):lin(.93,1,out(cl((q-.05)/.14))),h=CAP(Math.round(s));
  en(x,y,z,(o.r||0)+(o.rr||0)*(1-cl(q/.05)),()=>{g.globalAlpha=cl(q/.03+.4);g.font=`400 ${Math.round(s)}px ${ANTON}`;g.letterSpacing=(o.es??.012)*s+'px';g.textAlign='center';g.textBaseline='alphabetic';g.lineJoin='round';
    if(o.bloc){const n=o.prof||Math.round(s*.06);g.fillStyle=o.bloc;for(let i=n;i>0;i-=2)ligne(txt,s,i,h/2+i,h)}
    g.fillStyle=o.c||PAPIER;ligne(txt,s,0,h/2,h)})}
/* la caméra encaisse : somme des chocs passés */
function chocs(t,l){let x=0,y=0,r=0;for(const [t0,a]of l)if(t>=t0&&t<t0+.5){const q=t-t0,k=a*.8*Math.exp(-q*15);x+=Math.sin(q*52+t0)*k;y+=Math.cos(q*44+t0*3)*k;r+=Math.sin(q*40)*k*.0006}return [x,y,r]}
function camera(t,l,f,z=1){const c=chocs(t,l);g.save();g.translate(W/2+c[0],H/2+c[1]);g.rotate(c[2]);g.scale(z*1.035,z*1.035);g.translate(-W/2,-H/2);f();g.restore()}
/* la trame d'imprimerie : des points qui grossissent vers un bord */
function trame(c,a,bas=true){const T0=toile('trame'+c+bas,W,H,()=>{g.fillStyle=c;for(let j=0;j<62;j++)for(let i=0;i<36;i++){const x=i*31+(j%2?15.5:0),y=j*31.5,u=bas?y/H:1-y/H,r=16*Math.pow(cl((u-.42)/.58),.8);if(r>.6)rond(x,y,r,c)}});g.save();g.globalAlpha=a;g.drawImage(T0,-20,-20,W+40,H+40);g.restore()}
/* lignes de vitesse : elles filent en continu, sans clignoter */
function vitesse(x,y,t,c,a,r0=430,n=64){g.save();g.translate(x,y);for(let i=0;i<n;i++){const v=(ha(i*3)+t*(.9+ha(i*9)*.5))%1,b=(i+ha(i+7)*.8)/n*TAU,r=r0+v*760,w=.008+ha(i*5)*.018;g.fillStyle=al(c,a*Math.min(1,v*5)*(1-v));g.beginPath();g.moveTo(Math.cos(b)*r,Math.sin(b)*r);g.lineTo(Math.cos(b-w)*1700,Math.sin(b-w)*1700);g.lineTo(Math.cos(b+w)*1700,Math.sin(b+w)*1700);g.fill()}g.restore()}
/* l'étoile de l'impact */
function etoile(x,y,r,q,c,n=17){if(q<0||q>.2)return;const u=out(cl(q/.06)),v=1-inn(seg(q,.08,.2));for(const [k,f]of[[1,c],[.72,'#FFFFFF']]){g.beginPath();for(let i=0;i<n*2;i++){const a=i/n*PI+.2,l=(i%2?.52:1+(ha(i*3+n)-.5)*.55)*r*k*u*v;i?g.lineTo(x+Math.cos(a)*l,y+Math.sin(a)*l):g.moveTo(x+Math.cos(a)*l,y+Math.sin(a)*l)}g.closePath();plein(f)}}

/* ---- l'écran se brise : une image entière coupée en éclats autour du point d'impact ---- */
const _ec={};function morceaux(cx,cy,gr){const id=cx+','+cy+','+gr;if(_ec[id])return _ec[id];
  const R=[0,90,210,370,580,850,1200,1900],S=13,P=R.map((r,i)=>Array.from({length:S},(_,j)=>{if(!i)return [cx,cy];const a=(j+(i%2)*.5+(ha(i*17+j*5+gr)-.5)*.62)/S*TAU,q=r*(1+(ha(i*7+j*13+gr)-.5)*.26);return [cx+Math.cos(a)*q,cy+Math.sin(a)*q]})),L=[];
  for(let i=0;i<R.length-1;i++)for(let j=0;j<S;j++){const j2=(j+1)%S,a=P[i][j],b=P[i][j2],c=P[i+1][j],d=P[i+1][j2];if(!i)L.push([a,c,d]);else if(ha(i+j*3+gr)>.5)L.push([a,c,d],[a,d,b]);else L.push([a,c,b],[b,c,d])}
  return _ec[id]=L.map((p,k)=>{const x=(p[0][0]+p[1][0]+p[2][0])/3,y=(p[0][1]+p[1][1]+p[2][1])/3;return {p,x,y,a:Math.atan2(y-cy,x-cx),d:Math.hypot(x-cx,y-cy),k}}).filter(m=>m.x>-260&&m.x<W+260&&m.y>-260&&m.y<H+260)}
function eclats(im,cx,cy,q,gr){if(q<0||q>.72)return;const fo=1-seg(q,.5,.72);const L=morceaux(cx,cy,gr).slice().sort((a,b)=>b.d-a.d);
  for(const m of L){const h=ha(m.k*3+gr),h2=ha(m.k*7+gr),v=(2600-m.d*.9)*(.55+h*.7),f=q*2.1,dx=Math.cos(m.a)*v*f*.8,dy=Math.sin(m.a)*v*f*.8+(m.y>cy?900:-300)*q*q,z=1+q*(.4+h2*1.8),r=(h-.5)*9*q,ap=Math.cos(q*(4+h2*9));
    const X=m.x+dx,Y=m.y+dy;if(X<-700||X>W+700||Y>H+700||Y<-700)continue;
    g.save();g.globalAlpha=fo;g.translate(X,Y);g.rotate(r);g.scale(z,z*(.35+.65*Math.abs(ap)));g.beginPath();m.p.forEach((p,i)=>i?g.lineTo(p[0]-m.x,p[1]-m.y):g.moveTo(p[0]-m.x,p[1]-m.y));g.closePath();
    if(q>.02){g.save();g.translate(10,16);g.fillStyle='rgba(10,2,4,.28)';g.fill();g.restore()}
    g.save();g.clip();g.drawImage(im,-m.x,-m.y,W,H);g.fillStyle=ap>0?`rgba(255,255,255,${(.32*h2*cl(q*8)).toFixed(3)})`:`rgba(30,4,8,${(.45*cl(q*8)).toFixed(3)})`;g.fillRect(-900,-900,1800,1800);g.restore();trait('rgba(255,255,255,.85)',2.4/z);g.restore()}}
/* les fêlures avant la casse */
function felures(cx,cy,u,c,gr=1){if(u<=0)return;g.save();g.lineCap='round';for(let i=0;i<11;i++){let a=(i+ha(i+gr)*.7)/11*TAU,x=cx,y=cy;const n=9,L=(500+ha(i*3+gr)*900)*u;g.beginPath();g.moveTo(x,y);for(let k=0;k<n;k++){a+=(ha(i*11+k*5+gr)-.5)*.75;x+=Math.cos(a)*L/n;y+=Math.sin(a)*L/n;g.lineTo(x,y)}trait(c,lin(11,5,ha(i*9)));}g.restore()}

/* ---- 1. Un client vous cherche. Le faisceau passe sur vous sans s'arrêter. ---- */
function traque(t){
  const px=cle(t,[[0,-430],[.95,70],[1.6,690,inn]]),vo=seg(t,1.0,1.15);
  camera(t,[[.4,22],[.8,30]],()=>{
    rue(t,{x:px,y:-30,z:.92},1,{vit:0,rid:1,sec:1,lan:0,pan:0,ens:0,v:vo*.9,vd:vo});
    const bx=540+Math.sin(t*3.1-.6)*110,by=1180+Math.sin(t*5)*24,L=toile('noir',W,H,()=>{}),v=g;g=L.getContext('2d');g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='source-over';g.clearRect(0,0,W,H);g.fillStyle='rgba(14,4,8,.86)';g.fillRect(0,0,W,H);g.globalCompositeOperation='destination-out';
    const d=g.createRadialGradient(bx,by,140,bx,by,390);d.addColorStop(0,'rgba(0,0,0,1)');d.addColorStop(.72,'rgba(0,0,0,.92)');d.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=d;g.fillRect(0,0,W,H);g=v;g.drawImage(L,-30,-30,W+60,H+60);
    g.save();g.globalCompositeOperation='screen';const f=g.createLinearGradient(0,H+80,0,by);f.addColorStop(0,'rgba(255,226,150,.5)');f.addColorStop(1,'rgba(255,214,130,.1)');g.fillStyle=f;poly([[500,H+80],[580,H+80],[bx+350,by],[bx-350,by]]);g.fill();g.restore();lueur(bx,by,470,'#FFDf9A'.toUpperCase(),.42)});
  const c=chocs(t,[[.4,16],[.8,22]]);en(c[0],c[1],1,0,()=>{const o={c:PAPIER,bloc:'#7A0E1C'};cogne('UN CLIENT',540,300,cale('UN CLIENT',900),t,-1,o);cogne('VOUS',540,590,cale('UN CLIENT',900),t,.4,o);cogne('CHERCHE.',540,880,cale('UN CLIENT',900),t,.8,{...o,c:JAUNE})});
}
/* ---- 2. Il tape votre métier : il trouve les autres. ---- */
const NOMS=['Votre concurrent','Un autre concurrent','Encore un autre','Et encore un autre'],STORES=['#C41F34','#2F7A3F','#E0861A','#8E2A5A','#5E3A26','#D9573C'];
function carteAutre(i,y,k=1){const c=STORES[i%6];en(540,y,k,0,()=>{g.save();g.shadowColor='rgba(80,20,10,.28)';g.shadowBlur=36;g.shadowOffsetY=16;rr(-486,-150,972,300,38,'#FFFFFF');g.restore();
  rr(-450,-114,228,228,30,mel(c,'#FFF1D8',.74));rect(-424,-20,176,112,mel(c,'#1A0A0A',.35));rect(-408,-4,92,72,'#FFD27A');rect(-302,-4,40,96,'#FFE9B8');for(let q=0;q<6;q++){g.beginPath();g.moveTo(-436+q*33.4,-74);g.lineTo(-436+(q+1)*33.4,-74);g.lineTo(-436+(q+1)*33.4,-26);g.arc(-436+(q+.5)*33.4,-26,16.7,0,PI);g.closePath();plein(q%2?'#FFF6E4':c)}
  const n=NOMS[Math.min(i,3)];texte(n,-190,-24,n.length>17?64:70,'#2A1210',{gr:700,es:-.02});rr(-190,24,430,22,11,'#EBD6BE');rr(-190,66,300,22,11,'#F2E3CF');rr(296,20,150,72,36,c);texte('Ouvert',371,67,32,'#FFF6E4',{gr:600,a:'center'})})}
function liste(t){
  const def=t<3.2?0:lin(0,5200,Math.pow(seg(t,3.2,4),2.1));
  camera(t,[[2,14],[2.4,16],[2.8,18]],()=>{rect(-60,-60,W+120,H+120,'#FBE6C8');
    for(let i=0;i<40;i++){const t0=2+i*.4,y=600+i*336-def;if(y<-200||y>H+260)continue;const k=i<3?(t<t0-.05?0:lin(1.4,1,out5(seg(t,t0-.05,t0+.1)))):t<2.9?0:1;if(k>0){g.save();g.globalAlpha=i<3?seg(t,t0-.06,t0-.01):seg(t,2.95,3);carteAutre(i,y,k);g.restore()}}
    /* au-delà d'une certaine vitesse, des rayures qui clignotent seraient dangereuses (épilepsie) : les cartes fondent en un filé continu */
    const fi=seg(t,3.24,3.42);if(fi>0){const F=toile('file',W,1,()=>{const L=document.createElement('canvas');L.width=W;L.height=2016;const v=g;g=L.getContext('2d',{willReadFrequently:true});rect(0,0,W,2016,'#FBE6C8');for(let i=-1;i<7;i++)carteAutre(3+((i+6)%6),168+i*336);const d=g.getImageData(0,0,W,2016).data;g=v;const o=g.createImageData(W,1);for(let x=0;x<W;x++)for(let c=0;c<3;c++){let a=0;for(let y=0;y<2016;y++)a+=d[(y*W+x)*4+c];o.data[x*4+c]=a/2016;o.data[x*4+3]=255}g.putImageData(o,0,0)});g.save();g.globalAlpha=fi;g.imageSmoothingEnabled=false;g.drawImage(F,0,-60,W,H+120);g.restore();
      /* des filets pâles donnent la vitesse, sous le seuil de contraste */
      g.save();for(let i=0;i<34;i++){const x=54+ha(i*3)*972,l=300+ha(i*7)*700,y=H+l-((t-3.2)*(5200+ha(i)*5200)+ha(i*11)*2600)%(H+2*l);g.fillStyle=dv(y,y+l,al('#FFFFFF',0),al('#FFFFFF',.3*fi),al('#FFFFFF',0));g.fillRect(x,y,3+ha(i*5)*7,l)}g.restore()}
    if(t<2.02){const d=inn(seg(t,1.9,2.02))*900,n=Math.floor((t-1.6)/.05);rect(-60,1180+d,W+120,900,'#E9CFA9');['azertyuiop','qsdfghjklm','wxcvbn'].forEach((l,j)=>[...l].forEach((c,i)=>{const w=88,x=540+(i-(l.length-1)/2)*(w+12)-w/2,y=1230+j*160+d,p=(i*7+j*3)%10===n*3%10&&j===n%3;rr(x,y+6,w,130,16,'#C9A878');rr(x,y+(p?6:0),w,130,16,p?ROUGE:'#FFF8EA');texte(c,x+w/2,y+84+(p?6:0),56,p?'#FFF8EA':'#2A1210',{a:'center',gr:500})}));rr(270,1710+d,540,120,16,'#FFF8EA')}
    /* le champ reste en haut */
    g.fillStyle=dv(0,420,'#FBE6C8',[.82,'#FBE6C8'],al('#FBE6C8',0));g.fillRect(-60,-60,W+120,480);
    g.save();g.shadowColor='rgba(80,20,10,.25)';g.shadowBlur=30;g.shadowOffsetY=10;rr(54,196,972,148,74,'#FFFFFF');g.restore();rr(54,196,972,148,74);trait(ROUGE,6);rond(140,262,27);trait('#2A1210',9);g.beginPath();g.moveTo(160,283);g.lineTo(184,307);g.lineCap='round';trait('#2A1210',10);g.lineCap='butt';
    const s='votre métier, près d’ici',n=Math.ceil(lin(6,s.length,seg(t,1.6,1.9)));texte(s.slice(0,n),222,292,63,'#2A1210',{gr:600,es:-.015})});
  if(t>=3.3){const a=seg(t,3.3,3.6);g.save();g.globalAlpha=a;vitesse(540,960,t,'#C41F34',.08,620,46);g.restore()}
}
function etVous(t){camera(t,[[4,44]],()=>{rect(-60,-60,W+120,H+120,ROUGE);trame('#A80B22',.8);vitesse(540,900,t,'#FF5A4A',.32,560,54);const s=cale('VOUS ?',930);cogne('ET',540,900-CAP(Math.round(s))*.56-20,s,t,4,{c:PAPIER,bloc:'#5E0614'});cogne('VOUS ?',540,900+CAP(Math.round(s))*.56+20,s,t,4.0,{c:PAPIER,bloc:'#5E0614'})},1+.05*seg(t,4,4.8))}
/* ---- 3. Lui, il encaisse. Vous, vous attendez. ---- */
function caisse(t,l){/* l : les instants où elle s'ouvre */
  let o=0,av=9;for(const x of l){const q=t-x;if(q>=0&&q<av)av=q}if(av<9)o=av<.05?av/.05:Math.max(0,1-Math.pow(cl((av-.05)/.33),2)*.75);const sec=av<9?Math.sin(av*70)*9*Math.exp(-av*12):0;
  pieces(t,l,false);
  en(0,sec,[1+o*.02,1-o*.02],0,()=>{
    ov(0,372,430,40,'rgba(70,10,0,.3)');
    /* la monnaie derrière le tiroir */
    rr(-330,150,660,200,22,'#6E0F1E');rr(-330,150,660,40,14,'#8E1628');
    /* corps */
    g.beginPath();g.moveTo(-268,-210);g.quadraticCurveTo(0,-250,268,-210);g.lineTo(322,170);g.lineTo(-322,170);g.closePath();plein(dv(-240,170,'#F0384A','#B3142A'));
    g.beginPath();g.moveTo(-268,-210);g.quadraticCurveTo(0,-250,268,-210);g.lineTo(272,-180);g.quadraticCurveTo(0,-220,-272,-180);g.closePath();plein('#FF8A7A');
    /* afficheur */
    rect(-30,-300,60,90,'#8E1628');rr(-236,-452,472,170,26,'#8E1628');rr(-214,-432,428,130,14,'#2A0A0E');const n=l.filter(x=>t>=x).length;texte(n?'VENDU':'',0,-367+CAP(112)/2,112,JAUNE,{po:ANTON,gr:400,a:'center',es:.03});
    /* touches */
    for(let j=0;j<3;j++)for(let i=0;i<5;i++){const p=(i*3+j*5+n)%7===0&&av<.12?6:0,x=-176+i*88-(j-1)*0,y=-118+j*84;ov(x,y+12,35,31,'#6E0F1E');ov(x,y+p,34,30,(i+j)%4===0?JAUNE:'#FFF6E4');ov(x,y+p-4,22,17,al('#FFFFFF',.5))}
    /* manivelle */
    const m=-.5+o*1.15;en(306,-40,1,m,()=>{rr(-10,-170,22,180,10,'#FFD27A');rond(0,-180,34,'#2A0A0E');rond(-8,-190,12,'#7A3A3A')});rond(306,-40,30,'#D99A1E');rond(306,-40,14,'#8E5A10');
    /* tiroir */
    en(0,196+o*84,1+o*.16,0,()=>{if(o>.05){for(let i=0;i<4;i++)en(-210+i*140,-40-o*26,1,(ha(i*3+n)-.5)*.3,()=>{rr(-62,-52,124,110,6,i%2?'#3E8A4E':'#2F7A3F');rond(0,-8,25,'#BFE3A8')});rect(-322,-24,644,40,'#4A0812')}rr(-340,0,680,150,20,dv(0,150,'#E22A3E','#9E1024'));rr(-318,18,636,114,12);trait('#FF8A7A',5);rr(-70,58,140,34,17,JAUNE)});
  });
  pieces(t,l,true);
}
/* les pièces : la plupart jaillissent derrière la caisse, quelques-unes devant */
function pieces(t,l,devant){
  l.forEach((x,k)=>{const q=t-x;if(q<0||q>1.5)return;for(let i=0;i<24;i++){if((i%4===0)!==devant)continue;const g0=i%8?1:-1,a=devant?-PI/2+g0*(.75+ha(i*3+k*41)*.45):-PI/2+(ha(i*3+k*41)-.5)*2.1,v=(devant?1150:1300)+ha(i*7+k*13)*900,X=(devant?g0*260:(ha(i+k*5)-.5)*420)+Math.cos(a)*v*q,Y=(devant?190:-60)+Math.sin(a)*v*q+2300*q*q*.5,r=q*(9+ha(i)*9)+i,c=Math.cos(r),s=34+ha(i*11)*22;if(Y>1300)continue;en(X,Y,1,ha(i*5)*.8,()=>{ov(5,6,s*Math.max(.14,Math.abs(c)),s,'#A86A08');ov(0,0,s*Math.max(.14,Math.abs(c)),s,'#FFC21A');if(Math.abs(c)>.4){g.scale(Math.abs(c),1);rond(0,0,s*.76);trait('#E09A10',4);texte('€',0,s*.42,s*1.15,'#B87408',{gr:700,a:'center'})}})}});
}
function boule(x,y,r,rot,s=1){en(x,y,s,rot,()=>{g.lineCap='round';for(let i=0;i<46;i++){const a=ha(i)*TAU,b=a+1.2+ha(i*3)*2.4,q=r*(.55+ha(i*7)*.45);g.beginPath();g.arc((ha(i*5)-.5)*r*.4,(ha(i*9)-.5)*r*.4,q,a,b);trait(i%3?'#B98A52':'#7E5528',4.5)}g.lineCap='butt'})}
function duel(t){
  const u=out5(seg(t,6.4,6.56)),C=[4.8,5.2,5.6,6.0,6.4,6.8,7.2,7.6];
  camera(t,[[4.8,30],[5.2,10],[5.6,12],[6,14],[6.4,46],[6.8,6],[7.2,6],[7.6,6]],()=>{
    rect(-60,-60,W+120,H+120,JAUNE);rayons(540,lin(1180,430,u),18,BRAISE,.5,t*.5);trame('#F08A10',.75);
    const w=1-out5(seg(t,4.72,4.92));
    en(540,lin(1180,470,u)+w*1500,lin(1.16,.86,u),0,()=>caisse(t,C.map(x=>x+.0)));
    if(u<1){g.save();g.translate(0,-u*900);const s=cale('IL ENCAISSE.',900);cogne('LUI,',540,250,s*1.05,t,4.8,{c:NOIR,bloc:'#FF8A1A'});cogne('IL ENCAISSE.',540,540,s,t,5.2,{c:NOIR,bloc:'#FF8A1A'});g.restore()}
    if(u>0){g.save();const d=(1-u)*1300;g.beginPath();g.moveTo(-80,1010+d);g.lineTo(W+80,850+d);g.lineTo(W+80,H+80);g.lineTo(-80,H+80);g.closePath();g.clip();
      const L=toile('vous',W,H,()=>{}),v=g;g=L.getContext('2d',{willReadFrequently:true});g.setTransform(1,0,0,1,0,0);rue(t,{x:0,y:-290,z:.8},1,{vit:0,rid:1,sec:1,lan:0,pan:0,ens:0,v:0,vd:0});g=v;g.drawImage(L,0,d+260,W,H);rect(-80,700+d,W+160,1300,'rgba(20,4,10,.05)');
      /* toile d'araignée et buisson qui roule */
      const q=(t-6.7)/1.3;if(q>0){const x=lin(-160,1240,q),bo=Math.abs(Math.sin(q*PI*3.2));ov(x,1812,90-bo*30,14,'rgba(10,2,4,.5)');boule(x,1730-bo*120,86,q*13)}
      g.fillStyle=dv(860+d,1420+d,al(NOIR,.93),[.72,al(NOIR,.8)],al(NOIR,0));g.fillRect(-80,840+d,W+160,600);g.restore();
      g.beginPath();g.moveTo(-80,1010+d);g.lineTo(W+80,850+d);trait('#FFFFFF',16);
      const s=cale('VOUS ATTENDEZ.',900);cogne('VOUS,',540,1150,s*1.15,t,6.46,{c:PAPIER,bloc:'#7A0E1C'});cogne('VOUS ATTENDEZ.',540,1370,s,t,6.8,{c:PAPIER,bloc:'#7A0E1C'})}
  });
}
/* ---- 4. Vos excuses ? ---- */
function defi(t){const m=seg(t,8.8,9.6);camera(t,[[8,56],[8.8,26],[9.2,18]],()=>{rect(-60,-60,W+120,H+120,ROUGE);trame('#A80B22',.85);const s=cale('EXCUSES ?',900);
    felures(540,1010,out(seg(t,8.8,8.95))*.55+out(seg(t,9.2,9.34))*.45,'#5E0614',3);
    cogne('VOS',540,800,s*1.25,t,8,{c:PAPIER,bloc:'#5E0614'});cogne('EXCUSES ?',540,1130,s,t,8,{c:PAPIER,bloc:'#5E0614'})},1+.1*io2(m)+Math.sin(t*150)*.004*m)}
/* ---- 5. Trois excuses, trois coups ---- */
const COUPS=[{t:9.6,c:.8,l:['« C’EST TROP','CHER. »'],x:560,y:1000,f:'gant'},{t:12,c:.8,l:['« J’AI PAS','LE TEMPS. »'],x:520,y:940,f:'boulet'},{t:14.4,c:.8,l:['« ET SI ÇA ME','PLAÎT PAS ? »'],il:1.5,x:560,y:900,f:'masse'}];
const BULLES=['#FFD9C2','#FFE3A0','#FFD0DA'];
function excuse(k,t){const E=COUPS[k];rect(-80,-80,W+160,H+160,BULLES[k]);trame(['#F59A74','#F2B52E','#F28AA4'][k],.9);
  const q=t-E.t,z=q<.05?lin(.7,1.09,out(q/.05)):lin(1.09,1,out(cl((q-.05)/.13)));en(540,960,z*.95,-.035+k*.03,()=>{
    const b=()=>{g.beginPath();g.roundRect(-490,-330,980,620,90);g.moveTo(-60,280);g.lineTo(-330,520);g.lineTo(-250,270);g.closePath()};g.save();g.translate(16,20);b();plein(NOIR);g.restore();b();trait(NOIR,20);b();plein('#FFFFFF');
    const s=Math.min(cale(E.l[0],850),cale(E.l[1],850),250);E.l.forEach((l,i)=>cogne(l,0,-20+(i-.5)*s*(E.il||1.22),s,9,0,{c:NOIR}))})}
/* les trois armes ; q : temps depuis le coup */
function gant(q,x,y){const a=q<0?lin(-330,-560,io2(seg(q,-.42,-.12))):0,X=q<-.42?-900:q<-.12?lin(-900,-250,out(seg(q,-.42,-.3)))+lin(0,-140,io2(seg(q,-.3,-.12))):q<0?lin(-390,x,Math.pow(seg(q,-.12,0),2)):q<.1?lin(x,x+150,out(q/.1)):lin(x+150,-1100,io2(seg(q,.16,.5)));if(X<-880)return;
  en(X,y,1,q<0?-.05:.03,()=>{/* le ressort en accordéon */const L=X+900,n=9;for(const s of[1,-1]){g.beginPath();for(let i=0;i<=n;i++){const px=-270-L*i/n,py=(i%2?1:-1)*s*92;i?g.lineTo(px,py):g.moveTo(px,py)}g.lineJoin='round';trait('#4A1410',34);trait('#FFD27A',18)}for(let i=0;i<n;i++)rond(-270-L*(i+.5)/n,0,13,'#4A1410');
    rr(-330,-128,150,256,30,'#FFF6E4');rr(-330,-128,150,256,30);trait('#4A0812',12);for(const p of[-52,8,62])rect(-318,p,126,12,al('#E0182D',.7));
    g.beginPath();g.moveTo(-190,-150);g.bezierCurveTo(-120,-270,130,-290,220,-160);g.bezierCurveTo(300,-40,270,130,150,178);g.bezierCurveTo(30,226,-120,206,-190,150);g.closePath();plein(dv(-280,210,'#FF4A4F','#C1122A'));trait('#4A0812',14);
    g.beginPath();g.moveTo(-120,-40);g.bezierCurveTo(-60,-120,90,-90,96,-10);g.bezierCurveTo(100,70,-20,92,-96,50);trait('#8E0C1E',16);g.beginPath();g.moveTo(-110,-190);g.quadraticCurveTo(20,-250,130,-180);g.lineCap='round';trait('rgba(255,255,255,.6)',22);g.lineCap='butt'})}
function boulet(q,x,y){const L=1700,py=y-L,a=q<0?lin(1.15,0,Math.pow(seg(q,-.5,0),2.2)):-lin(0,.95,out(seg(q,0,.42))),X=x+Math.sin(a)*L,Y=py+Math.cos(a)*L;if(q>.45||q<-.5)return;
  g.save();g.setLineDash([46,20]);g.beginPath();g.moveTo(x,py);g.lineTo(X,Y);trait('#1E0C0C',34);trait('#8A6A5A',16);g.restore();en(X,Y,1,-a,()=>{rr(-46,-300,92,90,18,'#2A1210');rond(0,0,250,'#160808');const d=g.createRadialGradient(-90,-100,20,0,0,250);d.addColorStop(0,'#A88A7C');d.addColorStop(.35,'#5E403A');d.addColorStop(1,'#241010');rond(0,0,236);plein(d);ov(-96,-112,52,30,'rgba(255,246,230,.6)',-.7);for(const p of[[60,70,26],[110,-30,17],[-30,120,20]])ov(p[0],p[1],p[2],p[2]*.8,'rgba(20,6,6,.45)')})}
function masse(q,x,y){if(q<-.5||q>.5)return;const a=q<0?(q<-.16?lin(1.0,1.45,out(seg(q,-.5,-.16))):lin(1.45,0,Math.pow(seg(q,-.16,0),1.8))):lin(0,1.5,io2(seg(q,.12,.5))),R=900,px=x+R*.86,py=y+R*.5;
  en(px,py,1,a,()=>{en(x-px,y-py,1,Math.atan2(R*.5,R*.86),()=>{rr(0,-34,1250,68,34,dv(-34,34,'#D98A4A','#8E4E22'));rr(0,-34,1250,68,34);trait('#2A1008',10);const c=dh(-150,150,'#FFE9C8','#A88474','#4E302A');rr(-150,-270,300,540,34,c);rr(-150,-270,300,540,34);trait('#1E0A0A',14);rect(-143,-190,286,22,'rgba(30,10,10,.35)');rect(-143,168,286,22,'rgba(30,10,10,.35)');rr(-120,-240,40,480,20,'rgba(255,255,255,.45)')})})}
const ARMES={gant,boulet,masse};
async function reponse(k,t,ts){const q=t-ts;
  if(k===0){rect(-60,-60,W+120,H+120,'#1E0A10');rayons(540,880,20,ROUGE,.42,t*.7);trame('#7A0E1C',.8);const s=cale('299 €',890);cogne('DÈS',540,420,300,t,ts,{c:PAPIER,bloc:'#7A0E1C'});cogne('299 €',540,880,s,t,ts+.04,{c:JAUNE,bloc:ROUGE,prof:36});
    const e=out(seg(t,ts+.5,ts+.68));if(e>0){g.save();g.globalAlpha=e;texte('Prix fixe, annoncé d’avance.',540,1330+(1-e)*60,72,PAPIER,{gr:700,a:'center',es:-.02});g.restore()}}
  else if(k===1){rect(-60,-60,W+120,H+120,BRAISE);vitesse(540,900,t,'#FFD27A',.5,600,60);trame('#D9360E',.8);const a=cale('EN LIGNE EN',900),b=cale('7 À 14 JOURS.',900);cogne('EN LIGNE EN',540,600,a,t,ts,{c:NOIR,bloc:'#FFB02E'});cogne('7 À 14 JOURS.',540,950,b,t,ts+.06,{c:'#FFFFFF',bloc:'#7A1408',prof:26});
    const e=out(seg(t,ts+.5,ts+.68));if(e>0){g.save();g.globalAlpha=e;texte('Dès que j’ai vos photos',540,1230+(1-e)*60,72,NOIR,{gr:700,a:'center',es:-.02});texte('et vos textes.',540,1318+(1-e)*60,72,NOIR,{gr:700,a:'center',es:-.02});g.restore()}}
  else if(q<1.2){rect(-60,-60,W+120,H+120,'#0E5A3A');rayons(540,1300,18,'#2F8A4E',.55,t*.6);trame('#083E28',.8);const a=cale('MAQUETTE GRATUITE',910);cogne('MAQUETTE GRATUITE',540,300,a,t,ts,{c:PAPIER,bloc:'#052A1A'});cogne('SOUS 48 H.',540,560,cale('SOUS 48 H.',860),t,ts+.06,{c:JAUNE,bloc:'#052A1A'});
    for(const [i,id,de,dx,r,ti]of[[0,'forno',1200,-300,-.13,.16],[2,'vinyl',1500,300,.13,.26],[1,'thill',1368,0,0,.36]]){const im=await vue(id,de+Math.min(110,Math.floor(q*90))),u=q<ti?0:out5(seg(q,ti,ti+.2));if(u<=0)continue;const w=430,h=860;en(540+dx,(i===1?1350:1410)+(1-u)*1300,i===1?1:.86,r,()=>{g.save();g.shadowColor='rgba(2,20,12,.6)';g.shadowBlur=60;g.shadowOffsetY=30;rr(-w/2-14,-h/2-14,w+28,h+28,64,'#170E10');g.restore();g.save();g.beginPath();g.roundRect(-w/2,-h/2,w,h,50);g.clip();g.imageSmoothingQuality='high';g.drawImage(im,-w/2,-h/2,w,h);g.restore()})}
    const e=seg(q,.4,.5);g.save();g.globalAlpha=e;rr(196,716,688,74,37,'rgba(5,30,18,.88)');texte('Commerces imaginaires, démonstrations',540,765,34,PAPIER,{a:'center',gr:500});g.restore()}
  else{const v=ts+1.2;rect(-60,-60,W+120,H+120,JAUNE);rayons(540,880,18,'#FF9A1A',.6,t*.6);trame('#F08A10',.8);cogne('VOUS PAYEZ',540,660,cale('VOUS PAYEZ',900),t,v,{c:NOIR,bloc:'#FF7A1A'});cogne('APRÈS.',540,1010,cale('APRÈS.',860,420),t,v+.2,{c:ROUGE,bloc:'#7A0E1C',prof:26});
    const e=out(seg(t,v+.45,v+.62));if(e>0){g.save();g.globalAlpha=e;texte('Une fois le site en ligne',540,1330+(1-e)*60,72,NOIR,{gr:700,a:'center',es:-.02});texte('et validé par vous.',540,1418+(1-e)*60,72,NOIR,{gr:700,a:'center',es:-.02});g.restore()}}
}
async function coup(k,t){const E=COUPS[k],ts=E.t+E.c,q=t-ts;
  if(q<0){camera(t,[[E.t,20]],()=>{excuse(k,t);ARMES[E.f](q,E.x,E.y)},1+.03*seg(q,-.8,0));return}
  const l=[[ts,64]];if(k===2)l.push([ts+1.2,40],[ts+1.4,34]);
  const im=toile('casse'+k,W,H,()=>excuse(k,E.t+5));/* l'écran d'avant, figé, prêt à casser */
  await (async()=>{const c=chocs(t,l);g.save();g.translate(W/2+c[0],H/2+c[1]);g.rotate(c[2]);g.scale(1.035,1.035);g.translate(-W/2,-H/2);await reponse(k,t,ts);eclats(im,E.x,E.y,q,k*50+3);if(q<.5)ARMES[E.f](q,E.x,E.y);etoile(E.x,E.y,620,q,JAUNE);g.restore()})();
}
/* ---- 6. Votre concurrent voit peut-être cette vidéo : l'écran contient l'écran ---- */
const EC={x:300,y:880,w:480};EC.s=EC.w/W;EC.h=EC.w*H/W;
function niveau(t,n){
  rect(-80,-80,W+160,H+160,'#2A0A16');rayons(540,1290,16,'#5E1026',.6,t*.35);trame('#14060C',.9);
  /* la main qui tient le téléphone */
  const M='#C98458',M2='#A9663E';g.beginPath();g.moveTo(250,2100);g.lineTo(330,1690);g.quadraticCurveTo(540,1620,790,1700);g.lineTo(900,2100);g.closePath();plein(M2);
  for(let i=0;i<4;i++){g.beginPath();g.moveTo(740,1290+i*122);g.lineTo(EC.x+EC.w+44,1280+i*120);g.lineCap='round';trait(M2,96);g.lineCap='butt'}
  g.save();g.shadowColor='rgba(0,0,0,.6)';g.shadowBlur=70;g.shadowOffsetY=24;rr(EC.x-22,EC.y-22,EC.w+44,EC.h+44,66,'#0E0506');g.restore();rr(EC.x-22,EC.y-22,EC.w+44,EC.h+44,66);trait('#8A5A4A',4);
  g.save();g.beginPath();g.roundRect(EC.x,EC.y,EC.w,EC.h,46);g.clip();if(n>0){g.translate(EC.x,EC.y);g.scale(EC.s,EC.s);niveau(t,n-1)}else rect(EC.x,EC.y,EC.w,EC.h,'#2A0A16');g.restore();
  for(let i=0;i<4;i++){const y=1280+i*120;g.beginPath();g.moveTo(EC.x+EC.w+36,y);g.lineTo(EC.x+EC.w-4,y+4);g.lineCap='round';trait(M,88);g.lineCap='butt';rr(EC.x+EC.w-46,y-22,34,48,16,'#F2C2A0')}
  g.beginPath();g.moveTo(410,1900);g.quadraticCurveTo(170,1690,EC.x-14,1400);g.lineCap='round';trait(M,112);g.lineCap='butt';en(EC.x-2,1384,1,.4,()=>rr(-26,-34,46,62,22,'#F2C2A0'));
  g.beginPath();g.moveTo(170,2100);g.lineTo(230,1840);g.lineTo(930,1840);g.lineTo(990,2100);g.closePath();plein('#C41F34');rect(214,1826,732,44,'#8E1024');
  const s=cale('VOTRE CONCURRENT',900),o={c:PAPIER,bloc:'#7A0E1C'};cogne('VOTRE CONCURRENT',540,250,s,t,17.6,o);cogne('VOIT PEUT-ÊTRE',540,490,cale('VOIT PEUT-ÊTRE',860),t,18.0,o);cogne('CETTE VIDÉO.',540,725,cale('CETTE VIDÉO.',830),t,18.4,{...o,c:JAUNE})}
function miroir(t){const fx=EC.x/(1-EC.s),fy=EC.y/(1-EC.s),u=seg(t,19.6,20.8),n=.035*seg(t,17.6,19.6)+(.98-.035)*Math.pow(u,2),f=n%1,z=Math.pow(1/EC.s,f);
  camera(t,[[17.6,30],[18,24],[18.4,30]],()=>{g.save();g.translate(fx,fy);g.scale(z,z);g.translate(-fx,-fy);niveau(t,3);g.restore()});if(u>0){const d=g.createRadialGradient(fx,fy,200,fx,fy,1300);d.addColorStop(0,'rgba(42,10,22,'+(.55*u*u).toFixed(3)+')');d.addColorStop(1,'rgba(42,10,22,'+(.95*u).toFixed(3)+')');g.fillStyle=d;g.fillRect(0,0,W,H)}}
/* ---- 7. Écrivez avant lui. ---- */
function fin(t){const q=t-20.8,b=((q+1e-6)%.8)/.8,pu=q<3.2?Math.exp(-b*7):0;
  /* le fond ne tremble pas : un grand rouge vif qui vibre serait dangereux */
  const d=g.createRadialGradient(540,860,120,540,860,1300);d.addColorStop(0,'#F02A3A');d.addColorStop(.55,'#C4122A');d.addColorStop(1,'#5E0618');g.fillStyle=d;g.fillRect(-60,-60,W+120,H+120);rayons(540,860,18,'#FF6A3A',.28,t*.35);trame('#5E0618',.75);
  camera(t,[[20.8,44],[21.2,26],[21.6,30],[22.4,20],[24,34]],()=>{
    const l=FILM.logo,lh=212,lw=l.width/l.height*lh,k=out5(seg(q,0,.2));g.save();g.globalAlpha=k;g.shadowColor='rgba(50,2,12,.55)';g.shadowBlur=40;g.imageSmoothingQuality='high';g.drawImage(l,540-lw/2,150,lw,lh);g.restore();
    const o={c:PAPIER,bloc:'#4A0414',prof:22};cogne('ÉCRIVEZ',540,620,cale('ÉCRIVEZ',900,330),t,20.8,o);cogne('AVANT',540,930,cale('ÉCRIVEZ',900,330)*.86,t,21.2,o);cogne('LUI.',540,1215,cale('ÉCRIVEZ',900,330)*.86,t,21.6,{...o,c:JAUNE});
    const c=seg(t,22.4,22.52);if(c>0)en(540,1450,lin(1.7,1,out(c))*(1+.035*pu),0,()=>{g.globalAlpha=cl(c*3);g.save();g.shadowColor='rgba(40,2,10,.6)';g.shadowBlur=50;g.shadowOffsetY=16;rr(-478,-74,956,148,74,NOIR);g.restore();rr(-478,-74,956,148,74);trait(JAUNE,7);texte(EMAIL,0,20,60,JAUNE,{a:'center',gr:700,es:-.02})});
    const e=out(seg(t,23.2,23.36));if(e>0){g.save();g.globalAlpha=e;texte('Dès 299 €. Maquette gratuite sous 48 h.',540,1606+(1-e)*40,51,'#FFFFFF',{a:'center',gr:700,es:-.018});g.restore()}},1+.02*pu)}
async function cogneScene(t){
  if(t<1.6)traque(t);else if(t<4)liste(t);else if(t<4.8)etVous(t);else if(t<8)duel(t);else if(t<9.6)defi(t);else if(t<12)await coup(0,t);else if(t<14.4)await coup(1,t);else if(t<17.6)await coup(2,t);else if(t<20.8)miroir(t);else fin(t);
}

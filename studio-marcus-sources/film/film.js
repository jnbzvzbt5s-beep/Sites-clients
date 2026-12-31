/* Le film. 120 battements par minute : un temps = 0,5 s, une mesure = 2 s. Tout tombe dessus. */
const DUREE=42;
window.FILM={async prepare(e){this.e=e;const c=document.getElementById('c');c.width=W*e;c.height=H*e;this.c=c;g=c.getContext('2d',{willReadFrequently:true});
  await Promise.all(["400 80px 'Instrument Serif'","500 40px 'Instrument Sans'","600 40px 'Instrument Sans'","700 40px 'Instrument Sans'"].map(f=>document.fonts.load(f,'Éà€')));
  const im=new Image();im.src='/logo/complet-q.png';await im.decode();this.logo=im},
 /* la foule de téléphones va si vite qu'elle clignoterait : douze instants fondus par image */
 async image(t,q){const n=t>=17&&t<18&&this.e>=.5?12:1,x=this.c.getContext('2d');let A;if(n>1){A=this.acc||(this.acc=document.createElement('canvas'));A.width=this.c.width;A.height=this.c.height}
  for(let i=0;i<n;i++){g=x;g.setTransform(this.e,0,0,this.e,0,0);g.globalAlpha=1;g.globalCompositeOperation='source-over';g.filter='none';await dessine(t+i/n*.98/60);if(A){const a=A.getContext('2d');a.globalAlpha=1/(i+1);a.drawImage(this.c,0,0)}}
  return (A||this.c).toDataURL('image/jpeg',q||.9)}};
const _im=new Map();async function vue(id,n){const k=id+n;if(_im.has(k))return _im.get(k);const r=await fetch('/clips/'+id+'/'+String(n).padStart(4,'0')+'.jpg');if(!r.ok)throw new Error('image absente '+k);const b=await createImageBitmap(await r.blob());_im.set(k,b);if(_im.size>14){const p=_im.keys().next().value;_im.get(p).close();_im.delete(p)}return b}
const secousse=(t,t0,a,d=.45)=>{if(t<t0||t>t0+d)return [0,0];const u=1-(t-t0)/d;return [Math.sin(t*92)*a*u*u,Math.cos(t*77)*a*u*u]};
const ombre='rgba(30,8,14,.55)';

/* ---- 1. Le soir, vous fermez. ---- */
function rueSoir(t){
  const h=cle(t,[[0,0],[2.3,.1],[4.6,1]]),rid=t<1.42?0:t<2?inn(seg(t,1.42,2))*1:1,s=secousse(t,2,17);
  const re=t>2?Math.max(0,Math.sin((t-2)*26)*.02*(1-seg(t,2,2.35))):0;
  const zf=inn(seg(t,7.05,8)),pas=passe1(t),z0=cle(t,[[0,1.22],[1.9,1.12,io2],[3.6,.84,io]]),z=lin(z0,9.5,zf*zf);
  const cx=lin(0,pas.x+116,Math.min(1,zf*2.2)),cy=lin(cle(t,[[0,-150],[1.9,-95],[3.6,-10,io]]),pas.y-392,Math.min(1,zf*2.2)),recadre=(SOL-H*.5)*Math.min(1,zf*1.6);
  AMBI=mel('#F2B896','#B08296',h);
  rue(t,{x:cx+s[0]/z,y:cy+(recadre)/z+s[1]/z,z},h,{vit:1-seg(t,1.2,1.24),rid:rid-re,sec:t>1.4&&t<2.1?1:0,lan:t<4?lin(.35,1,seg(t,3,4)):1,pan:1-io(seg(t,.62,.98)),lune:lin(900,122,out(seg(t,2.6,5.2))),v:seg(t,3.6,3.7)*.9,vd:0},()=>{
    if(t>1.98&&t<3.2){const u=out(seg(t,1.98,3.2));for(let i=0;i<26;i++){const a=(ha(i)-.5)*2;ov(a*420+a*u*170,8-u*(20+ha(i*3)*70),16+u*44*ha(i*5),10+u*24*ha(i*5),al('#E8C0A0',.3*(1-u)))}}
    if(t>3.4)passant(t,pas)});
  const vo=1-seg(t,2.7,3.3);if(vo>0){g.save();g.globalAlpha=vo;g.fillStyle=dv(0,700,[0,'rgba(46,10,24,.78)'],[.62,'rgba(46,10,24,.62)'],[1,'rgba(46,10,24,0)']);g.fillRect(0,0,W,700);g.restore()}
  mots('Le soir,\nvous fermez.',540,300,t,.02,2.85,{s:150,om:ombre});
  const fl=inn(seg(t,7.8,8));if(fl>0)rect(0,0,W,H,al('#FFF6E6',fl));
  mots('Vos clients, eux,\ncherchent encore.',540,300,t,3.9,6.85,{s:138,om:ombre});
}
function passe1(t){const d=300*Math.max(0,Math.min(t,6.25)-3.5),m=1-io(seg(t,6.0,6.4));return {x:-860+d,y:118,s:1.08,d,m,tel:1,tete:lin(.42,.62,seg(t,6.2,6.6)),lum:1}}
/* ---- 2. L'écran du passant ---- */
function recherche(t){
  const c='#FFF6E6';rect(0,0,W,H,c);const e=seg(t,8,8.35);
  /* en-tête et champ */
  const y=430;texte('20:38',84,112,50,'#2A1410',{gr:600});for(let i=0;i<4;i++)rr(806+i*22,104-i*9-6,14,14+i*9,4,'#2A1410');g.beginPath();g.roundRect(912,74,82,38,11);trait('#2A1410',4.5);rr(919,81,58,24,6,'#2A1410');rr(999,85,6,16,3,'#2A1410');
  rr(70,y-96,940,176,88,'#FFFFFF');g.save();g.shadowColor='rgba(110,50,20,.22)';g.shadowBlur=50;g.shadowOffsetY=16;rr(70,y-96,940,176,88,'#FFFFFF');g.restore();g.lineWidth=5;g.strokeStyle=mel('#EAD6BC','#D9573C',e);g.beginPath();g.roundRect(70,y-96,940,176,88);g.stroke();
  g.beginPath();g.arc(166,y-14,30,0,TAU);trait('#7A4030',9);g.beginPath();g.moveTo(188,y+8);g.lineTo(212,y+32);g.lineCap='round';trait('#7A4030',10);g.lineCap='butt';
  const M='Votre nom',n=Math.floor(cl((t-8.02)/.085,0,M.length)),w=texte(M.slice(0,n),250,y+22,104,'#2A1410',{po:SERIF,gr:400});if(t<9&&(t<8.8||Math.floor(t*4)%2))rect(256+w,y-66,6,102,'#D9573C');
  /* le clavier qui s'enfonce */
  const kd=inn(seg(t,8.86,9.05))*900;if(kd<890){en(0,kd,1,0,()=>{rect(0,1150,W,H-1150,'#EFDCC2');const L=['azertyuiop','qsdfghjklm','wxcvbn'],cur=M.toLowerCase()[n-1];L.forEach((l,r)=>[...l].forEach((ch,i)=>{const lg=100,x=540+(i-(l.length-1)/2)*lg-43,Y=1200+r*158,on=ch===cur&&(t-8.02)/.085-n<.7&&t<8.8;rr(x,Y+(on?4:0),86,130,14,on?'#D9573C':'#FFFBF2');texte(ch,x+43,Y+82+(on?4:0),58,on?'#FFF6E6':'#3A1D1A',{a:'center',gr:500})}));rr(250,1674,580,120,16,'#FFFBF2');rr(850,1674,180,120,16,t>8.72&&t<8.9?'#A8322E':'#D9573C');g.beginPath();g.arc(934,1728,22,0,TAU);trait('#FFF6E6',8);g.beginPath();g.moveTo(950,1744);g.lineTo(966,1760);trait('#FFF6E6',9)})}
  /* recherche, puis rien */
  if(t>8.75&&t<9)for(let i=0;i<3;i++)rond(480+i*60,760-Math.abs(Math.sin((t-8.75)*9-i*.6))*30,15,'#D9573C');
  if(t>=9){const u=back(seg(t,9,9.28),2.4),s=secousse(t,9,12,.3);en(540+s[0],1000+s[1],u*1.14,0,()=>{
      en(0,-30,1.02,0,()=>{rr(-170,-170,340,300,18,'#6E4A44');rideauFer(-150,-120,300,232,1,0);store(-180,180,-176,60,9,'#8A5A50','#E8D2B8',0,1);rr(-96,-42,192,72,10,'#FFF3D8');texte('Fermé',0,10,54,'#7A2A22',{po:SERIF,gr:400,a:'center'})});
      texte('Aucun site trouvé.',0,300,124,'#7A2A22',{po:SERIF,gr:400,a:'center',es:-.018})})}
  /* l'écran s'éteint */
  const f=io(seg(t,9.72,10));if(f>0)rect(0,0,W,H,al('#170A16',f));
}
/* ---- 3. Ils vont ailleurs. Et si… ---- */
function rueVide(t){
  const d=300*Math.max(0,t-10.25),bl=t>13.42&&t<13.5||t>13.58&&t<13.62||t>13.72,z=lin(.84,1.0,io2(seg(t,11.8,14)));AMBI='#B08296';
  const la=1-seg(t,11.6,11.66);
  rue(t,{x:0,y:lin(-10,-60,io2(seg(t,11.8,14))),z},1,{vit:0,rid:1,lan:la,pan:0,lune:122,v:.9*(1-seg(t,12.1,12.2)),vd:.9*(1-seg(t,12.9,13.1)),ens:bl?.85:0},()=>passant(t,{x:-40+d,y:118,s:1.08,d,m:io(seg(t,10.25,10.6)),tel:1-io(seg(t,10.05,10.5)),tete:.5,lum:0}));
  rect(0,0,W,H,al('#0E050C',.34*seg(t,12,13)*(bl?.7:1)));const o=1-seg(t,10,10.3);if(o>0)rect(0,0,W,H,al('#170A16',o));
  mots('Alors ils vont\nailleurs.',540,300,t,10.35,11.75,{s:150,om:ombre});
  mots('Et si votre vitrine\nne fermait jamais ?',540,300,t,12.0,13.8,{s:134,om:ombre});
}
/* ---- 4. Tout s'allume, puis la boutique devient un téléphone ---- */
const THEMES=[['#3F5F34','#FFF1D6'],['#B3302C','#FFEBD2'],['#D98A22','#FFF6DC'],['#8E2A5A','#FFE3EC'],['#5E3A26','#F6DDB6'],['#D9573C','#FFF1D6'],['#6E7F2C','#FBF3CF']];
const ECR=[280,640,520,1060];
function decorCorail(a){if(a<=0)return;g.save();g.globalAlpha=a;const d=g.createRadialGradient(540,1150,80,540,1150,1250);d.addColorStop(0,'#FFB56B');d.addColorStop(.45,'#EE6B45');d.addColorStop(1,'#8E2442');g.fillStyle=d;g.fillRect(0,0,W,H);g.restore()}
function rayons(x,y,n,c,a,rot,r=1700){if(a<=0)return;g.save();g.translate(x,y);g.rotate(rot);g.fillStyle=al(c,a);for(let i=0;i<n;i++){g.rotate(TAU/n);g.beginPath();g.moveTo(0,0);g.lineTo(r,-r*Math.tan(PI/n/2));g.lineTo(r,r*Math.tan(PI/n/2));g.closePath();g.fill()}g.restore()}
/* la boutique (u=0) et son site (u=1), morceau par morceau */
function metamorphose(u,t,th,o={}){
  const z=.84,X=x=>540+x*z,Y=y=>SOL+8+y*z,R=(a,b,v=u)=>a.map((q,i)=>lin(q,b[i],v)),mur=[X(-440),Y(-1120),880*z,1120*z],E=ECR,c=R(mur,E),r=lin(0,58,cl(u*1.4));
  const P=(x,y,w,h)=>[E[0]+x,E[1]+y,w,h],S=(x,y,w,h)=>[X(x),Y(y),w*z,h*z];
  if(u<.45)en(X(0),Y(-1120),[z,z*(1-io(seg(u,0,.4)))],0,()=>{g.translate(0,1120);toit({})});
  if(u>.3){const k=io(seg(u,.3,1)),b=17*k;g.save();g.shadowColor='rgba(60,8,20,.5)';g.shadowBlur=80*k;g.shadowOffsetY=40*k;rr(c[0]-b,c[1]-b,c[2]+2*b,c[3]+2*b,r+b,'#1B1012');g.restore();rr(c[0]-b,c[1]-b,c[2]+2*b,c[3]+2*b,r+b);trait(al('#FFE0B8',.4*k),3)}
  g.save();g.beginPath();g.roundRect(...c,r);g.clip();rect(...c,mel('#E8C390',th[1],u));
  const fa=1-seg(u,.12,.5);if(fa>0){const F=toile('facade',900,1140,()=>{}),w=g;g=F.getContext('2d',{willReadFrequently:true});g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,900,1140);g.translate(440,1120);batiment(t,{vit:1,pan:1,f1:1,f2:1,f3:1});g=w;g.save();g.globalAlpha=fa;g.drawImage(F,0,0,880,1120,...c);g.restore()}
  const v=cl(u*1.15),f3=[[-324,-1058],[-62,-1058],[200,-1058]];
  g.save();g.globalAlpha=seg(u,.1,.42);f3.forEach((p,i)=>{const b=R(S(p[0],p[1],124,196),P(24+i*164,800,144,120));rr(...b,lin(2,16,u),mel('#FFC76B',['#FFD9A0','#FFC3B0','#E3E8B8'][i],u));g.save();g.beginPath();g.roundRect(...b,lin(2,16,u));g.clip();g.globalAlpha=seg(u,.3,.7);en(b[0]+b[2]/2,b[1]+b[3]*.98,1,0,()=>{bouquet(0,-26,86,[['#E8506A','#FFF1D8'],['#FFC23F','#FF8A3A'],['#FF8FA3','#FFFFFF']][i],5,i*9+2,t);seau(0,0,56,42,['#B4532E','#8E3348','#6E7F3C'][i])});g.restore()});g.restore();
  const he=R(S(-376,-560,500,400),P(0,150,520,416),v);g.save();g.beginPath();g.rect(...he);g.clip();en(he[0],he[1],[he[2]/500,he[3]/400],0,()=>interieur(0,0,500,400,t));g.restore();
  const ba=R(S(-420,-770,840,130),P(0,46,520,106));const hb=lin(ba[1],c[1]-2,seg(u,.3,.62)),lb=lin(0,14,seg(u,.3,.62));rect(ba[0]-lb,hb,ba[2]+2*lb,ba[1]+ba[3]-hb,th[0]);if(u<.4){g.save();g.globalAlpha=1-seg(u,.1,.4);g.beginPath();g.roundRect(ba[0]+26*z,ba[1]+31*z,ba[2]-52*z,84*z,3);trait(OR,3*z);g.restore()}en(ba[0]+ba[2]/2,ba[1]+ba[3]*lin(.72,.68,u),lin(.84,.74,u),0,()=>texte('Votre nom',0,0,86,'#FFE9C0',{po:SERIF,gr:400,a:'center'}));
  const st=R([X(-418),Y(-642),836*z,82*z],P(-6,150,532,54),v);store(st[0],st[0]+st[2],st[1],st[3],17,th[0],'#FFF6E2',t,.4*(1-u));
  const bo=R(S(158,-560,214,560),P(30,944,460,86)),ok=o.ok||0,ap=o.appui||0;en(bo[0]+bo[2]/2,bo[1]+bo[3]/2,1-ap*.05,0,()=>{rr(-bo[2]/2,-bo[3]/2,bo[2],bo[3],lin(3,43,u),mel(mel(VERT,th[0],u),'#5E8A2E',ok));const vi=1-seg(u,.2,.55);if(vi>0){g.save();g.globalAlpha=vi;const a=-bo[2]*.341,h0=-bo[3]*.4286,l=bo[2]*.682,h1=bo[3]*.589;rect(a,h0,l,h1,dv(h0,h0+h1,'#FFEDC2','#FFC57A'));g.strokeStyle='#6E8A56';g.lineWidth=4;g.strokeRect(a,h0,l,h1);g.strokeRect(-bo[2]*.313,bo[3]*.232,bo[2]*.626,bo[3]*.2);rond(-bo[2]*.406,bo[3]*.032,9,OR);const e=bo[3]/560;en(0,-bo[3]*.236,e,0,()=>{rr(-60,-30,120,60,8,'#FFF3D8');texte('Ouvert',0,12,37,'#2C4526',{po:SERIF,gr:400,a:'center'});g.beginPath();g.moveTo(-34,-28);g.lineTo(0,-62);g.lineTo(34,-28);trait('#3A2418',3)});g.restore()}g.save();g.globalAlpha=seg(u,.75,1);if(ok<.5)texte('Commander',0,15,46,'#FFF6E2',{gr:600,a:'center'});else{texte("C'est noté".replace("'",'’'),24,15,46,'#FFF6E2',{gr:600,a:'center'});g.beginPath();g.moveTo(-136,0);g.lineTo(-122,14);g.lineTo(-98,-14);g.lineCap='round';trait('#FFF6E2',8);g.lineCap='butt'}g.restore()});
  g.save();g.globalAlpha=seg(u,.86,1);const T0='#3A1D1A';texte('Bienvenue.',E[0]+30,E[1]+664,92,T0,{po:SERIF,gr:400,es:-.02});texte('Ouvert jour et nuit',E[0]+62,E[1]+722,32,T0,{gr:500});rond(E[0]+41,E[1]+711,9,'#7FA048');rr(E[0]+190,E[1]+14,140,38,19,'#120A0B');texte('20:38',E[0]+44,E[1]+44,27,'#FFF1D6',{gr:600});g.restore();
  g.restore();
}
function telTheme(i){return toile('tel'+i,640,1180,()=>{g.translate(60-ECR[0],60-ECR[1]);metamorphose(1,3+i,THEMES[i%THEMES.length])})}
function eveil(t){
  const u=t<15.2?0:t<16?io(seg(t,15.2,16)):1;
  if(t<17){
    const s=secousse(t,14,22,.5),z=cle(t,[[14,1.0],[14.35,.8,out],[15.2,.84]]);AMBI='#D8A8A0';
    const FO=seg(t,15.2,15.42),re=1-seg(t,15.42,15.62),nuit=vide=>rue(t,{x:s[0],y:lin(-60,-10,out(seg(t,14,14.35)))+s[1],z},1,{vit:1,rid:1-out5(seg(t,14,14.4)),sec:t<14.3?1:0,lan:1,pan:io(seg(t,14.4,14.7)),lune:122,ens:1,guir:out(seg(t,14,14.8)),f1:t>14.5?1:0,f2:t>14.75?1:0,f3:t>15?1:0,v:t>14.5?.9:0,vd:t>14.75?.9:0,vide});nuit(FO>=1);
    if(FO>=1&&re>0){const L=toile('avant',W,H,()=>{}),w=g;g=L.getContext('2d',{willReadFrequently:true});g.setTransform(1,0,0,1,0,0);nuit(false);g=w;const y0=SOL+9+58*z;g.save();g.globalAlpha=re;g.beginPath();g.rect(0,y0,W,H-y0);g.clip();g.drawImage(L,0,0,W,H);g.restore()}
    const f=1-seg(t,14,14.45);if(f>0){rayons(540,1230,18,'#FFE2A0',.5*f,t*.5);lueur(540,1230,1100,'#FFE9B8',.95*f)}
    decorCorail(io(seg(t,15.2,15.95)));
    if(u>0){rayons(540,1170,20,'#FFE2A0',.13*u,t*.16);const b=t>16?1+.055*Math.exp(-(t-16)*7)*Math.cos((t-16)*22):1,s2=secousse(t,16,14,.35);const L=FO<1?toile('meta',W,H,()=>{}):null,w=g;if(L){g=L.getContext('2d',{willReadFrequently:true});g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,W,H)}en(540+s2[0],1170+s2[1],b,0,()=>{g.translate(-540,-1170);metamorphose(u,t,THEMES[0],{appui:bosse(seg(t,16.42,16.62)),ok:seg(t,16.5,16.56)})});if(L){g=w;g.save();g.globalAlpha=FO;g.drawImage(L,0,0,W,H);g.restore()}
      if(t>16&&t<16.6){const q=seg(t,16,16.6);g.save();g.globalAlpha=(1-q)*.8;rr(262-q*150,622-q*150,556+q*300,1096+q*300,76+q*150);trait('#FFF1D6',14*(1-q));g.restore()}
      if(t>16.1&&t<16.98){const k=out(seg(t,16.1,16.44)),o2=1-seg(t,16.78,16.95);doigt(lin(900,600,k),lin(1900,1640,k),1-.2*bosse(seg(t,16.4,16.62)),o2,seg(t,16.5,16.95))}}
    /* pétales */
    if(t<16.4)for(let i=0;i<64;i++){const q=t-14-ha(i)*.12;if(q<0)continue;const a=-PI/2+(ha(i*3)-.5)*2.5,v=900+ha(i*7)*1300,x=540+Math.cos(a)*v*(1-Math.exp(-q*1.9))/1.9*1.5,y=1250+Math.sin(a)*v*(1-Math.exp(-q*1.9))/1.9*1.6+q*q*190;en(x+Math.sin(q*4+i)*22,y,.55+ha(i*5)*.9,q*(2+ha(i)*4)+i,()=>{g.globalAlpha=(1-seg(t,15.9,16.4))*lin(1,1-seg(y,60,120)*(1-seg(y,500,600)),seg(t,14.35,14.6));if(i%4)feuille(-20,0,44,0,['#FF8FA3','#FFD27A','#FFF1D8','#F2647A'][i%4]);else fleur(0,0,20,['#FF8FA3','#FFC23F'][i%8?1:0])})}
  }else{
    /* la foule de téléphones */
    decorCorail(1);const a=io2(seg(t,16.96,18.04)),b=0,z=lin(1,.66,a),cx=lin(0,0,b),cy=0;rayons(540,1170,20,'#FFE2A0',.13,t*.16);
    g.save();g.translate(540,lin(1170,1120,a));g.scale(z,z);g.rotate(-.05*a*(1-b));for(let j=-3;j<=3;j++)for(let i=-3;i<=3;i++){const n=i===0&&j===0?0:Math.floor(ha(i*7+j*31+3)*6.99),X=i*640+(j%2?320:0),Y2=j*1190,dd=Math.hypot(i,j),k=dd?lin(.7,1,out(seg(t,17.02,17.34))):1,op=dd?.8*io2(seg(t,17.16,17.66)):1;if(op<=0)continue;g.globalAlpha=op;en(X-(j%2?320:0)*(i===0&&j===0?1:0),Y2+Math.sin(t*5+dd*1.2)*14*a,k,0,()=>g.drawImage(telTheme(n),-320,-590))}g.restore();
    const vo=g.createLinearGradient(0,0,0,640);vo.addColorStop(0,al('#7A1E3C',.985));vo.addColorStop(.76,al('#8E2A42',.97));vo.addColorStop(1,al('#8E2A42',0));g.save();g.globalAlpha=seg(t,17.0,17.28);g.fillStyle=vo;g.fillRect(0,0,W,640);g.restore();
  }
  mots('Votre vitrine,',540,300,t,14.55,17.9,{s:150,om:ombre});mots('dans toutes les poches.',540,430,t,16.02,17.9,{s:118,om:ombre});
}
function doigt(x,y,s,o,onde=0){if(o<=0)return;g.save();g.globalAlpha=o;if(onde>0&&onde<1){rond(x,y,40+onde*90);trait(al('#FFFFFF',(1-onde)*.9),9*(1-onde)+1)}g.shadowColor='rgba(40,10,8,.5)';g.shadowBlur=26;g.shadowOffsetY=10;rond(x,y,42*s,'#FFF7EA');g.restore();g.save();g.globalAlpha=o;rond(x,y,42*s);trait('rgba(60,24,14,.35)',3);g.restore()}
/* ---- 5. Six boutiques, six verbes ---- */
const RAFALE=[
 {id:'lenz',de:756,v:1,mot:'fait envie.',c:['#D98444','#5A2212'],o:['bonbon','coeur','carre','bonbon']},
 {id:'becker',de:1172,v:1,mot:'fait goûter.',c:['#C9406E','#4A1034'],o:['raisin','bouteille','verre','raisin']},
 {id:'minett',de:1356,v:1.95,mot:'réserve.',c:['#F6AE38','#A8461A'],o:['biere','houblon','epi','biere']},
 {id:'vinyl',de:1500,v:1.3,mot:'fait écouter.',c:['#FF6A9E','#9E1A56'],o:['disque','note','etoile','note2']},
 {id:'forno',de:1200,v:1.9,mot:'prend commande.',c:['#F7663E','#94191E'],o:['part','tomate','basilic','flamme']},
 {id:'thill',de:1368,v:1.15,mot:'éblouit.',c:['#F9E6BE','#C98A3E'],o:['gemme','eclat','emeraude','bague'],n:1}];
function fondRafale(k,t){const R=RAFALE[k],d=g.createRadialGradient(540,1130,60,540,1130,1200);d.addColorStop(0,R.c[0]);d.addColorStop(1,R.c[1]);g.fillStyle=d;g.fillRect(0,0,W,H);rayons(540,1130,16,'#FFF1D0',R.n?.34:.12,t*.25+k)}
function jaillis(k,t,q,devant){const R=RAFALE[k];for(let i=0;i<20;i++){const av=i%5===0;if(av!==devant)continue;const a=i/20*TAU*1.0+ha(i+k*31)*.5;if(av&&Math.sin(a)<-.45)continue;const u=1-Math.exp(-q*5.2),r=(430+ha(i*3+k)*330)*u+q*46,x=540+Math.cos(a)*r*.92,y=1130+Math.sin(a)*r*1.28,s=(av?2.15:1.05+ha(i*7+k)*.75)*back(seg(q,.0,.28),1.6)*(1-inn(seg(q,.9,1)))*seg(y,av?610:560,av?720:650);if(s<=.02||y<560&&!av&&Math.abs(x-540)<430)continue;en(x,y,s,(ha(i*5+k)-.5)*1.1+q*(ha(i)-.5)*1.6,()=>{const n=R.o[i%R.o.length];if(n==='gemme')O.gemme();else O[n](t+i)})}}
async function rafale(t){
  const x=t-18,k=Math.min(5,Math.floor(x)),q=x-k,R=RAFALE[k];
  if(k>0&&q<.34){fondRafale(k-1,t);g.save();g.beginPath();g.arc(540,1130,40+1350*out(q/.34),0,TAU);g.clip();fondRafale(k,t);g.restore()}else fondRafale(k,t);
  jaillis(k,t,q,false);
  /* le téléphone tourne sur lui-même à chaque temps fort */
  const im=await vue(R.id,R.de+Math.min(118,Math.floor(q*60*R.v))),to=q<.17?Math.sin(q/.17*PI/2):q>.87&&k<5?Math.cos((q-.87)/.13*PI/2):1,co=1+.06*Math.exp(-q*8),w=560,h=1120,s=secousse(t,18+k,9,.25);
  en(540+s[0],1150+s[1],[Math.max(.02,to)*co,co],(1-to)*(q<.5?-.16:.16)+Math.sin(t*2)*.012,()=>{g.save();g.shadowColor='rgba(40,4,14,.55)';g.shadowBlur=90;g.shadowOffsetY=44;rr(-w/2-18,-h/2-18,w+36,h+36,80,'#170E10');g.restore();rr(-w/2-18,-h/2-18,w+36,h+36,80);trait('rgba(255,232,200,.45)',3.5);g.save();g.beginPath();g.roundRect(-w/2,-h/2,w,h,62);g.clip();g.imageSmoothingQuality='high';g.drawImage(im,-w/2,-h/2,w,h);if(q<.4){const e=lin(-900,900,q/.4);g.fillStyle=dh(e-160,e+160,'rgba(255,246,224,0)','rgba(255,246,224,.55)','rgba(255,246,224,0)');g.fillRect(-w/2,-h/2,w,h)}g.restore()});
  jaillis(k,t,q,true);
  const c=R.n?'#5A1E1A':'#FFF6E6',o=R.n?'rgba(255,240,205,.75)':ombre;g.save();mots('Elle',540,262,t,17.98,23.72,{s:118,c,om:o});g.restore();
  mots(R.mot,540,424,t,18+k-.02,18+k+.8,{s:R.mot.length>13?146:172,c,om:o,d:.04});
  rr(222,1800,636,68,34,R.n?'rgba(255,244,220,.86)':'rgba(30,8,14,.62)');texte('Commerces imaginaires, démonstrations',540,1845,31,c,{a:'center',gr:500});
  const f=inn(seg(t,23.84,24));if(f>0)rect(0,0,W,H,al('#170A16',f));
}
/* ---- 6. Vous dormez. Elle travaille. ---- */
const CARTES=[[25,'22:14','Nouvelle commande','38 €, retrait demain','#D9573C',0],[26,'23:47','Nouvelle réservation','4 personnes, samedi 20 h','#8E2A5A',1],[27,'02:31','Nouveau rendez-vous','mardi à 10 h','#C98A1E',2],[28,'06:05','Nouveau message','« Ouvert dimanche ? »','#5E7A2E',3]];
const ICONES=[()=>{g.beginPath();g.moveTo(-20,-8);g.lineTo(20,-8);g.lineTo(24,24);g.lineTo(-24,24);g.closePath();plein('#FFF6E6');g.beginPath();g.arc(0,-8,11,PI,TAU);trait('#FFF6E6',5)},()=>{rr(-26,-6,52,9,4,'#FFF6E6');rect(-4,0,8,24,'#FFF6E6');rect(-14,22,28,6,'#FFF6E6');for(const s of[-1,1]){ov(s*14,-16,6,9,'#FFF6E6')}},()=>{rr(-23,-20,46,44,7,'#FFF6E6');rect(-23,-10,46,5,'#C98A1E');rect(-14,-27,6,12,'#FFF6E6');rect(8,-27,6,12,'#FFF6E6');g.beginPath();g.moveTo(-10,7);g.lineTo(-2,15);g.lineTo(12,0);trait('#C98A1E',6)},()=>{rr(-25,-20,50,36,12,'#FFF6E6');poly([[-12,12],[4,12],[-14,28]],'#FFF6E6');for(let i=-1;i<2;i++)rond(i*12,-2,4,'#5E7A2E')}];
function chambre(t){
  const au=io2(seg(t,28.6,30)),re=Math.sin((t-24)*TAU/2.6)*1,z=1+.035*seg(t,24,30);AMBI=mel('#B892B0','#F0C0A0',au);
  g.save();g.translate(540,1100);g.scale(z,z);g.translate(-540,-1100);
  g.fillStyle=dv(0,H,mel('#241028','#8E4A4A',au),mel('#4A1E40','#D98A62',au),mel('#331432','#A85A4E',au));g.fillRect(-60,-60,W+120,H+120);for(let i=0;i<20;i++)rect(-30+i*60,-60,26,H,al('#FFD9C0',.022));
  /* fenêtre */
  const F=[62,650,400,490];rr(F[0]-26,F[1]-26,F[2]+52,F[3]+52,8,T('#C98F76'));g.save();g.beginPath();g.rect(...F);g.clip();g.fillStyle=dv(F[1],F[1]+F[3],mel('#1A0A18','#F2907A',au),mel('#4A1C38','#FFC27A',au),mel('#8E3A44','#FFE6B0',au));g.fillRect(...F);
  for(let i=0;i<34;i++)rond(F[0]+ha(i)*F[2],F[1]+ha(i*3)*F[3]*.8,1.6+ha(i*5)*1.8,al('#FFF0D2',(1-au)*(.4+.6*ha(i*9))));const mu=seg(t,24,29.4);lune(lin(110,430,mu),1000-Math.sin(mu*PI*.8+.2)*270,46,1-au*.9);
  for(let i=0;i<6;i++){const x=F[0]-20+i*78,h=90+ha(i*3)*90;poly([[x,F[1]+F[3]],[x,F[1]+F[3]-h],[x+40,F[1]+F[3]-h-46],[x+80,F[1]+F[3]-h],[x+80,F[1]+F[3]]],mel('#2A1020','#A8584A',au));rect(x+28,F[1]+F[3]-h+16,20,26,ha(i*7)>.45?mel('#FFC46A','#8E4A40',au):mel('#3A1828','#8E4A40',au))}g.restore();
  rect(F[0]+F[2]/2-7,F[1],14,F[3],T('#C98F76'));rect(F[0],F[1]+F[3]*.5-6,F[2],12,T('#C98F76'));rect(F[0]-44,F[1]+F[3]+24,F[2]+88,22,T('#DBA68A'));
  for(const s of[0,1]){const x=s?F[0]+F[2]-34:F[0]-52,b=Math.sin(t*1.2+s)*6;g.beginPath();g.moveTo(x,F[1]-62);g.lineTo(x+90,F[1]-62);g.quadraticCurveTo(x+(s?40:64)+b,F[1]+260,x+88+b,F[1]+F[3]+64);g.lineTo(x-4+b,F[1]+F[3]+64);g.quadraticCurveTo(x+(s?30:26),F[1]+260,x,F[1]-62);plein(T('#A8344A'));for(let i=1;i<4;i++){g.beginPath();g.moveTo(x+i*22,F[1]-62);g.quadraticCurveTo(x+i*18+4,F[1]+260,x+i*22+b,F[1]+F[3]+64);trait(T('#7E2238'),4)}}
  rr(F[0]-74,F[1]-78,F[2]+148,17,8,T('#E2B25C'));
  /* le rai de lune sur le lit */
  g.save();g.globalCompositeOperation='screen';g.fillStyle=dv(700,1700,al(mel('#E8B0A0','#FFD08A',au),.0),al(mel('#D8A0A8','#FFC070',au),.24));poly([[80,1140],[450,1140],[840,1720],[260,1720]]);g.fill();g.restore();
  /* sol et tapis */
  rect(-60,1716,W+120,300,T('#8A4A34'));for(let i=0;i<4;i++)rect(-60,1716+i*62,W+120,4,T('#5E2E24'));ov(420,1800,470,60,T('#C9573C'));ov(420,1800,400,44,T('#E8A04E'));
  /* le lit */
  rr(26,1196,58,560,18,T('#7A4028'));rr(26,1196,58,560,18);trait(T('#A05A38'),4);rr(770,1430,44,326,14,T('#7A4028'));rect(60,1640,730,58,T('#8E4C30'));rr(70,1520,716,130,26,T('#FFE9D0'));
  en(196,1470,1,-.05,()=>{rr(-124,-46,248,96,42,T('#FFF6E6'));rr(-124,10,248,40,20,al('#7A3A4A',.14))});
  /* la tête, tournée vers le plafond */
  en(214,1418+re*1.5,1,0,()=>{ov(-30,6,56,50,T('#2E1716'));rond(-84,-10,25,T('#2E1716'));ov(8,2,48,43,T('#C98458'));g.beginPath();g.moveTo(-34,-24);g.quadraticCurveTo(-4,-58,34,-36);g.quadraticCurveTo(4,-34,-8,14);g.quadraticCurveTo(-30,10,-34,-24);plein(T('#2E1716'));ov(-2,16,8,12,T('#B4744C'));poly([[44,-26],[60,-34],[50,-12]],T('#C98458'));g.beginPath();g.arc(24,-14,9,.1*PI,.9*PI);trait(T('#2E1716'),4.4);g.beginPath();g.moveTo(44,4);g.quadraticCurveTo(48,16,38,20);trait(T('#7A2A22'),4);ov(28,8,11,7,al('#E8604E',.35))});
  /* la couette, qui respire */
  const h=1352-re*9;g.beginPath();g.moveTo(262,1492);g.bezierCurveTo(268,1400,330,h,430,h);g.bezierCurveTo(560,h,600,1412,720,1398);g.quadraticCurveTo(806,1392,806,1470);g.lineTo(812,1690);g.quadraticCurveTo(540,1722,250,1690);g.closePath();g.save();g.clip();rect(200,1200,640,560,T('#D9573C'));const CC=['#F2B45A','#D9573C','#FFE3BE','#B3304A','#E88A4E'];for(let i=0;i<9;i++)for(let j=0;j<6;j++){const x=230+i*70,y=1330+j*70+Math.sin(i*.9+.4)*12-re*5*(1-j/6);poly([[x,y],[x+70,y+Math.cos(i*.9)*9],[x+70,y+70+Math.cos(i*.9)*9],[x,y+70]],T(CC[(i*2+j*3)%5]));if((i+j)%3===0)rond(x+35,y+35,11,T(CC[(i*2+j*3+2)%5]))}g.fillStyle=dv(1340,1710,'rgba(255,240,220,.10)','rgba(50,8,30,.42)');g.fillRect(200,1200,640,560);g.restore();
  g.beginPath();g.moveTo(256,1500);g.bezierCurveTo(268,1398,330,h-2,430,h-2);g.lineTo(436,h+34);g.bezierCurveTo(350,h+34,304,1430,296,1512);g.closePath();plein(T('#FFF1DA'));
  /* le chat ouvre un œil à chaque message */
  const n=CARTES.filter(c=>t>=c[0]).length,dc=n?t-CARTES[n-1][0]:9,oe=bosse(cl(dc/.8))*(n%2?1:.75);chat(t,662,1412+0,.92,oe,cl(1-dc*2)+0);
  for(let i=0;i<3;i++){const u=((t-24)/2.6+i/3)%1;g.save();g.globalAlpha=bosse(u)*.9;texte('z',292+u*90+Math.sin(u*7)*14,1350-u*170,38+u*46,'#FFE3BE',{po:SERIF,gr:400});g.restore()}
  /* table de nuit, réveil, téléphone */
  rr(846,1500,210,24,6,T('#B8704A'));rr(858,1524,186,240,6,T('#8E4C30'));for(const y of[1540,1646]){rr(874,y,154,90,6,T('#A05A38'));rond(951,y+45,9,T('#E2B25C'))}
  const he=n?CARTES[n-1][1]:'21:50';rr(860,1430,118,70,14,'#1E0F12');texte(he,919,1479,38,'#FF9A5E',{gr:600,a:'center'});lueur(919,1465,90,'#FF7A3E',.25);
  const vi=dc<.4?Math.sin(t*120)*3*(1-dc/.4):0,ec=n?.35+.65*Math.exp(-dc*1.3):.12;en(1018+vi,1500,1,.16,()=>{rr(-31,-116,62,116,12,'#170E10');rr(-26,-111,52,106,8,mel('#4A2A30','#FFF3D8',ec))});lueur(1010,1440,300,'#FFDFA8',.6*ec);
  g.restore();
  /* les messages montent */
  const TOP=1236;CARTES.forEach((c,i)=>{const a=t-c[0];if(a<0)return;const av=CARTES.slice(i+1).reduce((s,d)=>s+(t>=d[0]?back(seg(t,d[0],d[0]+.38),1.1):0),0),u=back(seg(a,0,.4),1.5),x=lin(1010,772,u),y=lin(1420,TOP-74,u)-av*158;en(x,y,.2+.8*u,0,()=>{g.globalAlpha=cl(a*9)*(1-seg(t,29.55,29.85));g.save();g.shadowColor='rgba(16,2,14,.5)';g.shadowBlur=44;g.shadowOffsetY=16;rr(-278,-70,556,140,30,'#FFF8EA');g.restore();rr(-256,-47,94,94,24,c[4]);en(-209,0,1.15,0,ICONES[c[5]]);texte(c[2],-140,-10,39,'#2A1410',{gr:700,es:-.012});texte(c[3],-140,38,34,'#5E3A30',{gr:500,es:-.008})})});
  mots('Vous dormez.',540,300,t,24.25,29.45,{s:150,om:ombre});mots('Votre site travaille.',540,440,t,26.02,29.45,{s:128,c:'#FFD27A',om:ombre});
  const ma=seg(t,25,25.4)*(1-seg(t,29.3,29.6));if(ma>0){g.save();g.globalAlpha=ma;texte('Démonstration. Commandes et réservations',540,1826,30,'#FBE9D6',{a:'center',gr:500});texte('avec la formule Sur-mesure, 649 €',540,1866,30,'#FBE9D6',{a:'center',gr:500});g.restore()}
  const o=1-seg(t,24,24.3);if(o>0)rect(0,0,W,H,al('#170A16',o));
  const f=inn(seg(t,29.6,30));if(f>0){lueur(262,900,2600*f,'#FFF1C8',1);rect(0,0,W,H,al('#FFEFC8',f))}
}
/* ---- 7. Le matin ---- */
function matin(t){
  const d=300*(Math.min(t,32.46)-30),m=1-io(seg(t,32.2,32.55)),z=cle(t,[[30,.88],[32,.8,out],[34,.83]]),po=back(seg(t,31.2,31.55),1.2),co=seg(t,31.45,31.9);
  AMBI='#FFF3E0';rue(t,{x:0,y:-140,z},2,{vit:1,rid:1-out(seg(t,30.25,30.95)),sec:t>30.25&&t<30.9?1:0,lan:0,porte:po,pan:t>30.9?1:0,dedans(){const a=AMBI;AMBI='#FFFFFF';if(co>0)commerce(t,262,lin(60,-6,out(co)),lin(.92,1.02,out(co)),seg(t,32,32.3));AMBI=a},
    ciel(){rayons(250,600,22,'#FFF6D0',.2,t*.05);for(let i=0;i<7;i++){const x=((t-30)*150+i*190)%1500-200,y=70+Math.sin(t*1.4+i)*16+i*13,b=Math.sin(t*13+i*1.3)*13;g.beginPath();g.moveTo(x-26,y-b);g.quadraticCurveTo(x-10,y-12,x,y);g.quadraticCurveTo(x+10,y-12,x+26,y-b);trait(al('#8E3A3E',.75),6)}}},
    ()=>passant(t,{x:-820+d,y:118,s:1.08,d,m,tel:1-io(seg(t,31.9,32.3)),tete:lin(.35,-.12,seg(t,31.9,32.3)),lum:.8,joie:seg(t,31.9,32.2),salut:t>32.25}));
  mots('Et cette fois,\non vous trouve.',540,300,t,31.0,33.6,{s:144,c:'#6E1E2C',om:'rgba(255,240,205,.8)'});
  const o=1-out(seg(t,30,30.55));if(o>0)rect(0,0,W,H,al('#FFEFC8',o));
}
/* ---- 8. À vous ---- */
function final(t){
  const a=io2(seg(t,34,35.2)),h=lin(2,4,a),n=seg(t,34.85,35.2);AMBI='#FFFFFF';
  const z=lin(.83,.66,io(seg(t,34,35.3))),y=lin(-140,-505,io(seg(t,34,35.3)));
  rue(t,{x:0,y,z},h,{vit:1,rid:0,lan:n,pan:1,ens:n,guir:out(seg(t,34.8,35.8)),f1:t>35?1:0,f2:t>35.5?1:0,f3:t>35.25?1:0,v:t>35?.9:0,vd:t>35.25?.8:0});
  g.save();g.globalAlpha=seg(t,34.6,35.3);const v=g.createLinearGradient(0,0,0,1240);v.addColorStop(0,'rgba(24,8,20,.72)');v.addColorStop(.8,'rgba(24,8,20,.6)');v.addColorStop(1,'rgba(24,8,20,0)');g.fillStyle=v;g.fillRect(0,0,W,1240);g.restore();
  const l=window.FILM.logo,lh=190,lw=l.width/l.height*lh,q=back(seg(t,36,36.4),1.3);if(q>0)en(540,232,q,0,()=>{g.imageSmoothingQuality='high';g.drawImage(l,-lw/2,-lh/2,lw,lh)});
  mots('Votre vitrine,\nouverte jour et nuit.',540,466,t,35.0,99,{s:128,om:ombre});
  const p=seg(t,37,37.4);if(p>0){const u=back(p,1.6);en(540,752,u,0,()=>{texte('Dès 299 €',0,34,150,'#FFD27A',{po:SERIF,gr:400,a:'center',es:-.015})})}
  const e1=out(seg(t,37.5,37.9)),e2=out(seg(t,37.75,38.15));g.save();g.globalAlpha=e1;texte('Maquette gratuite sous 48 h.',540,862+(1-e1)*26,47,'#FBF0DC',{a:'center',gr:600});g.globalAlpha=e2;texte('Vous payez une fois le site en ligne.',540,924+(1-e2)*26,47,'#FBF0DC',{a:'center',gr:500});g.restore();
  const c=seg(t,38.5,38.85);if(c>0){const u=back(c,1.5),pl=1+.016*Math.sin((t-38.5)*TAU)*seg(t,39,39.5);en(540,1042,u*pl,0,()=>{g.save();g.shadowColor='rgba(255,190,90,.55)';g.shadowBlur=60;rr(-440,-62,880,124,62,'#FFD27A');g.restore();texte('studio.marcus.web@gmail.com',0,17,53,'#2A1410',{a:'center',gr:700,es:-.012});const e=((t-38.9)%2)/.7;if(e>0&&e<1){g.save();g.beginPath();g.roundRect(-440,-62,880,124,62);g.clip();const x=lin(-560,560,e);g.fillStyle=dh(x-90,x+90,'rgba(255,255,255,0)','rgba(255,255,255,.75)','rgba(255,255,255,0)');g.fillRect(-440,-62,880,124);g.restore()}})}
  if(t>35)for(let i=0;i<22;i++){const q2=(t*.09+ha(i))%1;rond(ha(i*3)*W+Math.sin(t+i)*30,1750-q2*1500,2+ha(i*7)*3,al('#FFD9A0',.55*bosse(q2)))}
}
async function dessine(t){
  if(t<8)rueSoir(t);else if(t<10)recherche(t);else if(t<14)rueVide(t);else if(t<18)eveil(t);else if(t<24)await rafale(t);else if(t<30)chambre(t);else if(t<34)matin(t);else final(t);
}

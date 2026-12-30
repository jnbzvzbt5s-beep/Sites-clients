/* La boutique : dessinée en plein jour, puis baignée dans la lumière de l'heure. Origine au milieu du seuil, y vers le haut négatif. */
const VERT='#3F5F34',VERT2='#2C4526',BOIS='#5B3420',PIERRE='#E7C797',OR='#E2B25C',CREME='#FFF1D6';
function fleur(x,y,r,c,k=0){for(let i=0;i<6;i++)ov(x+Math.cos(i/6*TAU+k)*r*.62,y+Math.sin(i/6*TAU+k)*r*.62,r*.5,r*.42,c,i/6*TAU+k);rond(x,y,r*.34,'#FFE08A')}
function feuille(x,y,l,r,c){en(x,y,1,r,()=>{g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(l*.5,-l*.32,l,0);g.quadraticCurveTo(l*.5,l*.32,0,0);plein(c)})}
function bouquet(x,y,s,cs,n,seed,t=0){for(let i=0;i<n*2;i++){const a=-PI/2+(ha(seed+i)-.5)*2.5,l=s*(.55+ha(seed+i*3)*.5);feuille(x,y,l,a+Math.sin(t*1.1+i)*.02,i%3?'#5E8138':'#7FA048')}
  for(let i=0;i<n;i++){const a=-PI/2+((i+.5)/n-.5)*2.1,l=s*(.5+ha(seed+i*7+1)*.55),sw=Math.sin(t*1.3+i)*s*.012;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x,y-l*.5,x+Math.cos(a)*l+sw,y+Math.sin(a)*l);trait('#5E8138',s*.028);fleur(x+Math.cos(a)*l+sw,y+Math.sin(a)*l,s*(.15+ha(seed+i)*.05),cs[i%cs.length],i)}}
function seau(x,y,w,h,c){poly([[x-w/2,y-h],[x+w/2,y-h],[x+w*.38,y],[x-w*.38,y]],c);poly([[x,y-h],[x+w/2,y-h],[x+w*.38,y],[x+w*.05,y]],al('#2A0F08',.18));rr(x-w*.54,y-h-h*.09,w*1.08,h*.14,4,mel(c,'#FFFFFF',.22))}
/* les fenêtres de l'étage */
function croisee(x,y,w,h,vol,on,p){
  rr(x-w/2-15,y-h-15,w+30,h+30,3,mel(p,'#FFF3DA',.45));rect(x-w/2,y-h,w,h,mel('#3A2030','#FFC76B',on));
  if(on>.02){g.save();g.globalAlpha=on;g.fillStyle=dv(y-h,y,'#FFE9B4','#FFB75A');g.fillRect(x-w/2,y-h,w,h);for(const s of[-1,1]){g.beginPath();g.moveTo(x+s*w/2,y-h);g.lineTo(x+s*w*.08,y-h);g.quadraticCurveTo(x+s*w*.2,y-h*.5,x+s*w/2,y-h*.1);g.closePath();plein('rgba(200,90,48,.55)')}g.restore()}
  else{g.save();g.globalAlpha=.16;poly([[x-w/2,y-h*.5],[x+w*.1,y-h],[x+w*.4,y-h],[x-w/2,y-h*.1]],'#FFE8C8');g.restore()}
  const c=mel(p,'#FFF6E2',.7);rect(x-4,y-h,8,h,c);rect(x-w/2,y-h*.64,w,7,c);
  if(vol)for(const s of[-1,1]){const vx=s<0?x-w/2-15-w*.5:x+w/2+15;rr(vx,y-h-8,w*.5,h+16,2,vol);for(let i=0;i<11;i++)rect(vx+7,y-h+4+i*(h/11),w*.5-14,h/11-6,mel(vol,'#1A1208',.24))}
  rect(x-w/2-26,y+12,w+52,13,mel(p,'#FFF3DA',.62));rect(x-w/2-26,y+25,w+52,6,al('#3A1A10',.35))}
/* le store rayé, qui bat un peu au vent */
function store(x0,x1,y0,h,n,a,b,t=0,po=0){const w=(x1-x0)/n;for(let i=0;i<n;i++){const X=x0+i*w,c=i%2?b:a,o=(i-n/2)*po;poly([[X+o*.0,y0],[X+w,y0],[X+w+(i+1-n/2)*po,y0+h],[X+o,y0+h]],c)}
  g.fillStyle=dv(y0,y0+h,'rgba(255,255,255,.12)','rgba(40,10,0,.16)');g.fillRect(x0-po*n/2,y0,x1-x0+po*n,h);
  for(let i=0;i<n;i++){const X=x0+i*w+(i-n/2)*po,L=w+po,c=mel(i%2?b:a,'#2A1008',.14),f=h*.36+Math.sin(t*2.2+i*.7)*2.5;g.beginPath();g.moveTo(X,y0+h-1);g.lineTo(X+L,y0+h-1);g.lineTo(X+L,y0+h+f*.45);g.quadraticCurveTo(X+L/2,y0+h+f*1.45,X,y0+h+f*.45);g.closePath();plein(c)}}
/* l'intérieur de la vitrine, tout éclairé */
function interieur(x,y,w,h,t){
  g.save();g.beginPath();g.rect(x,y,w,h);g.clip();g.fillStyle=dv(y,y+h,'#FFF3CF','#FFD48A','#F7A64E');g.fillRect(x,y,w,h);
  for(let i=0;i<3;i++){const Y=y+h*(.2+i*.0)+i*h*.0;}
  rect(x,y+h*.3,w,9,'#B8703A');rect(x,y+h*.3+9,w,8,'rgba(110,50,20,.22)');
  const co=['#D9573C','#E9A13B','#7C9A4A','#E8839A','#8A3B4E','#F0D9A8'];for(let i=0;i<11;i++){const X=x+26+i*(w-40)/11,bw=26+ha(i)*12,bh=34+ha(i*3+2)*34;rr(X,y+h*.3-bh,bw,bh,5,co[i%6]);rect(X+4,y+h*.3-bh*.62,bw-8,bh*.22,'rgba(255,248,228,.75)');rect(X+bw*.24,y+h*.3-bh-6,bw*.52,8,'#8A4B28')}
  const S=y+h-8;rect(x,y+h-26,w,26,'#A35C2E');rect(x,y+h-26,w,6,'#D08A4C');
  const F=[[.13,.62,['#E8506A','#FF9DB0','#FFD9DE'],7,'#C4552E'],[.4,.78,['#FFC23F','#FF8A3A','#FFE8A6'],9,'#6E7F3C'],[.68,.6,['#F46A8A','#FFF1D8','#D93A55'],7,'#8E3348'],[.9,.7,['#FF9A5A','#FFD36A','#F2647A'],7,'#C98A35']];
  F.forEach((f,i)=>{const X=x+w*f[0],sh=h*.24,sw=w*.17;bouquet(X,y+h-26-sh*.86,h*.42*f[1],f[2],f[3],i*20+3,t);seau(X,y+h-26,sw,sh,f[4])});
  for(let i=0;i<3;i++){const X=x+w*(.18+i*.32);rect(X-1.5,y,3,h*.09,'#6B3A22');g.beginPath();g.moveTo(X-26,y+h*.15);g.quadraticCurveTo(X-22,y+h*.08,X,y+h*.08);g.quadraticCurveTo(X+22,y+h*.08,X+26,y+h*.15);g.closePath();plein('#8E3B26');ov(X,y+h*.155,17,7,'#FFFBE8')}
  g.restore()}
function rideauFer(x,y,w,h,k,sec=0){if(k<=0)return;const H2=h*k;g.save();g.beginPath();g.rect(x,y,w,h+4);g.clip();const pas=30,n=Math.ceil(h/pas)+1;rect(x,y,w,H2,'#5E443E');
  for(let i=0;i<n;i++){const Y=y+H2-26-(i+1)*pas+Math.sin(i*1.7+sec*60)*sec*2;if(Y+pas<y)break;g.fillStyle=dv(Y,Y+pas,[0,'#B79B86'],[.25,'#D9BFA6'],[.62,'#9A7C6C'],[.95,'#5E443E'],[1,'#4B332F']);g.fillRect(x,Y,w,pas+.6)}
  g.fillStyle=dv(y+H2-26,y+H2,'#8C6E60','#4A322D');g.fillRect(x,y+H2-26,w,26);rr(x+w/2-34,y+H2-18,68,10,5,'#2E1B18');g.fillStyle=dh(x,x+w,'rgba(30,10,10,.34)','rgba(30,10,10,0)','rgba(30,10,10,0)','rgba(30,10,10,.34)');g.fillRect(x,y,w,H2);g.fillStyle=dv(y,y+90,'rgba(20,6,6,.55)','rgba(20,6,6,0)');g.fillRect(x,y,w,Math.min(90,H2));g.restore()}
function lanterne(x,y,s){en(x,y,s,0,()=>{g.beginPath();g.moveTo(0,-62);g.quadraticCurveTo(0,-88,26,-88);trait('#2B1A14',7);poly([[-24,-44],[24,-44],[10,-66],[-10,-66]],'#2B1A14');poly([[-19,-42],[19,-42],[13,18],[-13,18]],'#FFE7AE');rect(-1.5,-42,3,60,'#2B1A14');rect(-15,18,30,8,'#2B1A14')})}
function pot(x,s,k,t){bouquet(x,-s*.78,s*1.12,k?['#FF8FA3','#FFD9DE','#E8506A']:['#FFC23F','#FFF1D8','#FF8A3A'],8,k?40:70,t);seau(x,0,s*.86,s*.8,'#B4532E')}
/* tout ce que la lumière du jour éclaire. e : { vit intérieur, rid rideau, porte 0..1 ouverte, nom, sec secousse, pan panneau } */
function toit(e){
  poly([[-452,-1120],[452,-1120],[392,-1300],[-392,-1300]],'#7A4038');for(let r=0;r<6;r++){const y=-1120-r*30,q=r*10;for(let i=0;i<23-r*0;i++){const x=-452+q+i*(904-2*q)/23;rr(x+1,y-30,(904-2*q)/23-2,33,[0,0,10,10],mel('#8A4A3E',i%3?'#74392F':'#9A5646',ha(i*7+r*13)*.8))}}
  poly([[238,-1390],[312,-1390],[312,-1240],[238,-1240]],'#A65E46');rect(230,-1402,90,18,'#7E4034');
  /* lucarne */
  poly([[-78,-1130],[78,-1130],[78,-1262],[-78,-1262]],PIERRE);poly([[-104,-1256],[104,-1256],[0,-1342]],'#6C362F');rect(-46,-1240,92,100,mel('#3A2030','#FFC76B',e.haut||0));rect(-3,-1240,6,100,CREME);rect(-46,-1194,92,5,CREME);
}
function batiment(t,e){
  toit(e);
  g.fillStyle=dv(-1120,-780,'#F0D2A2','#DFB580');g.fillRect(-440,-1120,880,1120);
  for(let i=0;i<26;i++){const x=-430+ha(i)*820,y=-1100+ha(i*5+1)*300;rr(x,y,34+ha(i)*26,13,4,al('#B97F4E',.16))}
  for(let i=0;i<9;i++)for(const s of[-1,1]){const w=i%2?34:52;rr(s<0?-440:440-w,-1116+i*37,w,34,2,mel('#F6E0B8','#D8B183',ha(i+s)*.6))}
  rect(-456,-1136,912,26,'#F8E6C4');rect(-448,-1110,896,10,'#C9A06C');
  croisee(-262,-862,124,196,VERT,e.f1||0,PIERRE);croisee(0,-862,124,196,VERT,e.f2||0,PIERRE);croisee(262,-862,124,196,VERT,e.f3||0,PIERRE);
  for(const [x,k]of[[-262,0],[262,1]]){rr(x-92,-866,184,38,5,'#8E4A2C');for(let i=0;i<13;i++)feuille(x-84+i*14,-862,24,-PI/2+(ha(i+k*9)-.5)*1.4,i%2?'#5E8138':'#86A84E');for(let i=0;i<9;i++)fleur(x-76+i*19,-882-ha(i*3+k)*16,12,['#E8506A','#FFC23F','#FFF1D8'][(i+k)%3],i)}
  /* devanture */
  rect(-420,-770,840,770,VERT);rect(-432,-786,864,22,'#6E8A56');rect(-432,-764,864,7,al('#101808',.4));
  rr(-404,-748,808,102,4,VERT2);g.lineWidth=3;g.strokeStyle=OR;g.beginPath();g.roundRect(-394,-739,788,84,3);g.stroke();
  /* vitrine et porte */
  const V=[-376,-560,500,400],D=[158,-560,214,560];
  interieur(...V,t);const nu=al('#2A1420',.9*(1-(e.vit??1)));rect(...V,nu);
  g.save();g.beginPath();g.rect(...D);g.clip();g.fillStyle=dv(-560,0,'#FFE9B8','#F7A64E');g.fillRect(...D);rect(D[0],-60,D[2],60,'#A5622F');rect(...D,nu);if(e.dedans)e.dedans();g.restore();
  const po=e.porte||0;/* le battant s'ouvre vers l'intérieur : il se rétrécit */
  en(D[0]+D[2],0,[1-po*.78,1],0,()=>{const w=D[2];g.beginPath();g.rect(-w,-560,w,560);g.rect(-w+34,-520,w-68,330);plein(mel(VERT,'#101808',.12+po*.2),(()=>{const p=new Path2D();p.rect(-w,-560,w,560);p.rect(-w+34,-520,w-68,330);g.save();g.fillStyle=mel(VERT,'#101808',.12+po*.2);g.fill(p,'evenodd');g.restore();return new Path2D()})());
    g.save();g.globalAlpha=.35;rect(-w+34,-520,w-68,330,mel('#3A2030','#FFDFA0',e.vit??1));g.restore();g.strokeStyle='#6E8A56';g.lineWidth=5;g.strokeRect(-w+34,-520,w-68,330);g.strokeRect(-w+40,-150,w-80,112);rond(-w+20,-262,11,OR);rr(-w+15,-262,10,52,5,OR);
    /* le panneau Ouvert / Fermé */
    const pn=e.pan??1,sx=Math.cos((1-pn)*PI);g.beginPath();g.moveTo(-w/2-34,-440);g.lineTo(-w/2,-474);g.lineTo(-w/2+34,-440);trait('#3A2418',3);en(-w/2,-412,[Math.max(.04,Math.abs(sx)),1],0,()=>{rr(-60,-30,120,60,8,sx>0?'#FFF3D8':'#7A2A22');texte(sx>0?'Ouvert':'Fermé',0,12,37,sx>0?'#2C4526':'#FFE9CF',{po:SERIF,gr:400,a:'center'})})});
  g.strokeStyle='#6E8A56';g.lineWidth=11;g.strokeRect(V[0],V[1],V[2],V[3]);g.lineWidth=7;g.beginPath();g.moveTo(V[0]+V[2]/2,V[1]);g.lineTo(V[0]+V[2]/2,V[1]+V[3]);g.stroke();
  g.save();g.globalAlpha=.13;poly([[-360,-400],[-230,-560],[-150,-560],[-360,-300]],'#FFFFFF');poly([[-90,-160],[60,-360],[60,-280],[-30,-160]],'#FFFFFF');g.restore();
  for(const[x,w]of[[-376,240],[-126,250]]){g.strokeStyle='#6E8A56';g.lineWidth=5;g.strokeRect(x+10,-138,w-20,92)}
  rect(-420,-26,578,26,VERT2);
}
function rideauBoutique(e){rideauFer(-398,-604,796,604,e.rid||0,e.sec||0)}
function habillage(t,e){
  /* store, enseigne, lanternes, pots */
  store(-418,418,-642,82,17,e.c1||VERT,e.c2||'#FFF1D6',t,.9);
  g.save();g.beginPath();g.rect(-394,-745,788,96);g.clip();texte(e.nom||'Votre nom',0,-672,86,'#FFE6B0',{po:SERIF,gr:400,a:'center',es:.005});g.restore();
  lanterne(-428,-600,.95);en(428,-600,[-.95,.95],0,()=>lanterne(0,0,1));
  if(!e.sansPots){pot(-452,118,0,t);pot(420,104,1,t)}
}
/* les voisines, dans l'ombre */
function voisines(t,e){
  const v=(x,w,h,m,s,on)=>{g.fillStyle=dv(-h,0,mel(m,'#FFE2B0',.12),m);g.fillRect(x,-h,w,h);poly([[x-14,-h],[x+w+14,-h],[x+w-46,-h-150],[x+46,-h-150]],'#5C2F2E');rect(x-12,-h-14,w+24,22,mel(m,'#FFF3DA',.5));
    for(let e2=0;e2<2;e2++)for(let i=0;i<3;i++)croisee(x+w*(.2+i*.3),-h+260+e2*300,96,170,s,on[(e2*3+i)%on.length],m);
    rect(x+16,-560,w-32,560,mel(m,'#1A0C10',.62));rr(x+34,-544,w-68,70,3,mel(m,'#1A0C10',.78));rect(x+40,-430,w-80,290,mel('#2B1620','#FFC46A',on[6]||0))};
  v(-1000,548,1230,'#B8685A','#7A3440',[0,e.v||0,0,0,0,e.v||0,0]);v(452,560,1080,'#C99052','#6E4A2A',[e.v||0,0,0,0,e.v||0,0,e.vd||0]);
  store(476,988,-470,74,11,'#8E2F2A','#F3D9A8',t,.6);store(-976,-468,-470,70,11,'#6E2B45','#EBC9B0',t,.6)}
/* une guirlande de bulbes : k allume de proche en proche */
function guirlande(x0,y0,x1,y1,f,n,k,t,sc=1){const P=u=>[lin(x0,x1,u),lin(y0,y1,u)+f*4*u*(1-u)+Math.sin(t*1.1+u*5)*4];g.beginPath();for(let i=0;i<=40;i++){const p=P(i/40);i?g.lineTo(...p):g.moveTo(...p)}trait('#24120F',4.5*sc);
  const C=['#FFD27A','#FF8FA3','#B9DC7C','#FFB25E'];for(let i=0;i<n;i++){const p=P((i+.5)/n),a=cl(k*n*1.15-Math.abs(i-(n-1)/2)*1.0);rect(p[0]-5*sc,p[1]-3*sc,10*sc,13*sc,'#24120F');rond(p[0],p[1]+20*sc,13*sc,mel('#5A3A34',C[i%4],a));if(a>0){const s=a*(.8+.2*Math.sin(t*5+i*2.1));lueur(p[0],p[1]+20*sc,62*sc,C[i%4],.6*s);rond(p[0]-1,p[1]+18*sc,6*sc,al('#FFFFFF',a*.85))}}}
/* le ciel de l'heure : 0 soir, 1 nuit, 2 matin */
const CIELS=[['#4A2142','#A63F48','#F08A4E','#FFC77E'],['#170A16','#2E1228','#5A2136','#8E3A3E'],['#F58E78','#FFB877','#FFDD9C','#FFF3D2']],AMB=[['#F7B892','#E88F78'],['#8A5874','#9A6070'],['#FFF7E6','#FFE9C6']];
/* 2 à 3 : le jour passe jusqu'au soir ; 3 à 4 : la nuit retombe */
CIELS.push(CIELS[0],CIELS[1]);AMB.push(AMB[0],AMB[1]);
const nuitDe=h=>h<=1?h:h<2?2-h:h<3?0:cl(h-3),jourDe=h=>h<=1?0:h<2?h-1:h<3?3-h:0;
function ciel(h,t){const i=Math.min(3,Math.floor(h)),u=cl(h-i),c=CIELS[i].map((x,k)=>mel(x,CIELS[i+1][k],u));g.fillStyle=dv(0,1500,[0,c[0]],[.36,c[1]],[.68,c[2]],[1,c[3]]);g.fillRect(0,0,W,H);
  const n=nuitDe(h);if(n>.05)for(let k=0;k<90;k++){const a=n*n*(.35+.65*ha(k*9))*(.65+.35*Math.sin(t*(1.2+ha(k)*2.4)+k));rond(ha(k*3+1)*W,ha(k*5+2)*980,1.2+ha(k*7)*2.6,al('#FFF0D2',a))}}
function lune(x,y,r,a){lueur(x,y,r*5.2,'#F6B98A',.32*a);lueur(x,y,r*2.2,'#FFE2B0',.5*a);g.save();g.globalAlpha=a;rond(x,y,r,'#FFE9C2');g.save();g.beginPath();g.arc(x,y,r,0,TAU);g.clip();rond(x-r*.34,y-r*.06,r*1.08,'#FFF3D8');g.restore();g.beginPath();ov(x-r*.28,y-r*.3,r*.17,r*.17,'#F0D2A4');ov(x+r*.1,y+r*.34,r*.13,r*.13,'#F0D2A4');ov(x-r*.42,y+r*.26,r*.09,r*.09,'#F0D2A4');g.restore()}
const ambiance=h=>{const i=Math.min(3,Math.floor(h)),u=cl(h-i);return AMB[i].map((x,k)=>mel(x,AMB[i+1][k],u))};
/* la scène complète. c : caméra {x,y,z} ; e : état ; devant : dessin sur le trottoir */
const SOL=1500;
function rue(t,c,h,e,devant){
  ciel(h,t);if(e.lune!==undefined&&h<1.6)lune(948-(c.x||0)*.1,e.lune-(c.y||0)*.12,62,cl(h*1.6)*(h<2?cl(2-h):0));if(h>1.02&&h<3.2){const s=h<2?h-1:1,q=cl(h-2),x=lin(250,900,q),y=h<2?lin(1250,600,s):lin(600,1250,q*q)-bosse(q)*330,k=s*(1-seg(h,3,3.2));lueur(x,y,900,mel('#FFE9A8','#FF9A5A',q),.9*k);rond(x,y,96,al(mel('#FFF6D4','#FFD08A',q),k))}
  if(e.ciel)e.ciel();
  const mo=()=>{g.translate(W/2,SOL);g.scale(c.z,c.z);g.translate(-(c.x||0),-(c.y||0))};
  const L=toile('scene',W,H,()=>{}),v=g;g=L.getContext('2d',{willReadFrequently:true});g.globalCompositeOperation='source-over';g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,W,H);
  garde(()=>{mo();voisines(t,e);if(!e.vide){batiment(t,e);rideauBoutique(e);habillage(t,e)}});
  /* le trottoir */
  garde(()=>{mo();g.fillStyle=dv(0,56,'#D9B48C','#B98C68');g.fillRect(-1600,0,3200,56);for(let i=0;i<24;i++)rect(-1600+i*140,0,3,46,al('#6B3A28',.28));rect(-1600,46,3200,16,'#8E6450')});
  /* la lumière de l'heure */
  const A=ambiance(h);g.globalCompositeOperation='source-atop';g.save();g.globalCompositeOperation='multiply';g.restore();
  const ty=SOL-1400*c.z;const M=toile('lum',W,H,()=>{}),m=M.getContext('2d',{willReadFrequently:true});
  g.save();g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='multiply';const d=g.createLinearGradient(0,ty,0,SOL+60);d.addColorStop(0,A[0]);d.addColorStop(1,A[1]);
  /* multiply ne touche que les pixels déjà peints : on découpe avec une copie */
  m.setTransform(1,0,0,1,0,0);m.globalCompositeOperation='copy';m.drawImage(L,0,0);m.globalCompositeOperation='source-in';m.fillStyle=d;m.fillRect(0,0,W,H);g.drawImage(M,0,0);g.restore();
  /* ce qui éclaire */
  garde(()=>{mo();const n=nuitDe(h),i=e.vide?0:e.vit??1,ou=1-(e.rid||0),la=e.vide?0:e.lan??1;
    if(i>0&&ou>0&&n>.02){/* de nuit, la vitrine donne sa propre lumière */
      g.save();g.beginPath();g.rect(-398,-522,796,522*(1-cl(((e.rid||0)*604-82)/522)));/* le rideau descend du haut */const hy=-604+604*(e.rid||0);g.restore();
      g.save();g.beginPath();g.rect(-376,Math.max(-526,hy),500,Math.max(0,-160-Math.max(-526,hy)));g.clip();g.globalAlpha=i*n;interieur(-376,-560,500,400,t);g.globalAlpha=1;g.strokeStyle=mel('#6E8A56','#2A1A12',.45*n);g.lineWidth=11;g.strokeRect(-376,-560,500,400);g.lineWidth=7;g.beginPath();g.moveTo(-126,-560);g.lineTo(-126,-160);g.stroke();g.restore();
      const po=e.porte||0;g.save();g.beginPath();g.rect(158,Math.max(-526,hy),214,Math.max(0,-Math.max(-526,hy)));g.clip();g.globalAlpha=i*n;if(po>.02){g.fillStyle=dv(-560,0,'#FFE9B8','#F7A64E');g.fillRect(158,-560,214*po*.78,560)}
      else{g.fillStyle=dv(-520,-190,'#FFEDC2','#FFC57A');g.fillRect(192,-520,146,330);g.globalAlpha=1;g.strokeStyle='#4A5A38';g.lineWidth=5;g.strokeRect(192,-520,146,330);if((e.pan??1)>.5){rr(205,-442,120,60,8,'#FFF3D8');texte('Ouvert',265,-400,37,'#2C4526',{po:SERIF,gr:400,a:'center'});g.beginPath();g.moveTo(231,-440);g.lineTo(265,-474);g.lineTo(299,-440);trait('#3A2418',3)}}g.restore();
      const f=i*ou*n;lueur(-126,-330,560,'#FF9E46',.3*f,1.15,.9);lueur(265,-330,330,'#FF9E46',.2*f);lueur(-60,34,620,'#FFAF55',.62*f,1.35,.2)}
    if(la>0)for(const x of[-428,428]){lueur(x,-590,250,'#FFB45C',.5*la*(.25+.75*n));lueur(x,-592,62,'#FFF3D0',.9*la)}
    if(e.ens&&!e.vide){g.save();g.globalAlpha=e.ens;texte(e.nom||'Votre nom',0,-672,86,'#FFE9B8',{po:SERIF,gr:400,a:'center',es:.005});g.lineWidth=3;g.strokeStyle='#FFD27A';g.beginPath();g.roundRect(-394,-739,788,84,3);g.stroke();g.restore();lueur(0,-697,420,'#FFB95A',.34*e.ens,1.2,.24)}
    if(e.vd)lueur(730,-300,620,'#FFB04E',.75*e.vd);
    [['f1',-262],['f2',0],['f3',262]].forEach(f=>{if(e[f[0]]*n>.02&&!e.vide){g.save();g.beginPath();g.rect(f[1]-62,-1058,124,150);g.clip();g.globalAlpha=e[f[0]]*n;croisee(f[1],-862,124,196,null,1,PIERRE);g.restore();lueur(f[1],-960,200,'#FFA850',.26*e[f[0]]*n)}});
    if(e.lum)e.lum()});
  garde(()=>{mo();if(e.guir!==undefined){guirlande(-900,-1010,40,-1180,120,15,e.guir,t);guirlande(-60,-1190,960,-990,130,16,e.guir,t);guirlande(-1000,-760,-440,-800,70,9,e.guir,t);guirlande(440,-800,1000,-740,70,9,e.guir,t)}});
  g=v;g.drawImage(L,0,0);
  /* la chaussée mouillée : le reflet de tout ce qui précède, bande par bande */
  const y0=SOL-(c.y||0)*c.z+60*c.z,n=nuitDe(h);
  if(y0<H){g.fillStyle=dv(y0,H,mel(mel('#A2614C','#3A1824',nuitDe(h)),'#D8A884',jourDe(h)),mel(mel('#6A3438','#1C0C14',nuitDe(h)),'#B98262',jourDe(h)));g.fillRect(0,y0,W,H-y0);
    const S=toile('reflet',W,H,()=>{}),s=S.getContext('2d',{willReadFrequently:true});s.setTransform(1,0,0,1,0,0);s.globalCompositeOperation='copy';s.drawImage(g.canvas,0,0,g.canvas.width,g.canvas.height,0,0,W,H);
    g.save();g.beginPath();g.rect(0,y0,W,H-y0);g.clip();const hb=7,mx=H-y0;for(let y=0;y<mx;y+=hb){const u=y/mx,sy=y0-58*c.z-y*1.55;if(sy<hb)break;g.globalAlpha=(.44-.3*u)*(.45+.55*n);const dx=Math.sin(y*.09+t*1.7)*(2+u*15)+Math.sin(y*.031-t*1.1)*(1+u*9);g.drawImage(S,0,sy-hb*1.55,W,hb*1.55,dx-8,y0+y,W+16,hb+.7)}g.globalAlpha=1;
    /* pavés */
    for(let r=0;r<13;r++){const y=y0+Math.pow(r/13,1.55)*(H-y0+120),q=1+r*.28;g.fillStyle=al('#140810',.26);g.fillRect(0,y,W,2.2+r*.24);for(let i=-9;i<10;i++){const x=W/2+(i+(r%2?.5:0))*104*q*1.0-(c.x||0)*c.z*(1+r*.05);g.fillRect(x,y,2+r*.16,Math.max(8,(Math.pow((r+1)/13,1.55)-Math.pow(r/13,1.55))*(H-y0+120)))}}g.restore()}
  if(devant)garde(()=>{mo();devant()});
  /* un soupçon de vignette */
  const vg=g.createRadialGradient(W/2,H*.52,520,W/2,H*.52,1250);vg.addColorStop(0,'rgba(20,6,10,0)');vg.addColorStop(1,al('#14060A',.62*(.35+.65*n)));g.fillStyle=vg;g.fillRect(0,0,W,H);
}

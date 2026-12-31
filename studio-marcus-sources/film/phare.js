/* « Le phare » : 43,2 s à 75 à la noire. Une mesure = 3,2 s ; chaque scène commence sur une mesure. Studio Marcus n'apparaît qu'à 38,4 s. */
const MES=3.2,NUITEE='#93ADEA',TH=t=>PI/2+(t-16)*PI/MES;/* la lumière nous regarde au début de chaque mesure */
const calque=(n,a,f)=>{const e=FILM.e,L=toile('cq'+n,W,H,()=>{}),v=g;g=L.getContext('2d',{willReadFrequently:true});g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='source-over';g.globalAlpha=1;g.clearRect(0,0,W,H);f();g=v;g.save();g.setTransform(e,0,0,e,0,0);g.globalAlpha=a;g.drawImage(L,0,0,W,H);g.restore()};
const zoom=(z,x,y,X,Y,f)=>{g.save();g.translate(X,Y);g.scale(z,z);g.translate(-x,-y);f();g.restore()};
/* ---- 1. Ce soir, quelqu'un cherche. Puis on recule : toute la mer cherche. ---- */
const HA=980,HB=900,YA=lame(8,HA).y+10,YB=lame(7,HB).y,RA=4.67,SA=1.12;
const FLOTTE=Array.from({length:46},(_,i)=>{const c=1+Math.floor(Math.pow(ha(i*3.3+2),.8)*10);return{c,x:ha(i*7.7+1)*1560-240,s:lin(.04,.33,Math.pow(c/11,1.25)),d:ha(i*5.1)>.5?1:-1,v:4+ha(i)*9,i}}).filter(b=>Math.abs(b.x-540)>190||Math.abs(b.c-7)>1).sort((a,b)=>a.c-b.c);
function seul(t){AMBI='#C3CDF4';firmament(t,0,HA,{lune:[846,664,72],nuages:[[150,880,1.05,.8,5],[960,930,.8,.7,3]]});
  mer(t,{hz:HA,x0:-360,x1:1440,lune:[846,.7],refl:[{x:650,c:8,a:.95,w:300}],obj:[{c:9,x:540,f:(y,r)=>{lueur(676,YA-206,620,'#FFDF9E',.5+.04*Math.sin(t*3));barque(t,540,YA+Math.sin(t*1.25)*11,SA,{rot:Math.sin(t*1.05+.6)*.035,tete:.55+.06*Math.sin(t*.9)});lueur(672,YA-214,170,'#FFE7B4',.5)}}]})}
function foule(t){AMBI=NUITEE;firmament(t,0,HB,{lune:[800,640,50],nuages:[[230,800,.8,.75,5],[930,846,.62,.6,3]]});
  const B=FLOTTE.map(b=>({c:b.c,x:b.x+b.d*b.v*t,f:(y,r)=>barque(t+b.i*1.7,b.x+b.d*b.v*t,y+8*b.s,b.s,{rot:r*.8,sens:b.d,tete:.5+.2*ha(b.i),hab:1+b.i%4})}));
  mer(t,{hz:HB,x0:-80,x1:1160,lune:[800,.6],refl:FLOTTE.map(b=>({x:b.x+b.d*b.v*t+70*b.s*b.d,c:b.c,a:.55,w:200*b.s,s:b.i})).concat([{x:560,c:7,a:.8,w:60}]),obj:B.concat([{c:7,x:540,f:()=>barque(t,540,YB+Math.sin(t*1.25)*2.4,SA/RA,{rot:Math.sin(t*1.05+.6)*.035,tete:.55})}])})}
function scene1(t){const e=io(seg(t,2.7,4.5)),z=Math.exp(lin(Math.log(lin(1,1.05,seg(t,0,2.7))),Math.log(1/RA),e)),P=lin(YA,YB,e),aa=t<2.7?1:cl((z-.50)/.10),ir=t<2.7?9999:lin(330,2700,cl((z-.60)/.36));
  if(t>=2.7)zoom(Math.max(1,z*RA)*lin(1,1.03,seg(t,4.5,6.6)),540,YB,540,P,()=>foule(t));
  if(aa>0)calque('seul',aa,()=>{zoom(z,540,YA,540,P,()=>seul(t));if(ir<9999){g.globalCompositeOperation='destination-in';const G=g.createRadialGradient(540,P-90*z,0,540,P-90*z,ir);G.addColorStop(0,'#000');G.addColorStop(.55,'#000');G.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=G;g.fillRect(0,0,W,H);g.globalCompositeOperation='source-over'}});
  titre('Ce soir, quelqu’un cherche\nce que vous vendez.',300,t,-1.2,2.75,{om:'rgba(3,14,48,.7)'});titre('Et cette personne\nn’est pas la seule.',300,t,4.05,6.05)}
/* ---- 2. Vous êtes là. Dans le noir. ---- */
const HI=1000,XI=560,YI=lame(7,HI).y,SI=.8,LI=lampeIle(XI,YI,SI);
const PASSE=Array.from({length:9},(_,i)=>({c:[3,9,5,10,8,4,11,9,10][i],x:-900+i*235+ha(i)*90,v:150+ha(i*3)*70,i}));
function scene2(t){const q=t-6.4;AMBI='#7C98DC';zoom(lin(1.0,1.07,seg(t,6.4,9.7)),540,1200,540,1200,()=>{
  firmament(t,0,HI,{etoiles:.7,nuages:[[150,800,1.25,1,8],[930,860,1.3,1,5],[400,935,.9,1,4]],lisere:'#3465B4'});
  const ob=PASSE.map(b=>{const x=b.x+b.v*q*(1+b.c*.05)+420,s=lin(.05,.4,Math.pow(b.c/11,1.3));return{c:b.c,x,b,s,f:(y,r)=>barque(t+b.i*2,x,y+8*s,s,{rot:r*.8,tete:.6,hab:b.i+1})}});
  ob.push({c:7,x:XI,f:()=>{en(XI,YI,SI,0,()=>{groupe('ile','#3A62B6','#1B3A80',-1100,60,()=>{ile(t,{on:0});commerce(t,-6,-130,.4,1)});lueur(-6,-250,150,'#FFD08A',.2+.03*Math.sin(t*9))})}});
  mer(t,{hz:HI,obj:ob,refl:ob.filter(b=>b.b).map(b=>({x:b.x+70*b.s,c:b.c,a:.6,w:200*b.s,s:b.b.i}))})});
  titre('Vous êtes là.',310,t,6.72,9.3,{max:150});titre('Dans le noir.',462,t,8.0,9.3,{max:150})}
/* ---- 3. Alors ils vont là où c'est allumé. ---- */
const COURSE=Array.from({length:26},(_,i)=>({p:.12+ha(i*3.7)*1.02,l:(i%2?1:-1)*(.12+ha(i*5.9)*.95),i})).sort((a,b)=>a.p-b.p);
function scene3(t){const q=t-9.6;AMBI=NUITEE;const VX=540,VY=lame(1,HI).y+14,S=.46,L=lampeIle(VX,VY,S);zoom(lin(1,1.12,io2(seg(t,9.6,13))),540,1010,540,1010,()=>{
  firmament(t,0,HI,{lune:[900,610,40],nuages:[[170,900,.7,.7,4],[960,930,.6,.7,3]]});lueur(VX,VY-60,760,'#FFC878',.42,1.25,.6);faisceaux(L[0],L[1],TH(t)+1.1,.75,1100,S);
  const ob=COURSE.map(b=>{const p=b.p-q*.085-.02*q*q,s=lin(.035,.44,Math.pow(cl(p,0,1.2),1.35)),y=HI+22+960*Math.pow(cl(p,0,1.2),1.7),x=VX+b.l*lin(60,760,cl(p,0,1.2));let c=0;while(c<LAMES-1&&lame(c,HI).y<y+20*s)c++;return{p,s,c,x,b,f:()=>{if(p>.03)barque(t+b.i*2,x,y+Math.sin(t*1.7+b.i)*9*s,s,{rot:Math.sin(t*1.3+b.i)*.05,sens:b.l<0?1:-1,tete:.1,joie:1,hab:b.i})}}});
  ob.push({c:2,x:VX,f:()=>en(VX,VY,S,0,()=>{groupe('voisin','#C2D6FF','#7F9FE0',-1100,60,()=>ile(t,{on:1,nom:'Le voisin'}));en(ILE.bx,ILE.by,ILE.bs,0,()=>lumEchoppe(t,1))})});
  mer(t,{hz:HI,obj:ob,refl:ob.filter(b=>b.b&&b.p>.03).map(b=>({x:b.x+60*b.s,c:b.c,a:.6,w:200*b.s,s:b.b.i})).concat([{x:VX-20,c:2,a:1,w:260,s:91},{x:VX+30,c:4,a:.8,w:330,s:55},{x:VX,c:7,a:.5,w:420,s:15}])})});
  titre('Alors ils vont\nlà où c’est allumé.',300,t,9.85,12.5,{max:146})}
/* ---- 4. Un site web, c'est votre phare. ---- */
function scene4(t){const on=t<14.4?.16*bosse(seg(t,13.62,13.76))+.1*bosse(seg(t,13.9,14.0)):out(seg(t,14.4,14.52)),z=cle(t,[[12.8,2.55],[14.38,2.28],[14.5,2.36,out],[16.05,1.18,io2]]),Y=cle(t,[[12.8,1170],[14.4,1150],[16,1120]]),li=t<14.4?0:on;
  zoom(lin(1.12,1,seg(t,14.4,16)),540,900,540,900,()=>{firmament(t,0,1560,{etoiles:lin(.75,1,li),nuages:[[120,1330,1.2,.8,5],[930,1420,1,.8,4]]});mer(t,{hz:1560})});
  if(t>14.4){const q=seg(t,14.4,15.5);lueur(540,Y,1500,'#4F92F5',.5*li*(1-.4*q));g.save();g.globalCompositeOperation='screen';rond(540,Y,60+1500*out(q));trait(al('#DCEBFF',.55*(1-q)),46*(1-q)+2);g.restore()}
  zoom(z,0,LY,540,Y,()=>{if(li>0)faisceaux(0,LY,TH(t),li,2000/z*1.05,.62);groupe('tour',mel('#38609F','#C9DAFF',li),mel('#1C3B80','#5D86D8',li),-1100,0,()=>tourPhare(t,{on,fen:li}));if(on>0){lueur(0,LY,210,'#FFE9B0',.9*on);lueur(0,LY,520,'#6FAEFF',.34*li)}});
  titre('Un site web,',310,t,12.95,15.55,{max:150});titre('c’est votre phare.',462,t,14.4,15.55,{max:150,d:.04})}
/* ---- 5. On vous trouve. ---- */
const RETOUR=Array.from({length:15},(_,i)=>({c:[2,3,4,5,8,9,9,10,10,11,8,4,3,11,5][i],x:[120,930,240,860,120,930,330,800,90,520,1010,60,760,1000,180][i],i}));
function scene5(t){const q=t-16;AMBI=mel(NUITEE,'#C4D3FA',.6);zoom(lin(1.1,1,out(seg(t,16,18.4))),540,1150,540,1150,()=>{
  firmament(t,0,HI,{nuages:[[180,800,1,.7,8],[900,880,1.1,.7,5]]});lueur(LI[0],LI[1],1300,'#3F86F0',.4);faisceaux(LI[0],LI[1],TH(t),1,1700,SI);
  const ob=RETOUR.map(b=>{const s=lin(.05,.42,Math.pow(b.c/11,1.3)),co=b.x<XI?1:-1,f=io(seg(t,16.45+b.i*.05,16.85+b.i*.05)),se=lin(-co,co,f),x=b.x-co*26*Math.min(q,.8)+co*(110*Math.pow(Math.max(0,q-.75),1.4))*(.4+s*1.8);return{c:b.c,x,s,b,co,f:(y,r)=>barque(t+b.i*2,x,y+8*s,s,{rot:r*.8,sens:Math.abs(se)<.08?.08:se,tete:lin(.55,-.15,f),joie:f,tel:lin(1,.0,seg(t,17+b.i*.05,17.4+b.i*.05)),salut:t>17.4+b.i*.05?1:0,hab:b.i})}});
  ob.push({c:7,x:XI,f:()=>en(XI,YI,SI,0,()=>{groupe('ile','#C9DAFF','#6F96E4',-1100,60,()=>{ile(t,{on:1});commerce(t,-6,-130,.4,1)});en(ILE.bx,ILE.by,ILE.bs,0,()=>lumEchoppe(t,1));lueur(ILE.px,ILE.py+LY*ILE.ps,240,'#FFF0C4',.9)})});
  mer(t,{hz:HI,obj:ob,refl:ob.filter(b=>b.b).map(b=>({x:b.x,c:b.c,a:.55,w:200*b.s,s:b.b.i})).concat([{x:LI[0],c:8,a:.95,w:240,s:71},{x:XI-150,c:8,a:.8,w:260,s:33}])})});
  titre('On vous trouve.',340,t,16.25,18.85,{max:168})}
/* la personne qui dort : la chambre du premier film, en bleu */
function dormeur(t){const re=Math.sin((t-24)*TAU/2.6);
  /* le lit */
  rr(26,1196,58,560,18,T('#8A5A3A'));rr(26,1196,58,560,18);trait(T('#A05A38'),4);rr(770,1430,44,326,14,T('#8A5A3A'));rect(60,1640,730,58,T('#8E4C30'));rr(70,1520,716,130,26,T('#FFE9D0'));
  en(196,1470,1,-.05,()=>{rr(-124,-46,248,96,42,T('#FFF6E6'));rr(-124,10,248,40,20,al('#7A3A4A',.14))});
  /* la tête, tournée vers le plafond */
  en(214,1418+re*1.5,1,0,()=>{ov(-30,6,56,50,T('#2E1716'));rond(-84,-10,25,T('#2E1716'));ov(8,2,48,43,T('#C98458'));g.beginPath();g.moveTo(-34,-24);g.quadraticCurveTo(-4,-58,34,-36);g.quadraticCurveTo(4,-34,-8,14);g.quadraticCurveTo(-30,10,-34,-24);plein(T('#2E1716'));ov(-2,16,8,12,T('#B4744C'));poly([[44,-26],[60,-34],[50,-12]],T('#C98458'));g.beginPath();g.arc(24,-14,9,.1*PI,.9*PI);trait(T('#2E1716'),4.4);g.beginPath();g.moveTo(44,4);g.quadraticCurveTo(48,16,38,20);trait(T('#7A2A22'),4);ov(28,8,11,7,al('#E8604E',.35))});
  /* la couette, qui respire */
  const h=1352-re*9;g.beginPath();g.moveTo(262,1492);g.bezierCurveTo(268,1400,330,h,430,h);g.bezierCurveTo(560,h,600,1412,720,1398);g.quadraticCurveTo(806,1392,806,1470);g.lineTo(812,1690);g.quadraticCurveTo(540,1722,250,1690);g.closePath();g.save();g.clip();rect(200,1200,640,560,T('#2C6FDC'));const CC=['#FFD27A','#2C6FDC','#EAF2FF','#17479C','#6FAEF6'];for(let i=0;i<9;i++)for(let j=0;j<6;j++){const x=230+i*70,y=1330+j*70+Math.sin(i*.9+.4)*12-re*5*(1-j/6);poly([[x,y],[x+70,y+Math.cos(i*.9)*9],[x+70,y+70+Math.cos(i*.9)*9],[x,y+70]],T(CC[(i*2+j*3)%5]));if((i+j)%3===0)rond(x+35,y+35,11,T(CC[(i*2+j*3+2)%5]))}g.fillStyle=dv(1340,1710,'rgba(255,240,220,.10)','rgba(6,20,70,.42)');g.fillRect(200,1200,640,560);g.restore();
  g.beginPath();g.moveTo(256,1500);g.bezierCurveTo(268,1398,330,h-2,430,h-2);g.lineTo(436,h+34);g.bezierCurveTo(350,h+34,304,1430,296,1512);g.closePath();plein(T('#FFF1DA'));
  chat(t,662,1412,.92,0,0);
  for(let i=0;i<3;i++){const u=((t-22.4)/2.6+i/3)%1;g.save();g.globalAlpha=bosse(u)*.9;texte('z',292+u*90+Math.sin(u*7)*14,1372-u*120,40+u*44,'#EAF2FF',{po:SERIF,gr:400});g.restore()}}

/* ---- 6. On voit ce que vous faites : les voiles du navire sont une page ---- */
const ICO={heure(){rond(0,0,46);trait('#FFFFFF',11);os2([0,-26,0,2,20,12],10,'#FFFFFF')},prix(){g.beginPath();g.moveTo(-44,-10);g.lineTo(-6,-46);g.lineTo(42,-42);g.lineTo(46,4);g.lineTo(8,42);g.closePath();g.lineJoin='round';trait('#FFFFFF',11);g.lineJoin='miter';rond(22,-20,8,'#FFFFFF')},lieu(){g.beginPath();g.moveTo(0,52);g.bezierCurveTo(-14,22,-40,8,-40,-16);g.arc(0,-16,40,PI,TAU);g.bezierCurveTo(40,8,14,22,0,52);g.closePath();trait('#FFFFFF',11);rond(0,-14,13,'#FFFFFF')},mot(){rr(-48,-34,96,68,12);trait('#FFFFFF',11);g.beginPath();g.moveTo(-44,-28);g.lineTo(0,10);g.lineTo(44,-28);trait('#FFFFFF',10)}};
function peintVoile(n,w,h,k,f){return toile('trap'+n,w,h,()=>{const I=toile('voile'+n,w,h,()=>{rect(0,0,w,h,'#F8FBFF');f();for(let i=1;i<7;i++)rect(i*w/7-1.5,0,3,h,al('#2A4E94',.08));g.fillStyle=dh(0,w,al('#143C8C',.24),al('#143C8C',.01),al('#143C8C',0),al('#143C8C',.01),al('#143C8C',.24));g.fillRect(0,0,w,h);g.fillStyle=dv(0,h,al('#143C8C',.22),al('#143C8C',0),al('#143C8C',0),al('#143C8C',.2));g.fillRect(0,0,w,h)});for(let y=0;y<h;y+=2){const q=lin(k,1,y/h)-.03*bosse(y/h);g.drawImage(I,0,y,w,2,w*(1-q)/2,y,w*q,2.6)}for(const c of[0,1]){g.beginPath();for(let y=0;y<=h;y+=6){const q=lin(k,1,y/h)-.03*bosse(y/h),x=c?w-w*(1-q)/2-4:w*(1-q)/2+4;y?g.lineTo(x,y):g.moveTo(x,y)}trait('#D3E0F8',10)}})}
const VOILES=[{y0:-1236,y1:-1000,w:560,k:.8,t:19.45,img:()=>peintVoile('A',1120,470,.8,()=>{rect(0,0,1120,76,'#2C6FDC');for(let i=0;i<3;i++)rond(170+i*44,40,13,al('#FFFFFF',.8));texte('Votre nom',560,290,222,'#123F92',{po:SERIF,gr:400,a:'center',es:-.01});for(let i=0;i<3;i++)rr(300+i*180,358,150,18,9,'#A9C6F4')})},
 {y0:-960,y1:-640,w:690,k:.84,t:19.75,img:()=>peintVoile('B',1380,640,.84,()=>{[['#FFE0A0',()=>en(0,20,3.5,0,()=>O.part(0))],['#CFE6FF',()=>en(0,10,3.3,0,()=>O.bague(0))],['#FFD0DA',()=>en(0,70,1.5,0,()=>{bouquet(0,-40,150,['#E8506A','#FFC23F','#FFFFFF'],9,12,0);seau(0,60,120,110,'#2C6FDC')})]].forEach((c,i)=>{const x=150+i*372;rr(x,60,336,430,26,c[0]);g.save();g.beginPath();g.roundRect(x,60,336,430,26);g.clip();en(x+168,275,1,0,c[1]);g.restore();rr(x+30,524,276,22,11,'#7FA8EA');rr(x+70,562,196,16,8,'#C3D8F8')})})},
 {y0:-600,y1:-236,w:800,k:.87,t:20.05,img:()=>peintVoile('C',1600,730,.87,()=>{[['heure','Vos horaires','#2C6FDC'],['prix','Vos prix','#F0A02E'],['lieu','Votre adresse','#E8566E'],['mot','Vous écrire','#2F9E8C']].forEach((c,i)=>{const x=170+(i%2)*640,y=84+(i>>1)*300;rr(x,y,610,252,34,'#FFFFFF');rr(x,y,610,252,34);trait('#CFE0FA',6);rr(x+30,y+56,140,140,38,c[2]);en(x+100,y+126,.98,0,ICO[c[0]]);texte(c[1],x+192,y+148,60,'#0F357F',{gr:700,es:-.025})})})}];
function voile(t,V,i){const u=out(seg(t,V.t,V.t+.5))*(1+.0),I=V.img(),w=V.w,h=(V.y1-V.y0)*u,n=64;if(u>.02)for(let j=0;j<n;j++){const a=(j+.5)/n,ar=1-Math.pow(2*a-1,2),hh=h-26*ar*u+Math.sin(t*2.2+a*4+i)*5*u,ye=V.y0+Math.sin(t*2.2+a*4+i)*2;g.drawImage(I,j*I.width/n,0,I.width/n,I.height*u,-w/2+j*w/n-.4,ye,w/n+.9,Math.max(1,hh))}
  if(u<1)rr(-w/2,V.y0+h-16,w,34,17,'#DCE7F8');rr(-w/2*V.k-46,V.y0-13,w*V.k+92,22,11,'#9A6338');rr(-w/2*V.k-46,V.y0-13,w*V.k+92,7,4,'#C98F5E');for(let j=0;j<9;j++)rect(lin(-w/2*V.k,w/2*V.k,j/8)-3,V.y0-13,6,24,'#F4E3C4')}
function navire(t){
  for(const s of[-1,1]){for(let i=0;i<4;i++){g.beginPath();g.moveTo(0,-1290+i*20);g.lineTo(s*(150+i*26),-196);trait(al('#D5E4FA',.55),3)}g.beginPath();g.moveTo(s*330,-960);g.quadraticCurveTo(s*300,-420,s*214,-205);trait(al('#D5E4FA',.5),3)}
  rect(-12,-1330,24,1170,'#9A6338');rect(-12,-1330,9,1170,'#C98F5E');
  VOILES.forEach((V,i)=>voile(t,V,i));
  {const y=-1330;g.beginPath();g.moveTo(8,y);for(let i=0;i<=12;i++)g.lineTo(8+i*13,y+Math.sin(t*6-i*.6)*i*.9);for(let i=12;i>=0;i--)g.lineTo(8+i*13,y+58-i*1.6+Math.sin(t*6-i*.6)*i*.9);g.closePath();plein('#FFD27A');rond(0,y-8,11,'#FFD27A')}
  /* la coque, de face */
  g.beginPath();g.moveTo(-262,-232);g.quadraticCurveTo(0,-176,262,-232);g.quadraticCurveTo(240,-30,70,74);g.lineTo(0,110);g.lineTo(-70,74);g.quadraticCurveTo(-240,-30,-262,-232);g.closePath();g.save();plein(dh(-262,262,'#123F92','#2C6FDC','#3F86F0','#2059BE','#0E3277'));g.clip();
  for(let i=0;i<6;i++){g.beginPath();g.moveTo(-270,-190+i*42);g.quadraticCurveTo(0,-120+i*46,270,-190+i*42);trait(al('#06205A',.35),3.5)}g.beginPath();g.moveTo(-270,-206);g.quadraticCurveTo(0,-146,270,-206);trait('#F7FAFF',26);g.beginPath();g.moveTo(-270,-178);g.quadraticCurveTo(0,-116,270,-178);trait('#FFD27A',7);g.restore();
  g.beginPath();g.moveTo(-268,-236);g.quadraticCurveTo(0,-180,268,-236);g.lineCap='round';trait('#F7FAFF',18);g.lineCap='butt';poly([[-9,-190],[9,-190],[7,108],[-7,108]],'#F7FAFF');en(0,-176,1,0,()=>{g.beginPath();for(let i=0;i<10;i++){const a=-PI/2+i*PI/5,q=i%2?17:40;i?g.lineTo(Math.cos(a)*q,Math.sin(a)*q):g.moveTo(Math.cos(a)*q,Math.sin(a)*q)}g.closePath();plein('#FFD27A')});
  for(const s of[-1,1]){rond(s*122,-104,15,'#06205A');en(s*122,-66,1,0,()=>{rect(-3.5,-34,7,52,'#DCE7F8');g.beginPath();g.arc(0,8,22,.1*PI,.9*PI);trait('#DCE7F8',8)})}}
function scene6(t){const hz=1130,q=t-19.2;AMBI=NUITEE;firmament(t,0,hz,{nuages:[[930,960,1,.7,5],[250,820,.8,.55,6]]});const px=128,py=lame(1,hz).y+8,s0=.21,L=lampeIle(px,py,s0);lueur(L[0],L[1],700,'#3F86F0',.5);
  const Y=lame(8,hz).y-14,s=lin(.8,.9,out(seg(t,19.2,22.6))),ro=Math.sin(t*1.15)*.018,y=Y+Math.sin(t*1.3)*9;
  const dv2=()=>{lueur(540,y-760*s,900,'#BFE0FF',.34);faisceaux(L[0],L[1],TH(t),.8,1500,.3)};
  mer(t,{hz,refl:[{x:540,c:8,a:.9,w:620,col:'#EAF4FF',s:3},{x:L[0],c:1,a:.8,w:70,s:8}],obj:[{c:2,x:px,f:()=>{en(px,py,s0,0,()=>{groupe('loin','#C9DAFF','#7FA0E0',-1100,60,()=>ile(t,{on:1}));en(ILE.bx,ILE.by,ILE.bs,0,()=>lumEchoppe(t,1))});dv2()}},
    ...[[3,880,.07],[4,950,.1],[5,70,.13]].map((b,i)=>({c:b[0],x:b[1],f:(yy,r)=>barque(t+i,b[1]+q*14*(b[1]>540?-1:1),yy,b[2],{sens:b[1]>540?-1:1,rot:r,joie:1,tete:-.2,hab:i+2})})),
    {c:9,x:540,f:()=>en(540,y,s,ro,()=>groupe('navire','#F8FBFF','#C9DBFF',-900,60,()=>navire(t)))}]});
  /* l'écume à l'étrave */
  const ye=y+74*s;g.lineCap='round';for(const c of[-1,1])for(let i=0;i<4;i++){const u=(t*.8+i/4)%1;g.beginPath();g.moveTo(540+c*20,ye-6);g.quadraticCurveTo(540+c*(110+u*90),ye-34*(1-u)+4,540+c*(180+u*230),ye+26+u*46);trait(al('#F2FAFF',.85*(1-u)),lin(17,5,u))}g.lineCap='butt';for(let i=0;i<44;i++){const u=(t*1.3+ha(i*3))%1,c=i%2?1:-1;rond(540+c*(24+u*170*(.5+ha(i))),ye-10-bosse(u)*62*ha(i*7),2+ha(i*5)*6,al('#FFFFFF',.8*(1-u)))}
  titre('On voit ce que vous faites.',300,t,19.4,22.05,{w:950})}
/* ---- 7. Même quand vous dormez : le phare, ouvert comme une maison de poupée ---- */
const MOTS=[[23.2,'Vous êtes ouvert samedi ?',1],[24.0,'C’est combien ?',3],[24.8,'Je passe demain !',4]];
function flacon(s){en(0,0,s,-.5,()=>{rr(-18,-34,36,74,14,al('#BFE6FF',.75));rr(-9,-58,18,28,5,al('#BFE6FF',.8));rr(-8,-68,16,16,4,'#C98F5E');rr(-9,-20,18,46,5,'#FFF6DC');rect(-4,-14,2.6,34,'#D9A23E');rr(-13,-26,6,50,3,al('#FFFFFF',.75))})}
function scene7(t){const hz=1540;AMBI=mel('#9DB6F0','#FFFFFF',.35);firmament(t,0,hz,{lune:[905,560,44],nuages:[[110,1180,.9,.8,4],[1000,1300,.9,.8,4]]});mer(t,{hz,k:.8});const z=lin(1.0,1.045,seg(t,22.4,25.6));
  zoom(z,540,1000,540,1000,()=>{const LX=540,LYY=624;lueur(LX,LYY,1200,'#3F86F0',.45);faisceaux(LX,LYY,TH(t),1,1700,.95);
  groupe('coupe','#E3ECFF','#A9C2F6',400,1660,()=>{
    /* coupole et chambre de la lampe */
    rect(-5+LX,366,10,60,'#F4F8FF');rond(LX,384,17,'#FFD27A');g.beginPath();g.moveTo(352,500);g.bezierCurveTo(362,430,470,404,540,400);g.bezierCurveTo(610,404,718,430,728,500);g.closePath();plein(dh(352,728,'#1B4FAE','#4F92F2','#174292'));for(const x of[-96,0,96]){g.beginPath();g.moveTo(540+x,500);g.quadraticCurveTo(540+x*.8,430,540,400);trait(al('#0B2A66',.35),5)}
    rr(330,494,420,26,10,'#F4F8FF');rect(372,520,336,220,'#FFF4D0');for(let i=0;i<5;i++){ov(LX,LYY,110-i*21,92-i*17);trait(al('#FFFFFF',.8),6)}for(const x of[372,456,540,624,708])rect(x-6,518,12,224,'#1B4A9C');
    for(let i=0;i<=14;i++)rect(196+i*49.1-3,672,6,72,'#F4F8FF');rr(188,664,704,12,5,'#F4F8FF');rr(180,738,720,34,10,'#2A66CC');
    /* le mur, coupé */
    poly([[230,772],[850,772],[884,1700],[196,1700]],'#F7FAFF');for(const [a,b]of[[800,1000],[1214,1420],[1600,1700]]){const x=y=>lin(230,196,(y-772)/928);poly([[x(a),a],[1080-x(a),a],[1080-x(b),b],[x(b),b]],'#2C6FDC')}
    /* la chambre */
    rr(262,800,556,384,10,'#1D4FA6');for(let i=0;i<14;i++)rect(276+i*40,800,16,384,al('#FFFFFF',.045));rond(716,892,58,'#F4F8FF');g.save();g.beginPath();g.arc(716,892,45,0,TAU);g.clip();rect(660,830,120,120,'#0A2154');for(let i=0;i<14;i++)rond(672+ha(i)*90,848+ha(i*3)*90,1.4+ha(i*5)*2,'#FFFFFF');rond(732,880,13,'#F5F9FF');g.restore();
    rr(262,1176,556,30,4,'#C98F5E');rect(262,1176,556,8,'#E8BC84');
    g.save();g.beginPath();g.rect(262,790,556,394);g.clip();g.translate(266,20);g.scale(.66,.66);dormeur(t);g.restore();
    /* en bas, le courrier */
    rr(250,1232,580,392,10,'#123F92');for(let i=0;i<5;i++)rect(250,1296+i*78,580,4,al('#FFFFFF',.07));rr(250,1616,580,26,4,'#C98F5E')});
  lueur(LX,LYY,300,'#FFF0C4',.75);
  MOTS.forEach((m,i)=>{const u=back(seg(t,m[0],m[0]+.42),1.3),y=lin(1700,1298+i*112,u);if(t<m[0])return;en(lin(960,540,out(seg(t,m[0],m[0]+.36))),y,.4+.6*u,(1-u)*.5,()=>{g.save();g.shadowColor='rgba(3,14,48,.5)';g.shadowBlur=26;g.shadowOffsetY=8;rr(-272,-47,544,94,24,'#FFFFFF');g.restore();en(-222,8,.72,0,()=>flacon(1));texte(m[1],-182,13,36,'#0F357F',{gr:700,es:-.02})})})});
  /* la mer, devant, apporte les bouteilles */
  for(let k=0;k<3;k++){const y0=1668+k*86,B=x=>y0+Math.sin(x/(130+k*40)+t*(1.1+k*.2)+k*2)*(13+k*6);for(let i=0;i<2;i++){const x=(ha(k*3+i*7+2)*1300+t*(40+k*16))%1300-110;en(x,B(x)-4,.62+k*.16,Math.sin(t*1.7+i+k)*.3,()=>flacon(1.2))}g.beginPath();g.moveTo(-20,H+20);for(let x=-20;x<=W+30;x+=20)g.lineTo(x,B(x));g.lineTo(W+30,H+20);g.closePath();g.fillStyle=dv(y0-20,y0+240,['#2E78DE','#1F5FC4','#134496'][k],['#1B53AE','#0F3A8A','#061C52'][k]);g.fill();g.beginPath();for(let x=-20;x<=W+30;x+=20)x<0?g.moveTo(x,B(x)):g.lineTo(x,B(x));trait(al(ECUME,.7),5)}
  titre('Même quand vous dormez.',286,t,22.62,25.2,{w:930})}

/* ---- 8. Une page sur un réseau, c'est du sable. ---- */
const TOURS=[[-210,300,150],[0,440,190],[214,260,146]];
function chateau(){return toile('chateau',820,640,()=>{g.translate(410,620);const S1='#F0D3A0',S2='#D9B072',S3='#B98A50';
  g.beginPath();g.moveTo(-400,8);g.quadraticCurveTo(-330,-70,-250,-78);g.lineTo(250,-78);g.quadraticCurveTo(340,-66,400,8);g.closePath();plein(dv(-80,8,S1,S3));
  const mur=(x,w,h,n)=>{g.fillStyle=dh(x-w/2,x+w/2,S1,S1,S2,S3);g.fillRect(x-w/2,-h,w,h-50);const c=w/(n*2-1);for(let i=0;i<n;i++){g.fillStyle=dh(x-w/2,x+w/2,S1,S1,S2,S3);g.fillRect(x-w/2+i*2*c,-h-26,c,28)}rect(x-w/2,-h+18,w,7,al('#8A5E30',.35))};
  mur(-105,120,190,4);mur(107,120,190,4);for(const [x,h,w]of TOURS)mur(x,w,h,4);
  for(const [x,y,w,h]of[[0,-60,74,120],[-210,-190,34,60],[214,-160,34,56],[0,-300,40,70]]){rr(x-w/2,y-h,w,h,[w/2,w/2,0,0],'#7A5228');rr(x-w/2+5,y-h+7,w-10,h-7,[w/2,w/2,0,0],'#5E3C1C')}
  for(let i=0;i<9;i++){const x=-150+i*37,y=-124+(i%2)*8;if(Math.abs(x)<50)continue;for(let k=-2;k<3;k++){g.beginPath();g.moveTo(x,y+10);g.lineTo(x+k*6,y-9+Math.abs(k)*3);trait('#FFF3DC',4)}}
  for(let i=0;i<900;i++){const x=(ha(i)-.5)*760,y=-ha(i*3)*470;g.globalCompositeOperation='source-atop';g.fillStyle=al(i%2?'#8A5E30':'#FFF3DC',.3);g.fillRect(x,y,2.6,2.6)}g.globalCompositeOperation='source-over'})}
const FANIONS=[(()=>{g.save();g.scale(.62,.62);O.coeur();g.restore()}),(()=>{texte('Votre page',0,14,42,'#0F357F',{gr:700,a:'center',es:-.02})}),(()=>{/* un pouce levé */rr(-34,-8,18,40,5,'#FFFFFF');g.beginPath();g.moveTo(-12,-6);g.quadraticCurveTo(4,-16,2,-36);g.quadraticCurveTo(18,-38,16,-10);g.lineTo(34,-10);g.quadraticCurveTo(42,-6,36,28);g.quadraticCurveTo(34,34,24,34);g.lineTo(-12,32);g.closePath();plein('#FFFFFF')})];
function scene8(t){const hz=900,u=io2(seg(t,27.3,28.5)),AY=1610;AMBI='#FFFFFF';firmament(t,.06,hz,{lune:[820,600,62],nuages:[[170,820,1,.8,5],[1000,860,.8,.7,4]]});mer(t,{hz,lune:[820,.7]});
  const f=cle(t,[[25.6,1285],[26.9,1240],[27.62,1800,out],[28.0,1815],[29.2,1500]]),V=(x,k=0)=>f+Math.sin(x/150+t*1.6+k)*24+Math.sin(x/61-t*2+k)*9,bord=x=>1262+Math.sin(x/210+.6)*22;
  /* la plage */
  g.beginPath();g.moveTo(-20,H+20);for(let x=-20;x<=W+30;x+=24)g.lineTo(x,bord(x));g.lineTo(W+30,H+20);g.closePath();g.fillStyle=dv(1240,H,'#6E84B4','#A9A6B8','#C4B49E');g.fill();for(let i=0;i<260;i++)rond(ha(i)*W,1300+ha(i*3)*620,1+ha(i*5)*2.4,al(i%2?'#4E5F8E':'#F0E4D0',.4));
  for(const [x,y,s,c]of[[150,1790,1,'#FFB3C8'],[930,1840,1.2,'#FFE0A0'],[820,1748,.8,'#EAF2FF']])en(x,y,s,.3,()=>{for(let k=-3;k<4;k++){g.beginPath();g.moveTo(0,16);g.lineTo(k*9,-14+Math.abs(k)*3);g.lineCap='round';trait(c,9);g.lineCap='butt'}});
  const nappe=(a,k)=>{g.beginPath();g.moveTo(-20,1200);for(let x=-20;x<=W+30;x+=18)g.lineTo(x,V(x,k));g.lineTo(W+30,1200);g.closePath();g.fillStyle=dv(1200,Math.max(1330,f),[0,al('#1D57B4',0)],[.2,al('#2566CC',a)],[.6,al('#3F8AE8',a)],[1,al('#8CC4FA',a)]);g.fill();g.lineCap='round';g.beginPath();for(let x=-20;x<=W+30;x+=18)x<0?g.moveTo(x,V(x,k)):g.lineTo(x,V(x,k));trait('#F2FAFF',20);g.beginPath();for(let x=-20;x<=W+30;x+=18)x<0?g.moveTo(x,V(x,k)-44):g.lineTo(x,V(x,k)-44+Math.sin(x/40+t*3)*8);trait(al('#F2FAFF',.55),7);g.lineCap='butt'};
  nappe(.96,0);
  /* le château fond, rangée par rangée */
  const C=chateau(),wx=q=>Math.sin(q*9+t*2.4)*26*u;if(u<.995){ov(540,AY+4,430*(1+u*.2),34,al('#0A2154',.3*(1-u)));groupe('sable','#C9D4F6','#A4B4E2',AY-500,AY,()=>{for(let y=0;y<640;y+=4){const q=y/640,h=(640-y),h2=h*(1-u*(.78+.18*(1-q))),w=820*(1+u*(.12+.55*q));g.globalAlpha=1-.75*inn(u);g.drawImage(C,0,y,820,4,540-w/2+wx(q)*(1-q),AY+14-h2,w,Math.max(1.4,4*(1-u*.8))+1.2)}g.globalAlpha=1})}
  TOURS.forEach(([x,h],i)=>{const y0=AY-6-(h+26),y=lin(y0,AY-34+i*16,io2(seg(t,27.35+i*.06,28.0+i*.06)))+(u>.9?Math.sin(t*2.4+i)*7:0),a=lin(Math.sin(t*1.4+i)*.03,[-1.25,1.1,1.35][i],io2(seg(t,27.4+i*.06,28.05))),X=540+x+[-40,70,60][i]*u,w=i===1?256:104;en(X,y,1,a,()=>{rect(-3.5,-150,7,150,'#E8D2AE');const b=k=>Math.sin(t*4-k*2.4+i)*6*k;g.beginPath();g.moveTo(3,-150);for(let k=0;k<=8;k++)g.lineTo(3+w*k/8,-150+b(k/8));for(let k=8;k>=0;k--)g.lineTo(3+w*k/8,-72+b(k/8));g.closePath();plein(['#FFFFFF','#FFD27A','#F2684A'][i]);en(3+w/2,-111+b(.5),1,0,FANIONS[i])})});
  if(f>AY-90){/* l'eau passe aussi devant */g.save();g.beginPath();g.rect(-20,AY-34+Math.sin(t*3)*8,W+40,900);g.clip();g.globalAlpha=.62*seg(f,AY-90,AY+90);nappe(.8,.4);g.restore();g.lineCap='round';for(let i=0;i<16;i++){const x=540+(i-7.5)*62,y=AY-30+Math.sin(t*3+i*1.7)*12+Math.abs(i-7.5)*6;g.beginPath();g.moveTo(x-34,y);g.quadraticCurveTo(x,y-26,x+34,y);trait(al('#F2FAFF',.8*seg(f,AY-90,AY+60)),12)}g.lineCap='butt'}
  titre('Une page sur un réseau,\nc’est du sable.',300,t,25.9,28.45,{max:132})}
/* ---- 9. Votre site, lui, est à vous : la tempête, et le phare tient. ---- */
const GERBES=[[28.98,900,1790,1.12],[30.35,110,1800,1.06],[31.2,930,1790,.95]];
/* un paquet de mer : des centaines de gouttes, grosses et serrées en bas, fines et rares en haut */
function gerbe(q,x,y,s,k){if(q<0||q>1.7)return;g.save();const env=q<.42?out(q/.42):1-io2(seg(q,.42,1.45)),nap=(m,e,c0,c1,n)=>{const N=170;g.beginPath();g.moveTo(x-360*s*e,y+170);for(let i=0;i<=N;i++){const a=i/N*2-1,lobe=Math.pow(Math.abs(Math.sin(a*n+k*1.7+m*4)),.55),h=720*m*s*env*Math.pow(1-a*a,.62)*(.42+.34*lobe+.24*Math.sin(a*4.1+k+m*3)*lobe);g.lineTo(x+a*(230+210*q)*s*e*(1+.32*h/(600*s)),y+30-h)}g.lineTo(x+360*s*e,y+170);g.closePath();g.fillStyle=dv(y-600*m*s*env,y+60,c0,c1);g.fill()};
  g.globalAlpha=1-seg(q,.95,1.6);nap(1,1,al('#BFDEFF',.95),al('#4F94E8',.75),6.4);nap(.8,.88,al('#DDF0FF',.97),al('#7DB6F5',.8),7.7);nap(.56,.74,'#FFFFFF',al('#BFDEFF',.9),6.1);
  for(let i=0;i<620;i++){const de=Math.pow(ha(i*5+k),1.5)*.42,u=q-de;if(u<=0)continue;const d=ha(i*3.1+k)+ha(i*4.3+k)-1,v=(620+Math.pow(ha(i*7.3+k),1.6)*1150)*s*(1-Math.abs(d)*.4),px=x+d*(150+660*u)*s,py=y-v*u+u*u*1050*s;if(py>y+30)continue;const h=cl((y-py)/(700*s));g.globalAlpha=(1-seg(q,1.0,1.7))*.92;rond(px,py,Math.max(1.3,(12-ha(i*9)*9.5)*s*(1-h*.5)),i%3?'#FFFFFF':'#DDF0FF')}g.restore()}
function scene9(t){const hz=1150,S=.98,X=364,Y=1590,L=lampeIle(X,Y,S);AMBI='#7C98DC';firmament(t,0,hz,{etoiles:.15,lisere:'#3E6FC0',nuages:[[60,800,1.7,1,60],[790,810,1.6,1,46],[330,930,1.5,1,74],[-260,1010,1.3,1,90],[1000,980,1.2,1,40]].map(q=>[q[0]-q[4]*30,...q.slice(1)])});
  lueur(L[0],L[1],1200,'#3F86F0',.5);faisceaux(L[0],L[1],TH(t),1,1700,S);
  mer(t*1.9,{hz,k:2.9,refl:[{x:L[0],c:9,a:.7,w:360,s:4}],obj:[{c:10,x:540,f:()=>GERBES.forEach(([t0,x,y,s],i)=>gerbe(t-t0,x,y,s,i*17))},{c:9,x:540,f:()=>en(X,Y,S,0,()=>{groupe('ile','#C2D5FF','#5F88DC',-1100,60,()=>ile(t,{on:1}));en(ILE.bx,ILE.by,ILE.bs,0,()=>lumEchoppe(t,1));lueur(ILE.px,ILE.py+LY*ILE.ps,250,'#FFF0C4',.9)})}]});
  /* la pluie, oblique et légère */
  g.save();g.lineCap='round';g.beginPath();for(let i=0;i<120;i++){const v=1500+ha(i*3)*700,y=(ha(i*7)*2300+t*v)%2300-200,x=(ha(i)*1500-y*.32+500)%1400-100,l=44+ha(i*5)*40;g.moveTo(x,y);g.lineTo(x-l*.32,y+l)}trait(al('#CFE6FF',.3),3);g.restore();
  titre('Votre site, lui,\nest à vous.',300,t,29.05,31.75,{max:156})}
/* ---- 10. Ce matin, il pousse votre porte. ---- */
const SUITE=[[1,-330,.98],[2,-560,1.05],[3,-640,.95]];
function scene10(t){const q=t-32,hz=1010,Q=1560;AMBI='#FFFFFF';firmament(t,1,hz,{soleil:[205,830,66,1],nuages:[[880,640,1.05,1,9],[420,770,.8,.95,6],[70,560,.8,.9,7]]});rayons(205,830,20,'#FFF3D2',.12,t*.05);
  mer(t,{hz,h:1,k:.7,lune:[205,.8],obj:[[3,20,.1,1],[7,60,.2,4]].map(b=>({c:b[0],x:b[1],f:(y,r)=>barque(t+b[1],b[1]+q*16,y,b[2],{rot:r,joie:1,tete:-.15,tel:0,salut:1,lum:0,hab:b[3]})}))});
  for(let i=0;i<6;i++){const x=(q*120+i*230)%1500-180,y=520+Math.sin(t*1.3+i)*22+i*31,b=Math.sin(t*9+i*1.3)*13;g.beginPath();g.moveTo(x-30,y-b);g.quadraticCurveTo(x-11,y-13,x,y);g.quadraticCurveTo(x+11,y-13,x+30,y-b);g.lineCap='round';trait('#FFFFFF',7);g.lineCap='butt'}
  const co=seg(t,33.35,33.8),po=back(seg(t,33.2,33.55),1.2),z=lin(1,1.03,seg(t,32,35.2));
  zoom(z,600,Q,600,Q,()=>{
    en(214,Q-26,.86,0,()=>groupe('tourjour','#FFFFFF','#EAF1FF',-900,0,()=>tourPhare(t,{on:0,fen:0})));
    /* le quai */
    g.fillStyle=dv(Q-34,Q+150,'#F4F8FF','#B9CDEE');g.fillRect(-100,Q-34,1300,184);rect(-100,Q-34,1300,9,'#FFFFFF');for(let r=0;r<3;r++)for(let i=0;i<10;i++){const x=-100+i*140+(r%2)*70;rect(x,Q+46+r*36,4,36,al('#2A4E94',.22));rect(-100,Q+44+r*36,1300,4,al('#2A4E94',.22))}
    en(676,Q,1.62,0,()=>echoppe(t,{on:1,porte:po,dedans:()=>{rect(60,-200,120,200,'#FFE3AE');if(co>0)commerce(t,112,lin(20,2,out(co)),.35,seg(t,33.6,33.9))}}));
    for(const [h,x0,v]of SUITE.slice().reverse()){const d=300*q*v;passant(t,{x:x0+d*.86,y:Q+38,s:.74,d,m:1,tel:0,joie:1,tete:-.05,hab:h})}
    const d1=300*Math.min(q,2.5),m=1-io(seg(t,34.28,34.56));passant(t,{x:62+d1*.86,y:Q+48,s:.775,d:d1,m,tel:1-io(seg(t,33.7,34.1)),tete:lin(.3,-.12,seg(t,33.7,34.1)),lum:.6,joie:seg(t,33.6,33.9),salut:t>34.35?1:0});
    for(const x of[70,470,1010])en(x,Q+48,1,0,()=>{rr(-17,-44,34,60,8,'#1B4A9C');rr(-25,-52,50,18,9,'#2C6FDC')})});
  /* les barques amarrées, vides : tout le monde est chez vous */
  for(let k=0;k<2;k++){const y0=1742+k*84,B=x=>y0+Math.sin(x/(140+k*50)+t*(1+k*.2)+k*2)*(9+k*5);for(const [x,s]of k?[[250,.62],[900,.66]]:[[90,.5],[560,.52],[1010,.5]])barque(t+x,x,B(x)-2,s,{vide:1,lum:0,rot:Math.sin(t*1.2+x)*.03});g.beginPath();g.moveTo(-20,H+20);for(let x=-20;x<=W+30;x+=20)g.lineTo(x,B(x)+22);g.lineTo(W+30,H+20);g.closePath();g.fillStyle=dv(y0,y0+220,['#5FB0F8','#2F86E8'][k],['#2F7FE0','#1557B8'][k]);g.fill();g.beginPath();for(let x=-20;x<=W+30;x+=20)x<0?g.moveTo(x,B(x)+22):g.lineTo(x,B(x)+22);trait(al('#FFFFFF',.8),5)}
  titre('Ce matin,\nil pousse votre porte.',290,t,32.3,34.95,{max:140,om:'rgba(6,44,120,.55)'})}
/* ---- 11. Et le vôtre, il est allumé ? Puis, seulement ici, Studio Marcus. ---- */
const MAILTO='studio.marcus.web@gmail.com';
function scene11(t){const hz=1500,S=.54,X=540-ILE.px*S,Y=lame(2,hz).y+4,L=lampeIle(X,Y,S),on=out(seg(t,38.4,38.52)),gris=.10*bosse(seg(t,37.2,37.34))+.12*bosse(seg(t,37.7,37.82));AMBI='#FFFFFF';
  firmament(t,0,hz,{etoiles:lin(1,.7,on),nuages:[[110,1400,1,.85,5],[985,1330,1,.85,4]]});
  if(on>0){lueur(540,470,1100,'#2F74E8',.55*on);const q=seg(t,38.4,39.5);g.save();g.globalCompositeOperation='screen';rond(L[0],L[1],40+1500*out(q));trait(al('#DCEBFF',.5*(1-q)),40*(1-q)+2);g.restore();
    /* la lumière monte vers le nom */
    g.save();g.globalCompositeOperation='screen';for(let i=0;i<9;i++){const f=1-i*.1;const G=g.createLinearGradient(0,L[1],0,60);G.addColorStop(0,al('#BFDDFF',.085*on));G.addColorStop(.6,al('#7FB2FF',.045*on));G.addColorStop(1,al('#7FB2FF',0));poly([[L[0]-16*f,L[1]],[L[0]+16*f,L[1]],[540+620*f,40],[540-620*f,40]]);g.fillStyle=G;g.fill()}g.restore();faisceaux(L[0],L[1],TH(t),on,1300,S)}
  mer(t,{hz,refl:on>0?[{x:540,c:3,a:.95*on,w:200,s:5},{x:540,c:6,a:.7*on,w:320,s:9}]:[],obj:[{c:3,x:540,f:()=>en(X,Y,S,0,()=>{groupe('ilefin',mel('#4A72C2','#D5E3FF',on),mel('#24468C','#86A8EC',on),-1100,60,()=>ile(t,{on:Math.max(on,gris)}));if(on>0){en(ILE.bx,ILE.by,ILE.bs,0,()=>lumEchoppe(t,on))}})}]});
  if(gris>0)lueur(L[0],L[1],110,'#FFE9B0',gris*3);
  titre('Et le vôtre,\nil est allumé ?',560,t,35.6,38.0,{max:172});
  if(t>=38.4){const l=FILM.logo,lh=236,lw=l.width/l.height*lh,k=out5(seg(t,38.45,39.1));g.save();g.globalAlpha=k;g.shadowColor='rgba(3,14,48,.6)';g.shadowBlur=46;g.imageSmoothingQuality='high';g.drawImage(l,540-lw/2,232+(1-k)*40,lw,lh);g.restore();
    titre('Allumons le vôtre.',648,t,38.8,99,{w:900,max:150});
    const c=back(seg(t,39.6,39.95),1.2);if(c>0)en(540,778,.8+.2*c,0,()=>{g.globalAlpha=cl(c*1.6);g.save();g.shadowColor='rgba(3,14,48,.55)';g.shadowBlur=40;g.shadowOffsetY=12;rr(-450,-64,900,128,64,'#FFFFFF');g.restore();texte(MAILTO,0,19,56,'#0F357F',{a:'center',gr:700,es:-.02})});
    const e=out(seg(t,40.2,40.6));if(e>0){g.save();g.globalAlpha=e;texte('Dès 299 €. Maquette gratuite sous 48 h.',540,912+(1-e)*30,46,'#FFFFFF',{a:'center',gr:600,es:-.015});g.restore()}}}
/* ---- l'enchaînement ---- */
const SCENES=[[6.4,scene1],[9.6,scene2],[12.8,scene3],[16,scene4],[19.2,scene5],[22.4,scene6],[25.6,scene7],[28.8,scene8],[32,scene9],[35.2,scene10],[99,scene11]];
async function phareScene(t){
  const p=t>=9.32&&t<9.88?io(seg(t,9.32,9.88)):-1;
  if(p>=0){/* la caméra suit les barques ; le bord entre les deux lieux est fondu */const d=Math.round(p*W),o=.26*d;g.save();g.translate(-d+o,0);scene2(t);g.restore();
    calque('glisse',1,()=>{g.save();g.translate(W-d,0);scene3(t);g.restore();g.globalCompositeOperation='destination-in';const G=g.createLinearGradient(W-d,0,W-d+Math.max(1,o),0);G.addColorStop(0,'rgba(0,0,0,0)');G.addColorStop(1,'#000');g.fillStyle=G;g.fillRect(0,0,W,H);g.globalCompositeOperation='source-over'})}
  else SCENES.find(s=>t<s[0])[1](t);
  const n=Math.max(io2(seg(t,12.5,12.78))*(t<12.8?1:0),t>=12.8?1-out(seg(t,12.8,13.2)):0);if(n>0)rect(0,0,W,H,al('#030B24',n));
  eblouit(t,16,.72,.2,.5);eblouit(t,19.2,.72,.2,.5);eblouit(t,22.4,.72,.2,.5);eblouit(t,32,1,.5,.9);
  muraille(t,6.4);muraille(t,25.6);muraille(t,28.8);muraille(t,35.2,.55);
}
const flou=t=>t>=9.3&&t<9.9?14:t>=6&&t<6.95||t>=25.2&&t<26.15||t>=28.4&&t<29.35||t>=34.8&&t<35.75?20:t>=14.38&&t<14.6?8:1;
FILM.image=async function(t,q){const e=this.e,c=this.c,n=this.e<.5?1:flou(t),x=c.getContext('2d');let A=this.acc;if(n>1&&!A){A=this.acc=document.createElement('canvas');A.width=c.width;A.height=c.height}
  for(let i=0;i<n;i++){g=x;g.setTransform(e,0,0,e,0,0);g.globalAlpha=1;g.globalCompositeOperation='source-over';g.filter='none';await phareScene(t+i/n*.8/60);if(n>1){const a=A.getContext('2d');a.globalAlpha=1/(i+1);a.drawImage(c,0,0)}}
  return (n>1?A:c).toDataURL('image/jpeg',q||.9)};

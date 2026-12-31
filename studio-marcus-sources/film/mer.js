/* Le décor du film « Le phare » : ciel, mer en couches, barques, phare, île, voilier. Le bleu domine ; toute lumière chaude est quelqu'un. */
const ECUME='#DDF0FF',FEU='#FFE7A8',BLANC='#F6FAFF',ENCRE='#0B2A66';
/* un dessin peint à part, puis plongé dans la lumière de l'heure (deux teintes, du haut vers le bas) */
function groupe(n,c0,c1,y0,y1,f){const e=FILM.e,M0=g.getTransform(),L=toile('gr'+n,W,H,()=>{}),v=g,al0=g.globalAlpha;g=L.getContext('2d',{willReadFrequently:true});g.globalCompositeOperation='source-over';g.globalAlpha=1;g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,W,H);
  const D=new DOMMatrix([1/e,0,0,1/e,0,0]).multiply(M0);g.setTransform(D);g.save();f();g.restore();g.setTransform(1,0,0,1,0,0);
  const m=toile('grlum',W,H,()=>{}).getContext('2d',{willReadFrequently:true}),a=D.transformPoint({x:0,y:y0}).y,b=D.transformPoint({x:0,y:y1}).y,d=m.createLinearGradient(0,a,0,b);d.addColorStop(0,c0);d.addColorStop(1,c1);
  m.setTransform(1,0,0,1,0,0);m.globalCompositeOperation='copy';m.drawImage(L,0,0);m.globalCompositeOperation='source-in';m.fillStyle=d;m.fillRect(0,0,W,H);g.globalCompositeOperation='multiply';g.drawImage(m.canvas,0,0);g.globalCompositeOperation='source-over';
  g=v;g.save();g.setTransform(e,0,0,e,0,0);g.globalAlpha=al0;g.drawImage(L,0,0,W,H);g.restore()}
/* ---- le ciel : h de 0 (nuit) à 1 (matin) ---- */
const NUIT=['#030B24','#08205A','#12479F','#4B8FE0'],MATIN=['#1557BE','#4796EA','#A6D6FC','#FFE9CC'];
function nuage(x,y,s,c,l){const N=toile('nu'+c+l,1040,420,()=>{g.scale(2,2);nuagePeint(260,205,1,c,l)});g.drawImage(N,x-260*s,y-205*s,520*s,210*s)}
function nuagePeint(x,y,s,c,l){const B=[[-150,0,56],[-92,-34,66],[-20,-62,86],[66,-40,72],[132,-6,54]];en(x,y,s,0,()=>{g.save();g.beginPath();g.rect(-260,-200,520,206);g.clip();for(const b of B)rond(b[0],b[1],b[2]+5,l);for(const b of B)rond(b[0]+3,b[1]+7,b[2],c);rect(-196,-22,372,28,c);g.restore()})}
function firmament(t,h,hz,o={}){const c=NUIT.map((n,i)=>mel(n,MATIN[i],h));g.fillStyle=dv(-60,hz+10,[0,c[0]],[.42,c[1]],[.78,c[2]],[1,c[3]]);g.fillRect(-900,-900,W+1800,hz+920);
  const n=(1-h)*(o.etoiles??1);if(n>.02){const V=toile('lactee',W+840,H+840,()=>{g.scale(1+840/W,1+840/H);for(let i=0;i<900;i++){const u=ha(i*1.7),k=(ha(i*2.3)+ha(i*3.1)+ha(i*4.7)-1.5)*.5,x=u*1500-200+k*260,y=1000-u*1050+k*520,r=1+ha(i*5.3)*1.7;g.fillStyle=al('#CFE4FF',.08+.3*ha(i*6.1)*(1-Math.abs(k)*1.3));g.fillRect(x,y,r,r)}for(let i=0;i<44;i++){const u=i/44,x=u*1500-200,y=1000-u*1050;lueur(x+(ha(i)-.5)*160,y+(ha(i*3)-.5)*160,170+ha(i*7)*160,'#4F7FE0',.10)}});g.save();g.globalAlpha=n;g.beginPath();g.rect(-500,-500,W+1000,hz+500);g.clip();g.drawImage(V,-420,-420);
      for(let k=0;k<150;k++){const x=ha(k*3+1)*(W+400)-200,y=ha(k*5+2)*hz*.96-40,a=(.35+.65*ha(k*9))*(.72+.28*Math.sin(t*(1+ha(k)*2)+k))*(1-.75*Math.pow(cl(y/hz),3)),r=1.1+ha(k*7)*2.5;rond(x,y,r,al('#F2F8FF',a));if(k%21===0){g.globalCompositeOperation='screen';for(const q of[0,PI/2])en(x,y,1,q,()=>{g.fillStyle=dh(-22,22,al('#CFE4FF',0),al('#FFFFFF',.8*a),al('#CFE4FF',0));g.fillRect(-22,-1.1,44,2.2)});g.globalCompositeOperation='source-over'}}g.restore()}
  if(o.lune){const [x,y,r]=o.lune,a=(1-h)*(o.la??1);lueur(x,y,r*8,'#6FA8FF',.34*a);lueur(x,y,r*2.6,'#DCEBFF',.5*a);g.save();g.globalAlpha=a;rond(x,y,r,'#DCE9FF');g.beginPath();g.arc(x,y,r,0,TAU);g.clip();rond(x-r*.22,y-r*.12,r*1.04,'#F5F9FF');for(const q of[[-.3,-.3,.2],[.22,.3,.15],[-.42,.32,.1],[.3,-.36,.09],[-.02,.02,.07]])rond(x+q[0]*r,y+q[1]*r,q[2]*r,'#C9DBF6');g.restore()}
  if(o.soleil){const [x,y,r,a]=o.soleil;lueur(x,y,r*9,'#FFDFA0',.6*a);lueur(x,y,r*3,'#FFF3D2',.7*a);rond(x,y,r,al('#FFF6DC',a))}
  (o.nuages||[]).forEach((q,i)=>{const cc=mel('#0F3478',i%2?'#F2F8FF':'#FFFFFF',h),l=mel(o.lisere||'#4F86DA','#FFFFFF',h);g.save();g.globalAlpha=q[3]??1;nuage(q[0]+t*(q[4]??6),q[1],q[2],cc,l);g.restore()})}
/* ---- la mer : douze lames de papier, de l'horizon jusqu'à nous ---- */
const LAMES=12;
function lame(i,hz){const p=(i+.3)/LAMES;return{y:hz+(1990-hz)*Math.pow(p,1.7),a:lin(2.5,44,Math.pow(p,1.35)),l:lin(46,360,p),v:lin(.55,1.25,p)}}
function houle(i,x,t,hz,k=1){const c=lame(i,hz);return c.y+k*c.a*(Math.sin(x/c.l+t*c.v+i*1.9)*.66+Math.sin(x/c.l*1.73-t*c.v*.8+i*4.1)*.34)}
const pente=(i,x,t,hz,k)=>Math.atan2(houle(i,x+30,t,hz,k)-houle(i,x-30,t,hz,k),60);
function mer(t,o){const hz=o.hz,k=o.k||1,h=o.h||0,x0=o.x0??-60,x1=o.x1??W+60,ob=o.obj||[],re=o.refl||[],L=o.lune;
  for(let i=0;i<LAMES;i++){for(const b of ob)if(b.c===i)b.f(houle(i,b.x,t,hz,k)+(b.dy||0),pente(i,b.x,t,hz,k)*.7);
    const c=lame(i,hz),n=lame(i+1,hz),u=i/(LAMES-1),gap=n.y-c.y+c.a*k*2,cr=mel(mel('#3E86DE','#0F3F94',Math.pow(u,.7)),mel('#C3E4FF','#2F8AEA',Math.pow(u,.7)),h),co=mel(mel('#1D59B4','#04163F',Math.pow(u,.8)),mel('#7DBEF6','#0F55B8',Math.pow(u,.8)),h);
    g.beginPath();const pas=lin(14,26,u);g.moveTo(x0,2400);for(let x=x0;x<=x1+pas;x+=pas)g.lineTo(x,houle(i,x,t,hz,k));g.lineTo(x1+pas,2400);g.closePath();g.fillStyle=dv(c.y-c.a*k,c.y+gap+30,cr,co);g.fill();
    g.beginPath();for(let x=x0;x<=x1+pas;x+=pas){const y=houle(i,x,t,hz,k)+lin(1,3,u);x===x0?g.moveTo(x,y):g.lineTo(x,y)}trait(al(ECUME,lin(.34,.5,h)*(.5+.5*u)),lin(1.4,4.6,u));
    /* petites rides peintes */
    g.lineCap='round';for(let j=0;j<9;j++){const v=((ha(i*13+j*7)+t*.012*c.v)%1),x=lin(x0,x1,v),y=houle(i,x,t,hz,k)+lin(8,40,u)+ha(i*5+j*3)*gap*.5,w=lin(12,58,u)*(.6+ha(j+i)*.8);g.beginPath();g.moveTo(x-w,y);g.quadraticCurveTo(x,y+w*.22,x+w,y);trait(al(ECUME,.13+.1*h),lin(1.2,3.6,u))}g.lineCap='butt';
    /* le chemin de lune, et ce que chaque lumière laisse sur l'eau */
    const eclat=(cx,col,a,la,m,s)=>{for(let j=0;j<m;j++){const y=c.y+(j+.4)/m*(n.y-c.y)+Math.sin(t*1.4+j)*2,x=cx+(ha(s+i*17+j*5)-.5)*la+Math.sin(t*(.9+ha(j+s))+j*2+i)*la*.13,q=.45+.55*Math.sin(t*(1.1+ha(i+j*3+s))+j*1.7+i*2.3);ov(x,y,lin(9,62,u)*(.5+ha(i+j*9+s)*.8),lin(1.2,4.6,u),al(col,a*cl(q)))}};
    if(L)eclat(L[0],h>.5?'#FFF6E0':'#E4F0FF',(L[1]??.75),lin(46,330,u),5,1);
    for(const r of re){const d=i-r.c;if(d>=0&&d<4)eclat(r.x,r.col||FEU,r.a*(1-d*.24),r.w||40,3,r.s||7)}}}
/* ---- la barque : le passant du premier film y est debout, téléphone à la main ---- */
function barque(t,x,y,s,o={}){const se=o.sens??1,li=o.lum??1;en(x,y,[s*se,s],(o.rot||0)*se,()=>{
  const B=x=>34+Math.sin(x/62+t*2.1+x*.003)*7;g.save();g.beginPath();g.moveTo(-520,-640);g.lineTo(520,-640);g.lineTo(520,B(520));for(let x=520;x>=-520;x-=26)g.lineTo(x,B(x));g.closePath();g.clip();
  g.beginPath();g.moveTo(-318,-128);g.quadraticCurveTo(0,-176,352,-150);g.quadraticCurveTo(120,-60,0,-58);g.quadraticCurveTo(-200,-60,-318,-128);plein(T('#1B4A94'));
  if(o.vide!==1)passant(t,{x:-30,y:166,s:1,m:0,tel:o.tel??1,tete:o.tete??.5,lum:li,joie:o.joie||0,salut:o.salut||0,hab:o.hab||0});
  g.beginPath();g.moveTo(-318,-128);g.quadraticCurveTo(-180,-74,10,-74);g.quadraticCurveTo(220,-78,352,-150);g.quadraticCurveTo(300,20,190,84);g.lineTo(-210,84);g.quadraticCurveTo(-300,10,-318,-128);g.closePath();g.save();plein(dv(-140,80,T('#3F86E8'),T('#174C9F')));g.clip();
  for(let i=1;i<4;i++){g.beginPath();g.moveTo(-330,-128+i*46);g.quadraticCurveTo(0,-62+i*44,360,-150+i*50);trait(T('#123B80'),4)}g.fillStyle=dh(-60,340,al('#FFE2AE',0),al('#FFE2AE',.0),al('#FFE2AE',.2*li));g.fillRect(-330,-160,700,260);g.restore();
  g.beginPath();g.moveTo(-318,-128);g.quadraticCurveTo(-180,-74,10,-74);g.quadraticCurveTo(220,-78,352,-150);g.lineCap='round';trait(T('#F4F8FF'),17);g.lineCap='butt';
  /* l'aviron rentré, et un anneau à la proue */
  os2([-250,-150,150,-104],11,T('#D9A56A'));ov(-268,-153,34,12,T('#E8BC84'),.12);rond(318,-118,9,T('#FFD27A'));g.restore();
  g.beginPath();for(let x=-300;x<=262;x+=26)x===-300?g.moveTo(x,B(x)):g.lineTo(x,B(x));g.lineCap='round';trait(al(ECUME,.8),7);for(const [a1,b1,d]of[[-420,-318,14],[280,372,12],[-250,-90,26],[60,220,28]]){g.beginPath();g.moveTo(a1,B(a1)+d);g.quadraticCurveTo((a1+b1)/2,B(b1)+d+9,b1,B(b1)+d);trait(al(ECUME,.42),5)}g.lineCap='butt'});
  if(li>0&&s<.6)lueur(x+60*s*se,y-190*s,230*s+26,'#FFDF9E',.75*li)}
/* ---- le phare : origine au pied, la lampe à LY ---- */
const LY=-884;
function tourPhare(t,o={}){const on=o.on||0,lx=y=>lin(124,76,-y/790);
  poly([[-158,4],[158,4],[136,-50],[-136,-50]],'#A9BCDA');rect(-136,-54,272,10,'#D5E1F4');
  for(let i=0;i<6;i++){const a=-46-i*124,b=Math.max(-790,a-124);g.beginPath();g.moveTo(-lx(a),a);g.quadraticCurveTo(0,a+22,lx(a),a);g.lineTo(lx(b),b);g.quadraticCurveTo(0,b+18,-lx(b),b);g.closePath();plein(i%2?'#2C6FDC':'#F7FAFF')}
  g.save();poly([[-lx(-46),-46],[lx(-46),-46],[lx(-790),-790],[-lx(-790),-790]]);g.clip();g.fillStyle=dh(-124,124,[0,'rgba(9,32,96,.42)'],[.16,'rgba(9,32,96,.1)'],[.34,'rgba(255,255,255,.3)'],[.5,'rgba(255,255,255,0)'],[1,'rgba(7,24,84,.56)']);g.fillRect(-140,-800,280,800);
  for(let i=0;i<34;i++){const y=-70-ha(i*3)*700,x=(ha(i*7)-.5)*190;rr(x,y,22+ha(i)*20,9,3,al('#0B2A66',.09))}g.restore();
  for(const [x,y]of[[-22,-236],[26,-430],[-14,-610]]){rr(x-24,y-40,48,76,[24,24,4,4],'#DCE7F8');rr(x-17,y-33,34,64,[17,17,3,3],mel('#12336F','#FFD78E',o.fen??on));rect(x-2,y-33,4,64,'#DCE7F8');rect(x-17,y-4,34,4,'#DCE7F8')}
  rr(-44,-142,88,146,[44,44,0,0],'#DCE7F8');rr(-34,-132,68,136,[34,34,0,0],'#1B4A9C');rect(-2,-132,4,136,'#12336F');rond(18,-60,6,'#FFD27A');
  /* galerie, chambre de la lampe, coupole */
  poly([[-78,-772],[78,-772],[120,-812],[-120,-812]],'#C9D8EE');for(let i=-3;i<4;i++)poly([[i*22-5,-774],[i*22+5,-774],[i*33+6,-812],[i*33-6,-812]],'#9DB3D6');rr(-132,-826,264,18,6,'#2A66CC');
  rr(-66,-844,132,22,3,'#1F56B4');rect(-58,-948,116,108,mel('#1A3D7E','#FFF4D0',on));
  /* la lentille : des anneaux de verre */
  g.save();g.beginPath();g.rect(-58,-948,116,108);g.clip();const lu=mel('#4B78C4','#FFFFFF',on);for(let i=0;i<5;i++){ov(0,LY-8,46-i*9,52-i*10);trait(al(lu,.5+.1*i),3.4)}ov(0,LY-8,9,13,mel('#8FB2EA','#FFFFFF',on));g.restore();
  for(const x of[-58,-30,0,30,58])rect(x-3,-950,6,112,'#1B4A9C');rect(-60,-898,120,5,'#1B4A9C');
  for(let i=0;i<=8;i++)rect(-126+i*31.5-2.5,-872,5,48,'#F4F8FF');rr(-130,-876,260,7,3,'#F4F8FF');rr(-130,-852,260,4,2,'#F4F8FF');
  rr(-86,-962,172,18,6,'#F4F8FF');g.beginPath();g.moveTo(-78,-960);g.bezierCurveTo(-74,-1034,-26,-1050,0,-1054);g.bezierCurveTo(26,-1050,74,-1034,78,-960);g.closePath();plein(dh(-78,78,'#1B4FAE','#4F92F2','#174292'));for(const x of[-40,0,40]){g.beginPath();g.moveTo(x,-960);g.quadraticCurveTo(x*.8,-1030,0,-1054);trait(al('#0B2A66',.35),3)}
  rond(0,-1062,13,'#FFD27A');rect(-2.5,-1120,5,52,'#F4F8FF');en(0,-1106,[Math.cos(t*.7)*.3+.8,1],0,()=>poly([[-34,-5],[22,-5],[22,-14],[44,0],[22,14],[22,5],[-34,5]],'#FFD27A'))}
/* les deux faisceaux tournent ; th=π/2 : la lumière nous regarde */
function faisceaux(x,y,th,a,R=2000,s=1){if(a<=0)return;g.save();g.globalCompositeOperation='screen';for(const k of[0,1]){const q=th+k*PI,cx=Math.cos(q),dz=Math.sin(q),L=R*Math.max(.12,Math.abs(cx)),d=cx<0?-1:1,br=a*(.62+.3*Math.max(0,dz)-.22*Math.max(0,-dz)),w1=R*.115*(1+.7*Math.max(0,dz)),w0=20*s;
    g.save();g.translate(x,y);g.scale(d,1);g.rotate(.13*dz);for(let z=0;z<24;z++){const f=1-z*.0405,m=.03+z*.0019;const G=g.createLinearGradient(0,0,L,0);G.addColorStop(0,al('#FFF3CC',br*m*1.5));G.addColorStop(.35,al('#E9F0FF',br*m*.9));G.addColorStop(.75,al('#9CC6FF',br*m*.4));G.addColorStop(1,al('#7FB2FF',0));poly([[0,-w0*f],[L,-w1*f],[L,w1*f],[0,w0*f]]);g.fillStyle=G;g.fill()}g.restore()}g.restore();
  const v=Math.pow(Math.abs(Math.sin(th)),10);lueur(x,y,1050*s,'#5FA0FF',.42*a);lueur(x,y,330*s,'#FFE9B0',.85*a);lueur(x,y,(260+900*v)*s,'#FFF8E4',(.35+.55*v)*a);rond(x,y,(15+20*v)*s,al('#FFFFFF',a))}
/* ---- la boutique au pied du phare ---- */
function echoppe(t,o={}){const on=o.on||0;
  for(let r=0;r<5;r++)for(let i=0;i<13;i++){const y=-304-r*27,q=r*13,w=(480-2*q)/13;rr(-240+q+i*w+1,y-30,w-2,31,[0,0,9,9],mel('#2C62BE','#1D4A9A',ha(i*7+r*13)))}rect(-176,-446,352,12,'#1B4A9C');poly([[96,-486],[146,-486],[146,-400],[96,-400]],'#DCE7F8');rect(88,-496,66,14,'#2A66CC');
  rect(-204,-306,408,306,'#EDF4FF');for(let i=0;i<12;i++)rect(-204,-306+i*26,408,2.5,al('#0B2A66',.13));for(const x of[-204,190])rect(x,-306,14,306,'#C9D8EE');
  rr(-186,-298,372,62,6,'#174292');rr(-178,-291,356,48,4);trait('#FFD27A',3);texte(o.nom||'Votre nom',0,-251,50,'#FFF1D2',{po:SERIF,gr:400,a:'center'});
  interieur(-180,-180,214,136,t);rect(-180,-180,214,136,al('#0A2154',.86*(1-on)));g.strokeStyle='#2A66CC';g.lineWidth=9;g.strokeRect(-180,-180,214,136);rect(-76,-180,6,136,'#2A66CC');rect(-188,-44,230,14,'#1B4A9C');
  const D=[64,-190,108,190];rect(...D,mel('#0E2A62','#FFD48A',on));if(o.dedans){g.save();g.beginPath();g.rect(...D);g.clip();o.dedans();g.restore()}const po=o.porte||0;en(D[0]+D[2],0,[1-po*.8,1],0,()=>{rect(-108,-190,108,190,'#2A66CC');rect(-94,-176,80,104,mel('#0E2A62','#FFE3AE',on));rect(-94,-60,80,46,'#1B4A9C');rond(-98,-88,6,'#FFD27A');rr(-84,-146,60,30,5,on>.5?'#FFF8E6':'#0B2A66');texte(on>.5?'Ouvert':'Fermé',-54,-124,20,on>.5?'#174292':'#8FB2EA',{po:SERIF,gr:400,a:'center'})});
  store(-198,198,-232,50,13,'#2C6FDC','#F7FAFF',t,.5);for(const [x,s]of[[-206,7],[206,23]]){en(x,0,.5,0,()=>pot(0,96,s>9?1:0,t))}}
function lumEchoppe(t,on){if(on<=0)return;g.save();g.globalAlpha=on;interieur(-175,-175,204,126,t);g.strokeStyle='#2A66CC';g.lineWidth=6;g.beginPath();g.moveTo(-73,-180);g.lineTo(-73,-46);g.stroke();rect(78,-176,80,104,'#FFE3AE');rr(88,-146,60,30,5,'#FFF8E6');texte('Ouvert',118,-124,20,'#174292',{po:SERIF,gr:400,a:'center'});g.restore();lueur(-70,-110,300,'#FFBE66',.6*on);lueur(118,-110,200,'#FFBE66',.42*on);lueur(0,14,330,'#FFC878',.6*on,1.2,.2)}
/* l'île : rochers, boutique, phare. Origine sur l'eau. Rend la place de la lampe. */
const ILE={px:176,py:-196,ps:.8,bx:-196,by:-128,bs:.78};
function rochers(){
  g.beginPath();g.moveTo(-600,70);g.lineTo(-556,-30);g.lineTo(-486,-62);g.lineTo(-452,-118);g.lineTo(-380,-130);g.lineTo(24,-132);g.lineTo(62,-186);g.lineTo(140,-206);g.lineTo(276,-200);g.lineTo(330,-140);g.lineTo(424,-108);g.lineTo(470,-40);g.lineTo(556,-14);g.lineTo(600,70);g.closePath();plein(dv(-200,70,'#8FA9D8','#3D5E9E'));
  for(const [p,c]of[[[[62,-186],[140,-206],[120,-80],[40,-20],[24,-132]],'#A9C0E8'],[[[276,-200],[330,-140],[300,20],[220,40],[210,-150]],'#6C89BE'],[[[424,-108],[470,-40],[440,60],[360,60],[330,-140]],'#5876AE'],[[[-452,-118],[-380,-130],[-340,-40],[-420,40],[-486,-62]],'#A3BAE2'],[[[-556,-30],[-486,-62],[-420,40],[-520,70],[-600,70]],'#6885BC'],[[[-200,-132],[-60,-132],[-90,-30],[-190,10],[-250,-60]],'#7C97CB'],[[[140,-206],[210,-150],[220,40],[110,60],[120,-80]],'#7E9ACF']])poly(p,c);
  for(let i=0;i<34;i++){const x=-440+ha(i)*860,y=x<30?-128:x<62?-160:x<300?-198:-120;for(let k=0;k<4;k++)feuille(x+k*5,y+4,17+ha(i+k)*15,-PI/2+(k-1.5)*.3,k%2?'#5FB7A4':'#3E8F90')}
  for(let i=0;i<5;i++)rr(-70+i*30,-142-i*13,38,12,3,'#DCE7F8')}
function ile(t,o={}){const on=o.on||0;rochers();en(ILE.px,ILE.py,ILE.ps,0,()=>tourPhare(t,{on,fen:o.fen}));en(ILE.bx,ILE.by,ILE.bs,0,()=>echoppe(t,{on:o.vit??on,nom:o.nom,porte:o.porte,dedans:o.dedans}))}
const lampeIle=(x,y,s)=>[x+ILE.px*s,y+(ILE.py+LY*ILE.ps)*s];
/* un mur d'eau traverse l'écran, de bas en haut : il change la scène */
function muraille(t,t0,h=0){const u=(t-t0)/.42;if(u<=-1||u>=1.25)return;const y1=lin(H+260,-420,io2(cl(u+1))),y2=u<0?H+900:lin(H+300,-520,io2(cl(u/1.2))),B=(x,y,k)=>y+Math.sin(x/170+t*7+k)*46+Math.sin(x/71-t*5+k*2)*18;
  for(const [d,c0,c1]of[[-70,mel('#5FA5F5','#DDF1FF',h),mel('#1E5FC4','#5FB0F8',h)],[0,mel('#2D74DA','#8FCBFB',h),mel('#06205A','#1E6FD6',h)]]){g.beginPath();g.moveTo(-40,B(-40,y1+d,d));for(let x=-40;x<=W+40;x+=24)g.lineTo(x,B(x,y1+d,d));for(let x=W+40;x>=-40;x-=24)g.lineTo(x,B(x,y2-d*.6,d+3));g.closePath();g.fillStyle=dv(y1,y1+1300,c0,c1);g.fill();if(d===0){g.beginPath();for(let x=-40;x<=W+40;x+=24)x<0?g.moveTo(x,B(x,y1+6,0)):g.lineTo(x,B(x,y1+6,0));trait('#F6FBFF',16)}}
  /* dans la vague : des filets d'eau, des rais de lumière et des bulles, qui montent avec elle */
  g.save();g.beginPath();g.moveTo(-40,B(-40,y1+14,0));for(let x=-40;x<=W+40;x+=24)g.lineTo(x,B(x,y1+14,0));for(let x=W+40;x>=-40;x-=24)g.lineTo(x,B(x,y2,3));g.closePath();g.clip();
  for(let i=0;i<7;i++){const x=ha(i*3+t0)*W;poly([[x-30,y1],[x+50,y1],[x+230,y1+1500],[x-10,y1+1500]]);g.fillStyle=dv(y1,y1+1500,al('#DDF0FF',.2),al('#DDF0FF',0));g.fill()}
  g.lineCap='round';for(let i=0;i<34;i++){const y=.3*y1+i*76+60-u*150,x0=ha(i*5+t0)*W-200,w=260+ha(i*7)*520;g.beginPath();for(let k=0;k<=14;k++){const x=x0+w*k/14,Y=y+Math.sin(x/170+t*7)*34+Math.sin(x/71-t*5)*10;k?g.lineTo(x,Y):g.moveTo(x,Y)}trait(al('#EAF6FF',.10+.4*ha(i*11)*(1-i/46)),4+ha(i*13)*9)}g.lineCap='butt';
  for(let i=0;i<120;i++){const x=ha(i*3+t0)*W+Math.sin(t*5+i)*12,y=.24*y1+ha(i*7)*2300-u*(120+ha(i*9)*220),q=3+Math.pow(ha(i*5),3)*24;rond(x,y,q,al('#DDF0FF',.2));g.beginPath();g.arc(x,y,q,0,TAU);trait(al('#FFFFFF',.5),2.2)}g.restore();
  for(let i=0;i<70;i++){const x=ha(i*3)*W,q=ha(i*7);rond(x,B(x,y1,0)-30-q*170*Math.abs(Math.sin(t*3+i)),3+ha(i)*11,al('#F2FAFF',.85*(1-q*.6)))}}
/* la lumière passe sur l'objectif */
function eblouit(t,t0,a=.9,av=.22,ap=.6){const u=t<t0?io2(seg(t,t0-av,t0)):1-out(seg(t,t0,t0+ap));if(u<=0||t<t0-av||t>t0+ap)return;rect(0,0,W,H,al('#EAF4FF',a*u))}
/* titres : la taille s'ajuste à l'écran, jamais coupés */
function titre(txt,y,t,t0,t1,o={}){g.save();g.font=`400 100px ${SERIF}`;g.letterSpacing='-1.8px';const l=Math.max(...txt.split('\n').map(q=>g.measureText(q).width));g.restore();const s=o.s||Math.min(o.max||156,(o.w||930)/l*100);mots(txt,540,y,t,t0,t1,{s,c:o.c||BLANC,om:o.om===undefined?'rgba(3,14,48,.6)':o.om,il:o.il||1.02,d:o.d});return s}

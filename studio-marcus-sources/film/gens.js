/* Les personnages. AMBI : la lumière de la scène, qui teinte leurs couleurs. */
let AMBI='#FFFFFF';const T=c=>{const a=rvb(c),b=rvb(AMBI);return '#'+a.map((v,i)=>Math.round(v*b[i]/255).toString(16).padStart(2,'0')).join('')};
/* les habits : bonnet, revers, pompon, manteau, ombre, manche, manche arrière, couture, écharpe, ombre */
const HABITS=[['#E9A52F','#F6C257','#FFE3A6','#A9692F','#8C5426','#B8763A','#6A3F20','#7C481F','#DB3C3A','#B32A2E'],['#F2684A','#FF9A7A','#FFE4D8','#3A6CC4','#2C549C','#4A80DC','#23457F','#23457F','#FFD27A','#D9A23E'],['#2FA79A','#66D2C2','#E4FFF9','#EDF2FB','#C6D2E8','#FFFFFF','#A9B8D4','#A9B8D4','#F2684A','#C94A30'],['#F7FAFF','#D5E2F7','#FFD27A','#C9405E','#A02E48','#DD5674','#7E2238','#7E2238','#8FC4FF','#5F9AE4'],['#F28AAA','#FFB3C8','#FFFFFF','#2F8A78','#236A5C','#3DA490','#1B5247','#1B5247','#FFF1D2','#D9C79E']];
function membre(x0,y0,x1,y1,l1,l2,cote){let dx=x1-x0,dy=y1-y0,d=Math.min(Math.hypot(dx,dy),l1+l2-.5),a=Math.atan2(dy,dx),b=Math.acos(cl((l1*l1+d*d-l2*l2)/(2*l1*d),-1,1));return [x0+Math.cos(a+b*cote)*l1,y0+Math.sin(a+b*cote)*l1]}
const os2=(l,w,c)=>{g.beginPath();g.moveTo(l[0],l[1]);for(let i=2;i<l.length;i+=2)g.lineTo(l[i],l[i+1]);g.lineCap=g.lineJoin='round';trait(c,w);g.lineCap='butt';g.lineJoin='miter'};
/* le passant : bonnet moutarde, écharpe rouge. d : distance parcourue, m : ampleur de la marche, tel : bras levé, tete : inclinaison */
function passant(t,{x=0,y=0,s=1,sens=1,d=0,m=1,tel=1,tete=.25,lum=1,joie=0,salut=0,hab=0}){const Z=HABITS[hab%HABITS.length];
  en(x,y,[s*sens,s],0,()=>{
    const f=d/300*TAU,saut=Math.abs(Math.sin(f))*7*m,hy=-226-(1-m)*13-saut*.6,pied=k=>[Math.cos(f+k)*78*m+(1-m)*(k?14:-14),-Math.max(0,-Math.sin(f+k))*40*m-14];
    ov(0,2,120,11,al('#1A0810',.34));
    const jambe=(k,c)=>{const p=pied(k),h=[0,hy],g2=membre(h[0],h[1],p[0],p[1]-6,112,110,-1);os2([h[0],h[1],g2[0],g2[1],p[0],p[1]-10],38,c);en(p[0],p[1],1,Math.sin(f+k)<0?.32*m*-Math.sin(f+k):0,()=>{g.beginPath();g.moveTo(-22,-20);g.lineTo(16,-20);g.quadraticCurveTo(44,-10,46,12);g.lineTo(-22,12);g.closePath();plein(T(k?'#4A2620':'#5E3228'))})};
    const oy=-saut;
    /* bras arrière */
    const ba=Math.sin(f)*.55*m;os2([-4,-378+oy,-4+Math.sin(ba)*78,-378+oy+Math.cos(ba)*78,10+Math.sin(ba+.35)*142,-378+oy+Math.cos(ba+.2)*146],32,T(Z[6]));
    jambe(PI,T('#3B2230'));jambe(0,T('#4B2C3A'));
    /* manteau */
    const bal=Math.sin(f*2)*5*m;g.beginPath();g.moveTo(-40,-402+oy);g.quadraticCurveTo(0,-422+oy,40,-400+oy);g.quadraticCurveTo(58,-320+oy,58+bal,-172+oy*.4);g.quadraticCurveTo(0,-158,-62+bal,-174+oy*.4);g.quadraticCurveTo(-60,-320+oy,-40,-402+oy);plein(T(Z[3]));
    g.beginPath();g.moveTo(-40,-402+oy);g.quadraticCurveTo(-60,-320+oy,-62+bal,-174+oy*.4);g.lineTo(-26+bal,-168+oy*.4);g.quadraticCurveTo(-30,-300+oy,-14,-410+oy);plein(T(Z[4]));
    g.beginPath();g.moveTo(22,-398+oy);g.lineTo(28+bal,-166+oy*.4);trait(T(Z[7]),4);for(let i=0;i<3;i++)rond(36+i,-342+i*50+oy,5.5,T('#F2D6A0'));rr(-34,-262+oy,40,11,4,T(Z[7]));
    /* écharpe */
    const v=Math.sin(t*5)*7*(.4+m*.6);g.beginPath();g.moveTo(-26,-404+oy);g.quadraticCurveTo(-66,-396+oy+v,-98-m*16,-366+oy+v*1.4);g.lineTo(-88-m*16,-340+oy+v*1.4);g.quadraticCurveTo(-54,-366+oy+v,-18,-380+oy);g.closePath();plein(T(Z[9]));
    rr(-40,-424+oy,82,38,17,T(Z[8]));for(let i=0;i<4;i++)rect(-26+i*18,-424+oy,5,38,al('#7A1418',.35));
    /* tête */
    en(4,-428+oy,1,tete*.55-joie*.1,()=>{
      rr(-15,-20,30,30,10,T('#D79A72'));g.beginPath();g.moveTo(-36,-58);g.quadraticCurveTo(-38,-14,-6,-8);g.quadraticCurveTo(28,-6,34,-32);g.quadraticCurveTo(48,-40,36,-50);g.quadraticCurveTo(36,-84,0,-86);g.quadraticCurveTo(-34,-86,-36,-58);plein(T('#EDB78E'));
      g.beginPath();g.moveTo(-40,-66);g.quadraticCurveTo(-46,-20,-22,-18);g.quadraticCurveTo(-14,-30,-16,-48);g.quadraticCurveTo(-2,-58,6,-70);plein(T('#3A1D1A'));ov(-10,-44,6.5,9.5,T('#DC9F78'));
      if(joie>.5){g.beginPath();g.arc(17,-47,6,PI,TAU);trait(T('#3A1D1A'),4)}else ov(18,-48,3.6,5.2,T('#3A1D1A'));ov(12,-28,9,5.5,al('#E8604E',.4*(.5+joie*.5)));
      g.beginPath();if(joie>.02){g.moveTo(13,-24);g.quadraticCurveTo(22,-14-joie*4,30,-26)}else{g.moveTo(16,-20);g.quadraticCurveTo(23,-23,29,-20)}trait(T('#8E3A2E'),3.6);
      g.beginPath();g.moveTo(-42,-62);g.quadraticCurveTo(-42,-112,0,-112);g.quadraticCurveTo(40,-112,40,-64);g.closePath();plein(T(Z[0]));rr(-46,-74,90,21,10,T(Z[1]));for(let i=0;i<7;i++)rect(-37+i*12,-74,3.4,21,al('#A8661A',.4));rond(-2,-120,16,T(Z[2]))});
    /* bras avant et téléphone */
    if(tel>0){const u=io2(tel),hx=lin(12,86,u),hy2=lin(-236,-352,u)+oy,cx=lin(6,30,u),cy=lin(-300,-296,u)+oy;os2([2,-376+oy,cx,cy,hx,hy2],34,T(Z[5]));rond(hx+6,hy2-2,15,T('#EDB78E'));if(u>.3){en(hx+20,hy2-24,1,.18,()=>{rr(-10,-38,17,68,5,'#1E1214');rect(-11.5,-32,4,56,mel('#5A3A34','#FFF6DE',lum))});if(lum>0){lueur(hx-2,hy2-34,190,'#FFE2AE',.55*lum*u);}}}
    else{const w=salut?-2.5+Math.sin(t*9)*.28:0;if(salut){const ex=52,ey=-404+oy;os2([2,-376+oy,ex,ey+20,ex+30+Math.sin(t*9)*18,ey-62],34,T(Z[5]));rond(ex+32+Math.sin(t*9)*20,ey-76,16,T('#EDB78E'))}else{const a=-Math.sin(f)*.55*m;os2([2,-376+oy,2+Math.sin(a)*78,-376+oy+Math.cos(a)*78,18+Math.sin(a+.35)*142,-376+oy+Math.cos(a+.2)*146],34,T(Z[5]))}}
  })}
/* la personne qui tient la boutique, de face, dans l'embrasure */
function commerce(t,x,y,s,k){en(x,y,s,0,()=>{const b=Math.sin(t*2.4)*3,w=Math.sin(t*10)*.3*k;
  os2([-22,-200,-24,-10],40,T('#4B2C3A'));os2([22,-200,24,-10],40,T('#4B2C3A'));ov(-28,-4,30,13,T('#2E1A18'));ov(28,-4,30,13,T('#2E1A18'));
  os2([-46,-374+b,-78,-300+b,-52,-232+b],32,T('#FFF1DA'));rond(-50,-226+b,16,T('#C98458'));
  g.beginPath();g.moveTo(-58,-388+b);g.quadraticCurveTo(0,-416+b,58,-388+b);g.lineTo(54,-190);g.lineTo(-54,-190);g.closePath();plein(T('#FFF1DA'));
  rr(-42,-344+b,84,196-b,8,T('#C9472F'));g.beginPath();g.moveTo(-36,-342+b);g.lineTo(-26,-398+b);g.moveTo(36,-342+b);g.lineTo(26,-398+b);trait(T('#C9472F'),9);rr(-24,-262+b,48,34,5,T('#A93623'));
  en(50,-376+b,1,0,()=>{const a=lin(1.2,-.95,back(k)),ex=Math.cos(a)*70,ey=Math.sin(a)*70;const a2=lin(1.5,-1.75,back(k))+w;os2([0,0,ex,ey,ex+Math.cos(a2)*70,ey+Math.sin(a2)*70],32,T('#FFF1DA'));rond(ex+Math.cos(a2)*84,ey+Math.sin(a2)*84,17,T('#C98458'))});
  rr(-15,-424+b,30,36,10,T('#B4744C'));ov(0,-458+b,39,44,T('#C98458'));g.beginPath();g.moveTo(-42,-452+b);g.quadraticCurveTo(-46,-512+b,0,-510+b);g.quadraticCurveTo(46,-512+b,42,-452+b);g.quadraticCurveTo(30,-486+b,4,-484+b);g.quadraticCurveTo(-30,-486+b,-42,-452+b);plein(T('#2E1716'));rond(6,-516+b,20,T('#2E1716'));
  for(const q of[-1,1]){g.beginPath();g.arc(q*15,-456+b,6,PI,TAU);trait(T('#2E1716'),4);ov(q*23,-440+b,8,5,al('#E8604E',.4))}g.beginPath();g.moveTo(-13,-436+b);g.quadraticCurveTo(0,-420+b,13,-436+b);trait(T('#7A2A22'),4)})}
/* le chat : œil = ouverture de l'œil, queue qui bat */
function chat(t,x,y,s,oeil,oreille){en(x,y,s,0,()=>{const r=Math.sin(t*1.6)*3,C=T('#D9803A'),C2=T('#B4622A'),B=T('#FFE9C8');
  g.beginPath();g.moveTo(112,-16);g.quadraticCurveTo(172,-10,150+Math.sin(t*2.2)*10,-62+Math.sin(t*2.2)*8);g.lineCap='round';trait(C2,24);g.lineCap='butt';
  g.beginPath();g.moveTo(-96,0);g.bezierCurveTo(-120,-74-r,-20,-112-r*1.4,50,-92-r);g.bezierCurveTo(120,-74,140,-20,122,0);g.closePath();plein(C);for(let i=0;i<4;i++){g.beginPath();g.moveTo(0+i*28,-96+i*3-r);g.quadraticCurveTo(10+i*28,-70+i*4,4+i*28,-52+i*5);trait(C2,9)}
  en(-82,-34,1,0,()=>{for(const q of[-1,1]){en(q*26,-32,1,q*.2+(q>0?oreille*.5:-oreille*.2),()=>{poly([[-15,6],[15,6],[q*5,-28]],C);poly([[-7,4],[7,4],[q*3,-15]],T('#F2A98A'))})}ov(0,0,46,38,C);ov(0,14,24,17,B);poly([[-5,6],[5,6],[0,12]],T('#B4503A'));for(let i=-1;i<2;i++){g.beginPath();g.moveTo(i*9,-36);g.lineTo(i*7,-22);trait(C2,5)}
    for(const q of[-1,1]){if(oeil>.1){ov(q*18,-4,8,8*oeil,T('#F6E27A'));ov(q*18-1,-4,2.8,7*oeil,'#1E0E0C')}else{g.beginPath();g.arc(q*18,-7,8,.15*PI,.85*PI);trait(T('#5E2C18'),3.6)}}});
  ov(-52,-4,30,12,B)})}

uniform vec2 uP; uniform float uH; uniform vec3 uVert; uniform vec3 uVert2; uniform vec3 uSol; uniform float uNeige; uniform float uAv; uniform float uFeuil;
/* uH : 0 aube, 1 midi, 2 couchant, 3 nuit */
vec3 q4(vec3 a,vec3 b,vec3 c,vec3 d){return uH<1.?mix(a,b,uH):uH<2.?mix(b,c,uH-1.):mix(c,d,uH-2.);}
float f4(float a,float b,float c,float d){return uH<1.?mix(a,b,uH):uH<2.?mix(b,c,uH-1.):mix(c,d,uH-2.);}
vec3 S,M; vec3 cH,cB,cS,cA; float nuit;
float riv(float z){return 1.05*sin(z*.40+.25)+.55*sin(z*.16+1.1);}
float hb(vec2 p){
  float d=abs(p.x-riv(p.y));float v=smoothstep(.34,2.9,d);
  float n=.62+.26*sin(p.x*.62+1.4*sin(p.y*.37))+.20*sin(p.y*.71+.6*p.x+2.)+.09*sin(p.x*1.9+p.y*1.3)+.05*sin(p.y*2.9-p.x*1.7);n=.36+.78*smoothstep(.0,1.25,n);
  float r=smoothstep(7.,17.,p.y)*.55;
  return -.10+v*(1.35+r)*n+.05*smoothstep(.34,.6,d);}
vec3 nor(vec2 p,float e){return normalize(vec3(hb(p-vec2(e,0.))-hb(p+vec2(e,0.)),2.*e,hb(p-vec2(0.,e))-hb(p+vec2(0.,e))));}
vec3 ciel(vec3 d){
  float y=max(d.y,0.);vec3 c=mix(cB,cH,pow(clamp(y*2.1,0.,1.),.62));
  float s=max(dot(d,S),0.);
  c+=cS*(pow(s,6.)*.32+pow(s,40.)*.45)*(1.-nuit);c+=cS*pow(s,700.)*.7*(1.-nuit);c=mix(c,vec3(3.,2.1,1.2),smoothstep(.9992,.99965,s)*(1.-nuit));
  /* nuages étirés */
  vec2 q=d.xz/(d.y+.14)*.9;float n=fbm(vec2(q.x*.55+uT*.006,q.y*1.5));float m=smoothstep(.46,.86,n)*smoothstep(.0,.16,d.y);
  c=mix(c,mix(cB*1.05+cS*.25*pow(s,3.),cH*1.15,.25),m*.62);
  if(nuit>.02){float l=dot(d,M);c+=vec3(1.,.95,.84)*nuit*(smoothstep(.99945,.9996,l)*(1.-.18*vn(d.xy*90.))+.10*pow(max(l,0.),180.));
    vec2 g=d.xy/(d.z+.3)*46.;vec2 i=floor(g);float h=h2(i);float e=smoothstep(.13,.0,length(fract(g)-.5-(vec2(h2(i+3.),h2(i+9.))-.5)*.6));
    c+=nuit*step(.90,h)*e*(.45+.55*sin(uT*(1.+3.*h)+h*40.))*smoothstep(.02,.2,d.y)*vec3(1.,.95,.86)*(1.-m);}
  return c;}
/* maisons du village, sur les rives */
float maison(vec3 p,out float fen,out float toit){
  fen=0.;toit=0.;float bz=floor(p.z/.20);float lz=p.z-(bz+.5)*.20;float h=h1(bz*7.1);float cote=h1(bz*3.3)>.42?-1.:1.;
  float x0=riv((bz+.5)*.20)+cote*(.86+.26*h1(bz*5.7));vec2 c=vec2(x0,(bz+.5)*.20);
  float dens=smoothstep(2.4,3.2,p.z)*smoothstep(10.5,8.5,p.z);if(h1(bz*9.7)>.92*dens)return 9.;
  float y0=hb(c)-.02;vec3 q=vec3(p.x-x0,p.y-y0,lz);vec3 b=vec3(.055+.02*h,.05+.035*h1(bz*2.2),.062);
  vec3 a=abs(q-vec3(0.,b.y*.5,0.))-b;float d=length(max(a,0.))+min(max(a.x,max(a.y,a.z)),0.);
  vec3 r=q-vec3(0.,b.y*1.5,0.);float t=max(max(abs(r.x)*.80+r.y*.72-.050,abs(r.z)-.070),-r.y);
  if(t<d){toit=1.;d=t;}else{vec2 w=fract(vec2(q.z*24.,q.y*20.))-.5;fen=step(max(abs(w.x),abs(w.y)),.22)*step(.35,h1(floor(q.z*24.)+floor(q.y*20.)*7.+bz));}
  /* clocher */
  if(abs(bz-23.)<.5){vec3 k=q;float f=max(max(abs(k.x),abs(k.z))-.032,k.y-.36);float g=max(length(k.xz)*1.0-(.62-k.y)*.17,-(k.y-.35));if(min(f,g)<d){d=min(f,g);toit=g<f?1.:0.;fen=0.;}}
  return d;}
float march(vec3 o,vec3 d,float tm,float tM,int n){float t=tm,pt=tm;for(int i=0;i<90;i++){if(i>=n)break;vec3 p=o+d*t;float h=p.y-hb(p.xz);if(h<.0014*t){float a=pt,b=t;for(int j=0;j<5;j++){float m=.5*(a+b);vec3 q=o+d*m;if(q.y-hb(q.xz)<0.)b=m;else a=m;}return b;}pt=t;t+=max(h*(t<3.?.40:.62),(t<3.?.0028:.0055)*t+.0011*t*max(t-9.,0.));if(t>tM)break;}return t>tM?-1.:t;}
vec3 lumiere(vec3 p,vec3 n){return cS*max(0.,dot(n,S))*1.25+mix(cB,cH,.5)*(.42+.34*n.y)+vec3(.09,.07,.09)*nuit;}
vec3 brume(vec3 c,vec3 d,float t,float y){
  float s=max(dot(d,S),0.);vec3 b=mix(cA,cB+cS*.30*pow(s,4.),.55);
  float f=1.-exp(-t*.052);f+=(1.-f)*f4(.42,.05,.12,.24)*exp(-max(y,0.)*5.5)*(1.-exp(-t*.35));return mix(c,b,clamp(f,0.,1.));}
vec3 coteau(vec3 p,vec3 d,float t){
  vec2 q=p.xz;vec3 n=nor(q,.012+.004*t);float dr=abs(q.x-riv(q.y));
  /* parcelles : chacune a son orientation de rangs */
  vec2 g=q*vec2(1.15,.85)+vec2(.35*sin(q.y*1.2),.3*sin(q.x*1.4));vec2 id=floor(g);float h=h2(id);
  float an=mix(-.55,.55,h2(id+4.))+ (q.x>riv(q.y)?.4:-.4);vec2 dir=vec2(cos(an),sin(an));
  float r=dot(q,vec2(-dir.y,dir.x))*mix(17.,23.,h);float fin=exp(-t*.34);
  float rang=smoothstep(.16,.44,abs(fract(r)-.5));rang=mix(.62,rang,clamp(fin*2.4,0.,1.));
  vec2 bo=abs(fract(g)-.5);float chemin=smoothstep(.455,.485,max(bo.x,bo.y));
  vec3 v=mix(uVert,uVert2,h*.75+.25*vn(q*9.));v*=.72+.5*vn(q*vec2(46.,46.))*fin+.14;
  vec3 c=mix(uSol*(.75+.4*vn(q*22.)),v,rang*uFeuil+(1.-uFeuil)*rang*.35);
  c=mix(c,uSol*1.12,chemin*.7);
  float foret=smoothstep(.95,1.35,p.y+.35*vn(q*1.7));c=mix(c,mix(uVert2,vec3(.10,.12,.07),.55)*(.6+.7*vn(q*14.)),foret*.85);
  c=mix(c,uVert*.8,smoothstep(.55,.38,dr));
  c=mix(c,vec3(.93,.90,.87),uNeige*smoothstep(.45,.75,n.y)*(.72+.28*(1.-rang)));
  float nl=max(0.,dot(n,S));float ph=smoothstep(.0,.35,nl);
  /* relief des rangs éclairés à contre-jour */
  vec3 l=lumiere(p,n);c*=l*(1.-.30*(1.-rang)*fin*ph);
  c+=v*cS*pow(max(0.,dot(d,S)),4.)*.55*rang*uFeuil*(1.-foret);
  return c;}
vec3 scene(vec3 o,vec3 d,int n,float tM,out float tt){
  float t=march(o,d,.05,tM,n);vec3 c;tt=t;
  /* village */
  float tv=-1.;float fe=0.,to=0.;float tr=max(.4,(2.2-o.z)/max(d.z,.05));
  for(int i=0;i<34;i++){vec3 p=o+d*tr;if(p.z>10.6||p.y>1.1||(t>0.&&tr>t+.05))break;float f,g;float m=maison(p,f,g);if(m<.0022*tr){tv=tr;fe=f;to=g;break;}tr+=min(m*.7,.075);}
  if(tv>0.&&(t<0.||tv<t+.01)){vec3 p=o+d*tv;tt=tv;vec3 nn=normalize(vec3(.35,.45,-.8));if(to>.5)nn=normalize(vec3(sign(p.x-riv(p.z))*-.5,.8,-.2));
    c=mix(vec3(.86,.78,.66),vec3(.50,.25,.17),to)*lumiere(p,nn);c=mix(c,vec3(.92,.89,.86)*lumiere(p,nn),uNeige*to*.85);
    float al=smoothstep(1.75,2.5,uH);c=mix(c*(1.-.45*fe),vec3(1.7,1.06,.42),fe*max(al,.0));return brume(c,d,tv,p.y*.4+.25);}
  if(t<0.)return ciel(d);
  vec3 p=o+d*t;return brume(coteau(p,d,t),d,t,p.y);}
vec4 image(vec2 f){
  vec2 u=(f*2.-uR)/uR.y;float as=uR.x/uR.y;
  nuit=smoothstep(2.15,3.,uH);
  float el=f4(.10,.80,.085,-.10),az=f4(-.42,-.1,.26,.45)+(as>1.1?.17:-.05);S=normalize(vec3(sin(az)*cos(el),sin(el),cos(az)*cos(el)));M=normalize(vec3(-.30,.30,.90));if(nuit>.5)S=normalize(vec3(-.55,.55,.62));
  cH=q4(vec3(.52,.44,.46),vec3(.80,.79,.62),vec3(.30,.14,.22),vec3(.085,.046,.070));
  cB=q4(vec3(.98,.76,.62),vec3(1.0,.95,.79),vec3(.98,.60,.36),vec3(.30,.155,.165));
  cS=q4(vec3(1.35,.86,.56),vec3(1.32,1.18,.90),vec3(1.75,.86,.36),vec3(.62,.50,.44));
  cA=q4(vec3(.88,.72,.66),vec3(.94,.91,.76),vec3(.62,.33,.33),vec3(.115,.068,.088));
  vec3 o=vec3(riv(-.4)+.15+uP.x*.22,.82+uP.y*.10+uAv*.55,-1.6+uAv*1.2);
  vec3 ci=vec3(riv(5.)*.42+uP.x*.1,.34-uAv*.1,5.);vec3 w=normalize(ci-o),r=normalize(cross(vec3(0.,1.,0.),w)),h=cross(w,r);
  float foc=as<.8?1.75:1.55;vec3 d=normalize(r*u.x+h*(u.y+(as<.8?.17:.10))+w*foc);
  float t;vec3 c=scene(o,d,90,34.,t);
  float te=-o.y/d.y;
  if(d.y<0.&&(t<0.||te<t)){
    vec3 p=o+d*te;float k=smoothstep(.2,9.,te);
    vec2 q=p.xz*vec2(9.,26.);float r1=vn(q+uT*vec2(.35,.9))-.5,r2=vn(q*2.3-uT*vec2(.5,.7))-.5;
    vec3 n=normalize(vec3((r1+.5*r2)*.10,1.,(r2+.4*r1)*.16));n=normalize(mix(n,vec3(0.,1.,0.),k*.75));
    vec3 rf=reflect(d,n);rf.y=abs(rf.y)+.004;float t2;vec3 e=scene(p+vec3(0.,.012,0.),rf,34,14.,t2);
    float fr=mix(.45,1.,pow(1.-max(0.,-d.y),3.));c=mix(cA*.30,e,fr);
    c+=cS*pow(max(0.,dot(rf,S)),160.)*(1.-nuit)*1.1+vec3(1.,.93,.8)*nuit*pow(max(0.,dot(rf,M)),90.)*.9;c=mix(c,uSol*lumiere(p,vec3(0.,1.,0.))*.55,smoothstep(-.030,-.002,hb(p.xz)));c=brume(c,d,te,.08);
  }
  /* oiseaux */
  if(nuit<.5){for(int i=0;i<5;i++){float k=float(i);vec2 b=vec2(mod(uT*.035+k*.13+1.72*as,2.8*as)-1.4*as,.52+.05*sin(k*2.3)+.03*sin(uT*.6+k)+.1*k*.3);vec2 e=(u-b)*27.;float a=.12+.85*abs(sin(uT*3.+k*1.7+.9));float y=abs(e.y-abs(e.x)*(a-.35)+.2*e.x*e.x);c=mix(c,c*.28,smoothstep(.13,.04,y)*step(abs(e.x),.62)*(1.-nuit));}}
  /* flocons */
  if(uNeige>.05){for(int i=0;i<3;i++){float k=float(i);vec2 g=u*(4.+k*3.)+vec2(sin(uT*.4+k*2.+u.y*2.)*.35,uT*(.55+.16*k));vec2 id=floor(g);float e=length(fract(g)-.5-(vec2(h2(id),h2(id+5.))-.5)*.7);c=mix(c,vec3(1.,.98,.95)*(1.-.6*nuit),smoothstep(.07,.02,e)*uNeige*.75*step(.45,h2(id+2.)));}}
  c=pow(max(c,0.),vec3(.92));c=mix(c,1.-exp(-(c-.75)*1.6)*.25,step(.75,c));
  return vec4(c,1.);}

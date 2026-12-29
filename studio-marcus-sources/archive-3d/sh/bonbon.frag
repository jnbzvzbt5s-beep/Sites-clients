uniform vec3 uC; /* centre x,y (fraction) et rayon (fraction de la hauteur) */
uniform vec2 uA; uniform float uE; uniform float uN; uniform float uSel; uniform float uOuv; uniform float uJet;
uniform vec3 uCoq; uniform vec3 uCoe; uniform vec3 uGan; uniform float uDec; uniform float uVague; uniform float uSombre;
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
float smin(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
float smax(float a,float b,float k){return -smin(-a,-b,k);}
/* couches : 1 sablé 2 praliné 3 ganache 4 cœur 5 coque 6 or */
float dome(vec3 p,float r){ /* galet de chocolat : large en bas, rond en haut */
  p.y*=1.10;float l=length(p.xz);float d=length(vec2(l,max(p.y,0.)))-r;float bas=max(l-r*1.02,-p.y-.62*r);
  return smin(max(d,-p.y-.50),max(max(l-r*.99,p.y),-p.y-.50),.05);}
vec2 mieux(vec2 a,vec2 b){return a.x<b.x?a:b;}
float coins(vec3 p){ /* quartier retiré à l'avant */
  vec2 q=p.xz;return uOuv>.001?-max(-q.y+ (1.-uOuv)*2., -q.x+(1.-uOuv)*2.):-10.;}
vec2 carte(vec3 p){
  float cut=coins(p);
  float e=uE;
  vec3 a=p+vec3(0.,.42*e,0.);
  float sab=max(length(a.xz)-1.03,abs(a.y+.60)-.085);sab=length(max(vec2(length(a.xz)-.985,abs(a.y+.60)-.045),0.))+min(max(length(a.xz)-.985,abs(a.y+.60)-.045),0.)-.04;
  sab+=(vn(a.xz*13.)+vn(a.zy*17.))*.012-.012;
  vec3 b=p+vec3(0.,.16*e,0.);
  float corps=dome(b,.90);float pra=max(corps,b.y+.10);pra=max(pra,-b.y-.50);
  pra+=(vn(b.xz*15.+b.y*9.)-.5)*.022;
  vec3 g=p-vec3(0.,.14*e,0.);float gan=max(dome(g,.90),-g.y-.095);
  vec3 co=p-vec3(0.,.14*e+.46*e,0.);vec3 cq=(p-vec3(0.,.14*e+.50*e,0.)-vec3(0.,.30,0.))/vec3(.46,.26,.46);float coe=(length(cq)-1.)*.26;
  /* la coque : nappage qui descend avec uN */
  vec3 k=p-vec3(0.,.98*e,0.);float an=atan(k.z,k.x);
  float front=mix(1.25,-.72,uN)+(.16*sin(an*3.+1.)+.11*sin(an*7.+2.4)+.07*sin(an*13.))*(1.-smoothstep(.86,1.,uN));
  float ep=.075;float coq=max(dome(k,.90+ep),-dome(k,.90));coq=smax(coq,front-k.y,.09);coq=max(coq,-k.y-.50);
  if(uN<.02)coq=9.;
  float h=max(cut,-9.);
  vec2 r=vec2(max(sab,cut*step(.5,uOuv)-0.),1.);r.x=sab; /* le sablé reste entier */
  r=mieux(r,vec2(max(pra,cut),2.));
  r=mieux(r,vec2(max(gan,max(cut,-coe)),3.));
  r=mieux(r,vec2(max(coe,uE>.02?-9.:cut),4.));
  r=mieux(r,vec2(max(coq,cut),5.));
  /* décor */
  if(uDec>.5&&uN>.9){vec3 o=k-vec3(-.12,.885,-.05);
    if(uDec<1.5){o.xz=rot(.6)*o.xz;o.y-=.035*sin(o.x*11.)*cos(o.z*13.)+.02*vn(o.xz*22.);float f=max(length(o.xz*vec2(1.,1.35))-.26-.07*vn(vec2(atan(o.z,o.x)*3.,1.)),abs(o.y)-.007);r=mieux(r,vec2(f*.6,6.));}
    else if(uDec<2.5){for(int i=0;i<6;i++){float f=float(i);vec3 q=o-vec3(.24*sin(f*2.4),.01-.03*mod(f,2.),.22*cos(f*2.4));q.xy=rot(f)*q.xy;q.yz=rot(f*1.7)*q.yz;vec3 z=abs(q)-vec3(.06,.03,.045);r=mieux(r,vec2(length(max(z,0.))-.012,7.));}}
    else{float w=dome(k,.90+ep+.012);float s=abs(sin((k.x+k.z*.35)*9.+sin(k.z*3.)*.6));r=mieux(r,vec2(max(max(w,cut),max(.86-s,.35-k.y)*.09),8.));}
  }
  if(uJet>.01){float z=length(p.xz-vec2(.02*sin(p.y*5.+uT*9.),.02*cos(p.y*4.+uT*7.)))-.085*uJet*(1.+.12*sin(p.y*7.-uT*14.));z=max(z,.80-p.y);r.x=smin(r.x,z,.16);if(z<r.x+.02&&p.y>.8)r.y=5.;}
  return r;}
vec3 normale(vec3 p){vec2 e=vec2(.0018,-.0018);return normalize(e.xyy*carte(p+e.xyy).x+e.yyx*carte(p+e.yyx).x+e.yxy*carte(p+e.yxy).x+e.xxx*carte(p+e.xxx).x);}
vec3 ciel(vec3 d){ /* atelier : une grande fenêtre chaude, une bande dorée */
  vec3 c=mix(vec3(.05,.028,.018),vec3(.20,.12,.08),smoothstep(-.4,1.,d.y));
  float f=smoothstep(.62,.72,d.y)*smoothstep(.55,.30,abs(d.x+.35))*(.55+.45*step(.06,abs(d.x+.35)));c+=vec3(2.6,2.15,1.65)*f;
  c+=vec3(1.7,1.05,.5)*smoothstep(.14,.02,abs(d.x-.78))*smoothstep(-.25,.2,d.y)*smoothstep(.75,.4,d.y);
  c+=vec3(1.1,.7,.35)*smoothstep(.12,.0,abs(d.x+.9))*smoothstep(-.3,.2,d.y);
  return c;}
float ombre(vec3 p,vec3 l){float r=1.,t=.04;for(int i=0;i<16;i++){float h=carte(p+l*t).x;r=min(r,7.*h/t);t+=clamp(h,.03,.18);if(r<.02||t>2.4)break;}return clamp(r,0.,1.);}
float ao(vec3 p,vec3 n){float s=0.,k=1.;for(int i=1;i<5;i++){float h=.05*float(i);s+=(h-carte(p+n*h).x)*k;k*=.6;}return clamp(1.-2.6*s,0.,1.);}
vec3 bonbon(vec2 u,vec3 fond,out float a){
  a=0.;float el=uA.y;vec3 ci=vec3(0.,.05+.28*uE,0.);
  vec3 ro=ci+vec3(0.,sin(el),cos(el))*7.;vec3 w=normalize(ci-ro),v=vec3(1.,0.,0.),h=cross(v,w);
  vec3 rd=normalize(v*u.x+h*u.y+w*(4.6-1.0*uE));
  float c=cos(uA.x),s=sin(uA.x);mat2 m=mat2(c,-s,s,c);
  vec3 O=ro,R=rd;O.xz=m*O.xz;R.xz=m*R.xz;
  /* ombre au sol */
  float ys=-.69-.42*uE;float ts=(ys-ro.y)/rd.y;vec3 col=fond;
  if(ts>0.){vec3 g=ro+rd*ts;float l=length(g.xz);float o=exp(-l*l*.62);col*=1.-.72*o;a=0.;
    float rf=exp(-pow(max(l-1.05,0.),2.)*9.)*smoothstep(1.0,1.12,l);col+=vec3(.34,.18,.09)*rf*.35;}
  float B=dot(O,R),C=dot(O,O)-pow(1.75+1.2*uE+uJet*.6,2.);float D=B*B-C;if(D<0.)return col;
  float t=max(0.,-B-sqrt(D)),tM=-B+sqrt(D);vec2 q=vec2(1.,0.);bool ok=false;
  for(int i=0;i<84;i++){q=carte(O+R*t);if(q.x<.0011*t){ok=true;break;}t+=q.x*.82;if(t>tM)break;}
  if(!ok)return col;
  vec3 p=O+R*t,n=normale(p);float id=q.y;
  vec3 L=normalize(vec3(-.45,1.05,.62));L.xz=m*L.xz;vec3 L2=normalize(vec3(.95,.35,.25));L2.xz=m*L2.xz;
  float nl=max(0.,dot(n,L)),sh=ombre(p+n*.01,L),oc=ao(p,n);
  vec3 al,sp=vec3(0.);float br=0.,gr=1.;
  vec3 r=reflect(R,n);vec3 rw=r;rw.xz=rw.xz*m;
  float fr=pow(1.-max(0.,dot(n,-R)),5.);
  if(id<1.5){float g=vn(p.xz*21.+p.y*13.);al=mix(vec3(.72,.44,.20),vec3(.88,.62,.33),g);al*=.8+.4*vn(p.xz*60.);al=mix(al,vec3(.55,.31,.14),.35*smoothstep(.6,.95,vn(p.xz*31.)));}
  else if(id<2.5){float g=vn(p.xy*19.+p.z*17.);float z=vn(p.xy*42.+p.zx*31.);al=mix(vec3(.50,.27,.12),vec3(.70,.43,.20),g);al=mix(al,vec3(.93,.72,.40),smoothstep(.72,.82,z));al=mix(al,vec3(.30,.14,.06),smoothstep(.80,.88,vn(p.yz*37.+4.)));br=.05;}
  else if(id<3.5){al=uGan;float o=vn(p.xy*vec2(3.,7.)+p.z*4.);al*=.86+.26*o;br=.10;}
  else if(id<4.5){al=uCoe;al*=.8+.35*vn(p.xy*16.+p.z*13.);br=.55;gr=1.4;}
  else if(id<5.5||id>8.5){al=uCoq;br=.62;}
  else if(id<6.5){al=vec3(1.,.72,.28);br=1.6;}
  else if(id<7.5){al=vec3(.20,.09,.045);br=.25;}
  else{al=uCoe*1.1;br=.5;}
  /* la coque vue en coupe est mate */
  float coupe=step(abs(coins(p)),.006)*step(.5,uOuv);if(id>4.5&&id<5.5)br=mix(br,.12,coupe);
  vec3 dif=al*(vec3(1.35,1.18,.98)*nl*sh+vec3(.52,.40,.31)*(.45+.55*n.y)*oc+vec3(.55,.34,.18)*max(0.,dot(n,L2))*.8*oc);
  /* lumière qui traverse le chocolat et la framboise */
  dif+=al*vec3(1.,.5,.32)*pow(max(0.,1.-dot(n,-R)),2.)*.28*oc;
  vec3 e=ciel(rw);
  vec3 cl=dif+e*mix(.05,1.,fr)*br*oc+vec3(1.5,1.3,1.05)*pow(max(0.,dot(r,L)),mix(18.,130.,min(br,1.)))*br*sh*.9;
  if(id>5.5&&id<6.5)cl=vec3(1.,.74,.32)*(e*1.25+.30+.5*nl)*oc;
  if(uSel>.5){float m2=step(abs(id-uSel),.5);if(uSel>4.5&&uSel<5.5)m2=step(4.5,id);cl*=mix(.42,1.16,m2);cl+=m2*vec3(1.,.66,.26)*pow(1.-max(0.,dot(n,-R)),2.6)*.55;}
  return cl;}
/* chocolat liquide : plis satinés */
float vq(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float f2(vec2 p){return .66*vq(p)+.34*vq(mat2(1.5,1.1,-1.1,1.5)*p+3.1);}
float pli(vec2 p){float t=uT*.07;vec2 q=vec2(f2(p*.55+vec2(t,t*.6)),f2(p*.55+vec2(5.2-t*.8,1.3+t)));vec2 r=vec2(f2(p*.45+1.9*q+vec2(1.7,9.2)+t*.7),f2(p*.45+1.9*q+vec2(8.3,2.8)-t*.5));return .5+.5*sin(6.5*f2(p*.35+1.7*r)+1.2*q.x);}
vec3 liquide(vec2 p){float e=.03;float h=pli(p),hx=pli(p+vec2(e,0.)),hy=pli(p+vec2(0.,e));vec3 n=normalize(vec3((h-hx)/e*.62,(h-hy)/e*.62,1.));
  vec3 L=normalize(vec3(-.5,.75,.55));float d=max(0.,dot(n,L));vec3 r=reflect(vec3(0.,0.,-1.),n);
  float s=pow(max(0.,dot(r,L)),14.),s2=pow(max(0.,dot(r,normalize(vec3(.75,.15,.6)))),9.);
  vec3 c=mix(vec3(.062,.030,.018),vec3(.30,.150,.082),d*d*d);c+=vec3(1.,.70,.42)*s*.34+vec3(.62,.30,.13)*s2*.16;return c*(.45+.85*h);}
vec4 image(vec2 f){
  vec2 uv=f/uR;float as=uR.x/uR.y;
  vec3 fond=vec3(.106,.059,.039);
  if(uVague>.01){vec2 p=vec2(uv.x*as,uv.y)*2.3;fond=mix(fond,liquide(p),uVague);}
  vec2 d=(uv-uC.xy)*vec2(as,1.);
  fond=mix(fond,vec3(.085,.045,.03),uSombre*smoothstep(.75,.0,uv.x/max(uC.x,.01))*.86);
  fond+=vec3(.34,.20,.09)*exp(-dot(d,d)/(uC.z*uC.z)*1.5)*.42;
  fond=mix(fond,vec3(.106,.059,.039),smoothstep(.16,0.,uv.y));
  float a;vec3 c=bonbon(d/uC.z,fond,a);
  c=mix(c,1.-exp(-(c-.6)*1.3)*.4,step(.6,c));
  return vec4(c,1.);}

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
  float y=-.10+v*(1.35+r)*n+.05*smoothstep(.34,.6,d);if(y>.92)y+=smoothstep(.92,1.30,y)*(.05*vn(p*11.)+.02*vn(p*29.));return y;}
vec3 nor(vec2 p,float e){return normalize(vec3(hb(p-vec2(e,0.))-hb(p+vec2(e,0.)),2.*e,hb(p-vec2(0.,e))-hb(p+vec2(0.,e))));}
vec3 ciel(vec3 d){
  float y=max(d.y,0.);vec3 c=mix(cB,cH,pow(clamp(y*2.1,0.,1.),.62));
  float s=max(dot(d,S),0.);
  c+=cS*(pow(s,6.)*.32+pow(s,40.)*.45)*(1.-nuit);c+=cS*pow(s,700.)*.7*(1.-nuit);c=mix(c,vec3(3.,2.1,1.2),smoothstep(.0400,.0375,length(d-S))*(1.-nuit));
  /* nuages étirés */
  vec2 q=d.xz/(d.y+.14)*.9;vec2 qn=vec2(q.x*.55+uT*.006,q.y*1.5);float n=fbm(qn),ne=fbm(qn+vec2(S.x,-.5)*.09),m=smoothstep(.44,.70,n)*smoothstep(.0,.16,d.y);
  c=mix(c,mix(cH*.82+cB*.10,cB*1.06+cS*(.10+.30*pow(s,3.)),clamp(.5+(n-ne)*5.,0.,1.)),m*.72);
  if(nuit>.02){float l=dot(d,M);c+=vec3(1.,.95,.84)*nuit*(smoothstep(.0315,.0295,length(d-M))*(1.-.18*vn(d.xy*90.))+.10*pow(max(l,0.),180.));
    vec2 g=d.xy/(d.z+.3)*46.;vec2 i=floor(g);float h=h2(i);float e=smoothstep(.13,.0,length(fract(g)-.5-(vec2(h2(i+3.),h2(i+9.))-.5)*.6));
    c+=nuit*step(.90,h)*e*(.45+.55*sin(uT*(1.+3.*h)+h*40.))*smoothstep(.02,.2,d.y)*vec3(1.,.95,.86)*(1.-m);}
  return c;}
/* maisons du village : chacune est un volume exact, murs, pignons et toit à deux pentes */
void pan(float n,float o,float k,vec3 N,inout float a,inout float b,inout vec3 m){float t=(k-o)/(abs(n)<1e-5?1e-5:n);if(n<0.){if(t>a){a=t;m=N;}}else b=min(b,t);}
float maison(vec3 o,vec3 d,vec3 c,float an,vec3 s,float fl,out vec3 N,out vec3 P){
  float ca=cos(an),sa=sin(an);mat2 R=mat2(ca,-sa,sa,ca);vec3 O=o-c,D=d;O.xz=R*O.xz;D.xz=R*D.xz;float a=-1e3,b=1e3;N=vec3(0.);
  pan(D.x,O.x,s.x,vec3(1.,0.,0.),a,b,N);pan(-D.x,-O.x,s.x,vec3(-1.,0.,0.),a,b,N);pan(D.z,O.z,s.z,vec3(0.,0.,1.),a,b,N);pan(-D.z,-O.z,s.z,vec3(0.,0.,-1.),a,b,N);
  float pe=fl>.5?5.2:.95,h=s.y+(fl>.5?.20:s.x*pe);
  pan(D.y+pe*D.x,O.y+pe*O.x,h,vec3(pe,1.,0.),a,b,N);pan(D.y-pe*D.x,O.y-pe*O.x,h,vec3(-pe,1.,0.),a,b,N);
  if(fl>.5){pan(D.y+pe*D.z,O.y+pe*O.z,h,vec3(0.,1.,pe),a,b,N);pan(D.y-pe*D.z,O.y-pe*O.z,h,vec3(0.,1.,-pe),a,b,N);}
  if(a>b||a<0.)return -1.;P=O+D*a;return a;}
/* couleur d'une maison touchée : enduit, ardoise ou tuile, volets, fenêtres éclairées le soir */
vec3 enduit(vec3 P,vec3 N,vec3 s,float h,float an,float t,float fl){
  float al=smoothstep(1.72,2.4,uH);float ca=cos(an),sa=sin(an);vec3 n=normalize(N);n.xz=mat2(ca,sa,-sa,ca)*n.xz;vec3 c,L=cS*max(0.,dot(n,S))*1.15+mix(cB,cH,.45)*(.50+.26*n.y)+vec3(.09,.07,.08)*nuit;
  if(N.y>.5){vec2 q=vec2(abs(N.x)>.1?P.z:P.x,P.y);c=h>.62?vec3(.56,.27,.17):vec3(.27,.235,.215);c*=.80+.34*vn(q*vec2(210.,300.))*smoothstep(5.,1.5,t)+.10*sin(P.y*520.)*smoothstep(4.,1.5,t);c=mix(c,vec3(.93,.90,.87),uNeige*.9);return c*L;}
  c=h<.33?vec3(.90,.80,.63):h<.66?vec3(.92,.88,.80):vec3(.84,.64,.50);c*=.93+.12*vn(P.zy*140.);
  float lo=abs(N.x)>.5?s.z:s.x,u=(abs(N.x)>.5?P.z:P.x)/lo;vec2 g=fl>.5?vec2(u*.5+.5,P.y/.12):vec2((u*.5+.5)*(lo>.075?3.:2.),P.y/(s.y*.52));vec2 i=floor(g),f=abs(fract(g)-.5);
  float fe=step(f.x,fl>.5?.12:.15)*step(f.y,.26),vo=step(f.x,.27)*step(f.y,.27)*(1.-fl),on=step(.38,h2(i+h*37.+an));if(P.y>s.y||P.y<.006){fe=0.;vo=0.;}
  c=mix(c,h<.5?vec3(.33,.40,.24):vec3(.45,.19,.13),vo*.9);c*=L;vec3 v=mix(vec3(.10,.085,.08),cB*.5,.35);return mix(c,mix(v,vec3(2.3,1.32,.50),on*al),fe);}
float march(vec3 o,vec3 d,float tm,float tM,int n){float t=tm,pt=tm;for(int i=0;i<90;i++){if(i>=n)break;vec3 p=o+d*t;float h=p.y-hb(p.xz);if(h<.0014*t){float a=pt,b=t;for(int j=0;j<5;j++){float m=.5*(a+b);vec3 q=o+d*m;if(q.y-hb(q.xz)<0.)b=m;else a=m;}return b;}pt=t;t+=max(h*(t<3.?.40:.62),(t<3.?.0028:.0055)*t+.0011*t*max(t-9.,0.));if(t>tM)break;}return t>tM?-1.:t;}
vec3 lumiere(vec3 p,vec3 n){return cS*max(0.,dot(n,S))*1.25+mix(cB,cH,.5)*(.42+.34*n.y)+vec3(.09,.07,.09)*nuit;}
vec3 brume(vec3 c,vec3 d,float t,float y){
  float s=max(dot(d,S),0.);vec3 b=mix(cA,cB+cS*.30*pow(s,4.),.55);
  float f=1.-exp(-t*.052);f+=(1.-f)*f4(.42,.05,.12,.24)*exp(-max(y,0.)*5.5)*(1.-exp(-t*.35));return mix(c,b,clamp(f,0.,1.));}
/* parcelles : r compte les rangs, s court le long, h tire la couleur, k marque le chemin */
vec4 parcelle(vec2 q,float R){
  vec2 g=q*vec2(1.15,.85)+vec2(.35*sin(q.y*1.2),.3*sin(q.x*1.4)),id=floor(g),bo=abs(fract(g)-.5);float h=h2(id),an=mix(-.55,.55,h2(id+4.))+(q.x>R?.4:-.4),c=cos(an),s=sin(an),m=max(bo.x,bo.y);
  return vec4((q.y*c-q.x*s)*mix(17.,23.,h),q.x*c+q.y*s,h,smoothstep(.468,.476,m));}
/* hauteur de ce qui pousse : rangs de vigne feuillus, buissons de rive ; w dit lequel */
float pousse(vec2 q,vec4 a,float R,out float w){
  float dr=abs(q.x-R),v=smoothstep(.20,.40,abs(fract(a.x)-.5));
  float H=.036*v*(.62+.62*vn(vec2(a.y*42.,floor(a.x+.5)*7.3)))*(1.-a.w)*smoothstep(.86,.90,dr)*(.35+.65*uFeuil);H+=.011*(vn(q*165.)-.25)*smoothstep(.0,.01,H)*uFeuil;w=0.;
  vec2 g=q/.085,i=floor(g);vec2 e=fract(g)-.5-(vec2(h2(i),h2(i+17.))-.5)*.36;float ra=mix(.22,.44,h2(i+5.)),k=1.-dot(e,e)/(ra*ra);
  if(k>0.&&dr<.88&&dr>.66&&h2(i+31.)>.42){float b=.085*ra*1.45*sqrt(k)*(.72+.42*vn(q*66.))+.012*(vn(q*170.)-.3);if(b>H){H=b;w=1.;}}
  return H;}
vec3 coteau(vec3 p,vec3 d,float t,bool fin3){
  vec2 q=p.xz;float R=riv(q.y);vec4 a=parcelle(q,R);float dr=abs(q.x-R),k=fin3?smoothstep(7.5,4.,t):0.,w=0.,H=0.;vec3 n=nor(q,.012+.004*t);
  float fin=exp(-t*.34),rang=smoothstep(.16,.44,abs(fract(a.x)-.5)),oc=1.;
  if(k>0.){
    float e=.0022+.0006*t,z;H=pousse(q,a,R,w);float hx=pousse(q+vec2(e,0.),parcelle(q+vec2(e,0.),R),R,z),hz=pousse(q+vec2(0.,e),parcelle(q+vec2(0.,e),R),R,z);
    vec3 m=normalize(vec3(n.x/n.y-(hx-H)/e,1.,n.z/n.y-(hz-H)/e));n=normalize(mix(n,m,k*.85));oc=mix(1.,.34+.66*smoothstep(0.,.030,H),k*(.4+.6*uFeuil));rang=mix(rang,smoothstep(.006,.014,H),k);}
  rang=mix(.62,rang,clamp(fin*2.4,0.,1.));
  float fe=mix(.5,vn(q*170.),fin),f2=vn(q*46.);
  vec3 v=mix(uVert,uVert2,a.z*.6+.25*vn(q*9.)+.25*f2*fin);v*=.58+.62*fe+.22*f2;
  vec3 so=uSol*(.70+.30*vn(q*22.)+.34*mix(.5,vn(q*120.),fin));so=mix(so,uVert*1.1*(.6+.6*fe),smoothstep(.45,.62,vn(q*13.+4.))*.42*uFeuil);
  vec3 c=mix(so,v,rang*uFeuil+(1.-uFeuil)*rang*.35);
  c=mix(c,uSol*(1.02+.22*mix(.5,vn(q*140.),fin)),a.w*mix(.55,.9,k));
  if(w>.5)c=mix(uVert,vec3(.16,.19,.08),.45)*(.55+.9*fe);
  float foret=smoothstep(.95,1.30,p.y+.25*vn(q*1.7)-.05);c=mix(c,mix(uVert2,vec3(.10,.12,.07),.60)*(.40+1.05*mix(.5,vn(q*31.),exp(-t*.10))),foret*.92);
  c=mix(c,uVert*(.62+.4*fe),smoothstep(.86,.78,dr)*(1.-w));
  c=mix(c,vec3(.93,.90,.87),uNeige*smoothstep(.45,.75,n.y)*(.72+.28*(1.-rang)));
  vec3 l=lumiere(p,n);c*=l*oc;
  /* feuilles traversées par le soleil */
  c+=v*cS*(pow(max(0.,dot(d,S)),4.)*.60+.07)*rang*uFeuil*(1.-foret)*(.5+fe);
  return c;}
/* tt : distance touchée ; -2 : l'eau */
vec3 scene(vec3 o,vec3 d,int n,float tM,float te,out float tt){
  bool net=n>60;float t=march(o,d,.05,te>0.?min(tM,te+.4):tM,n);vec3 c;tt=t;
  bool eau=te>0.&&(t<0.||te<t||((te-t)*-d.y<.0045*t&&hb(o.xz+d.xz*te)<-.004));if(eau)t=te;
  /* les rangs dépassent du sol : on remonte le rayon et on cherche la première feuille */
  if(net&&!eau&&t>0.&&t<7.5){vec3 p=o+d*t,q=nor(p.xz,.02);float dl=min(.34,.056/max(.13,-dot(d,q)))*smoothstep(7.5,6.,t),a=0.,b=1.,w;vec3 z=p-d*dl;float g0=z.y-hb(z.xz),R0=riv(z.z),R1=riv(p.z);bool vu=false;
    for(int i=0;i<12;i++){float m=float(i)/12.;vec2 s=mix(z.xz,p.xz,m);float R=mix(R0,R1,m);if(g0*(1.-m)<pousse(s,parcelle(s,R),R,w)){b=m;vu=true;break;}a=m;}
    if(vu){for(int i=0;i<4;i++){float m=.5*(a+b);vec2 s=mix(z.xz,p.xz,m);float R=mix(R0,R1,m);if(g0*(1.-m)<pousse(s,parcelle(s,R),R,w))b=m;else a=m;}t-=dl*(1.-b);tt=t;}}
  /* village */
  if(net&&d.z>.05&&(t<0.||o.z+d.z*t>2.5)&&o.y+d.y*(7.-o.z)/d.z<1.3){float tv=1e3;vec3 vc=vec3(0.);
  for(int i=0;i<20;i++){float k=float(i),z=2.70+k*.215,tz=(z-o.z)/d.z;vec3 q=o+d*tz;if(t>0.&&tz>t+.4)break;if(q.y>1.15)continue;float R=riv(z),e=q.x-R;if(abs(abs(e)-1.03)>.46)continue;
    for(int j=0;j<2;j++){float co=e<0.?-1.:1.,l=float(j)+(e<0.?0.:2.),h=h1(k*7.1+l*13.7),g=h1(k*3.3+l*5.9),x=R+co*(j==0?.80+.10*g:1.08+.16*g);
      if(abs(q.x-x)>.24||h>(e<0.?.86:.46)-k*.022)continue;float fl=(i==6&&j==1&&e<0.)?1.:0.;vec3 c=vec3(x,0.,z+.06*(g-.5));c.y=hb(c.xz)-.012;
      vec3 s=fl>.5?vec3(.034,.30,.034):vec3(.046+.018*g,.066+.034*h1(k+l*3.),.062+.030*h),N,P;float an=co*(.35+.5*(g-.5))+(h>.4?1.57:0.),ta=maison(o,d,c,an,s,fl,N,P);
      if(ta>0.&&ta<tv&&(t<0.||ta<t+.004)){tv=ta;vc=enduit(P,N,s,g,an,ta,fl);}}}
  if(tv<1e3){tt=tv;return brume(vc,d,tv,.35);}}
  if(eau){tt=-2.;return vec3(0.);}
  if(t<0.)return ciel(d);
  vec3 p=o+d*t;return brume(coteau(p,d,t,net),d,t,p.y);}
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
  float t,te=d.y<0.?-o.y/d.y:-1.;vec3 c=scene(o,d,90,34.,te,t);
  if(t<-1.5){
    vec3 p=o+d*te;float k=smoothstep(.2,9.,te);
    vec2 q=p.xz*vec2(9.,26.);float r1=vn(q+uT*vec2(.35,.9))-.5,r2=vn(q*2.3-uT*vec2(.5,.7))-.5;
    vec3 n=normalize(vec3((r1+.5*r2)*.10,1.,(r2+.4*r1)*.16));n=normalize(mix(n,vec3(0.,1.,0.),k*.75));
    vec3 rf=reflect(d,n);rf.y=abs(rf.y)+.004;float t2;vec3 e=scene(p+vec3(0.,.012,0.),rf,34,14.,-1.,t2);
    float fr=mix(.45,1.,pow(1.-max(0.,-d.y),3.));c=mix(cA*.30,e,fr);
    c+=cS*pow(max(0.,dot(rf,S)),160.)*(1.-nuit)*1.1+vec3(1.,.93,.8)*nuit*pow(max(0.,dot(rf,M)),90.)*.9;c=mix(c,uSol*lumiere(p,vec3(0.,1.,0.))*.55,smoothstep(-.030,-.002,hb(p.xz)));c=brume(c,d,te,.08);
  }
  c=pow(max(c,0.),vec3(.92));c=mix(c,1.-exp(-(c-.75)*1.6)*.25,step(.75,c));
  return vec4(c,1.);}

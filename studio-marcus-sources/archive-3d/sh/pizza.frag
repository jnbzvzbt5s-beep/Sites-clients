uniform vec4 uG[64]; uniform float uTai; uniform vec3 uSau; uniform float uCuit; uniform float uFour; uniform float uCoupe; uniform vec3 uFond; uniform float uVap; uniform vec4 uPa[2];
float pr(float i){i=mod(i+8.,8.);vec4 v=i<3.5?uPa[0]:uPa[1];i=mod(i,4.);return i<.5?v.x:i<1.5?v.y:i<2.5?v.z:v.w;}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
float R;bool C; /* C : on veut aussi les couleurs, la hauteur seule suffit pour l'éclairage */
vec2 hh(vec2 p){return fract(sin(vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3))))*43758.5453);}
/* bruit sans grille : pas de carrés dans les taches */
float gn(vec2 p){vec2 i=floor(p),f=fract(p),u=f*f*f*(f*(f*6.-15.)+10.),x=vec2(1.,0.);
  return .5+.78*mix(mix(dot(hh(i)*2.-1.,f),dot(hh(i+x)*2.-1.,f-x),u.x),mix(dot(hh(i+x.yx)*2.-1.,f-x.yx),dot(hh(i+1.)*2.-1.,f-1.),u.x),u.y);}
/* taches rondes jetées au hasard : léopard du feu de bois, bulles de la pâte */
float taches(vec2 p,float q){vec2 i=floor(p),f=fract(p);float m=0.;
  for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(float(x),float(y)),o=hh(i+g);float s=fract(o.x*7.31+o.y*3.17);if(s<q){float a=.16+.50*s/q;m=max(m,1.-length(g+o-f)/a);}}
  return m;}
/* brins d'origan, tournés chacun à leur façon */
float brins(vec2 p,float q){vec2 i=floor(p),o=hh(i),z=hh(i+31.);if(z.x>q)return 0.;vec2 f=rot(o.x*37.)*(fract(p)-.22-.56*o);return smoothstep(.13,.08,length(f*vec2(1.,2.2+z.y*2.)));}
float bord(float an){return R*(1.+.018*sin(an*3.+1.)+.012*sin(an*7.)+.016*(vn(vec2(cos(an),sin(an))*3.+5.)-.5));}
struct M{float h;vec3 c;float g;}; /* hauteur, couleur, brillant */
float seg(vec2 p,vec2 a,vec2 b){vec2 q=p-a,e=b-a;return length(q-e*clamp(dot(q,e)/dot(e,e),0.,1.));}
void piece(inout M m,vec2 p,vec4 g,float i){
  float ty=floor(g.w),ch=fract(g.w)*1.02;if(ty<.5)return;
  vec2 q=p-g.xy;float ec=1.+ch*1.6;q/=ec;if(dot(q,q)>.16)return;
  q=rot(g.z)*q;float s=h1(i*3.7+ty);float d=1.,h=0.,b=.25;vec3 c=vec3(0.);float cu=uCuit;
  float n=vn(q*26.+i*7.),fo=.004;
  if(ty<1.5){float a=atan(q.y,q.x),l=length(q);float w=gn(q*13.+i*5.),r=mix(.105,.158,cu)*(.86+.28*s)*(1.+.13*sin(a*3.+i)+.08*sin(a*5.+i*2.))+(w-.5)*.050;d=l-r;
    h=mix(.055,.034,cu)*sqrt(max(0.,1.-pow(max(0.,l/r),4.)))+.010*cu*(w-.4);
    float bu=cu>.01?taches(q*17.+i*3.1+w*.8,.42):0.;h+=.020*cu*bu*(2.-bu);fo=.004+.010*cu;b=.62;
    if(C){c=mix(vec3(.98,.955,.90),vec3(.985,.915,.76),cu*.75);c=mix(c,vec3(.95,.76,.42),cu*smoothstep(.46,.78,gn(q*8.+i*2.))*.75);c=mix(c,vec3(.80,.46,.15),cu*smoothstep(.10,.55,bu)*.85);c=mix(c,vec3(.36,.15,.05),cu*smoothstep(.55,.85,bu)*.7);c=mix(c,vec3(.93,.50,.24),cu*.55*smoothstep(-.020,.004,d));}}
  else if(ty<2.5){q.y+=.02;float cap=max(length(q*vec2(1.,1.12))-.088,-q.y-.004);float cr=max(length(q-vec2(0.,-.012))-.05,q.y);float st=max(abs(q.x)-.026+.006*sin(q.y*40.),max(-q.y-.085,q.y-.02));d=min(min(cap,st),max(cap,-1.));h=.026;float l=smoothstep(.012,.0,abs(length(q*vec2(1.,1.12))-.080));c=mix(vec3(.90,.83,.70),vec3(.56,.40,.25),max(l,cu*.45));c=mix(c,vec3(.45,.30,.19),smoothstep(.010,.0,abs(length(q-vec2(0.,.004))-.050))*step(.0,q.y)*.65);b=.2;}
  else if(ty<3.5){float a=atan(q.y,q.x);d=length(q*vec2(1.,1.35))-.125*(1.+.10*sin(a*4.+i)+.06*sin(a*9.));h=.022+.016*sin(q.x*42.+3.*sin(q.y*22.+i));c=mix(vec3(.92,.56,.55),vec3(.80,.38,.36),n);c=mix(c,vec3(.97,.84,.78),smoothstep(.62,.76,vn(q*vec2(12.,34.)+i)));c=mix(c,vec3(.52,.20,.15),cu*.55*smoothstep(-.03,.0,d));b=.45;}
  else if(ty<4.5){float l=length(q);d=abs(l-.042)-.019;h=.040*sqrt(max(0.,1.-pow((l-.042)/.019,2.)));c=mix(vec3(.085,.065,.07),vec3(.20,.13,.16),n*.5);b=1.1;}
  else if(ty<5.5){float a=clamp(atan(q.y,q.x+.10),-.95,.95);d=length(q+vec2(.10,0.)-vec2(cos(a),sin(a))*.115)-.021;h=.034*sqrt(max(0.,-d/.021));c=s<.4?vec3(.24,.44,.10):s<.72?vec3(.80,.13,.07):vec3(.95,.66,.10);c*=.85+.3*n;c=mix(c,vec3(.22,.10,.04),cu*.55*smoothstep(.55,.8,n));b=.95;}
  else if(ty<6.5){float a=clamp(atan(q.y,q.x),-1.5,1.5);float l=length(q-vec2(cos(a),sin(a))*(.075+.03*s));d=l-.0085;float l2=length(q-vec2(cos(a*.9+.1),sin(a*.9+.1))*(.052+.022*s))-.0065;d=min(d,l2);h=.018;c=mix(vec3(.93,.80,.88),vec3(.56,.15,.36),.45+.55*s);c=mix(c,vec3(.45,.24,.17),cu*.4);b=.7;}
  else if(ty<7.5){float l=length(q);d=l-.122*(1.+.012*sin(atan(q.y,q.x)*7.+i));h=.022+.030*smoothstep(.07,.12,l)*(.5+cu*.9);c=mix(vec3(.60,.105,.085),vec3(.42,.055,.050),n);float gr=smoothstep(.66,.75,vn(q*38.+i*3.));c=mix(c,vec3(.93,.70,.58),gr*.9);c=mix(c,vec3(.30,.04,.02),smoothstep(-.016,.0,d)*(.35+.6*cu));c=mix(c,vec3(.95,.42,.10),cu*.22*smoothstep(.09,.0,l));b=1.0;}
  else if(ty<8.5){float y=q.x/.15;float w=.040*(1.-y*y)*(.55+.45*abs(sin(y*7.+1.)))*step(abs(y),1.);d=max(abs(q.y+.022*sin(q.x*15.+i))-w,(abs(y)-.97)*.15);h=.030+.016*sin(q.x*30.+i);float nv=smoothstep(.006,.001,abs(q.y+.022*sin(q.x*15.+i)));c=mix(vec3(.16,.36,.07),vec3(.36,.56,.14),n);c=mix(c,vec3(.62,.74,.34),nv*.8);c=mix(c,vec3(.14,.17,.05),cu*.35);b=.45;}
  else if(ty<9.5){float a=atan(q.y,q.x),l=length(q);d=l-.235*(1.+.03*sin(a*5.)+.02*sin(a*11.));h=.13*sqrt(max(0.,1.-pow(l/.24,2.)))-.05*smoothstep(.075,.0,abs(q.x+.35*q.y-.02+.02*sin(q.y*30.)));c=mix(vec3(.995,.98,.94),vec3(.95,.90,.80),smoothstep(.05,.0,abs(q.x+.35*q.y-.02+.02*sin(q.y*30.))));b=.95;}
  else{float y=q.x/.125;float w=.058*sqrt(max(0.,1.-y*y))*(1.-.35*y);d=max(abs(q.y)-w,(abs(y)-.97)*.125);float cr=fract((q.x-abs(q.y)*.9)*24.)-.5;h=.020+.030*sqrt(max(0.,1.-pow(abs(q.y)/max(w,.001),2.)))-.010*smoothstep(.012,.0,abs(q.y))+.007*cos(cr*6.283);float nv=smoothstep(.004,.001,abs(q.y))+.5*smoothstep(.004,.001,abs(cr)*.04);c=mix(vec3(.13,.36,.09),vec3(.24,.50,.13),n);c=mix(c,vec3(.45,.64,.27),min(nv,1.)*.45);c=mix(c,vec3(.10,.15,.05),cu*.35);b=.85;}
  float a=smoothstep(fo,-fo,d*ec);if(a<=0.)return;
  float hh=m.h*(ch>.02?0.:.32)+(ch>.02?0.:.022)+max(h,.004)*smoothstep(.002,-.026,d)+ch*1.2;
  m.h=mix(m.h,hh,a);m.c=mix(m.c,c,a);m.g=mix(m.g,b,a);}
M terrain(vec2 p){
  M m;float l=length(p),an=atan(p.y,p.x);float B=bord(an);float k=l/B;
  /* pâte */
  float t=(k-.900)/.103;float cr=sqrt(max(0.,1.-t*t));float bu=gn(vec2(cos(an),sin(an))*5.5+l*2.5)*.6+gn(p*12.)*.4;
  bool tour=k>.76;float cl=tour?taches(p*8.5+gn(p*6.)*.7,.55):0.;
  m.h=max(.050*smoothstep(1.,.96,k),cr*(.125+.060*uCuit)*(.70+.50*bu+.30*uCuit*cl*cl*(3.-2.*cl)))+.004*gn(p*70.);m.g=.16;m.c=vec3(0.);
  if(C&&tour){float w=gn(p*21.),lea=taches(p*13.+w*1.1+3.,.46)*smoothstep(.80,.88,k),dore=uCuit*clamp(.30+.95*bu,0.,1.);
    m.c=mix(vec3(.95,.87,.72),vec3(.90,.63,.30),dore);m.c=mix(m.c,vec3(.74,.40,.14),uCuit*smoothstep(.45,.80,bu+.25*cl)*.75);
    m.c=mix(m.c,vec3(.46,.20,.07),uCuit*smoothstep(.04,.42,lea)*.72);m.c=mix(m.c,vec3(.085,.045,.03),uCuit*smoothstep(.34,.66,lea)*.93);
    m.c*=.90+.18*gn(p*64.);m.c=mix(m.c,vec3(.99,.96,.90),(1.-uCuit*.62)*.50*smoothstep(.56,.74,gn(p*44.))*smoothstep(.86,.95,k));}
  /* sauce */
  float S=.842+.016*sin(an*9.)+.014*sin(an*5.+2.)+.034*(gn(p*9.)-.5);float a=smoothstep(S+.006,S-.022,k);float ns=gn(rot(.7)*p*19.)*.5+gn(rot(1.9)*p*51.)*.5;vec3 cs=uSau;
  if(C){cs*=.62+.66*ns;cs=mix(cs,cs*vec3(1.10,1.62,1.2)+vec3(.05,.03,0.),smoothstep(.52,.74,gn(p*6.5+2.))*.55);cs=mix(cs,cs*vec3(.74,.55,.45),uCuit*smoothstep(.35,.75,gn(p*5.))*.75);cs=mix(cs,cs*vec3(.50,.34,.25),uCuit*.55*smoothstep(S-.07,S,k));
    cs=mix(cs,vec3(.15,.21,.05),brins(rot(.6)*p*22.,.34)*.9);cs=mix(cs,vec3(.10,.07,.04),brins(rot(2.1)*p*41.+5.,.12)*.8);}
  float hs=.048+.017*ns;if(uFour>.01){vec2 g=p*13.;vec2 id=floor(g);float ph=fract(uT*.8+h2(id));float e=length(fract(g)-.5);hs+=uFour*.030*smoothstep(.34*ph,.0,e)*step(.5,h2(id+2.))*(1.-ph);}
  m.h=mix(m.h,hs,a);m.c=mix(m.c,cs,a);m.g=mix(m.g,.95,a);
  for(int i=0;i<64;i++)piece(m,p,uG[i],float(i));
  m.h*=smoothstep(1.005,.985,k)+step(.3,m.h);
  return m;}
vec3 planche(vec2 p){ /* ardoise farinée */
  float e=gn(rot(.5)*p*vec2(2.2,9.)),g=fbm(p*3.);vec3 c=uFond*(.62+.38*g+.42*(e-.2)+.18*(gn(rot(.5)*p*vec2(9.,46.))-.5));c*=.90+.20*h2(floor(p*420.));
  float z=smoothstep(.40,.66,fbm(p*2.2+4.)),f=0.;
  for(int i=0;i<3;i++){float k=float(i);vec2 q=rot(k*1.1+.4)*p*(20.+k*23.),d=floor(q),o=hh(d+k*7.),s=hh(d+k*7.+3.);f+=smoothstep(1.,.35,length(fract(q)-.2-.6*o)/(.05+.13*s.y))*step(s.x,.16+.34*z)*(.30+.55*s.y);}
  c+=vec3(.80,.75,.66)*(f*.42*(.25+.75*z)+.085*z*(.4+gn(p*17.)));
  return c;}
vec4 image(vec2 f){
  R=uTai;vec2 p0=(f*2.-uR)/min(uR.x,uR.y)*1.16;vec2 p=p0;
  float se=1.;
  if(uCoupe>.001){float w=6.28318/8.;float i=floor((atan(p.y,p.x)+w*.5)/w),pa=pr(i);vec2 r=vec2(cos(i*w),sin(i*w));p-=r*(.024*uCoupe+.6*pa);float j=w*.5-abs(atan(dot(p,vec2(-r.y,r.x)),dot(p,r)));se=smoothstep(.0,.006,j*length(p))*(1.-pa*pa);}
  float l=length(p),B=bord(atan(p.y,p.x));
  vec3 L=normalize(vec3(-.55,.62,.72));
  /* sol et ombre portée */
  vec3 col=planche(p0);vec2 o=p0-vec2(.055,-.065);float lo=length(o);col*=1.-.72*smoothstep(R*1.10,R*.94,lo);col*=1.-.35*smoothstep(R*1.4,R*.9,length(p0));
  float dans=smoothstep(B+.004,B-.004,l)*se;
  if(dans>0.){
    C=true;M m=terrain(p);C=false;float e=max(.0035,2.4/min(uR.x,uR.y));float hx=terrain(p+vec2(e,0.)).h,hy=terrain(p+vec2(0.,e)).h;
    vec3 n=normalize(vec3((m.h-hx)/e*.50,(m.h-hy)/e*.50,1.));
    float ho=terrain(p+L.xy*.055).h;float sh=1.-.55*smoothstep(.0,.09,ho-m.h-.010);
    float nl=max(0.,dot(n,L));vec3 r=reflect(vec3(0.,0.,-1.),n);
    vec3 c=m.c*(vec3(1.30,1.18,1.0)*nl*sh+vec3(.34,.29,.25)*(.6+.4*n.z));
    float sp=pow(max(0.,dot(r,L)),mix(10.,64.,clamp(m.g,0.,1.)));c+=vec3(1.,.95,.85)*sp*m.g*.55*sh;
    c+=vec3(1.,.8,.55)*pow(max(0.,dot(r,normalize(vec3(.7,-.2,.65)))),18.)*m.g*.16;
    c+=vec3(1.,.36,.08)*uFour*(.16+.35*max(0.,dot(n,normalize(vec3(.2,.95,.3)))))*(.8+.2*sin(uT*17.)*sin(uT*7.3));
    c*=1.-.25*smoothstep(.55,1.,l/B)*.4;
    col=mix(col,c,dans);
  }
  col+=vec3(1.,.34,.07)*uFour*.10*exp(-dot(p0,p0)*.5);
  if(uVap>.01){vec2 q=p0*vec2(1.7,1.);q.y-=uT*.32;q.x+=.25*sin(q.y*2.+uT*.4);float v=smoothstep(.50,.88,fbm(q*1.7))*smoothstep(1.15,.1,length(p0));col=mix(col,vec3(.98,.94,.88),v*uVap*.34);}
  col=mix(col,1.-exp(-(col-.75)*1.5)*.25,step(.75,col));
  return vec4(col,1.);}

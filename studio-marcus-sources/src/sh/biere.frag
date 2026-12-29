uniform vec3 uC; uniform vec2 uA; uniform vec2 uInc; uniform vec2 uVag; uniform float uNiv; uniform vec3 uCol; uniform vec3 uAbs; uniform vec3 uMou; uniform float uHm; uniform float uJet; uniform vec3 uFond; uniform float uFe;
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
/* verre : tronc de cône évasé ; y de -1.35 (fond) à 1.35 (buvant) */
const float YB=-1.35,YH=1.35;
float ray(float y){float k=(y-YB)/(YH-YB);return mix(.56,.80,k)+.055*sin(3.1416*clamp((k-.55)/.4,0.,1.));}
float corpsV(vec3 p,float e){float y=clamp(p.y,YB,YH);return max((length(p.xz)-(ray(y)-e))*.98,max(YB+e*2.6-p.y,p.y-YH));}
vec3 ciel(vec3 d){ /* bar : lampes chaudes floues */
  vec3 c=mix(vec3(.045,.028,.020),vec3(.13,.075,.045),smoothstep(-.6,.7,d.y));
  c+=vec3(2.8,2.1,1.35)*smoothstep(.13,.05,abs(d.x+.62))*smoothstep(-.35,-.1,d.y)*smoothstep(.95,.6,d.y);
  c+=vec3(1.3,.72,.32)*smoothstep(.10,.02,abs(d.x-.80))*smoothstep(-.5,-.2,d.y)*smoothstep(.8,.5,d.y);
  c+=vec3(1.6,1.0,.5)*smoothstep(.985,.999,dot(d,normalize(vec3(.3,.8,.5))));
  return c;}
vec3 decor(vec2 u){ /* fond : bokeh de lampes et braises */
  vec3 c=uFond;
  for(int i=0;i<11;i++){float k=float(i);vec2 b=vec2(h1(k*3.1)*4.4-2.2,h1(k*5.7)*2.3-.7);b.y+=.04*sin(uT*.3+k);float r=mix(.09,.30,h1(k*7.7));float d=length(u-b);float a=.45+.55*sin(uT*.25*(1.+h1(k))+k*4.);c+=mix(vec3(1.,.52,.18),vec3(1.,.78,.42),h1(k*2.2))*(.05+.04*a)*(smoothstep(r,r*.72,d)*.8+smoothstep(r,r*.90,d)*smoothstep(r*.70,r*.95,d)*.5);}
  /* bois du comptoir */
  float y=-1.42;if(u.y<y){float k=(y-u.y);float z=1./(k*1.7+.16);vec2 q=vec2(u.x*z*.9,z*2.);float g=fbm(vec2(q.x*2.2,q.y*7.+3.*vn(q*1.4)));vec3 w=mix(vec3(.10,.045,.022),vec3(.30,.145,.066),g);w*=.45+.8*exp(-u.x*u.x*.35);c=mix(c,w,smoothstep(0.,.05,k));}
  return c;}
float surf(vec3 p){ /* hauteur du liquide : horizontale dans le monde, plus une vague */
  return mix(YB+.12,YB+.12+uNiv*2.32,1.)+uVag.x*p.x+uVag.y*p.z+.012*sin(p.x*9.+uT*4.)*length(uVag)*3.;}
vec2 cyl(vec3 o,vec3 d,float e,out vec3 nE,out vec3 nS){ /* marche exacte dans le tronc de cône */
  float t=0.,z=1.;for(int i=0;i<48;i++){z=corpsV(o+d*t,e);if(z<.001)break;t+=z;if(t>12.)return vec2(-1.);}if(z>.006)return vec2(-1.);
  float a=t;t+=.02;for(int i=0;i<34;i++){float h=-corpsV(o+d*t,e);if(h<.001)break;t+=max(h,.004);}
  vec3 p=o+d*a;vec2 k=vec2(.002,0.);nE=normalize(vec3(corpsV(p+k.xyy,e)-corpsV(p-k.xyy,e),corpsV(p+k.yxy,e)-corpsV(p-k.yxy,e),corpsV(p+k.yyx,e)-corpsV(p-k.yyx,e)));
  p=o+d*t;nS=normalize(vec3(corpsV(p+k.xyy,e)-corpsV(p-k.xyy,e),corpsV(p+k.yxy,e)-corpsV(p-k.yxy,e),corpsV(p+k.yyx,e)-corpsV(p-k.yyx,e)));
  return vec2(a,t);}
float bulles(vec3 p,vec3 d,float L){ /* bulles qui montent, cumulées sur le trajet */
  float s=0.;for(int i=0;i<5;i++){vec3 q=p+d*(L*(float(i)+.5)/5.);float an=atan(q.z,q.x),r=length(q.xz);
    vec2 g=vec2((an+r*1.7)*4.2+float(i)*2.3,q.y*3.6-uT*(.55+.3*h1(floor((an+r*1.7)*4.2+float(i)*2.3))));vec2 id=floor(g);vec2 f=fract(g)-.5;f.x+=.22*sin(uT*2.+id.y);float ta=mix(.05,.17,h2(id));
    float e=length(f*vec2(1.,1.15));s+=step(.52,h2(id+3.))*(smoothstep(ta,ta*.6,e)*.35+smoothstep(ta*.42,ta*.9,e)*smoothstep(ta*1.05,ta*.9,e)*.75);}
  return s;}
/* gouttes de fraîcheur sur le verre : position dans la goutte, présence, distance au bord */
vec4 gouttes(vec2 q,float s,float n){vec2 g=q*s;g.y+=.37*floor(g.x);vec2 id=floor(g);float a=h1(dot(id,vec2(12.989,78.233))+n),b=h1(dot(id,vec2(39.346,11.135))+n+1.7),k=h1(dot(id,vec2(73.156,52.235))+n+4.1);if(k>.66)return vec4(0.);
  float r=.07+.33*k*k*k*3.4;vec2 f=(fract(g)-.5-(vec2(a,b)-.5)*(1.-2.*r)*.96)/r;f.x*=1.+.10*sin(f.y*2.6+k*30.);float l=dot(f,f);return l<1.?vec4(f,1.,l):vec4(0.);}
vec3 perle(vec3 c,vec4 g,vec3 lu){float b=smoothstep(1.,.62,g.w);c=mix(c*.50,c*(1.10-.62*g.y)+lu*max(-g.y,0.)*.30,b);return c+vec3(1.,.95,.86)*smoothstep(.14,.03,length(g.xy-vec2(-.34,.42)))*.62;}
/* la mousse : un dôme mat percé de bulles de toutes tailles */
float ecume(vec2 q){vec2 i=floor(q),f=fract(q);float m=0.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(float(x),float(y)),k=i+g;float a=h1(dot(k,vec2(12.989,78.233))),b=h1(dot(k,vec2(39.346,11.135))+1.7),r=.10+.42*a*b;float l=length(g+vec2(a,b)-f)/r;m=max(m,smoothstep(1.,.80,l)*(1.-.55*smoothstep(.78,.35,l)));}return m;}
vec3 mousse(vec3 p,vec3 n,vec3 d){vec2 q=n.y>.6?p.xz:vec2(atan(p.x,p.z)*.72,p.y);float v=fbm(q*7.),a=ecume(q*26.),b=ecume(q*61.+3.);
  vec3 L=normalize(vec3(-.6,.8,.5));float l=.70+.46*max(0.,dot(n,L));return uMou*l*(.88+.22*v)*(1.-.20*a-.14*b)+uMou*.05*(a*v);}
vec4 image(vec2 f){
  vec2 uv=f/uR;vec2 u=(uv-uC.xy)*vec2(uR.x/uR.y,1.)/uC.z*1.62;
  vec3 col=decor(u);
  float el=uA.y;vec3 ci=vec3(0.,.02,0.);vec3 ro=ci+vec3(0.,sin(el),cos(el))*8.;vec3 w=normalize(ci-ro),r=vec3(1.,0.,0.),h=cross(r,w);
  vec3 rd=normalize(r*u.x+h*u.y+w*7.9);
  /* halo du verre et reflet sur le bois */
  col+=uCol*.42*exp(-dot(u*vec2(.95,.62),u*vec2(.95,.62))*1.1)*uFe;
  if(u.y<-1.42){float k=-1.42-u.y;col+=uCol*(.55*exp(-u.x*u.x*2.4)*exp(-k*2.6))*(.7+.5*vn(vec2(u.x*22.,k*60.)));col*=1.-.72*exp(-u.x*u.x*3.4)*exp(-k*9.);}
  /* jet de la tireuse */
  if(uJet>.01){float x=u.x-uInc.x*.5;float e=smoothstep(.075*uJet,.03*uJet,abs(x+.008*sin(u.y*14.-uT*22.)))*step(surf(vec3(0.))-.1,u.y);vec3 j=uCol*(.8+.9*smoothstep(.05,.0,abs(x+.02)))+.25*smoothstep(.02,.0,abs(x-.022));col=mix(col,j,e*.93);}
  /* passage dans le repère du verre */
  vec3 o=ro,d=rd;mat2 mz=rot(-uInc.x),mx=rot(uInc.y);vec3 pi=vec3(0.,YB,0.);
  o-=pi;o.xy=mz*o.xy;o.yz=mx*o.yz;o+=pi;d.xy=mz*d.xy;d.yz=mx*d.yz;
  vec3 nE,nS;vec2 g=cyl(o,d,0.,nE,nS);
  if(g.x<0.){return vec4(col,1.);}
  vec3 p=o+d*g.x;float fr=pow(1.-max(0.,dot(nE,-d)),5.);
  vec3 iE,iS;vec2 q=cyl(o,d,.055,iE,iS);
  vec3 dr=refract(d,nE,1./1.12);
  vec3 int_=col;bool plein=false;
  if(q.x>0.){
    vec3 a=o+d*q.x,b=o+d*q.y;
    /* dans le repère du monde pour l'horizontale */
    vec3 A=a-pi,Bv=b-pi;A.yz=A.yz*mx;A.xy=A.xy*mz;Bv.yz=Bv.yz*mx;Bv.xy=Bv.xy*mz;A+=pi;Bv+=pi;
    float sa=A.y-surf(A),sb=Bv.y-surf(Bv);
    float hm=uHm*smoothstep(0.,.12,uNiv);
    float L=q.y-q.x;
    /* entrée dans la mousse ou la bière */
    float ma=sa-hm*(.92+.16*vn(a.xz*4.)),mb=sb-hm;
    if(ma<0.||mb<0.){
      float t0=ma<0.?0.:L*ma/(ma-mb);float te=t0;bool mou=sa>0.;
      vec3 pe=a+d*te;if(ma>=0.)mou=true;
      if(mou&&hm>.01){vec3 n=ma>=0.?normalize(vec3(-uVag.x+.35*(vn(pe.xz*9.)-.5),1.,-uVag.y+.35*(vn(pe.zx*9.+3.)-.5))):iE;
        int_=mousse(pe,n,d);float bas=ma<0.?sa:1.;int_=mix(int_*mix(vec3(1.),uCol*1.5,.45),int_,smoothstep(0.,.16,bas));}
      else{
        float t1=sb<0.?L:L*sa/(sa-sb);t1=clamp(t1,0.,L);
        /* réfraction : le fond est inversé et resserré, comme dans un vrai verre plein */
        vec3 rf=refract(d,iE,1./1.33);vec2 uu=vec2(-u.x*1.35,u.y)+rf.xy*.35;vec3 bg=decor(uu)*1.35+vec3(.30,.20,.11)*smoothstep(1.4,-.6,abs(pe.x)*2.);
        float lat=pow(max(0.,1.-abs(iE.x)*.92),1.0);
        vec3 tr=exp(-uAbs*t1*1.05);
        vec3 lum=vec3(1.45,1.22,.95)*(.30+.85*smoothstep(-.9,.55,-pe.x*.7+pe.y*.35))*mix(.45,1.,lat);
        int_=bg*tr*.9+uCol*lum*(.55+.45*tr);
        int_+=vec3(1.,.93,.78)*bulles(a,d,t1)*.42*(.4+tr);
        int_=mix(int_,uMou*.95*uCol/max(uCol.r,.2),smoothstep(-.10,.0,sa)*.55);
        int_*=mix(.55,1.,smoothstep(1.,.72,abs(iE.x)));
      }
      plein=true;
    }else{int_=mix(col,col*1.12+.012,.6);}
  }
  /* fond épais du verre */
  float bas=smoothstep(YB+.20,YB+.10,p.y);int_=mix(int_,int_*.55+uCol*.22+vec3(.05),bas);
  /* peau du verre : reflets, condensation, bord */
  vec3 rr=reflect(d,nE);vec3 refl=ciel(rr);
  col=int_+refl*(.045+.75*fr);
  col+=vec3(1.,.92,.78)*pow(max(0.,dot(rr,normalize(vec3(-.62,.35,.7)))),60.)*.55;
  vec2 gq=vec2(atan(p.x,p.z)*.70,p.y);vec4 go=gouttes(gq,8.,3.);if(go.z<.5)go=gouttes(gq+3.7,17.,9.);if(go.z<.5)go=gouttes(gq+1.3,36.,21.);
  float gs=uFe*step(p.y,YB+.20+uNiv*2.3)*smoothstep(1.,.80,abs(nE.x))*smoothstep(YB+.02,YB+.10,p.y);if(go.z>.5)col=mix(col,perle(col,go,uCol),gs);
  float bord=smoothstep(.020,.004,abs(p.y-YH+.012));col+=vec3(1.,.93,.82)*bord*.38;
  col+=vec3(1.,.86,.62)*smoothstep(.30,.0,abs(nE.x+.72))*.07;
  col=mix(col,1.-exp(-(col-.75)*1.5)*.25,step(.75,col));
  return vec4(col,1.);}

uniform vec3 uC; uniform vec2 uA; uniform float uAng; uniform float uBras; uniform float uLev; uniform vec3 uLab; uniform vec3 uFond; uniform vec4 uSp[8]; uniform float uForce; uniform sampler2D uTxt; uniform float uSol;
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
float sp(float k){k=mod(k,32.);float i=floor(k/4.),r=k-i*4.;vec4 v=vec4(0.);for(int j=0;j<8;j++)if(abs(float(j)-i)<.5)v=uSp[j];return r<.5?v.x:r<1.5?v.y:r<2.5?v.z:v.w;}
float bte(vec3 p,vec3 b,float r){vec3 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r;}
float cyl(vec3 p,float r,float h,float a){vec2 q=vec2(length(p.xz)-r,abs(p.y)-h)+a;return min(max(q.x,q.y),0.)+length(max(q,0.))-a;}
float cap(vec3 p,vec3 a,vec3 b,float r){vec3 pa=p-a,ba=b-a;return length(pa-ba*clamp(dot(pa,ba)/dot(ba,ba),0.,1.))-r;}
const vec3 PV=vec3(1.42,.0,-.98);
/* 1 socle bois 2 façade alu 3 plateau 4 disque 5 bras 6 barres 7 sol 8 boutons 9 pieds */
vec2 mn(vec2 a,vec2 b){return a.x<b.x?a:b;}
vec3 bras(vec3 p){vec3 q=p-PV-vec3(0.,.34,0.);q.xz=rot(uBras)*q.xz;q.yz=rot(uLev)*q.yz;return q;}
vec2 carte(vec3 p){
  vec2 r=vec2(p.y+.62,7.);
  r=mn(r,vec2(bte(p-vec3(.22,-.24,0.),vec3(1.86,.20,1.40),.10),1.));
  r=mn(r,vec2(bte(p-vec3(.22,-.03,0.),vec3(1.78,.022,1.32),.02),2.));
  vec3 f=p-vec3(.22,-.52,0.);f.xz=abs(f.xz)-vec2(1.5,1.08);r=mn(r,vec2(cyl(f,.17,.10,.03),9.));
  vec3 c=p-vec3(-.24,0.,0.);
  r=mn(r,vec2(cyl(c-vec3(0.,.055,0.),1.215,.055,.02),3.));
  r=mn(r,vec2(cyl(c-vec3(0.,.125,0.),1.17,.012,.008),4.));
  r=mn(r,vec2(cyl(c-vec3(0.,.17,0.),.024,.05,.015),8.));
  /* couronne de barres lumineuses autour du plateau */
  float an=atan(c.z,c.x),l=length(c.xz);
  float px=length(max(vec2(abs(l-1.335)-.05,c.y-1.30),0.));if(uForce>.01&&px>.10)r.x=min(r.x,px);else if(abs(l-1.335)<.2){float k=floor(an/6.28318*48.+.5);float w=k/48.*6.28318;float id=abs(k)*31./24.;float h=.012+.62*uForce*sp(id);
    vec3 q=c;q.xz=rot(w)*q.xz;q.x-=1.335;vec3 b=vec3(.030,h,.052);if(c.x>1.02)h=0.;r=mn(r,vec2(bte(q-vec3(0.,h,0.),vec3(.022,max(h,.004),.050),.012)*.72,6.+.0001*id));}
  /* bras */
  vec3 b=p-PV;r=mn(r,vec2(cyl(b-vec3(0.,.12,0.),.20,.14,.03),5.));r=mn(r,vec2(cyl(b-vec3(0.,.30,0.),.075,.10,.02),5.));
  vec3 q=bras(p);float t=cap(q,vec3(0.,0.,-.42),vec3(0.,0.,1.18),.024);t=min(t,cap(q,vec3(0.,0.,1.18),vec3(-.16,-.05,1.52),.024));t=min(t,cyl((q-vec3(0.,0.,-.50)).xzy,.095,.10,.02));
  vec3 z=q-vec3(-.185,-.075,1.60);z.xz=rot(-.43)*z.xz;t=min(t,bte(z,vec3(.055,.035,.115),.018));r=mn(r,vec2(t,5.));
  r=mn(r,vec2(cyl(p-vec3(1.58,.01,1.08),.13,.03,.01),8.));r=mn(r,vec2(cyl(p-vec3(1.18,.0,1.10),.055,.02,.01),8.5));
  r=mn(r,vec2(bte(p-vec3(1.72,.0,.35),vec3(.035,.02,.36),.01),8.));r=mn(r,vec2(bte(p-vec3(1.72,.03,.42),vec3(.075,.03,.035),.01),8.));
  return r;}
vec3 normale(vec3 p){vec2 e=vec2(.0014,-.0014);return normalize(e.xyy*carte(p+e.xyy).x+e.yyx*carte(p+e.yyx).x+e.yxy*carte(p+e.yxy).x+e.xxx*carte(p+e.xxx).x);}
vec3 ciel(vec3 d){vec3 c=mix(vec3(.035,.028,.034),vec3(.10,.075,.09),smoothstep(-.2,1.,d.y));
  c+=vec3(2.4,2.1,1.75)*smoothstep(.78,.86,d.y)*smoothstep(.42,.30,abs(d.x+.15));
  c+=vec3(1.,.31,.55)*1.9*smoothstep(.16,.03,abs(d.y-.34))*smoothstep(-.2,-.7,d.x);
  c+=vec3(1.,.72,.22)*1.3*smoothstep(.13,.03,abs(d.y-.26))*smoothstep(.35,.85,d.x);return c;}
vec3 teinte(float k){return k<.33?mix(vec3(1.,.31,.545),vec3(1.,.42,.17),k*3.):k<.66?mix(vec3(1.,.42,.17),vec3(1.,.82,.25),(k-.33)*3.):mix(vec3(1.,.82,.25),vec3(.24,.86,.59),(k-.66)*2.94);}
float ombre(vec3 p,vec3 l){float r=1.,t=.03;for(int i=0;i<18;i++){float h=carte(p+l*t).x;r=min(r,9.*h/t);t+=clamp(h,.02,.22);if(r<.02||t>3.2)break;}return clamp(r,0.,1.);}
float ao(vec3 p,vec3 n){float s=0.,k=1.;for(int i=1;i<4;i++){float h=.06*float(i);s+=(h-carte(p+n*h).x)*k;k*=.6;}return clamp(1.-2.4*s,0.,1.);}
vec2 marche(vec3 o,vec3 d,float t,float tM,int n){vec2 h=vec2(1.,0.);for(int i=0;i<110;i++){if(i>=n)return vec2(-1.);h=carte(o+d*t);if(h.x<.0010*t+.0003)return vec2(t,h.y);t+=h.x*.86;if(t>tM)return vec2(-1.);}return vec2(-1.);}
vec3 matiere(vec3 p,vec3 n,vec3 d,float id,bool simple){
  vec3 L=normalize(vec3(-.5,1.1,.45));float nl=max(0.,dot(n,L));float sh=simple?.8:ombre(p+n*.008,L);float oc=simple?1.:ao(p,n);
  vec3 r=reflect(d,n);float fr=pow(1.-max(0.,dot(n,-d)),5.);vec3 e=ciel(r);vec3 al;vec3 c;
  vec3 am=vec3(.30,.24,.28);
  if(id<1.5){float g=fbm(vec2(p.x*1.6+p.y*.7,(p.z+p.y)*11.+2.*vn(p.xz*2.)));al=mix(vec3(.17,.070,.035),vec3(.46,.215,.10),g);c=al*(vec3(1.5,1.3,1.1)*nl*sh+am*oc)+e*(.05+.6*fr)*oc;}
  else if(id<2.5){al=vec3(.16,.145,.15);c=al*(vec3(1.2,1.1,1.)*nl*sh+am*oc)+e*(.10+.6*fr)*oc*.8;}
  else if(id<3.5){float an=atan(p.z,p.x+.24);float pt=step(.6,fract(an*22.))*step(abs(p.y-.055),.03);c=vec3(.62,.58,.55)*(e*.9+.10+.35*nl*sh)*oc*mix(1.,.45,pt);}
  else if(id<4.5){
    vec2 q=p.xz-vec2(-.24,0.);float l=length(q);vec2 t=rot(uAng)*q;
    if(l<.40){vec2 uv=vec2(t.x,-t.y)/.80+.5;vec4 x=texture2D(uTxt,uv);vec3 b=mix(uLab,x.rgb/max(x.a,.001),x.a);b*=1.-.35*smoothstep(.012,.0,abs(l-.392));c=b*(vec3(1.15,1.05,.95)*nl*sh+am*1.3*oc)+e*.05;if(l<.03)c*=.3;}
    else{
      /* sillons : reflet anisotrope en éventail */
      vec2 dir=normalize(q);vec3 ta=vec3(-dir.y,0.,dir.x);vec3 H=normalize(L-d);float th=dot(ta,H);float an=pow(sqrt(max(0.,1.-th*th)),70.);
      vec3 H2=normalize(normalize(vec3(.9,.5,-.4))-d);float t2=dot(ta,H2);float a2=pow(sqrt(max(0.,1.-t2*t2)),50.);
      vec3 H3=normalize(normalize(vec3(-.9,.45,.1))-d);float t3=dot(ta,H3);float a3=pow(sqrt(max(0.,1.-t3*t3)),50.);
      float gr=.74+.20*sin(l*620.)+.16*(vn(vec2(l*170.,3.))-.5);float pl=smoothstep(.006,.0,abs(l-.62))+smoothstep(.006,.0,abs(l-.80))+smoothstep(.006,.0,abs(l-.955));
      gr=mix(gr,.35,min(pl,1.));float br=smoothstep(.40,.43,l)*smoothstep(1.17,1.12,l);
      c=vec3(.018,.016,.018)+vec3(1.,.93,.86)*an*.42*sh*gr*br+vec3(1.,.72,.25)*a2*.30*gr*br+vec3(1.,.31,.55)*a3*.40*gr*br+e*(.02+.25*fr);
      c+=.05*vn(t*30.)*br*an;}
    c*=mix(.55,1.,oc);}
  else if(id<5.5){c=vec3(.80,.76,.72)*(e*1.05+.07+.40*nl*sh)*oc;}
  else if(id<6.5){float k=(id-6.)*1e4/31.;vec3 z=teinte(clamp(k,0.,1.));c=z*(.35+1.5*uForce*smoothstep(.0,.7,p.y+.1)+.25*nl)+e*.12;c=mix(c*.35,c,clamp(uForce*2.,0.,1.));}
  else if(id<7.5){al=uFond;c=al*(.35+.85*sh*nl)*mix(.35,1.,oc);}
  else if(id<8.4){c=vec3(.72,.68,.64)*(e*.8+.10+.45*nl*sh)*oc;}
  else if(id<8.9){c=mix(vec3(.16,.02,.05),vec3(1.7,.42,.72),clamp(uForce*2.,0.,1.));}
  else{c=vec3(.06)*(nl+.5)*oc+e*.05;}
  /* la couronne éclaire le socle et le sol */
  if(uForce>.01&&id<5.8||id>6.5){vec2 q=p.xz-vec2(-.24,0.);float l=length(q);float an=atan(q.y,q.x);float k=abs(an/6.28318*48.)*31./24.;float v=mix(sp(floor(k)),sp(min(floor(k)+1.,31.)),smoothstep(0.,1.,fract(k)))*.7+.18;float g=exp(-abs(l-1.36)*2.6)*exp(-max(p.y,0.)*2.);c+=teinte(clamp(k/31.,0.,1.))*g*v*uForce*(id>6.5&&id<7.5?.55:id<2.5?.34:.10);}
  return c;}
vec4 image(vec2 f){
  vec2 u=((f/uR)-uC.xy)*vec2(uR.x/uR.y,1.)/uC.z;
  float el=uA.y;vec3 ci=vec3(.16,-.10,.05);vec3 ro=ci+vec3(0.,sin(el),cos(el))*11.;vec3 w=normalize(ci-ro),r=vec3(1.,0.,0.),h=cross(r,w);
  vec3 rd=normalize(r*u.x+h*u.y+w*4.9);float c=cos(uA.x),s=sin(uA.x);mat2 m=mat2(c,-s,s,c);vec3 o=ro,d=rd;o-=ci;o.xz=m*o.xz;o+=ci;d.xz=m*d.xz;
  vec3 col=uFond;
  float B=dot(o-ci,d);float tm=max(.5,-B-3.6);
  vec2 g=marche(o,d,tm,26.,110);
  if(g.x>0.){vec3 p=o+d*g.x;vec3 n=normale(p);if(g.y>6.5&&g.y<7.5)n=vec3(0.,1.,0.);
    if(g.y>3.5&&g.y<4.5&&n.y>.6)n=vec3(0.,1.,0.);
    col=matiere(p,n,d,g.y,false);
    if(g.y>3.5&&g.y<4.5||g.y>1.5&&g.y<2.5){vec3 rr=reflect(d,n);vec2 k=marche(p+n*.02,rr,.02,3.2,64);if(k.x>0.){vec3 p2=p+n*.02+rr*k.x;vec3 n2=normale(p2);col+=matiere(p2,n2,rr,k.y,true)*(g.y<2.5?.22:.20)*smoothstep(3.,.4,k.x);}}
    if(g.y>6.5&&g.y<7.5){float l=length(p.xz-vec2(.1,0.));col=mix(col,uFond,smoothstep(2.4,5.2,l));}
  }
  col=mix(col,1.-exp(-(col-.75)*1.5)*.25,step(.75,col));
  return vec4(col,1.);}

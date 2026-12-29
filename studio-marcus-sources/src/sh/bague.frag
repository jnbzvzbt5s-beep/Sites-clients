uniform vec2 uA; uniform vec3 uMet; uniform vec3 uAbs; uniform float uIor; uniform float uGs; uniform float uPav; uniform vec4 uPl[57]; uniform sampler2D uTxt; uniform float uTxtL; uniform float uZoom; uniform vec3 uFond; uniform float uLum;
const float PI=3.14159265;
float yaw;
vec3 ry(vec3 p,float a){float c=cos(a),s=sin(a);return vec3(c*p.x+s*p.z,p.y,-s*p.x+c*p.z);}
float boite(vec3 d,vec3 c,vec3 u,vec2 t,float f){float k=dot(d,c);if(k<=0.)return 0.;vec3 v=cross(c,u);vec2 q=abs(vec2(dot(d,u),dot(d,v))/k)/t;return smoothstep(1.+f,1.-f,max(q.x,q.y));}
vec3 studio(vec3 d){
  float y=d.y;
  vec3 c=mix(vec3(.44,.38,.33),vec3(.98,.94,.88),smoothstep(-.6,.5,y));
  c=mix(c,vec3(.05,.04,.035),smoothstep(.30,.02,abs(y-.10))*.80);
  c+=vec3(3.6,3.45,3.2)*boite(d,normalize(vec3(-.25,1.,.25)),normalize(vec3(1.,.25,0.)),vec2(.55,.32),.18);
  c+=vec3(3.0,2.8,2.5)*boite(d,normalize(vec3(-1.,.35,.55)),vec3(0.,1.,0.),vec2(.75,.16),.2);
  c+=vec3(2.2,1.9,1.5)*boite(d,normalize(vec3(1.,.25,.35)),vec3(0.,1.,0.),vec2(.9,.10),.25);
  c+=vec3(1.6,1.5,1.4)*boite(d,normalize(vec3(.4,.5,-1.)),normalize(vec3(1.,0.,.4)),vec2(.5,.2),.2);
  c+=vec3(6.,5.6,5.)*smoothstep(.992,.998,dot(d,normalize(vec3(.55,.75,.5))));
  c+=vec3(5.,4.6,4.)*smoothstep(.994,.999,dot(d,normalize(vec3(-.6,.45,.75))));
  return c;}
/* éclairage de la pierre : beaucoup de petits points de lumière sur fond sombre */
vec3 feux(vec3 d){
  vec3 c=studio(d)*.85+vec3(.30,.29,.27);
  vec2 g=vec2(atan(d.z,d.x)*2.6,d.y*4.2);vec2 i=floor(g),f=fract(g)-.5;float r=h2(i);
  c+=step(.62,r)*smoothstep(.38,.12,length(f+vec2(h2(i+7.)-.5,h2(i+3.)-.5)*.3))*vec3(3.4,3.2,2.9);
  c*=mix(.42,1.,smoothstep(-.8,.1,d.y));
  return c;}
float seg(vec3 p,vec3 a,vec3 b,float r0,float r1){vec3 pa=p-a,ba=b-a;float h=clamp(dot(pa,ba)/dot(ba,ba),0.,1.);return length(pa-ba*h)-mix(r0,r1,h);}
float hg(){return 1.13+.30*uGs;}
/* matière : 1 métal, 3 pavage */
vec2 carte(vec3 p){
  float r=length(p.xy);float an=atan(p.x,-p.y); 
  float haut=smoothstep(-.4,1.,p.y);
  vec2 q=vec2(r-1.,p.z);
  float la=mix(.165,.095,haut),ep=mix(.055,.075,haut);
  vec2 b=abs(q)-vec2(ep,la)+.05;float d=length(max(b,0.))+min(max(b.x,b.y),0.)-.05;
  vec2 res=vec2(d,1.);
  if(uGs>.01){
    float s=uGs;vec3 g=p-vec3(0.,hg(),0.);
    vec3 a=abs(g);if(a.z>a.x)a=a.zyx;
    float gr=seg(a,vec3(.70,.62,.70)*vec3(1.,-1.,1.)*s*.62,vec3(.735,.12,.735)*s,.035,.042);
    gr=min(gr,length(a-vec3(.70,.15,.70)*s)-.055*sqrt(s));
    float pied=seg(a,vec3(.70,.62,.70)*vec3(1.,-1.,1.)*s*.62,vec3(.10,-hg()+1.02,.03),.035,.05);
    vec2 t=vec2(length(g.xz)-.60*s,g.y+.42*s);float pan=length(t)-.028;
    float m=min(gr,min(pied,pan));
    float h=clamp(.5+.5*(d-m)/.05,0.,1.);d=mix(d,m,h)-.05*h*(1.-h);res.x=d;
  }
  if(uPav>.5&&p.y>-.05){
    float pas=.118;float k=atan(p.x,p.y);float id=clamp(floor(k/pas+.5),-13.,13.);float lim=uGs>.01?.40+.12*uGs:.0;
    if(abs(id*pas)>lim-.02){float w=id*pas;vec3 c=vec3(sin(w)*1.072,cos(w)*1.072,0.);float e=length(p-c)-.052;if(e<res.x)res=vec2(e,3.);}
  }
  return res;}
vec3 normale(vec3 p){vec2 e=vec2(.0012,-.0012);return normalize(e.xyy*carte(p+e.xyy).x+e.yyx*carte(p+e.yyx).x+e.yxy*carte(p+e.yxy).x+e.xxx*carte(p+e.xxx).x);}
vec2 marche(vec3 ro,vec3 rd,float tm,float tM){float t=tm;vec2 h;for(int i=0;i<72;i++){h=carte(ro+rd*t);if(h.x<.0009*t||t>tM)break;t+=h.x*.9;}return t>tM?vec2(-1.,0.):vec2(t,h.y);}
/* pierre : intersections exactes avec les facettes */
vec2 entree(vec3 o,vec3 d,out vec3 n){float a=-1e5,b=1e5;n=vec3(0.);
  for(int i=0;i<57;i++){vec4 p=uPl[i];float k=dot(p.xyz,d),e=p.w-dot(p.xyz,o);
    if(k<-1e-5){float t=e/k;if(t>a){a=t;n=p.xyz;}}else if(k>1e-5){b=min(b,e/k);}else if(e<0.)return vec2(-1.);}
  return a<b&&b>0.?vec2(a,b):vec2(-1.);}
float sortie(vec3 o,vec3 d,out vec3 n){float b=1e5;n=vec3(0.);
  for(int i=0;i<57;i++){vec4 p=uPl[i];float k=dot(p.xyz,d);if(k>1e-5){float t=(p.w-dot(p.xyz,o))/k;if(t<b){b=t;n=p.xyz;}}}
  return b;}
vec3 ton(vec3 c){return mix(c,1.-exp(-(c-.72)*1.15)*.28,step(.72,c));}
float fres(float c,float f0){return f0+(1.-f0)*pow(1.-clamp(c,0.,1.),5.);}
vec3 monde(vec3 d){return ry(d,yaw);}
vec3 vuPierre(vec3 d){ /* ce que la pierre voit : le studio, et le métal en dessous */
  vec3 w=monde(d);vec3 c=feux(w);float b=smoothstep(-.15,-.65,d.y);return mix(c,uMet*mix(.25,1.1,smoothstep(-.9,.2,sin(d.x*9.)*sin(d.z*9.))),b*.55);}
vec3 pierre(vec3 o,vec3 d,vec3 n){
  float f0=(uIor-1.)/(uIor+1.);f0*=f0;
  float F=fres(-dot(d,n),f0);
  vec3 c=feux(monde(reflect(d,n)))*F;vec3 tr=vec3(1.-F);
  vec3 r=refract(d,n,1./uIor);vec3 p=o;
  for(int i=0;i<6;i++){
    vec3 m;float t=sortie(p,r,m);p+=r*t;tr*=exp(-uAbs*t);
    vec3 disp=vec3(uIor*.978,uIor,uIor*1.022);
    vec3 a=refract(r,-m,disp.x),b=refract(r,-m,disp.y),e=refract(r,-m,disp.z);
    float ci=dot(r,m);float k=1.-uIor*uIor*(1.-ci*ci);float Fi=k<0.?1.:fres(sqrt(k),f0);
    vec3 s=vec3(0.);
    if(dot(a,a)>0.)s.r=vuPierre(a).r;if(dot(b,b)>0.)s.g=vuPierre(b).g;if(dot(e,e)>0.)s.b=vuPierre(e).b;
    c+=tr*s*(1.-Fi);tr*=Fi;r=reflect(r,-m);p+=r*1e-4;
    if(max(tr.r,max(tr.g,tr.b))<.02)break;}
  c+=tr*vuPierre(r)*.6;
  return c;}
vec3 metal(vec3 p,vec3 n,vec3 rd,float occ){
  vec3 r=reflect(rd,n);vec3 e=studio(monde(r));
  float f=pow(1.-max(0.,dot(n,-rd)),5.);
  return mix(uMet,vec3(1.),f)*e*occ;}
float ao(vec3 p,vec3 n){float s=0.,k=1.;for(int i=1;i<5;i++){float h=.035*float(i);s+=(h-carte(p+n*h).x)*k;k*=.65;}return clamp(1.-3.2*s,0.,1.);}
vec3 rendu(vec2 f){
  vec2 u=(f*2.-uR)/min(uR.x,uR.y);
  float el=uA.y;yaw=uA.x;
  float dist=6.6/uZoom;vec3 cible=vec3(0.,.22+.10*uGs,0.);
  vec3 ro=cible+vec3(0.,sin(el),cos(el))*dist;vec3 w=normalize(cible-ro),v=vec3(1.,0.,0.),h=cross(v,w);
  vec3 rd=normalize(v*u.x+h*u.y+w*3.35);
  vec3 O=ry(ro,-yaw),R=ry(rd,-yaw);
  vec3 fond=uFond;
  /* sol : ombre douce, reflet discret */
  float ys=-1.075;vec3 col=fond;float ts=(ys-ro.y)/rd.y;
  float vig=1.;
  if(ts>0.){vec3 s=ro+rd*ts;vec3 so=ry(s,-yaw);
    float l=length(s.xz);
    float om=exp(-dot(vec2(so.x*1.15,so.z*3.2),vec2(so.x*1.15,so.z*3.2))*.75);
    float contact=exp(-dot(so.xz*vec2(3.2,5.),so.xz*vec2(3.2,5.)));
    vec3 ombre=fond*mix(vec3(1.),vec3(.60,.53,.47),om*.55)*(1.-.45*contact);
    float fade=exp(-l*l*.10);
    col=mix(fond,ombre,fade);
    /* caustiques dorées au sol */
    float ca=pow(max(0.,1.-abs(length(so.xz*vec2(1.,2.4)-vec2(.25,.35))-1.25)*2.4),3.)+pow(max(0.,1.-abs(length(so.xz*vec2(1.2,2.1)+vec2(.35,-.5))-.8)*3.),4.);
    col+=uMet*ca*.10*fade;
    if(uGs>.01){vec2 g=so.xz*7.;vec2 i=floor(g);float e=step(.86,h2(i+floor(yaw*3.)))*smoothstep(.45,.0,length(fract(g)-.5));col+=mix(vec3(1.),exp(-uAbs),.8)*e*.16*exp(-l*l*.6);}
  }
  /* bague */
  float B=dot(O,R),C=dot(O,O)-4.4;float D=B*B-C;
  if(D>0.){
    float t0=max(0.,-B-sqrt(D)),t1=-B+sqrt(D);
    vec2 m=marche(O,R,t0,t1);
    vec3 gn;vec2 g=vec2(-1.);vec3 go=vec3(0.),gd=R;
    if(uGs>.01){go=(O-vec3(0.,hg(),0.))/uGs;g=entree(go,R,gn);g*=uGs;}
    bool pi=g.y>0.&&(m.x<0.||g.x<m.x);
    if(pi){
      vec3 e=go+R*(g.x/uGs);col=pierre(e,R,gn);
      if(m.x>0.){}
    }else if(m.x>0.){
      vec3 p=O+R*m.x,n=normale(p);float oc=ao(p,n);
      if(m.y>2.){vec3 q=normalize(floor(n*2.6+.5)+n*.35);vec3 r=reflect(R,q);col=feux(monde(r))*.55+feux(monde(refract(R,q,.6))) *.55;col*=mix(.6,1.,oc);}
      else{
        float r=length(p.xy);
        if(uTxtL>0.&&r<.985&&n.x*p.x+n.y*p.y<0.){
          float an=atan(p.x,-p.y);vec2 q=vec2(an/uTxtL*.5+.5,-p.z/.27+.5);
          if(q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.){float a=texture2D(uTxt,q).a;float b=texture2D(uTxt,q+vec2(.004,-.03)).a;oc*=1.-.72*a;col=vec3(0.);n=normalize(n+vec3(0.,0.,1.)*(a-b)*.9);}
        }
        col=metal(p,n,R,oc);
        vec3 rr=reflect(R,n);vec2 m2=marche(p+n*.01,rr,.02,2.);
        if(m2.x>0.){vec3 p2=p+n*.01+rr*m2.x;vec3 n2=normale(p2);float f=pow(1.-max(0.,dot(n,-R)),5.);col=mix(uMet,vec3(1.),f)*metal(p2,n2,rr,1.)*oc;}
        if(uGs>.01){vec3 gn2;vec2 g2=entree((p-vec3(0.,hg(),0.))/uGs,rr,gn2);if(g2.x>0.&&(m2.x<0.||g2.x*uGs<m2.x))col=uMet*mix(vec3(.9),exp(-uAbs*.8),.85)*feux(monde(reflect(rr,gn2)))*oc;}
      }
    }
    if(pi||m.x>0.)col=ton(max(col,0.)*uLum);
  }
  return col;}
vec4 image(vec2 f){
  vec3 c=vec3(0.);
#ifdef PHOTO
  for(int i=0;i<4;i++){vec2 o=vec2(mod(float(i),2.),floor(float(i)*.5))*.5-.25;c+=clamp(rendu(f+o),0.,4.);}c*=.25;
#else
  c=clamp(rendu(f),0.,4.);
#endif
  return vec4(c,1.);}

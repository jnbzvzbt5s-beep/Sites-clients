uniform vec3 uC; uniform vec2 uA; uniform float uF; uniform vec3 uAbs; uniform vec3 uVin; uniform vec3 uCap; uniform float uNiv; uniform vec3 uFond; uniform vec3 uHalo; uniform sampler2D uTxt; uniform float uBul;
float cap0(){return uF<.5?2.50:uF<1.5?1.98:2.42;}
float ray0(float y){
  float f=mix(.385,.132,pow(smoothstep(1.02,2.62,y),.86));
  float c=mix(.47,.150,pow(smoothstep(1.28,2.36,y),.92));
  float b=mix(.47,.140,pow(smoothstep(1.36,2.20,y),1.05));
  float r=uF<1.?mix(f,c,uF):mix(c,b,uF-1.);
  r+=.020*smoothstep(3.02,3.06,y)*smoothstep(3.17,3.13,y)+.006*smoothstep(cap0()-.01,cap0()+.01,y);
  r*=sqrt(max(0.,1.-pow(max(0.,.07-y)/.07,2.)))*.12+.88;
  r-=.03*smoothstep(3.17,3.22,y);
  return r;}
float bout(vec3 p){float d=(length(p.xz)-ray0(p.y))*.80;return max(d,max(-p.y,p.y-3.22));}
float marche(vec3 o,vec3 d,float t0,float t1){
  float t=t0;for(int i=0;i<70;i++){float h=bout(o+d*t);if(h<.0012*t*.4)return t;t+=h;if(t>t1)break;}return -1.;}
vec3 fond(vec2 u){
  vec3 c=uFond*(1.-.35*length(u*vec2(.7,1.)));
  c+=uHalo*exp(-dot(u*vec2(1.,.72),u*vec2(1.,.72))*1.15)*.62;
  for(int i=0;i<9;i++){float k=float(i);vec2 q=vec2(h1(k*3.7)*4.6-2.3,h1(k*9.1)*2.6-.9);float r=.10+.15*h1(k*5.3);float l=length(u-q);
    c+=uHalo*vec3(1.,.82,.62)*smoothstep(r,r*.82,l)*(.045+.05*h1(k*2.9))*(.75+.25*sin(uT*.5+k*2.))*(.75+.4*smoothstep(r*.5,r,l));}
  return c;}
/* deux boîtes à lumière, comme en photo de produit */
vec3 studio(vec3 r){
  float az=atan(r.x,-r.z);float v=smoothstep(-.42,-.16,r.y)*smoothstep(.98,.80,r.y);
  float g=smoothstep(.05,.0,abs(az+1.18)-.24)*v;float dd=smoothstep(.04,.0,abs(az-1.42)-.09)*v;
  float de=smoothstep(-.42,.98,r.y);g*=(.55+.75*de)*(1.-.35*smoothstep(-.24,.24,az+1.18));
  return vec3(1.,.93,.82)*(g*1.45+dd*(.45+.45*de))+uHalo*.10*(.5+.5*r.y);}
/* gouttes de fraîcheur sur le verre : position dans la goutte, présence, distance au bord */
vec4 gouttes(vec2 q,float s,float n){vec2 g=q*s;g.y+=.37*floor(g.x);vec2 id=floor(g);float a=h1(dot(id,vec2(12.989,78.233))+n),b=h1(dot(id,vec2(39.346,11.135))+n+1.7),k=h1(dot(id,vec2(73.156,52.235))+n+4.1);if(k>.66)return vec4(0.);
  float r=.07+.33*k*k*k*3.4;vec2 f=(fract(g)-.5-(vec2(a,b)-.5)*(1.-2.*r)*.96)/r;f.x*=1.+.10*sin(f.y*2.6+k*30.);float l=dot(f,f);return l<1.?vec4(f,1.,l):vec4(0.);}
vec3 perle(vec3 c,vec4 g,vec3 lu){float b=smoothstep(1.,.62,g.w);c=mix(c*.50,c*(1.10-.62*g.y)+lu*max(-g.y,0.)*.30,b);return c+vec3(1.,.95,.86)*smoothstep(.14,.03,length(g.xy-vec2(-.34,.42)))*.62;}
vec3 rendu(vec3 o,vec3 d,float t,vec2 u,mat2 R){
  vec3 p=o+d*t;float ro=length(p.xz)+1e-4;float e=.004;float dr=(ray0(p.y+e)-ray0(p.y-e))/(2.*e);
  vec3 n=normalize(vec3(p.x/ro,-dr,p.z/ro));if(p.y>3.2)n=vec3(0.,1.,0.);
  float cs=max(dot(n,-d),0.);float fr=.04+.96*pow(1.-cs,5.);vec3 rf=reflect(d,n);
  vec2 q=R*p.xz;float an=atan(q.x,-q.y);
  vec3 kl=normalize(vec3(-.72,.42,-.62));
  float c0=cap0();
  if(p.y>c0){
    /* la capsule, métal satiné */
    float pl=uF>.5&&uF<1.5?(vn(vec2(an*7.,p.y*9.))-.5):0.;vec3 m=normalize(n+vec3(pl*.5,pl*.25,0.));vec3 r2=reflect(d,m);
    vec3 c=uCap*(.16+.62*max(dot(m,kl),0.)+.12*max(dot(m,vec3(.8,.1,-.5)),0.));c+=uCap*studio(r2)*.95+vec3(1.,.95,.86)*studio(r2)*.14;
    c*=1.-.55*smoothstep(.018,.0,abs(p.y-3.02))-.35*smoothstep(.02,.0,abs(p.y-c0-.03));
    return c;}
  /* l'étiquette de papier */
  vec2 e2=uF<.5?vec2(.44,1.08):vec2(.40,1.12);float la=uF<.5?1.18:1.12;
  vec2 st=vec2(an/la*.5+.5,(p.y-e2.x)/(e2.y-e2.x));
  if(st.x>0.&&st.x<1.&&st.y>0.&&st.y<1.){
    vec4 x=texture2D(uTxt,st);
    if(x.a>.5){float f=.90+.07*vn(vec2(an*60.,p.y*90.))+.05*vn(vec2(an*190.,p.y*330.));vec3 c=x.rgb*f*(.20+.92*max(dot(n,kl),0.)+.20*max(dot(n,normalize(vec3(.9,.2,-.5))),0.));
      c+=studio(rf)*.045;return c;}
  }
  /* le verre et le vin */
  float ep=2.*ro*cs;bool plein=p.y<uNiv;
  vec2 uu=vec2(-u.x*1.5,u.y)+n.xy*vec2(.30,.12);vec3 bg=fond(uu);
  float bord=smoothstep(.0,.55,cs);
  vec3 tr=exp(-uAbs*(plein?ep*2.1+.18:.24)/max(.35,cs*.5+.5));
  vec3 lum=vec3(1.5,1.2,.9)*(.16+.95*pow(cs,1.6))*(.62+.5*smoothstep(-.5,.5,p.x));
  vec3 c=bg*tr*1.05+(plein?uVin*lum*tr*.85:vec3(.10,.09,.05)*tr);
  c*=mix(.22,1.,bord);
  if(plein&&uBul>.01){vec2 g=vec2(an*8.,p.y*9.-uT*(.5+.4*h1(floor(an*8.))));vec2 id=floor(g);vec2 f=fract(g)-.5-(vec2(h2(id),h2(id+3.))-.5)*.6;float s=.05+.09*h2(id+7.);
    c+=vec3(1.,.93,.75)*uBul*smoothstep(s,s*.4,length(f))*step(.55,h2(id+1.))*.5*cs;}
  float men=smoothstep(.022,.0,abs(p.y-uNiv));c+=uVin*men*.5;
  c+=studio(rf)*(.16+.84*fr)+vec3(1.,.9,.75)*fr*.10+uHalo*.34*smoothstep(.34,.10,cs)*smoothstep(.0,.10,cs);
  vec2 gq=vec2(an*.47,p.y);vec4 go=gouttes(gq,11.,3.);if(go.z<.5)go=gouttes(gq+3.7,24.,9.);if(go.z<.5)go=gouttes(gq+1.3,47.,21.);
  if(go.z>.5&&plein&&cs>.10)c=mix(c,perle(c,go,uVin+.1),smoothstep(.10,.32,cs)*smoothstep(uNiv,uNiv-.5,p.y+.25*vn(gq*5.)));
  c*=mix(.35,1.,smoothstep(.0,.14,p.y));c+=uVin*.35*smoothstep(.16,.03,p.y)*cs;
  return c;}
vec4 image(vec2 f){
  vec2 uv=f/uR;float as=uR.x/uR.y;vec2 u=(uv-uC.xy)*vec2(as,1.)/uC.z;
  float cp=cos(uA.y),sp=sin(uA.y);vec3 w=vec3(0.,-sp,cp),h=vec3(0.,cp,sp);
  vec3 o=vec3(0.,1.60,0.)-w*9.;vec3 d=normalize(w*5.+vec3(1.,0.,0.)*u.x+h*u.y);
  float ca=cos(uA.x),sa=sin(uA.x);mat2 R=mat2(ca,-sa,sa,ca);
  vec3 col=fond(u);
  /* la table cirée */
  float ts=d.y<-.001?-o.y/d.y:-1.;
  if(ts>0.){vec3 p=o+d*ts;float l=length(p.xz*vec2(1.,.8));
    float ve=fbm(vec2(p.x*1.4,p.z*9.)+3.);vec3 b=mix(vec3(.10,.045,.028),vec3(.22,.11,.06),ve)*(.45+1.1*exp(-l*l*.35));
    b+=uHalo*.16*exp(-pow(length(p.xz-vec2(.0,1.6)),2.)*.3);
    vec3 rr=vec3(d.x,-d.y,d.z);float tr=marche(p+vec3(0.,.002,0.),rr,.0,6.);vec3 re=tr>0.?rendu(p,rr,tr,u*vec2(1.,-1.),R):fond(vec2(u.x,-u.y*.5));
    float k=.10+.55*pow(1.-max(-d.y,0.),6.);b=mix(b,re,k*(tr>0.?smoothstep(1.7,.0,p.y+rr.y*tr)*.9+.1:.7));
    /* la lumière traverse le vin et se pose sur le bois */
    vec2 cq=p.xz-vec2(.95,-.55);cq=mat2(.86,.5,-.5,.86)*cq;b+=uVin*exp(-dot(cq*vec2(1.1,2.6),cq*vec2(1.1,2.6))*2.2)*(.42+.2*sin(p.x*22.+3.*vn(p.xz*5.)))*1.1;
    b*=mix(.18,1.,smoothstep(.36,.95,l));
    float hz=smoothstep(16.,3.,ts-6.);col=mix(col,b,hz);}
  float t=marche(o,d,6.5,12.);
  if(t>0.&&(ts<0.||t<ts))col=rendu(o,d,t,u,R);
  col=mix(col,1.-exp(-(col-.72)*1.5)*.28,step(.72,col));
  col+=(h2(f+fract(uT))-.5)*.012;
  return vec4(col,1.);}

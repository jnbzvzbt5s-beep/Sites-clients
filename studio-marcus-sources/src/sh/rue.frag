uniform float uZ; uniform vec2 uP; uniform float uHaut; uniform sampler2D uTxt; uniform vec3 uCo[8]; uniform float uOnde; uniform vec2 uOp; uniform float uLum; uniform float uPluie; uniform float uAllume; uniform float uDec;
const float W=3.3; const float PAS=5.2; /* une boutique tous les PAS mètres, un côté sur deux */
vec3 coul(float i){i=mod(i,8.);vec3 c=uCo[0];for(int k=1;k<8;k++)if(abs(float(k)-i)<.5)c=uCo[k];return c;}
vec3 nuitC(vec3 d){ /* ciel, brume, haut-fourneau au bout de la rue */
  float y=max(d.y,0.);vec3 c=mix(vec3(.235,.112,.086),vec3(.052,.032,.044),pow(clamp(y*2.1,0.,1.),.55));
  float n=fbm(vec2(d.x*2.4+uT*.012,d.y*4.));c+=vec3(.085,.040,.022)*n*(1.-y);
  if(d.z>0.){vec2 q=d.xy/d.z;q.x+=.02;float s=0.;
    s=max(s,step(abs(q.x-.055),.030)*step(q.y,.300)*step(0.,q.y));
    s=max(s,step(abs(q.x-.055),.044-.05*(q.y-.20))*step(q.y,.235)*step(.05,q.y));
    s=max(s,step(abs(q.x+.030),.012)*step(q.y,.36));s=max(s,step(abs(q.x+.060),.009)*step(q.y,.33));
    s=max(s,step(abs(q.x-.128),.020)*step(q.y,.20));s=max(s,step(abs(q.x-.172),.017)*step(q.y,.185));
    s=max(s,smoothstep(.006,.004,abs(q.y-.262+abs(q.x)*.55))*step(abs(q.x),.16));
    s=max(s,smoothstep(.0045,.003,abs(q.y-.12-.7*(q.x+.12)))*step(abs(q.x+.03),.09));
    c=mix(c,vec3(.070,.036,.028),s*.62);
    float e=.6+.4*sin(uT*1.6);c+=vec3(1.,.16,.06)*(smoothstep(.0065,.001,length(q-vec2(-.030,.366)))*1.6+.22*exp(-length(q-vec2(-.030,.366))*42.))*e;
    c+=vec3(1.,.50,.18)*.16*exp(-length(q-vec2(.05,.0))*4.6);}
  return c;}
/* façades : tout est dessiné sur deux plans */
vec3 facade(vec3 o,vec3 d,out float t){
  float s=d.x>0.?1.:-1.;t=(W*s-o.x)/d.x;if(abs(d.x)<1e-4||t<0.){t=1e3;return nuitC(d);}
  vec3 p=o+d*t;float zc=p.z+(s>0.?PAS*.5:0.);float id=floor(zc/PAS);float u=fract(zc/PAS)*PAS;float k=id*2.+(s>0.?1.:0.);
  float H=5.6+2.3*h1(id*3.1+s*7.);
  if(p.y>H||p.y<0.){t=1e3;return nuitC(d);}
  float gr=h1(id*5.3+s*2.);vec3 mu=mix(vec3(.52,.40,.31),vec3(.62,.36,.25),gr);mu=mix(mu,vec3(.46,.42,.34),step(.68,h1(id*1.7+s)));
  mu*=.72+.42*fbm(p.zy*vec2(2.2,2.8)+id);
  vec3 lum=vec3(.034,.022,.029)+vec3(.13,.066,.040)*exp(-p.y*.42);
  vec3 co=coul(k);vec3 c;
  /* corniches */
  float cor=smoothstep(.05,.02,abs(p.y-H+.10))+smoothstep(.045,.02,abs(p.y-3.72))*.8;
  float joint=smoothstep(.055,.0,min(u,PAS-u));
  c=mu*lum*(1.+cor*.9)*(1.-.75*joint);
  /* fenêtres des étages */
  if(p.y>3.95&&p.y<H-.35){float nx=3.;vec2 g=vec2(u/PAS*nx,(p.y-3.95)/1.42);vec2 w=floor(g),f=fract(g)-.5;f.y+=.06;f*=vec2(PAS/nx,1.42);
    float h=h2(w+vec2(k*3.7,k));float on=step(.60,h);
    if(uOnde>0.){float r=length(vec2(p.z-uOp.y,p.y-uOp.x));on=max(on,smoothstep(1.4,.0,abs(r-uOnde*11.))*smoothstep(2.2,.6,uOnde));}
    on*=smoothstep(.0,.25,uAllume*1.6-h2(w+k)*.9-.02*id);
    float cad=max(abs(f.x)-.36,abs(f.y)-.50);float arr=step(.5,gr)*smoothstep(.36,.30,abs(f.x));
    vec3 ch=mix(vec3(1.,.62,.27),vec3(1.,.78,.46),h2(w+k*2.+3.));
    float ri=smoothstep(.10,.30,abs(f.x))*.55+.10*sin(f.x*70.);float inte=(.62+.5*(f.y+.5))*(1.-ri*step(.5,h2(w+9.)));
    float me=step(.018,abs(f.x))*step(.018,abs(f.y-.14));
    if(cad<0.)c=mix(vec3(.030,.022,.022)+.05*nuitC(vec3(0.,.4,.9)),ch*inte*1.05,on)*mix(.30,1.,me);
    else if(cad<.055)c=mu*lum*1.9+ch*on*.10;
    c+=ch*on*.075*exp(-max(cad,0.)*4.5);
    /* volets */
    float vo=max(abs(abs(f.x)-.56)-.13,abs(f.y)-.50);if(vo<0.)c=mix(co,vec3(.35),.5)*lum*(1.1+.6*sin(f.y*62.))+ch*on*.03;
  }
  /* boutique au rez-de-chaussée */
  if(p.y<3.60){
    float a=smoothstep(.0,.3,uAllume*2.2-.10*abs(id)-.1);
    float ve=max(abs(u-PAS*.40)-1.42,abs(p.y-1.62)-1.05);float po=max(abs(u-PAS*.86)-.42,abs(p.y-1.38)-1.36);
    vec3 bo=mix(co*.55,vec3(.16,.10,.07),.55);c=bo*(lum*2.2+.05)*(.8+.3*vn(p.zy*vec2(5.,40.)));
    float mo=smoothstep(.02,.0,abs(fract(u*1.6)-.5)-.47);c*=1.-.35*mo;
    vec3 lu=mix(co,vec3(1.,.80,.52),.52);
    if(ve<0.){vec2 q=vec2(u-PAS*.40,p.y-1.62);float par=q.x+d.z/max(abs(d.x),.05)*.10*s;float f=.42+.62*exp(-dot(q-vec2(0.,.55),q-vec2(0.,.55))*.9);
      /* fond de boutique éclairé, lampes suspendues, objets en volume */
      vec3 fd=lu*f*(.80+.30*vn(vec2(par*1.7,q.y*2.6)+k));vec3 ob=vec3(0.);float ao=0.;
      for(int i=0;i<2;i++){float y=-.94+.76*float(i);float nb=3.1+1.3*float(i);float oi=floor(par*nb+float(i)*3.);float hx=h1(oi+k*4.+float(i)*9.),hy=h1(oi*2.3+k);float la=.17+.17*hx,ha=.15+.17*hy;vec2 e=vec2((fract(par*nb+float(i)*3.)-.5)/nb,q.y-y-ha);
        float r=.03+.10*step(.5,hx);vec2 z=abs(e)-vec2(la*.62,ha)+r;float dd=length(max(z,0.))+min(max(z.x,z.y),0.)-r;float m=smoothstep(.014,-.006,dd)*step(.12,h1(oi*1.3+k*2.));
        vec3 t=mix(co,mix(vec3(.95,.55,.25),vec3(.75,.80,.45),hy),.45)*(.30+.55*smoothstep(-la*.6,la*.4,e.x+.05)*(.55+.45*e.y/ha));t+=.55*lu*smoothstep(.025,.0,abs(e.x+la*.34))*smoothstep(ha,-ha*.2,abs(e.y));
        fd*=1.-.38*smoothstep(.16,.0,dd)*smoothstep(-.25,.05,e.y+ha);ob=mix(ob,t,m);ao=max(ao,m);float ta=smoothstep(.022,.006,abs(q.y-y+.025));ob=mix(ob,mix(vec3(.30,.17,.09),co,.2)*.9,ta);ao=max(ao,ta);}
      c=mix(fd,ob*(.75+.5*f),ao);
      for(int i=0;i<3;i++){vec2 e=vec2(par*.9-(-.86+.86*float(i)),q.y-.66);c=mix(c,vec3(.03),smoothstep(.012,.004,abs(e.x))*step(0.,e.y)*.8);float r=length(e*vec2(1.,1.25));c+=vec3(1.,.78,.48)*(smoothstep(.10,.075,r)*1.2+.20*exp(-r*4.2));}
      c*=.50+.50*smoothstep(1.42,1.24,abs(q.x));c=mix(c,bo*.6,step(abs(abs(q.x)-.47),.018));c*=a;c+=.028+.10*lu*smoothstep(.5,.0,abs(q.x*.5+q.y-.35))*.35*a;}
    else if(po<0.){vec2 q=vec2(u-PAS*.86,p.y-1.38);float vi=max(abs(q.x)-.28,abs(q.y-.24)-.82);c=vi<0.?lu*.85*a*(.6+.4*q.y):bo*(lum*3.+.03);}
    else if(ve<.09||po<.07)c=mix(vec3(.55,.40,.24),co,.35)*(.10+.55*a*exp(-max(min(ve,po),0.)*14.));
    /* bandeau lumineux et store */
    float ba=max(abs(u-PAS*.5)-2.35,abs(p.y-3.12)-.30);if(ba<0.){c=mix(co*.42,vec3(.05),.45)*(.35+.75*a);c+=co*.55*a*smoothstep(.30,.0,abs(p.y-2.84))*.6;}
    c+=lu*a*.13*exp(-max(ve,0.)*2.6);
  }
  /* halo de l'enseigne suspendue sur le mur */
  float zs=(id+.5)*PAS-(s>0.?PAS*.5:0.);vec2 e=vec2(p.z-zs,p.y-4.35);c+=co*(.62*exp(-dot(e,e)*1.1)+.13*exp(-dot(e,e)*.22))*uAllume;
  c=mix(c,nuitC(normalize(vec3(d.x*.2,max(d.y,.02),d.z))),1.-exp(-t*.040));
  return c;}
vec3 enseignes(vec3 o,vec3 d,float tm,vec3 c){ /* panneaux perpendiculaires, guirlandes, réverbères */
  float z0=floor(o.z/PAS*2.)*.5*PAS;
  for(int i=9;i>=0;i--){
    float n=floor(o.z/(PAS*.5))+1.+float(i);float s=mod(n,2.)<.5?-1.:1.; /* alternance gauche, droite */
    float id=floor(n*.5+.01);float zs=s<0.?(id+.5)*PAS:id*PAS;
    float k=s<0.?id*2.:id*2.+1.;
    float t=(zs-o.z)/d.z;if(t<.05)continue;vec3 p=o+d*t;float fo=exp(-t*.036);
    if(t<tm){
      vec3 co=coul(k);vec2 q=vec2((p.x-s*(W-1.02))/.92,(p.y-4.35)/.92);
      float ca=max(abs(q.x)-1.,abs(q.y)-.335);
      float a=smoothstep(.0,.2,uAllume*1.9-.09*float(i));float vac=.93+.07*sin(uT*31.+k*9.)*step(.4,h1(floor(uT*3.)+k));
      if(ca<.0){vec2 uv=vec2(q.x*.375+.5,(mod(k,8.)+.5+clamp(q.y/.67,-.5,.5))/8.);vec4 x=texture2D(uTxt,uv);
        vec3 f=vec3(.045,.032,.028)+co*.055*a;f+=co*x.r*1.15*a*vac;f=mix(f,mix(co,vec3(1.,.96,.88),.72)*1.35,x.g*a*vac);f=mix(f,co*.95*a+.03,smoothstep(-.035,-.018,ca));c=mix(c,f,fo);}
      c+=co*a*vac*fo*(.30*exp(-max(ca,0.)*4.2)+.075*exp(-max(ca,0.)*1.1));
      /* potence */
      float bra=max(abs(p.y-4.35-.42)-.016,-(p.x*s-(W-2.0)));if(bra<0.&&ca>0.)c=mix(c,vec3(.02),fo);
    }
    /* guirlande tendue d'un mur à l'autre */
    if(mod(n,2.)<.5&&t<tm+2.){float zg=t;vec2 q=p.xy;float y=5.15+.085*q.x*q.x+.06*sin(uT*.8+n);float ds=abs(q.y-y);if(abs(q.x)<W){c=mix(c,vec3(.015),smoothstep(.012,.003,ds)*fo*.8);
      float b=q.x*2.1;float ib=floor(b);vec2 e=vec2((fract(b)-.5)/2.1,q.y-(5.15+.085*pow((ib+.5)/2.1,2.)+.06*sin(uT*.8+n))+.07);float r=length(e);float al=.75+.25*sin(uT*1.3+ib*2.+n);al*=uAllume;
      vec3 cb=mix(vec3(1.,.62,.24),vec3(1.,.80,.48),h1(ib+n));c+=cb*al*fo*(smoothstep(.050,.028,r)*1.1+.050/(r*r*90.+.35)*.5);}}
    /* réverbère, un sur deux */
    if(mod(n,2.)>.5){float sx=mod(id,2.)<.5?1.:-1.;vec2 q=vec2(p.x-sx*(W-.62),p.y);if(t<tm+1.&&false)c=c;
      float ma=max(abs(q.x)-.035-.05*smoothstep(.5,.0,q.y),q.y-3.25);if(ma<0.&&q.y>0.)c=mix(c,vec3(.018,.014,.013),fo);
      vec2 l=q-vec2(0.,3.48);float la=max(abs(l.x)-.13-.05*l.y,abs(l.y)-.22);float r=length(l);if(la<0.)c=mix(c,vec3(1.7,1.12,.52),fo*uAllume);
      c+=vec3(1.,.60,.24)*uAllume*fo*(.17*exp(-r*1.7)+.055*exp(-r*.55));}
  }
  return c;}
vec3 monde(vec3 o,vec3 d){float t;vec3 c=facade(o,d,t);return enseignes(o,d,t,c);}
float pave(vec2 p,out float j){ /* pavés en arcs */
  vec2 q=vec2(p.x,p.y+.32*sin(p.x*1.9));vec2 g=q*vec2(4.6,4.6);g.x+=.5*mod(floor(g.y),2.);vec2 f=fract(g)-.5;float r=length(max(abs(f)-.27,0.));j=smoothstep(.20,.12,r);return h2(floor(g))*.5+.5*vn(p*9.);}
vec4 image(vec2 f){
  vec2 u=(f*2.-uR)/uR.y;float as=uR.x/uR.y;vec2 u0=u;u.x-=uDec;
  vec3 o=vec3(.30*sin(uZ*.10)+uP.x*.35,1.72+uP.y*.12+.018*sin(uZ*5.),uZ);
  float ya=-.02+uP.x*.10;vec3 d=normalize(vec3(u.x,u.y+uHaut,as<.8?1.65:1.42));d.xz=mat2(cos(ya),sin(ya),-sin(ya),cos(ya))*d.xz;
  vec3 c;float ts=d.y<-1e-4?-o.y/d.y:1e5;float tf;
  float sx=d.x>0.?1.:-1.;float tw=abs(d.x)<1e-4?9e3:min(9e3,(W*sx-o.x)/d.x);
  if(ts<tw){
    vec3 p=o+d*ts;float j;float h=pave(p.xz,j);
    float tr=smoothstep(2.35,2.45,abs(p.x));vec2 dl=fract(p.xz*vec2(1.3,1.1));float jd=smoothstep(.0,.03,min(min(dl.x,1.-dl.x),min(dl.y,1.-dl.y)));
    float fl=smoothstep(.50,.66,fbm(p.xz*vec2(.75,.55)+3.))*(1.-tr);
    /* ronds dans l'eau */
    vec2 ri=vec2(0.);if(uPluie>.01){for(int i=0;i<2;i++){vec2 g=p.xz*(2.6+1.7*float(i))+float(i)*7.;vec2 id=floor(g);float ph=fract(uT*(.9+.3*float(i))+h2(id));vec2 e=fract(g)-.5-(vec2(h2(id+floor(uT*.9)),h2(id+3.))-.5)*.4;float r=length(e);ri+=e/(r+.01)*sin((r-ph*.45)*62.)*smoothstep(.10,.0,abs(r-ph*.45))*(1.-ph)*.13*uPluie;}}
    float loin=smoothstep(0.,16.,ts);
    vec3 n=vec3((vn(p.xz*11.)-.5)*.16+(h-.5)*.10,1.,(vn(p.zx*11.+4.)-.5)*.16);n.xz*=mix(1.-tr*.55,.10,fl)*(1.-.72*loin);n.xz+=ri*mix(.35,1.,fl);n.xz+=vec2(0.,.05*sin(p.z*38.))*(1.-fl)*(1.-loin)*(1.-tr);n=normalize(n);
    vec3 r=reflect(d,n);r.y=abs(r.y);vec3 m=monde(p+vec3(0.,.02,0.),r);
    /* second échantillon : les reflets s'étirent sur les pavés */
    vec3 r2=normalize(r+vec3(0.,.17+.12*h,0.));vec3 m2=monde(p+vec3(0.,.02,0.),r2);m=mix(m*.62+m2*.38,m,fl);
    float fr=.10+.90*pow(1.-max(0.,-d.y),4.2);float hu=mix(mix(.42,.30,tr),1.,fl)*mix(.60,1.,j);
    vec3 al=mix(vec3(.080,.058,.046),vec3(.105,.082,.066),h)*mix(.40,1.,mix(j,jd,tr));
    /* lumière des vitrines sur le sol */
    vec3 L=vec3(.045,.028,.020);for(int i=0;i<5;i++){float nn=floor(p.z/(PAS*.5))-1.+float(i);float s=mod(nn,2.)<.5?-1.:1.;float id=floor(nn*.5+.01);float zs=(s<0.?(id+.5)*PAS:id*PAS)-.35;vec2 e=vec2(p.x-s*W,(p.z-zs)*.8);L+=mix(coul(s<0.?id*2.:id*2.+1.),vec3(1.,.78,.5),.40)*1.7*exp(-dot(e,e)*.42)*uAllume;}
    c=al*(L+.05)*2.1+m*fr*hu*2.05*(.60+.55*fl+.22);c=mix(c,nuitC(vec3(0.,.03,1.))*.9,1.-exp(-ts*.030));
  }else c=monde(o,d);
  /* pluie */
  if(uPluie>.01){for(int i=0;i<3;i++){float k=float(i);vec2 q=u*vec2(9.+7.*k,1.15+.4*k);q.x+=q.y*.32+k*3.;q.y+=uT*(3.2-.5*k);vec2 id=floor(q);vec2 e=fract(q);float h=h2(id);float x=smoothstep(.055,.0,abs(e.x-.2-.6*h2(id+3.)))*smoothstep(.0,.35,e.y)*smoothstep(1.,.75,e.y)*step(.62,h);c+=vec3(1.,.82,.62)*x*uPluie*(.050-.010*k);}}
  c*=uLum;c*=1.-.28*pow(length(u0*vec2(.62/max(as,.8),.72)),2.4);
  c=mix(c,1.-exp(-(c-.7)*1.3)*.30,step(.7,c));
  return vec4(c,1.);}

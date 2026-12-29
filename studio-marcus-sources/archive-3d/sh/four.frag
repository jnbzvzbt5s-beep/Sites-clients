uniform vec3 uC; uniform float uFeu; uniform vec3 uFond;
/* four à bois : arc de briques, voûte en perspective, bûches, flammes et étincelles */
float arche(vec2 p,float r,float h){vec2 q=vec2(p.x,p.y-h);return p.y>h?length(q)-r:max(abs(p.x)-r,-p.y);}
/* g : place dans l'appareillage, e : taille d'une brique, p : grain, v : vers le feu (sens de l'arête éclairée) */
vec3 brique(vec2 g,vec2 e,vec2 p,float v){
  vec2 id=floor(g),f=fract(g);float bo=vn(p*34.)-.5,q=h2(id+7.);
  vec2 a=min(f,1.-f)*e;float c=.012,j=a.x<c&&a.y<c?c-length(c-a):min(a.x,a.y);j+=bo*.004;
  float m=smoothstep(.0052,.0072,j),bi=1.-smoothstep(.007,.017,j);
  float n=fbm(p*8.+id*3.1),gr=vn(p*150.),tr=smoothstep(.63,.70,fbm(p*74.+id*5.));
  vec3 b=mix(vec3(.27,.105,.062),vec3(.62,.285,.165),clamp(q*.75+n*.45-.12,0.,1.))*(.70+.42*n+.22*gr);
  b=mix(b,vec3(.095,.05,.036),smoothstep(.56,.74,fbm(p*4.3+id+11.))*.55);b*=1.-.38*tr;
  float s=a.y<a.x?(f.y<.5?1.:-1.)*v:(f.x<.5?.35:-.35);b*=1.+bi*s*.95;
  vec3 o=vec3(.185,.125,.092)*(.55+.65*vn(p*120.)+.2*n)*(.45+.55*smoothstep(.0052,-.004,j)+.25*bo);
  return mix(o,b,m);}
vec3 arc(vec2 p){
  float r=length(p-vec2(0.,.30)),x=p.y>.30?r:abs(p.x),i=floor((x-.64)/.19),k=8.4+i*2.4,u=p.y>.30?atan(p.x,p.y-.30)*k:sign(p.x)*(1.5708*k+(.30-p.y)*k/(.735+i*.19));
  return brique(vec2(u+i*.5,(x-.64)/.19),vec2((.735+i*.19)/k,.19),p,1.);}
/* une langue de feu : au-dessus de zéro, on est dans la flamme */
float langue(vec2 p,float g,out float fi){
  float t=uT*1.05+g*2.7,y=max(p.y,0.);p.x+=(vn(vec2(g*9.3+y*2.1,y*1.7-t*1.9))-.5)*.62*y+.05*sin(t*2.3+y*7.)*y;
  vec2 q=vec2(p.x*3.1+g*5.,p.y*1.45-t*1.5);q+=.42*vec2(fbm(q*1.2+vec2(t*.2,3.)),fbm(q*1.2+vec2(7.,-t*.3)));
  float n=fbm(q*1.55),w=.42*pow(clamp(1.02-y,0.,1.),.85)*(.55+.45*smoothstep(0.,.16,y+.05));
  fi=1.-abs(2.*fbm(q*vec2(3.4,1.5)+9.)-1.);return 1.-abs(p.x)/max(w,.02)-y*(.55+.75*y)+(n-.52)*1.9*(.35+.62*y);}
vec4 image(vec2 f){
  vec2 u=((f/uR)-uC.xy)*vec2(uR.x/uR.y,1.)/uC.z;
  vec3 col=uFond,feu=vec3(1.7,.74,.30);float bat=.90+.035*sin(uT*3.1)*sin(uT*2.3)+.04*vn(vec2(uT*2.6,1.)),L=uFeu*bat;
  float d=arche(u,.62,.30),D=arche(u,1.04,.30);
  if(u.y>-.42&&D<0.&&d>0.){
    vec3 b=arc(u);float l=exp(-d*3.6);b*=.20+feu*1.12*l*L+.26*smoothstep(-.2,1.3,u.y);
    /* chant de la première rangée, léché par le feu */
    b+=vec3(1.,.44,.13)*L*(exp(-d*34.)*.62+exp(-d*9.)*.10);b*=.55+.45*smoothstep(0.,-.030,D);col=b;}
  if(d<0.){
    /* chaque point remonte la voûte jusqu'à la paroi, la sole ou le fond */
    vec2 c=vec2(0.,.235),v=u-c,o=vec2(0.,c.y-.30);float vv=max(dot(v,v),1e-5),b0=dot(v,o),t=(-b0+sqrt(b0*b0+vv*(.3844-dot(o,o))))/vv,tw=.62/max(abs(v.x),1e-4);
    bool mur=v.y*t+c.y<.30;if(mur)t=tw;float ts=v.y<-1e-4?-c.y/v.y:99.,F=2.25;
    vec3 P,m;vec3 fe=vec3(.02*sin(uT*2.),.17,1.05);
    if(ts<min(t,F)){P=vec3(v.x*ts,0.,(ts-1.)*1.5);vec2 s=P.xz*vec2(4.2,4.2);m=brique(s+vec2(.5*floor(s.y),0.),vec2(.238),P.xz,.2)*.72;m=mix(m,vec3(.16,.13,.115)*(.5+vn(P.xz*70.)),smoothstep(.45,.75,fbm(P.xz*5.))*.8);}
    else if(t<F){vec2 p=v*t+c;float ar=p.y>.30?atan(p.x,p.y-.30)*.62:sign(p.x)*(.974+.30-p.y),z=(t-1.)*1.5,r=floor(z/.155);P=vec3(p,z);m=brique(vec2(ar/.150+.5*r,z/.155),vec2(.150,.155),vec2(ar,z),-.6);}
    else{vec2 p=v*F+c;P=vec3(p,(F-1.)*1.5);float r=floor(p.y/.125);m=brique(vec2(p.x/.25+.5*r,p.y/.125),vec2(.25,.125),p,1.)*.8;}
    vec3 q=P-fe;float l=1./(.16+dot(q,q)*1.35);
    float su=smoothstep(.35,1.0,P.y)*.62+.2*smoothstep(.1,.9,fbm(P.xy*3.+P.z));m*=1.-su*.62;
    col=m*(.16+feu*l*1.55*L);col*=.72+.28*smoothstep(0.,-.05,d);
    /* lit de braises */
    float by=.075+.028*fbm(vec2(u.x*7.,2.))-u.x*u.x*.16;if(u.y<by&&u.y>.012){vec2 s=vec2(u.x*15.,u.y*27.);vec2 i=floor(s),k=fract(s)-.5;float h=h2(i),x=length(k+.24*vec2(h-.5,h2(i+3.)-.5));float ch=fbm(s*2.2+i*3.+vec2(0.,uT*.12));
      vec3 br=mix(vec3(.07,.025,.016),vec3(1.7,.52,.09),smoothstep(.34,.70,ch*.8+.35*h*(.8+.3*sin(uT*1.7+h*30.)))*uFeu);br*=.45+.75*smoothstep(.62,.22,x);col=mix(col,br,smoothstep(by,by-.010,u.y)*smoothstep(.55,.48,abs(u.x)));}
    /* deux plans de flammes, les bûches, puis deux autres plans */
    float gl=0.;
    for(int i=0;i<4;i++){
      float k=float(i),h=mix(.56,.86,h1(k+2.4))*(.60+.40*uFeu),fi;vec2 q=(u-vec2(-.27+.18*k+.02*sin(uT*.9+k),.035))/h;q.x*=1.+.35*mod(k,2.);
        if(q.y>-.06&&q.y<1.05){float x=langue(q,k*3.1,fi),m=smoothstep(0.,.055,x)*smoothstep(-.06,.02,q.y),T=x*1.05+fi*.34-q.y*.18;
          vec3 c=mix(vec3(.86,.12,.012),vec3(1.15,.36,.04),smoothstep(.02,.22,T));c=mix(c,vec3(1.35,.70,.12),smoothstep(.20,.50,T));c=mix(c,vec3(1.55,1.0,.56),smoothstep(.50,1.0,T)*(1.-.45*q.y));c*=.80+.42*smoothstep(.50,.95,fi);
          m*=.62+.38*smoothstep(.02,.30,x);col=mix(col,c,m*uFeu*smoothstep(0.,-.03,d));gl=max(gl,m);}
      if(i==1)for(int j=0;j<4;j++){float k=float(j),an=mix(.30,-.36,mod(k,2.));vec2 q=u-vec2(-.33+.215*k,.066+.045*mod(k,2.));q=mat2(cos(an),-sin(an),sin(an),cos(an))*q;
      float b=length(max(abs(q)-vec2(.175,.022),0.))-.022+.006*(vn(q*vec2(24.,60.)+k*7.)-.5),y=q.y/.044,e=fbm(q*vec2(14.,52.)+k*5.),fe2=smoothstep(.50,.60,e)*smoothstep(1.,.2,abs(y+.15));
      vec3 lo=mix(vec3(.085,.045,.030),vec3(.20,.105,.062),e)*(.35+.75*sqrt(max(0.,1.-y*y)))*(1.+feu*.7*L*smoothstep(-.2,1.,y));lo=mix(lo,vec3(1.9,.56,.10)*(.7+.4*sin(uT*2.+k*2.+q.x*20.)),fe2*uFeu*.9);
      float bo=length((q-vec2(.186*(mod(k,2.)*2.-1.),0.))*vec2(1.9,1.));if(bo<.036)lo=mix(vec3(.34,.19,.105),vec3(.15,.075,.045),.5+.5*sin(bo*620.))*(.4+feu*.45*L);
      col=mix(col,lo,smoothstep(.0025,-.0015,b));}
    }
    col+=vec3(1.,.40,.09)*L*exp(-dot(u-vec2(0.,.18),u-vec2(0.,.18))*5.)*.20*(1.-gl*.7);
  }
  /* étincelles : un point vif et sa traînée */
  for(int i=0;i<16;i++){float k=float(i),s=uT*(.15+.12*h1(k*2.))+h1(k*5.),t=fract(s),w=t*9.+k;vec2 b=vec2((h1(k*7.+floor(s))-.5)*.86+.10*sin(w)*t,.06+t*1.5),q=u-b;q.x-=q.y*.10*cos(w);float r=.0062*(1.-.5*t);
    col+=vec3(1.5,.72,.22)*(smoothstep(r,r*.25,length(q*vec2(1.,q.y<0.?.28:1.))))*(1.-t)*uFeu*1.7;}
  col+=vec3(1.,.40,.10)*L*.14*exp(-dot(u-vec2(0.,.2),u-vec2(0.,.2))*.85)*step(0.,D);
  col=mix(uFond+vec3(1.,.40,.10)*L*.12*exp(-u.x*u.x*1.4)*exp((u.y+.1)*3.5),col,smoothstep(-.3,0.,u.y));
  /* tablette de pierre devant la bouche */
  float ty=.004-u.y,tx=abs(u.x)-1.13-ty*.25*step(ty,.075);
  if(ty>0.&&ty<.19&&tx<0.){float n=fbm(u*vec2(7.,22.))*.55+fbm(u*46.)*.45,gr=vn(u*210.),l=exp(-u.x*u.x*1.9)*L;
    vec3 p=mix(vec3(.15,.11,.088),vec3(.38,.285,.22),n)*(.8+.35*gr);p*=1.-.32*smoothstep(.62,.70,fbm(u*70.));
    p*=ty<.075?.50+vec3(2.3,1.02,.40)*l*(1.-ty*5.):.24+vec3(.75,.30,.11)*l*exp(-(ty-.075)*7.);
    p+=vec3(1.,.55,.24)*l*.55*exp(-abs(ty-.075)*420.);
    p*=smoothstep(.0035,.0065,abs(abs(u.x)-.38)+.0008*gr)*.62+.38;
    col=mix(col,p,smoothstep(0.,-.004,tx)*smoothstep(.19,.186,ty));}
  col=mix(col,1.-exp(-(col-.75)*4.)*.25,step(.75,col));
  return vec4(col,1.);}

uniform vec3 uC; uniform float uFeu; uniform vec3 uFond;
/* four à bois : voûte de briques, braises, flammes et étincelles */
float arche(vec2 p,float r,float h){vec2 q=vec2(p.x,p.y-h);return p.y>h?length(q)-r:max(abs(p.x)-r,-p.y);}
vec3 brique(vec2 p,float L){
  float r=length(p-vec2(0.,.30)),an=atan(p.x,p.y-.30);vec2 g;float k;
  if(p.y>.30&&r<1.02){k=1.;float i=floor((r-.64)/.19);g=vec2(an*(8.4+i*2.4)+i*.5,(r-.64)/.19);}
  else if(p.y<=.30&&abs(p.x)<1.02){float i=floor((abs(p.x)-.64)/.19);g=vec2(sign(p.x)*(1.5708*(8.4+i*2.4)+(.30-p.y)*11.)+i*.5,(abs(p.x)-.64)/.19);}
  else{g=vec2(p.x*3.4+.5*floor(p.y*8.5),p.y*8.5);}
  vec2 id=floor(g),f=fract(g);float j=min(min(f.x,1.-f.x)*.55,min(f.y,1.-f.y)*.5);float b=smoothstep(.02,.075,j);
  float n=fbm(p*9.+id);vec3 c=mix(vec3(.30,.13,.085),vec3(.56,.27,.17),h2(id))*(.62+.7*n);c=mix(vec3(.11,.075,.06),c,b);
  float relief=smoothstep(.02,.11,j)+n*.5;
  return c*(.55+.55*relief);}
float flamme(vec2 p,float g){float t=uT*1.25;p.x+=.05*sin(p.y*6.+t*2.+g)*p.y;vec2 q=vec2(p.x*3.4+g*7.,p.y*1.9-t*1.55);float n=fbm(q+.55*vec2(fbm(q*1.3+t*.4),fbm(q*1.3+4.-t*.5)));float w=mix(.52,.10,smoothstep(0.,.86,p.y));float e=1.-smoothstep(w*.35,w,abs(p.x));return n*1.25*e+ (.30-p.y*.95)*e;}
vec4 image(vec2 f){
  vec2 u=((f/uR)-uC.xy)*vec2(uR.x/uR.y,1.)/uC.z;
  vec3 col=uFond;float bat=.86+.10*sin(uT*9.)*sin(uT*5.3)+.06*sin(uT*23.);
  float d=arche(u,.62,.30),D=arche(u,1.04,.30);
  /* façade */
  if(u.y>-.42&&D<.0&&d>0.){vec3 b=brique(u,1.);float l=exp(-d*4.2);b*=.30+vec3(1.7,.80,.34)*l*uFeu*bat+.22*smoothstep(-.4,1.4,u.y);col=b;}
  /* arrête de l'arche */
  col+=vec3(1.,.48,.15)*uFeu*bat*exp(-abs(d)*26.)*step(0.,d)*.55*step(-.42,u.y);
  if(d<0.){
    /* intérieur : voûte qui s'enfonce */
    float z=1./(.52+max(-d,0.)*1.15);vec2 q=vec2(u.x,u.y)*z;vec3 v=brique(q*1.15,1.)*.55;float pr=smoothstep(0.,.52,-d);
    col=mix(v*vec3(1.5,.75,.38)*(.35+1.1*uFeu*bat),vec3(.10,.028,.012),pr);
    /* sole et braises */
    if(u.y<.10){float k=(.10-u.y);vec2 s=vec2(u.x/(k+.28)*.5,1./(k+.18));float n=fbm(s*vec2(5.,2.2));vec3 so=mix(vec3(.20,.10,.065),vec3(.42,.22,.13),n);so*=.25+vec3(1.4,.62,.24)*uFeu*bat*exp(-k*2.2);col=mix(col,so,smoothstep(0.,.05,k));}
    /* bûches */
    for(int i=0;i<4;i++){float k=float(i);vec2 a=vec2(-.34+.21*k,.05+.05*mod(k,2.));float an=mix(.34,-.38,mod(k,2.));vec2 q=u-a;q=mat2(cos(an),-sin(an),sin(an),cos(an))*q;float b=length(max(abs(q)-vec2(.18,.018),0.))-.030;
      float br=fbm(q*vec2(16.,34.)+k*5.+vec2(0.,uT*.15));vec3 lo=mix(vec3(.055,.026,.018),vec3(1.7,.46,.08),smoothstep(.46,.72,br)*uFeu*(.75+.4*sin(uT*2.+k*2.)));col=mix(col,lo,smoothstep(.006,-.004,b));}
    /* flammes : trois plans */
    float a=0.;vec3 fc=vec3(0.);
    for(int i=0;i<3;i++){float k=float(i);vec2 q=(u-vec2(-.20+.20*k+.02*sin(uT+k),.02))/(mix(.78,1.02,h1(k+2.))*(.62+.38*uFeu));if(q.y>-.12){float x=flamme(q,k*3.1);float m=smoothstep(.40,.62,x);vec3 c=mix(vec3(.95,.16,.02),vec3(1.,.55,.10),smoothstep(.46,.78,x));c=mix(c,vec3(1.,.90,.55),smoothstep(.80,1.12,x));fc=mix(fc,c*1.25,m*(1.-.25*k*.3));a=max(a,m);}}
    col=mix(col,fc,a*uFeu*smoothstep(0.,-.03,d));
    col+=vec3(1.,.42,.10)*uFeu*bat*exp(-dot(u-vec2(0.,.16),u-vec2(0.,.16))*4.)*.42;
  }
  /* étincelles */
  for(int i=0;i<14;i++){float k=float(i);float t=fract(uT*(.16+.12*h1(k*2.))+h1(k*5.));vec2 b=vec2((h1(k*7.+floor(uT*(.16+.12*h1(k*2.))+h1(k*5.)))-.5)*.9+.12*sin(t*9.+k),.05+t*1.55);float e=length((u-b)*vec2(1.,.75));col+=vec3(1.,.55,.18)*smoothstep(.011,.001,e)*(1.-t)*uFeu*2.;}
  /* halo sur la page */
  col+=vec3(1.,.40,.10)*uFeu*bat*.16*exp(-dot(u-vec2(0.,.2),u-vec2(0.,.2))*.85)*step(0.,d);
  col=mix(uFond+vec3(1.,.40,.10)*uFeu*bat*.12*exp(-u.x*u.x*1.4)*exp((u.y+.1)*3.5),col,smoothstep(-.3,0.,u.y));
  /* tablette de pierre devant la bouche */
  float ty=.004-u.y,tx=abs(u.x)-1.13-ty*.25*step(ty,.075);
  if(ty>0.&&ty<.19&&tx<0.){float n=fbm(u*vec2(7.,26.))*.6+fbm(u*31.)*.4,l=exp(-u.x*u.x*1.9)*uFeu*bat;
    vec3 p=mix(vec3(.17,.125,.10),vec3(.36,.27,.21),n);
    p*=ty<.075?.55+vec3(2.3,1.02,.40)*l*(1.-ty*5.):.26+vec3(.75,.30,.11)*l*exp(-(ty-.075)*7.);
    p+=vec3(1.,.55,.24)*l*.5*exp(-abs(ty-.075)*210.);
    p*=smoothstep(.014,.022,abs(abs(u.x)-.38)+.006)*.35+.65;
    col=mix(col,p,smoothstep(0.,-.008,tx)*smoothstep(.19,.182,ty));}
  col=mix(col,1.-exp(-(col-.75)*1.5)*.25,step(.75,col));
  return vec4(col,1.);}

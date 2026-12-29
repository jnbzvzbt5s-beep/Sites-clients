uniform float uT; uniform float uH; uniform float uNeige;
/* oiseaux et flocons, redessinés à chaque image à la définition de l'écran */
float seg(vec2 p,vec2 a,vec2 b,float ra,float rb){vec2 q=p-a,e=b-a;float h=clamp(dot(q,e)/dot(e,e),0.,1.);return length(q-e*h)-mix(ra,rb,h);}
vec3 voile(vec2 f,vec2 n,vec3 c){
  vec2 u=(f*2.-n)/n.y;float as=n.x/n.y,nuit=smoothstep(2.15,3.,uH),px=2.4/n.y;
  if(nuit<.5){for(int i=0;i<7;i++){float k=float(i),ta=.030-.0022*k;
    vec2 b=vec2(mod(uT*.045+.092*abs(k-2.)+.03*sin(k*4.)+1.55*as,2.8*as)-1.4*as,.56+.052*(k-2.)*sign(k-2.)*.7+.012*sin(uT*.7+k*1.3));
    vec2 e=u-b;if(abs(e.x)>ta*2.||abs(e.y)>ta*2.)continue;
    float ba=sin(uT*(5.2+.3*k)+k*1.7),pl=smoothstep(-.3,.6,sin(uT*.55+k*.4));ba=mix(ba,.25,pl*.8);
    float d=1e3;for(int j=0;j<2;j++){float s=j==0?-1.:1.;vec2 q=vec2(e.x*s,e.y);vec2 co=ta*vec2(.52,.10+.34*ba),bo=ta*vec2(1.12,.02+.55*ba-.10);
      d=min(d,seg(q,vec2(0.),co,ta*.105,ta*.080));d=min(d,seg(q,co,bo,ta*.080,ta*.012));}
    d=min(d,seg(e,ta*vec2(-.30,-.03),ta*vec2(.30,.04),ta*.045,ta*.085));
    c=mix(c,c*.22,smoothstep(px*.6,-px*.6,d)*(1.-nuit*2.));}}
  if(uNeige>.05){for(int i=0;i<4;i++){float k=float(i);vec2 g=u*(3.+k*2.6)+vec2(sin(uT*.4+k*2.+u.y*2.)*.35,uT*(.55+.16*k));vec2 id=floor(g);float e=length(fract(g)-.5-(vec2(h2(id),h2(id+5.))-.5)*.7);c=mix(c,vec3(1.,.98,.95)*(1.-.6*nuit),smoothstep(.075-.008*k,.018,e)*uNeige*(.85-.12*k)*step(.45,h2(id+2.)));}}
  return c;}

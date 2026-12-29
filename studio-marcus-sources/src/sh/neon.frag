uniform sampler2D uTxt; uniform vec3 uCo; uniform float uOn; uniform vec2 uP; uniform float uFlou; uniform float uMur; uniform float uAmb; uniform vec2 uBoite;
/* uTxt : r = distance au trait (1 au centre, 0 loin), g = lueur large, b = trait du tube */
vec2 cadre(vec2 f){vec2 u=(f/uR-.5)*vec2(uR.x/uR.y,1.);return u;}
vec4 lire(vec2 u){vec2 q=u/uBoite+.5;if(q.x<0.||q.x>1.||q.y<0.||q.y>1.)return vec4(0.);return texture2D(uTxt,q);}
float mur(vec2 p,out float jo,out float h){
  vec2 g=p*vec2(7.2,19.);g.x+=.5*mod(floor(g.y),2.);vec2 id=floor(g),f=fract(g);h=h2(id);
  float n=fbm(p*vec2(34.,40.));vec2 e=min(f,1.-f)/vec2(7.2,19.);float d=min(e.x,e.y)+(n-.5)*.0032;jo=smoothstep(.0022,.0068,d);
  float grain=fbm(p*vec2(80.,95.)+h*9.)*.5+vn(p*210.)*.18;float trou=smoothstep(.70,.80,vn(p*46.+h*20.))*.35;
  return jo*(.0085+.0050*(h-.5)+.0055*grain-.004*trou)+(1.-jo)*.0016*vn(p*160.);}
vec4 image(vec2 f){
  vec2 u=cadre(f);u*=1.;vec2 pa=uP*.010;
  float jo,h,j2,h_2;vec2 p=u+pa*.5;float a=mur(p,jo,h);float e=.0011;float ax=mur(p+vec2(e,0.),j2,h_2),ay=mur(p+vec2(0.,e),j2,h_2);
  vec3 n=normalize(vec3((a-ax)/e,(a-ay)/e,.62));
  vec3 al=mix(vec3(.30,.125,.085),vec3(.46,.215,.15),h);al=mix(al,vec3(.22,.12,.10),step(.86,fract(h*7.3))*.7);al*=.72+.55*fbm(p*vec2(40.,52.)+h*7.);al=mix(vec3(.21,.185,.165)*(.8+.3*vn(p*130.)),al,jo);
  al=mix(al,vec3(.24,.225,.215)*(.75+.4*fbm(p*30.)),uMur);
  /* pénombre chaude qui tombe d'en haut */
  vec3 L0=normalize(vec3(-.35,.75,.55));float sp=exp(-dot(u*vec2(.72,1.)-vec2(-.10,.34),u*vec2(.72,1.)-vec2(-.10,.34))*1.6);
  vec3 c=al*(vec3(1.,.80,.60)*max(0.,dot(n,L0))*sp*.62*uAmb+vec3(.105,.082,.078)*(.6+.4*uAmb));
  float vac=uOn*(.965+.035*sin(uT*61.)*sin(uT*13.));
  /* lumière du néon : la lueur floue sert de source, son gradient donne la direction */
  float s=.016;vec4 t0=lire(u);float g0=t0.g,gx=lire(u+vec2(s,0.)).g-lire(u-vec2(s,0.)).g,gy=lire(u+vec2(0.,s)).g-lire(u-vec2(0.,s)).g;
  vec3 ln=normalize(vec3(gx*3.4,gy*3.4,.30+g0*.55));float nl=max(0.,dot(n,ln));
  vec3 co=uCo;vec3 cl=mix(co,vec3(dot(co,vec3(.4,.4,.2))),.06);
  c+=al*cl*nl*g0*7.2*vac;c+=cl*g0*g0*.34*vac;
  c+=cl*pow(max(0.,n.z*ln.z+dot(n.xy,ln.xy)),30.)*g0*.10*jo*vac;
  float lg=lire(u*.62).g;c+=al*cl*lg*1.1*vac;
  /* ombre du tube et supports */
  vec4 so=lire(u-vec2(.007,-.011)+pa*.4);c*=1.-.55*so.b*(1.-.75*vac);
  /* tube de verre */
  vec4 t=lire(u-pa);float d=t.r;float tube=t.b;
  if(tube>.002){float e2=.0016;float dx=lire(u-pa+vec2(e2,0.)).r-lire(u-pa-vec2(e2,0.)).r,dy=lire(u-pa+vec2(0.,e2)).r-lire(u-pa-vec2(0.,e2)).r;vec3 nt=normalize(vec3(-dx*5.,-dy*5.,.25+d));
    vec3 et=vec3(.34,.30,.28)*(.35+.6*max(0.,dot(nt,L0)))+vec3(1.,.95,.86)*pow(max(0.,dot(nt,normalize(L0+vec3(0.,0.,1.)))),26.)*.85;
    float co_=smoothstep(.10,.62,d);vec3 al2=mix(co*1.15,mix(co,vec3(1.,.985,.94),.90)*1.42,co_);
    vec3 v=mix(et,al2,clamp(vac,0.,1.));c=mix(c,v,smoothstep(.0,.55,tube));}
  c+=cl*pow(t.g,1.5)*.62*vac;
  c*=1.-.42*pow(length(u*vec2(.62,.92)),2.);
  c=mix(c,1.-exp(-(c-.75)*1.5)*.25,step(.75,c));
  return vec4(c,1.);}

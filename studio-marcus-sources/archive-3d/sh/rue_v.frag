uniform float uT;
/* la pluie, à la définition de l'écran : elle prend la lumière de ce qu'elle traverse */
vec3 voile(vec2 f,vec2 n,vec3 c){
  vec2 u=(f*2.-n)/n.y;float l=max(c.r,max(c.g,c.b)),a=0.;
  for(int i=0;i<4;i++){float k=float(i);vec2 q=u*vec2(10.+9.*k,1.05+.42*k);q.x+=q.y*(.20+.03*k)+k*3.7;q.y+=uT*(3.6-.45*k);vec2 id=floor(q),e=fract(q);float h=h2(id);
    float x=e.x-.2-.6*h2(id+3.),w=n.y*.5/(10.+9.*k);
    a+=smoothstep(1.35,.25,abs(x)*w)*smoothstep(.0,.55,e.y)*smoothstep(1.,.90,e.y)*step(.55,h)*(.60-.11*k);}
  return c+vec3(1.,.84,.66)*a*(.030+.26*l*(1.-l*.6));}

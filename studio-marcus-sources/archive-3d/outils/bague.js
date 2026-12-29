SM.TAILLES=null;

SM.TAILLES=(function(){
  var N=57,R=Math.PI/180;
  function plan(l,az,inc,r,y,bas){var s=Math.sin(inc*R),c=Math.cos(inc*R)*(bas?-1:1);l.push([s*Math.cos(az*R),c,s*Math.sin(az*R),s*r+c*y])}
  function fin(l){var a=new Float32Array(N*4);l.slice(0,N).forEach(function(p,i){a.set(p,i*4)});a.mat=true;return a}
  function rond(){var l=[[0,1,0,.335]],k;
    for(k=0;k<8;k++)plan(l,k*45,34.5,1,.03);
    for(k=0;k<8;k++)plan(l,k*45+22.5,20,.585,.335);
    for(k=0;k<16;k++)plan(l,k*22.5+11.25,41,1,.03);
    for(k=0;k<8;k++)plan(l,k*45,40.8,1,-.03,1);
    for(k=0;k<16;k++)plan(l,k*22.5+11.25,42.4,1,-.03,1);
    return fin(l)}
  function emeraude(){var l=[[0,1,0,.36]],k,cotes=[[0,.72],[90,1.02],[180,.72],[270,1.02],[54.8,1.02],[125.2,1.02],[234.8,1.02],[305.2,1.02]];
    cotes.forEach(function(c){plan(l,c[0],62,c[1],.05);plan(l,c[0],45,c[1]-.02,.09);plan(l,c[0],30,c[1]-.13,.2);
      plan(l,c[0],64,c[1],-.05,1);plan(l,c[0],48,c[1]-.05,-.16,1);plan(l,c[0],36,c[1]-.26,-.4,1)});
    return fin(l)}
  function princesse(){var l=[[0,1,0,.3]],k;
    for(k=0;k<4;k++){var a=k*90+45;plan(l,a,37,.86,.04);plan(l,a,22,.6,.24);plan(l,a+45,30,1.12,.04);
      [-24,-15,-7,7,15,24].forEach(function(o,i){plan(l,a+o,[49,46,43,43,46,49][i],[.93,.9,.87,.87,.9,.93][i],-.04,1)});
      plan(l,a+45,26,1.1,.1)}
    return fin(l)}
  return {rond:rond(),emeraude:emeraude(),princesse:princesse()};
})();
var tc=document.createElement('canvas');tc.width=1024;tc.height=96;var tg=tc.getContext('2d');tg.font='italic 72px Georgia';tg.textAlign='center';tg.fillStyle='#fff';tg.fillText('Léa et Tom, 2026',512,70);
window.TEX={uTxt:tc};

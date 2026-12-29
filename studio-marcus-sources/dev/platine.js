var tc=document.createElement('canvas');tc.width=tc.height=512;var g=tc.getContext('2d');g.fillStyle='#121011';g.textAlign='center';g.font='700 64px Arial';g.fillText('MOSELLE',256,170);g.fillText('BLUES',256,232);g.font='26px Georgia';g.fillText('Trio Kaiser, 1972',256,320);g.fillText('Face A   33 tours',256,370);
window.TEX={uTxt:tc};
var sp=new Float32Array(32);for(var i=0;i<32;i++)sp[i]=.18+.8*Math.pow(Math.abs(Math.sin(i*1.7+.4)*Math.cos(i*.33)),1.3);sp.mat=true;

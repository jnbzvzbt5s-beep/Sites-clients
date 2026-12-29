var noms=['Chocolaterie Lenz','Cave Becker','Brasserie Minett','Vinyl Galerie','Forno Nero','Maison Thill','Chez Amado','Studio Marcus'];
function atlas(noms){var a=document.createElement('canvas'),b=document.createElement('canvas');a.width=b.width=512;a.height=b.height=1024;var g=a.getContext('2d'),h=b.getContext('2d');
 g.textAlign=h.textAlign='center';g.textBaseline=h.textBaseline='middle';
 noms.forEach(function(n,i){var y=1024-(i+.5)*128,t=86;do{g.font='italic '+t+'px Georgia';t-=2}while(g.measureText(n).width>350);h.font=g.font;h.filter='blur(9px)';h.fillStyle='#fff';h.fillText(n,256,y);h.fillText(n,256,y);h.filter='none';g.fillStyle='#fff';g.fillText(n,256,y)});
 var A=g.getImageData(0,0,512,1024),B=h.getImageData(0,0,512,1024);for(var i=0;i<A.data.length;i+=4){A.data[i+1]=A.data[i+3];A.data[i]=B.data[i+3];A.data[i+2]=0;A.data[i+3]=255}g.putImageData(A,0,0);return a}
window.TEX={uTxt:atlas(noms)};
function coul(s){return [parseInt(s.slice(1,3),16)/255,parseInt(s.slice(3,5),16)/255,parseInt(s.slice(5,7),16)/255]}
var co=[];['#D4A35A','#F2A65A','#E39B2D','#FF4F8B','#FF5A36','#E9CFA0','#F0A344','#6FBF73'].forEach(function(c){co=co.concat(coul(c))});co=new Float32Array(co);co.v3=true;

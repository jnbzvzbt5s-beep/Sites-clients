function tubes(txt,L,H,police){var a=document.createElement('canvas');a.width=L;a.height=H;var g=a.getContext('2d');function pose(l,flou,op){g.save();g.globalCompositeOperation='lighter';g.globalAlpha=op;g.filter=flou?'blur('+flou+'px)':'none';g.lineJoin=g.lineCap='round';g.lineWidth=l;g.strokeText(txt,L/2,H/2);g.restore()}
 g.fillStyle='#000';g.fillRect(0,0,L,H);var t=H*.5;g.textAlign='center';g.textBaseline='middle';do{g.font=police.replace('T',t+'px');t-=4}while(g.measureText(txt).width>L*.84);
 g.strokeStyle='#f00';for(var i=0;i<6;i++)pose(11-i*1.8,0,1/6);g.strokeStyle='#00f';pose(11.5,.8,1);g.strokeStyle='#0f0';pose(12,16,.55);pose(16,46,.6);pose(26,100,.6);return a}
window.TEX={uTxt:tubes('Chez Amado',1024,512,'italic T Georgia')};

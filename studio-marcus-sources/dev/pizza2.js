/* node dev/pizza2.js sortie.png [types: 1=mozza 10=basilic 7=chorizo...] [taille] : pizza cuite seule */
const {execFileSync}=require('child_process');
const [,,out,ty='1,10',L='1200',cuit='.95',coupe='1',vue='1']=process.argv;
let s=7;const r=()=>{s=(s*16807)%2147483647;return s/2147483647};const a=new Array(256).fill(0);let n=0;
ty.split(',').map(Number).forEach(t=>{const k={1:9,2:8,3:6,4:9,5:8,6:9,7:7,8:8,9:1,10:5}[t],pts=[];for(let i=0,e=0;i<k&&e<900;e++){const A=r()*6.283,q=Math.sqrt(r())*.66;let x=Math.cos(A)*q,y=Math.sin(A)*q;if(t===9){x=0;y=0}if(pts.some(p=>Math.hypot(p[0]-x,p[1]-y)<.27))continue;pts.push([x,y]);[x,y,r()*6.28,t].forEach((v,j)=>a[n*4+j]=v);n++;i++}});
process.stdout.write(execFileSync('node',['dev/ombre.js','pizza',L,L,out,JSON.stringify({uG:a,uTai:.87,uSau:[.74,.135,.06],uCuit:+cuit,uFour:0,uCoupe:+coupe,uFond:[.15,.135,.125],uVap:0,uPa:[0,0,0,0,0,0,0,0]}),'2'],{env:process.env}).toString());

const {ouvrir}=require('./camera'),http=require('http'),fs=require('fs'),path=require('path'),{spawn}=require('child_process');
const id=process.argv[2],ICI=__dirname,L=1080,H=1920;
/* la page filmée : celle du dossier de travail, sinon celle du dépôt */
const SITE=[path.join(ICI,'../out.html'),path.join(ICI,'../../index.html')].find(f=>fs.existsSync(f));
const T={html:'text/html;charset=utf-8',js:'text/javascript',css:'text/css',jpg:'image/jpeg',png:'image/png',json:'application/json'};
const POL=(fs.readFileSync(SITE,'utf8').match(/@font-face\{[^}]*\}/g)||[]).join('\n');
const srv=http.createServer((q,r)=>{const u=q.url.split('?')[0];if(u==='/polices.css'){r.writeHead(200,{'content-type':'text/css'});return r.end(POL)}const f=u==='/site.html'?SITE:path.join(ICI,path.normalize(u==='/'?'/scene.html':u));if(f!==SITE&&!f.startsWith(ICI)||!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':T[f.split('.').pop()]||'application/octet-stream'});fs.createReadStream(f).pipe(r)});
/* node ecran.js lenz 12.5-14.4 20-22 : l'écran du téléphone seul, image par image, sur les seules secondes demandées → film/clips/lenz/ */
(async()=>{
  await new Promise(ok=>srv.listen(0,'127.0.0.1',ok));const port=srv.address().port,d0=Date.now(),F=process.argv.slice(3).map(x=>x.split('-').map(Number)),D=path.join(ICI,'../film/clips',id);fs.mkdirSync(D,{recursive:true});
  const c=await ouvrir({w:540,h:1080,dsf:1.25,port:0});await c.aller('http://127.0.0.1:'+port+'/?ecran=1&m='+id);let i;
  for(i=0;i<1500&&!(await c.dire('!!(window.R&&R.pret)'));i++)await c.image(1000/60);
  await c.dire('R.tourner()');const fin=Math.max(...F.map(f=>f[1]));let k=0;
  for(let n=0;n/60<fin;n++){const g=F.some(f=>n/60>=f[0]&&n/60<f[1]),b=await c.image(1000/60,g?{format:'jpeg',quality:93}:null);if(b){fs.writeFileSync(path.join(D,String(n).padStart(4,'0')+'.jpg'),b);k++}}
  console.log(id,k,'images en',((Date.now()-d0)/1000).toFixed(0)+' s',await c.dire('R.panne||""'));c.fermer();srv.close();process.exit(0);
})().catch(e=>{console.error(id,e.message);process.exit(1)});

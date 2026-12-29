/* Tourne une vidéo. node tourne.js lenz [reperage]  : le repérage joue tout sans filmer et sort une planche d'images. */
const {ouvrir}=require('./camera'),http=require('http'),fs=require('fs'),path=require('path'),{spawn}=require('child_process');
const id=process.argv[2],rep=process.argv[3]==='reperage',ICI=__dirname,L=1080,H=1920;
/* la page filmée : celle du dossier de travail, sinon celle du dépôt */
const SITE=[path.join(ICI,'../out.html'),path.join(ICI,'../../index.html')].find(f=>fs.existsSync(f));
const T={html:'text/html;charset=utf-8',js:'text/javascript',css:'text/css',jpg:'image/jpeg',png:'image/png',json:'application/json'};
const POL=(fs.readFileSync(SITE,'utf8').match(/@font-face\{[^}]*\}/g)||[]).join('\n');
const srv=http.createServer((q,r)=>{const u=q.url.split('?')[0];if(u==='/polices.css'){r.writeHead(200,{'content-type':'text/css'});return r.end(POL)}const f=u==='/site.html'?SITE:path.join(ICI,path.normalize(u==='/'?'/scene.html':u));if(f!==SITE&&!f.startsWith(ICI)||!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':T[f.split('.').pop()]||'application/octet-stream'});fs.createReadStream(f).pipe(r)});
(async()=>{
  await new Promise(ok=>srv.listen(0,'127.0.0.1',ok));const port=srv.address().port,d0=Date.now();
  const c=await ouvrir({w:540,h:960,dsf:rep?1:2,port:0});
  await c.aller('http://127.0.0.1:'+port+'/?m='+id);let i;
  for(i=0;i<1500&&!(await c.dire('!!(window.R&&R.pret)'));i++)await c.image(1000/60);
  if(i===1500)throw new Error('la scène ne se monte pas');
  let ff=null;fs.mkdirSync(path.join(ICI,'plan'),{recursive:true});
  if(!rep)ff=spawn('ffmpeg',['-y','-loglevel','error','-f','image2pipe','-c:v','mjpeg','-framerate','60','-i','-','-c:v','libx264','-preset','medium','-crf','18','-threads','2','-vf','scale=in_range=pc:out_range=tv:out_color_matrix=bt709,format=yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-color_range','tv','-g','120',path.join(ICI,'plan',id+'.mp4')],{stdio:['pipe','inherit','inherit']});
  await c.dire('R.tourner()');let n=0,vues=[],fin=false,ms=0;const pas=rep?+(process.argv[4]||60):1;
  while(!fin&&n<60*75){
    const veut=!rep||n%pas===0,b=await c.image(1000/60,veut?{format:'jpeg',quality:rep?70:96}:null);n++;
    if(b){if(rep)fs.writeFileSync(path.join(ICI,'plan',id+'-'+String(vues.push(n)).padStart(3,'0')+'.jpg'),b);else if(!ff.stdin.write(b))await new Promise(r=>ff.stdin.once('drain',r))}
    if(n%4===0)fin=await c.dire('R.fini');
  }
  const j=await c.dire('({panne:R.panne||null,temps:R.temps,parMesure:R.parMesure,journal:R.journal,platine:R.platine||[]})');j.images=n;fs.writeFileSync(path.join(ICI,'plan',id+'.json'),JSON.stringify(j));
  if(ff){ff.stdin.end();await new Promise(r=>ff.on('close',r))}
  console.log(id,n,'images',(n/60).toFixed(1)+' s','en',((Date.now()-d0)/1000).toFixed(0)+' s',((Date.now()-d0)/n).toFixed(0)+' ms/image',j.panne||'');c.fermer();srv.close();process.exit(j.panne?1:0);
})().catch(e=>{console.error(id,e.message);process.exit(1)});

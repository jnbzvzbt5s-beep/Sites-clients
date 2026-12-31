/* Rend le film. node rend.js planche 0 42 .5   : une planche d'essai
                 node rend.js images 0 42 1/4   : toutes les images (part 1 sur 4), dans film/images/
                 node rend.js vue 3.2 8 14.5    : quelques images en grand, côte à côte
   FILM=poing devant la commande : le film « Vos excuses ? » */
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path'),ICI=__dirname,NOM=process.env.FILM||'film',SUF=NOM==='film'?'':'-'+NOM,SITE=path.join(ICI,'../../index.html');
const POL=(fs.readFileSync(SITE,'utf8').match(/@font-face\{[^}]*\}/g)||[]).join('\n'),T={html:'text/html;charset=utf-8',js:'text/javascript',jpg:'image/jpeg',png:'image/png'};
const srv=http.createServer((q,r)=>{const u=q.url.split('?')[0];if(u==='/polices.css'){r.writeHead(200,{'content-type':'text/css'});return r.end(POL)}const f=u.startsWith('/logo/')?path.join(ICI,'../video',path.normalize(u)):path.join(ICI,path.normalize(u==='/'?'/'+NOM+'.html':u));if(!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':T[f.split('.').pop()]||'application/octet-stream'});fs.createReadStream(f).pipe(r)});
(async()=>{await new Promise(k=>srv.listen(0,'127.0.0.1',k));const [m,...a]=process.argv.slice(2),d0=Date.now();
  const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium',args:['--force-color-profile=srgb','--font-render-hinting=none','--disable-gpu']}),p=await b.newPage({viewport:{width:1080,height:1920}});
  p.on('pageerror',e=>console.log('ERREUR',e.message,(e.stack||'').split('\n')[1]));p.on('console',c=>console.log('  page :',c.text()));
  await p.goto('http://127.0.0.1:'+srv.address().port+'/');const e=m==='images'?1:m==='vue'?.62:.3;await p.waitForFunction(()=>window.FILM);await p.evaluate(e=>FILM.prepare(e),e);
  const im=(t,q)=>p.evaluate(([t,q])=>FILM.image(t,q),[t,q]).then(s=>Buffer.from(s.split(',')[1],'base64'));
  if(m==='images'){const [i,n]=(a[2]||'1/1').split('/').map(Number),D=path.join(ICI,'images'+SUF),A=Math.round(a[0]*60),Z=Math.round(a[1]*60);fs.mkdirSync(D,{recursive:true});let k=0;for(let f=A;f<Z;f++)if(Math.floor((f-A)/8)%n===i-1){fs.writeFileSync(path.join(D,String(f).padStart(5,'0')+'.jpg'),await im(f/60,.97));k++}console.log('part',a[2],k,'images,',((Date.now()-d0)/k).toFixed(0),'ms/image')}
  else{const L=m==='vue'?a.map(Number):Array.from({length:Math.ceil((a[1]-a[0])/a[2])},(_,i)=>+a[0]+i*a[2]),D=path.join(ICI,'essai');fs.mkdirSync(D,{recursive:true});const N=[];for(const t of L){const f=path.join(D,process.pid+'-'+t.toFixed(2)+'.jpg');fs.writeFileSync(f,await im(t,.9));N.push([f,t])}
    require('child_process').execFileSync('python3',['-c',`
import sys,json
from PIL import Image,ImageDraw
L=json.loads(sys.argv[1]);S=sys.argv[2];h=int(sys.argv[3]);c=int(sys.argv[4]);import os
I=[Image.open(f) for f,_ in L];w=round(h*9/16);n=len(L);P=Image.new('RGB',(min(n,c)*(w+4),((n-1)//c+1)*(h+4)),'#777');d=ImageDraw.Draw(P)
for k,i in enumerate(I):
    x,y=k%c*(w+4),k//c*(h+4);P.paste(i.resize((w,h),Image.LANCZOS),(x,y));d.text((x+4,y+2),'%.2f'%L[k][1],fill='#ff0',stroke_width=2,stroke_fill='#000')
P.save(S);[os.remove(f) for f,_ in L]`,JSON.stringify(N),path.join(ICI,'essai',(m==='vue'?'vue':'planche')+SUF+'.png'),m==='vue'?'1180':'420',m==='vue'?'4':'10']);console.log(L.length,'vues',((Date.now()-d0)/L.length).toFixed(0),'ms/vue')}
  await b.close();srv.close()})().catch(e=>{console.error(e.message);process.exit(1)});

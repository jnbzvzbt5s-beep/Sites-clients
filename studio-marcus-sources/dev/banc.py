"""Banc d'essai d'une scène : python3 dev/banc.py scene largeur hauteur sortie.png 'corps JS de uniformes(set,t)' [temps] [moteur]"""
import sys,subprocess,os,json,re
R='/home/user/sm'
sc,w,h,out,uni=sys.argv[1:6]
t=sys.argv[6] if len(sys.argv)>6 else '0'; mot=sys.argv[7] if len(sys.argv)>7 else 'chromium'
src=open(f'{R}/src/sh/{sc}.frag').read()
gl=open(f'{R}/src/gl.js').read()
pre=open(f'{R}/dev/{sc}.js').read() if os.path.exists(f'{R}/dev/{sc}.js') else ''
html=f'''<!doctype html><meta charset=utf-8><body style="margin:0;background:#888"><div style="width:{w}px;height:{h}px"><canvas id=c style="width:100%;height:100%;display:block"></canvas></div><script>
var D=document,SM={{reduit:function(){{return false}}}};{gl}
SM.sh['{sc}']=SM.shBruit+{json.dumps(src)};
{pre}
var s=SM.scene(document.getElementById('c'),'{sc}',{{dprMax:1,pixelsPhoto:4e6,textures:window.TEX||null,uniformes:function(set,t0){{var t={t};set('uT',t);{uni}}}}});s.demarrer();
</script>'''
open(f'{R}/tmp/banc{os.getpid()}.html','w').write(html)
js=f'''const pw=require('playwright');(async()=>{{const b=await pw['{mot}'].launch('{mot}'==='chromium'?{{executablePath:'/opt/pw-browsers/chromium-1243/chrome-linux64/chrome',args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']}}:{{}});
const p=await b.newPage({{viewport:{{width:{w},height:{h}}}}});p.on('console',m=>console.log(m.type(),m.text()));p.on('pageerror',e=>console.log('ERR',e.message));
const t0=Date.now();await p.goto('file://{R}/tmp/banc{os.getpid()}.html');await p.waitForFunction(()=>s.mort||s.images>0,null,{{timeout:120000}});await p.waitForTimeout(400);
await p.screenshot({{path:'{out}',timeout:120000}});console.log(await p.evaluate(()=>s.mort?'MORT':'ok '+s.images),Date.now()-t0+'ms');await b.close()}})()'''
open(f'{R}/tmp/banc{os.getpid()}.run.js','w').write(js)
env=dict(os.environ,NODE_PATH=f'{R}/node_modules')
if mot=='webkit': env['PLAYWRIGHT_BROWSERS_PATH']=f'{R}/pw'
print(subprocess.run(['node',f'{R}/tmp/banc{os.getpid()}.run.js'],env=env,capture_output=True,text=True,timeout=300).stdout.replace('GPU stall','')[-3000:])

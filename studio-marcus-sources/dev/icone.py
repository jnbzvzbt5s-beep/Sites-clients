"""Icône du site : le monogramme vectoriel, centré, à la taille voulue par l'écran d'accueil. python3 dev/icone.py"""
import json, subprocess, os
R='/home/user/sm'; d=json.load(open(f'{R}/logo/logo.json'))
print({k:str(v)[:60] for k,v in d.items()})
svg=lambda t:f'<svg xmlns="http://www.w3.org/2000/svg" width="{t}" height="{t}" viewBox="179 -39 236 236"><rect x="179" y="-39" width="236" height="236" fill="#14110E"/><path fill="#F0A344" d="{d["orbite"]}"/><path fill="#FBF1E0" d="{d["sm"]}"/><path fill="#F0A344" d="{d["e1"]}"/></svg>'
open(f'{R}/tmp/icone.html','w').write('<body style="margin:0">'+svg(720))
js="const {chromium}=require('playwright');(async()=>{const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium-1243/chrome-linux64/chrome'});const p=await b.newPage({viewport:{width:720,height:720}});await p.goto('file://%s/tmp/icone.html');await p.screenshot({path:'%s/tmp/icone.png'});await b.close()})()"%(R,R)
subprocess.run(['node','-e',js],env=dict(os.environ,NODE_PATH=R+'/node_modules'),check=True)
from PIL import Image
i=Image.open(f'{R}/tmp/icone.png').convert('RGB').resize((180,180),Image.LANCZOS)
i.quantize(64,dither=Image.Dither.NONE).save(f'{R}/tmp/favicon-180.png',optimize=True); print(os.path.getsize(f'{R}/tmp/favicon-180.png'))

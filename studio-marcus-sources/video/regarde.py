"""Contrôle d'un film terminé : planche d'images tirées du MP4, images figées ou noires, teintes bleues."""
import sys,subprocess,numpy as np,os
from PIL import Image,ImageDraw
i=sys.argv[1]; pas=float(sys.argv[2]) if len(sys.argv)>2 else 1.5; ICI=os.path.dirname(os.path.abspath(__file__))+'/'; f=ICI+'films/%s.mp4'%i
b=subprocess.run(['ffmpeg','-loglevel','error','-i',f,'-vf','fps=%f,scale=270:480'%(1/pas),'-f','rawvideo','-pix_fmt','rgb24','-'],capture_output=True).stdout; v=np.frombuffer(b,'u1').reshape(-1,480,270,3)
c=14; P=Image.new('RGB',(c*144,((len(v)-1)//c+1)*256),'#555'); d=ImageDraw.Draw(P); pire=0
for k,a in enumerate(v):
    P.paste(Image.fromarray(a).resize((141,250),Image.LANCZOS),(k%c*144,k//c*256)); d.text((k%c*144+3,k//c*256+2),'%.1f'%(k*pas+pas/2),fill='#ff0')
    h=np.asarray(Image.fromarray(a).convert('HSV')).astype(float); t=h[...,0]/255*360; bleu=((t>192)&(t<248)&(h[...,1]>.2*255)&(h[...,2]>.16*255)).mean()*100
    if bleu>pire: pire,ou=bleu,k*pas
P.save(ICI+'cap/film-%s.png'%i); print(i,len(v),'vues, bleu au pire : %.2f %% de l’image'%pire,'à %.1f s'%ou if pire else '')
o=subprocess.run(['ffmpeg','-hide_banner','-i',f,'-vf','scale=270:480,freezedetect=n=0.0006:d=0.7,blackdetect=d=0.25:pix_th=0.05','-an','-f','null','-'],capture_output=True,text=True).stderr
print('   figé :',[l.split('] ')[-1].replace('lavfi.freezedetect.','') for l in o.split('\n') if 'freeze_' in l] or 'jamais','| noir :',[l.split('] ')[-1] for l in o.split('\n') if 'black_start' in l] or 'jamais')

"""Contrôle du film terminé : planche tirée du MP4, bleu, images noires ou figées, son calé sur l'image."""
import subprocess,numpy as np,os,json
from PIL import Image,ImageDraw
from concurrent.futures import ThreadPoolExecutor
ICI=os.path.dirname(os.path.abspath(__file__))+'/'; NOM=os.environ.get('FILM','film'); f=ICI+NOM+'.mp4'
def brut(fps,w,h): return np.frombuffer(subprocess.run(['ffmpeg','-loglevel','error','-i',f,'-vf','fps=%g,scale=%d:%d:in_color_matrix=bt709'%(fps,w,h),'-f','rawvideo','-pix_fmt','rgb24','-'],capture_output=True).stdout,'u1').reshape(-1,h,w,3)
def journal(): return subprocess.run(['ffmpeg','-hide_banner','-i',f,'-vf','scale=270:480,freezedetect=n=0.0004:d=0.5,blackdetect=d=0.1:pix_th=0.05','-an','-f','null','-'],capture_output=True,text=True).stderr
def son(): return np.frombuffer(subprocess.run(['ffmpeg','-loglevel','error','-i',f,'-ac','1','-ar','48000','-f','f32le','-'],capture_output=True).stdout,'<f4').astype(float)
with ThreadPoolExecutor(3) as X: a,b,c=X.submit(brut,60,135,240),X.submit(journal),X.submit(son); v,o,s=a.result(),b.result(),c.result()
print(len(v),'images')
C=14; I=range(15,len(v),30); P=Image.new('RGB',(C*139,((len(I)-1)//C+1)*244),'#555'); d=ImageDraw.Draw(P)
for k,i in enumerate(I): P.paste(Image.fromarray(v[i]),(k%C*139,k//C*244)); d.text((k%C*139+3,k//C*244+2),'%.1f'%(i/60),fill='#ff0',stroke_width=1,stroke_fill='#000')
P.save(ICI+'essai/'+NOM+'.png')
B=[]
for i in range(0,len(v),3):
    x=v[i].astype(int); M=x.max(2); m=x.min(2); e=np.maximum(M-m,1); r,g,b_=x[...,0],x[...,1],x[...,2]
    t=np.where(M==r,(g-b_)/e%6,np.where(M==g,(b_-r)/e+2,(r-g)/e+4))*60; B.append((((t>190)&(t<250)&(M-m>.15*np.maximum(M,1))&(M>40)).mean()*100,i/60))
print('bleu au pire : %.3f %% de l’image à %.1f s'%max(B))
print('figé :',[l.split('] ')[-1].replace('lavfi.freezedetect.','') for l in o.split('\n') if 'freeze_' in l] or 'jamais','| noir :',[l.split('] ')[-1] for l in o.split('\n') if 'black_start' in l] or 'jamais')
# le saut d'image et l'attaque du son aux grands rendez-vous
g=v.astype(float).mean(3); saut=np.abs(np.diff(g,axis=0)).mean((1,2)); h=480; e=np.array([np.abs(np.diff(s[i:i+h])).mean() for i in range(0,len(s)-h,h//2)])
RV={'film':((2,'rideau'),(14,'lumière'),(16,'téléphone'),(18,'boutique 1'),(19,'boutique 2'),(20,'boutique 3'),(21,'boutique 4'),(22,'boutique 5'),(23,'boutique 6'),(25,'message 1'),(26,'message 2'),(27,'message 3'),(28,'message 4'),(37,'prix'),(38.5,'adresse')),'poing':((.4,'vous'),(.8,'cherche'),(4,'et vous ?'),(4.8,'caisse'),(6.4,'vous attendez'),(8,'excuses'),(10.4,'gant'),(12.8,'boulet'),(15.2,'masse'),(16.4,'vous payez'),(17.6,'concurrent'),(20.8,'écrivez'),(21.6,'lui'),(22.4,'adresse'),(24,'fin')),'phare':((6.4,'vague'),(9.6,'voisin'),(14.4,'allumage'),(16,'trouvé'),(19.2,'navire'),(19.45,'voile 1'),(19.75,'voile 2'),(20.05,'voile 3'),(23.2,'message 1'),(24,'message 2'),(24.8,'message 3'),(25.6,'vague'),(27.3,'marée'),(28.98,'paquet 1'),(30.35,'paquet 2'),(31.2,'paquet 3'),(32,'matin'),(33.2,'porte'),(35.2,'vague'),(38.4,'Studio M.'),(39.6,'adresse'))}
for t,n in RV[NOM]:
    i0=int((t-.12)*200); w=e[i0:i0+56]; dw=np.maximum(0,np.array([w[j]-w[max(0,j-4):j].mean() if j else 0 for j in range(len(w))])); ts=(i0+dw.argmax())/200; j0=int((t-.12)*60); q=saut[j0:j0+17]
    print('  %-10s %5.1f s : son %+4.0f ms, plus grand saut d’image %+4.0f ms'%(n,t,(ts-t)*1000,((j0+q.argmax()+1)/60-t)*1000))

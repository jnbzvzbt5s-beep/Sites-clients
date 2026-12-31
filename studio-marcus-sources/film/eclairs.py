"""Sécurité : plus de trois éclairs par seconde peuvent déclencher une crise d'épilepsie (règle WCAG 2.3.1). Contrôle approché, sur image réduite :
1. comme les analyseurs de télévision : d'une image à l'autre, moyenne des points qui montent et de ceux qui baissent (si un quart de l'image bouge), on garde la plus forte,
   on cumule tant que le sens est le même ; au-delà de 10 % de luminance, c'est une bascule ; deux bascules opposées font un éclair ;
2. par grandes zones (12 cases) : une bascule compte si trois cases de plus basculent dans un sens que dans l'autre."""
import subprocess,numpy as np,os,sys
f=os.path.dirname(os.path.abspath(__file__))+'/'+os.environ.get('FILM','film')+'.mp4' if len(sys.argv)<2 else sys.argv[1]  # un film, ou un motif d'images (images/%05d.jpg)
v=np.frombuffer(subprocess.run(['ffmpeg','-loglevel','error',*(['-framerate','60'] if '%' in f else []),'-i',f,'-vf','scale=108:192:flags=area','-f','rawvideo','-pix_fmt','rgb24','-'],capture_output=True).stdout,'u1').reshape(-1,192,108,3)
lut=np.arange(256)/255.; lut=np.where(lut<=.04045,lut/12.92,((lut+.055)/1.055)**2.4).astype('f4')
L=[lut[v[i]] for i in range(len(v))]; Y=np.stack([a@np.array([.2126,.7152,.0722],'f4') for a in L]); X=np.stack([np.where(a[...,0]/(a.sum(2)+1e-6)>=.8,(a[...,0]-a[...,1]-a[...,2])*320,0).clip(0) for a in L])
def suite(M,seuil,haut):
    T=[]; cum=0; s0=0; compte=False
    for i in range(1,len(M)):
        d=M[i]-M[i-1]; e=seuil*.02; p=d>e; n=d<-e; a=d[p].mean() if p.mean()>=.25 else 0; b=d[n].mean() if n.mean()>=.25 else 0; m=a if a>-b else b
        if m==0: continue
        s=np.sign(m)
        if s!=s0: cum=0; s0=s; compte=False
        cum+=m
        if not compte and abs(cum)>=seuil and min(M[i].mean(),M[i-1].mean())<haut: T.append((i/60,s)); compte=True
    return alterne(T)
def alterne(T): r=[]; [r.append(x) for x in T if not r or r[-1][1]!=x[1]]; return r
def cases(M,seuil,haut):
    Z=M.reshape(len(M),4,48,3,36).mean((2,4)); ext=Z[0].copy(); sens=np.zeros(ext.shape); U=[];D=[]
    for z in Z:
        d=z-ext; u=(d>=seuil)&(ext<haut)&(sens<=0); n=(d<=-seuil)&(z<haut)&(sens>=0); U.append(u);D.append(n); s=u|n
        ext=np.where(s,z,np.where(sens>0,np.maximum(ext,z),np.where(sens<0,np.minimum(ext,z),ext))); sens=np.where(u,1,np.where(n,-1,sens))
    T=[]
    for i in range(len(U)): k=np.any(U[max(0,i-2):i+1],0).sum()-np.any(D[max(0,i-2):i+1],0).sum(); (T.append((i/60,np.sign(k))) if abs(k)>=3 else 0)
    return alterne(T)
pb=False
for nom,M,s,h in (('lumière',Y,.1,.8),('rouge vif',X,20,1e9)):
    for m,T in (('image entière',suite(M,s,h)),('grandes zones',cases(M,s,h))):
        t=[x[0] for x in T]; k=max([(sum(1 for x in t if a<=x<a+1)/2,a) for a in t] or [(0,0)]); pb|=k[0]>3; print('  %-9s %-13s : au plus %.1f éclairs en une seconde (dès %.1f s) | %s'%(nom,m,k[0],k[1],' '.join('%.2f'%x for x in t)[:420]))
print(os.path.basename(f),': AU-DESSUS de la limite de 3' if pb else ': dans la limite de 3 éclairs par seconde')

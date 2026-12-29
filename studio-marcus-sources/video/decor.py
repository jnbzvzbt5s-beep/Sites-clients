import os, numpy as np
from PIL import Image, ImageFilter
ICI=os.path.dirname(os.path.abspath(__file__))+'/'; os.makedirs(ICI+'decor',exist_ok=True); C=ICI+'cap/art-%s.png'; W,H=1188,2112
def ouvre(n): return Image.open(C%n).convert('RGB')
def rogne(im,x0,y0,x1,y1):
    im=im.crop((int(x0*im.width),int(y0*im.height),int(x1*im.width),int(y1*im.height))); r=max(W/im.width,H/im.height)
    im=im.resize((int(im.width*r)+1,int(im.height*r)+1),Image.LANCZOS); a=(im.width-W)//2; b=(im.height-H)//2
    return im.crop((a,b,a+W,b+H))
def teinte(im,flou,lum,fond,vig=.55,haut=.0):
    a=np.asarray(im.filter(ImageFilter.GaussianBlur(flou)),float)/255; a=a*lum
    y,x=np.mgrid[0:H,0:W]; d=np.hypot((x/W-.5)/.75,(y/H-.55)/.8); m=np.clip(1-vig*d**1.6,0,1)[...,None]
    f=np.array([int(fond[i:i+2],16) for i in (1,3,5)])/255
    h=np.clip(1-(y/H)/.34,0,1)[...,None]*haut
    a=a*m+f*(1-m); a=a*(1-h)+f*h
    rng=np.random.default_rng(3); a+=rng.normal(0,.006,(H,W,1))
    return Image.fromarray((np.clip(a,0,1)*255+.5).astype('uint8'))
def rad(cx,cy,r,a,b):
    y,x=np.mgrid[0:H,0:W]; d=np.clip(np.hypot((x-cx*W)/W,(y-cy*H)/W)/r,0,1)[...,None]; d=d*d*(3-2*d)
    f=lambda h:np.array([int(h[i:i+2],16) for i in (1,3,5)],float)
    return f(a)*(1-d)+f(b)*d
def lenz():
    base=rad(.5,.42,1.25,'#6B3A1C','#1C0E08')
    n=ouvre('lenz'); n=n.crop((0,int(.078*n.height),n.width,int(.30*n.height))); r=W/n.width*1.15; n=n.resize((int(n.width*r),int(n.height*r)),Image.LANCZOS)
    a=np.zeros((H,W,3)); x0=(n.width-W)//2; na=np.asarray(n,float)[:, x0:x0+W]; a[:na.shape[0]]=na
    m=np.clip((a.max(2)-34)/26,0,1); m=np.asarray(Image.fromarray((m*255).astype('uint8')).filter(ImageFilter.GaussianBlur(1.6)),float)[...,None]/255
    o=base*(1-m)+a*m*1.05; o+=np.random.default_rng(3).normal(0,1.6,(H,W,1)); return Image.fromarray(np.clip(o,0,255).astype('uint8'))
def thill():
    base=rad(.5,.36,1.2,'#FBF4E8','#CDB695'); y,x=np.mgrid[0:H,0:W]
    pli=np.sin((x*.9+y*.45)/210+np.sin(y/330)*1.4)*.5+.5; pli2=np.sin((x*.5-y*.8)/390+1.2)*.5+.5
    o=base*(1-.10*(pli**2)[...,None]-.07*pli2[...,None]); o=o+np.random.default_rng(3).normal(0,1.2,(H,W,1)); return Image.fromarray(np.clip(o,0,255).astype('uint8')).filter(ImageFilter.GaussianBlur(1))
S={
 'becker':teinte(rogne(ouvre('becker'),0,0,.78,.735),13,.62,'#1E0D17',.5,.55),
 'forno':teinte(rogne(ouvre('forno'),.05,.02,.95,.62),15,.62,'#150C09',.6,.6),
 'lenz':lenz(),
 'thill':thill(),
 'minett':teinte(rogne(ouvre('usine'),.36,.12,.82,.98),7,2.5,'#130D0A',.45,.3),
 'vinyl':teinte(rogne(ouvre('vinyl'),.08,.02,.62,.98),12,.62,'#0E0A10',.6,.7),
}
for k,v in S.items(): v.save(ICI+'decor/%s.jpg'%k,quality=95,subsampling=0)
r=Image.open(ICI+'cap/rue.png').convert('RGB').save(ICI+'decor/rue.png')

import sys,glob,os
ICI=os.path.dirname(os.path.abspath(__file__))+'/'
from PIL import Image,ImageDraw
i=sys.argv[1]; pas=int(sys.argv[2]) if len(sys.argv)>2 else 60; a=int(sys.argv[3]) if len(sys.argv)>3 else 0; b=int(sys.argv[4]) if len(sys.argv)>4 else 999; col=int(sys.argv[5]) if len(sys.argv)>5 else 10; larg=int(sys.argv[6]) if len(sys.argv)>6 else 190
f=sorted(glob.glob(ICI+'plan/%s-*.jpg'%i))[a:b]; h=larg*16//9; P=Image.new('RGB',(col*(larg+4),((len(f)-1)//col+1)*(h+4)),'#555'); d=ImageDraw.Draw(P)
for k,x in enumerate(f):
    im=Image.open(x); 
    if k==0: print(im.size)
    im=im.resize((larg,h),Image.LANCZOS); X,Y=(k%col)*(larg+4),k//col*(h+4); P.paste(im,(X,Y)); d.text((X+4,Y+2),'%.1f'%((a+k)*pas/60),fill='#ff0')
P.save(ICI+'cap/planche-%s.png'%i)

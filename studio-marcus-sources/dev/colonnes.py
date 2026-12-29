# découpe une très longue capture en colonnes, et assemble les pages d'un PDF
import sys,glob
from PIL import Image
def colonnes(src,dst,k):
    i=Image.open(src).convert('RGB'); W,H=i.size; h=H//k+1; s=min(1,(2500/k)/W); w=int(W*s); o=Image.new('RGB',((w+4)*k,int(h*s)))
    for j in range(k):
        b=min(H,(j+1)*h); c=i.crop((0,j*h,W,b)).resize((w,max(1,int((b-j*h)*s)))); o.paste(c,(j*(w+4),0))
    o.save(dst)
def pages(motif,dst,n=8):
    im=[Image.open(x).convert('RGB') for x in sorted(glob.glob(motif))]; w,h=im[0].size; r=(len(im)+n-1)//n
    o=Image.new('RGB',((w+6)*n,(h+6)*r),(90,90,90))
    for i,x in enumerate(im): o.paste(x,((i%n)*(w+6),(i//n)*(h+6)))
    o.save(dst); print(len(im),'pages')
if sys.argv[1]=='col': colonnes(sys.argv[2],sys.argv[3],int(sys.argv[4]))
else: pages(sys.argv[2],sys.argv[3])

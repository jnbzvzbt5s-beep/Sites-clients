# assemble des captures : planche.py sortie colonnes largeur fichiers...
import sys
from PIL import Image
o,c,l=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]);I=[Image.open(f).convert('RGB') for f in sys.argv[4:]]
I=[i.resize((l,round(i.height*l/i.width)),Image.LANCZOS) for i in I]
L=[I[k:k+c] for k in range(0,len(I),c)];H=[max(i.height for i in r) for r in L]
w=Image.new('RGB',(c*(l+4),sum(H)+4*len(H)),'#444');y=0
for r,h in zip(L,H):
    for x,i in enumerate(r): w.paste(i,(x*(l+4),y))
    y+=h+4
w.save(o);print(w.size)

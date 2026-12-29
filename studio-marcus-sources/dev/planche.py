"""planche.py sortie.png a.png b.png … : colle des captures côte à côte"""
import sys
from PIL import Image
i=[Image.open(f).convert('RGB') for f in sys.argv[2:]];h=max(x.height for x in i);o=Image.new('RGB',(sum(x.width for x in i),h));p=0
for x in i:o.paste(x,(p,0));p+=x.width
o.save(sys.argv[1])

# relit chaque partition : frottements d'un demi-ton entre deux voix tenues ensemble, notes hors gamme, étendue
import musiques as M, json
N='do do# ré mi♭ mi fa fa# sol la♭ la si♭ si'.split()
for i,b,g in (('lenz',(6,14,28,32),{7,9,11,0,2,4,6}),('becker',(3,11,18,20),{2,4,6,7,9,11,1}),('minett',(3,8,17,19),{4,6,7,9,11,0,2,1,3}),('forno',(4,10,24,27),{9,11,0,2,4,5,8,7,3,1}),('thill',(3,7,16,18),{2,4,6,7,9,11,1})):
    p=getattr(M,i)(*b); n=[x for x in p.n if x[0]!=9]; hors=[x for x in n if x[3]%12 not in g]; f={}
    for a in range(len(n)):
        for c in n[a+1:]:
            if a and n[a][0]==c[0]==0 and i=='thill': pass
            t0=max(n[a][1],c[1]); d=min(n[a][1]+n[a][2],c[1]+c[2])-t0; e=abs(n[a][3]-c[3])
            if d>.45 and e in(1,13) : k=(int(t0//(3 if i=='lenz' else 4)),N[min(n[a][3],c[3])%12]+'/'+N[max(n[a][3],c[3])%12],(n[a][0],c[0])); f[k]=max(f.get(k,0),round(d,2))
    print(i,len(p.n),'notes ; hors gamme :',len(hors),[(round(x[1],1),N[x[3]%12],x[0]) for x in hors[:6]],'; frottements longs :',len(f),sorted(f.items())[:14])

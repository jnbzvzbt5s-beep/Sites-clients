import numpy as np, json, os
ICI=os.path.dirname(os.path.abspath(__file__))+'/'
r={}
for n in range(4):
    x=sum(np.fromfile(ICI+'son/piste%d-%s.f32'%(n,c),'<f4') for c in 'gd')/2; N=len(x); l=[]
    w=np.hanning(1024); m=512
    for i in range(int(N/32000*30)+1):
        a=int(i/30*32000); s=np.take(x,np.arange(a-512,a+512),mode='wrap')*w; f=np.abs(np.fft.rfft(s))[:512]/256
        db=np.clip((20*np.log10(f+1e-9)+92)/70,0,1); b=[]
        for k in range(32):
            p=int(2*(m*.62/2)**(k/32)); q=max(p+1,int(2*(m*.62/2)**((k+1)/32))); b.append(int(99*min(1,db[p:q].max()**1.5*(.85+k*.012))))
        l.append(b)
    r[n]={'n':N,'b':l}
json.dump(r,open(ICI+'son/bandes.json','w'),separators=(',',':'))

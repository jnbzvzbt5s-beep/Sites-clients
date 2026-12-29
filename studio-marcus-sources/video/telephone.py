import sys,numpy as np,json
from scipy.io import wavfile
import subprocess,bruits as B
for i in sys.argv[1:]:
    x=np.frombuffer(subprocess.run(['ffmpeg','-loglevel','error','-i','son/%s.wav'%i,'-f','f32le','-ac','2','-'],capture_output=True).stdout,'<f4').reshape(-1,2).sum(1)/2
    y=B.hp(x,480,3); J=json.load(open('plan/%s.json'%i))['journal']; b=[0]+[e['t'] for e in J if e['n']=='niveau']+[e['t'] for e in J if e['n']=='fin']+[len(x)/48]
    q=lambda z,a,c:10*np.log10((z[int(a*48):int(c*48)]**2).mean()+1e-12); f=[10*np.log10((x[k:k+4800]**2).mean()+1e-12) for k in range(0,len(x)-48000,4800)]
    print('%-7s'%i,'niveau par partie (tout / sur téléphone) :',' '.join('%.0f/%.0f'%(q(x,a,c),q(y,a,c)) for a,c in zip(b,b[1:])),'| silence le plus creux %.0f dB à %.1f s'%(min(f),f.index(min(f))*.1))

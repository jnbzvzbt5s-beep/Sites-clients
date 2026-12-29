"""Le son du MP4 est-il à l'heure ? Décalage du montage, puis attaque réellement entendue autour de chaque « impact » de formule, comparée à l'image."""
import sys,subprocess,json,os,numpy as np
ICI=os.path.dirname(os.path.abspath(__file__))+'/'
def lit(f): return np.frombuffer(subprocess.run(['ffmpeg','-loglevel','error','-i',f,'-f','f32le','-ac','1','-ar','48000','-'],capture_output=True).stdout,'<f4').astype(float)
for i in sys.argv[1:]:
    f=ICI+'films/%s.mp4'%i; a=lit(f); b=lit(ICI+'son/%s.wav'%i); n=min(len(a),len(b),48000*30); A=np.fft.rfft(a[:n],2*n); B=np.fft.rfft(b[:n],2*n); c=np.fft.irfft(A*np.conj(B)); k=int(np.argmax(c)); k=k-2*n if k>n else k
    # à l'image : la seconde où le bandeau du prix change vraiment (bas de l'image)
    J=json.load(open(ICI+'plan/%s.json'%i))['journal']; r=[]
    for e in [e for e in J if e['n'] in('niveau','fin')]:
        t0=max(0,e['t']/1000-.25); v=np.frombuffer(subprocess.run(['ffmpeg','-loglevel','error','-ss','%.4f'%t0,'-i',f,'-t','0.5','-vf','crop=700:130:190:1728,scale=175:32,format=gray','-f','rawvideo','-'],capture_output=True).stdout,'u1').reshape(-1,32,175).astype(float)
        d=np.abs(np.diff(v,axis=0)).mean((1,2)); q=np.where(d>max(.6,np.median(d)*4))[0]; r.append('%s %+d ms'%(e['n'],round((t0+(q[0]+1)/60)*1000-e['t'])) if len(q) else e['n']+' ?')
    print('%-7s'%i,'décalage du montage %.2f ms ; image par rapport au journal :'%(k/48),', '.join(r))

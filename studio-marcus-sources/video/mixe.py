"""Bande-son d'un film : la musique de la boutique, les bruitages posés au millième sur le journal du tournage, puis le mixage à -14 LUFS."""
import os, sys, json, re, subprocess, numpy as np, bruits as B, musiques as M
from scipy.io import wavfile
SR=48000; ICI=os.path.dirname(os.path.abspath(__file__))+'/'
def db(x): return 10**(x/20)
GAMME={'lenz':[79,81,83,86,88,91,93,95],'becker':[74,76,78,81,83,86,88,90],'minett':[76,79,81,83,86,88,91,93],'vinyl':[77,80,82,84,87,89,92,94],'forno':[76,77,81,83,84,88,89,93],'thill':[86,88,90,93,95,98,100,102]}
def mixe(i):
    j=json.load(open(ICI+'plan/%s.json'%i)); J=j['journal']; T=j['temps']; mes=j['parMesure']*T; D=j['images']/60+.02; N=int(D*SR); g=GAMME[i]
    niv={e['v']:e['t'] for e in J if e['n']=='niveau'}; fin=[e['t'] for e in J if e['n']=='fin'][0]; bar=lambda t:int(round(t/mes)); bout=[e['t'] for e in J if e['n']=='bout'][0]
    b2,b3,bf,be=bar(niv[2]),bar(niv[3]),bar(fin),bar(bout)
    for t,b in ((niv[2],b2),(niv[3],b3),(fin,bf)): assert abs(t-b*mes)<12,(i,'hors de la grille',t,b*mes)
    fx=np.zeros((N,2)); sec=np.zeros((N,2)); lit=np.zeros((N,2)); rep=[]
    def met(x,t,gain,pan=0,rev=.25,bus=None):
        x=np.asarray(x); a=np.zeros((len(x),2))
        if x.ndim==1: p=(pan+1)*np.pi/4; a[:,0]=x*np.cos(p)*1.414; a[:,1]=x*np.sin(p)*1.414
        else: a[:]=x
        a*=db(gain); k=int(round(t/1000*SR)); n=min(len(a),N-k)
        if n>0: (fx if bus is None else bus)[k:k+n]+=a[:n]; sec[k:k+n]+=a[:n]*rev
    # ---- la musique ----
    if i=='vinyl':
        P=[np.stack([np.fromfile(ICI+'son/piste%d-%s.f32'%(n,c),'<f4') for c in 'gd'],1).astype(float) for n in range(4)]
        dia=[e['t'] for e in J if e['n']=='diamant'][0]; n1=int(dia/1000*SR); mus=np.zeros((N,2))
        x=P[0]; pos=np.arange(n1)*32000/SR%len(x); a=np.stack([np.interp(pos,np.arange(len(x)),x[:,c],period=len(x)) for c in (0,1)],1)
        # la musique vient d'abord de l'arrière-boutique, étouffée ; elle s'approche en Vitrine Pro
        loin=np.stack([B.bp(a[:,c],130,1050,2) for c in (0,1)],1)*1.35; pres=np.stack([B.bp(a[:,c],240,2700,2) for c in (0,1)],1)*1.15
        t=np.arange(n1)/SR*1000; k=np.clip((t-niv[2])/260,0,1)[:,None]; mus[:n1]=(loin*(1-k)+pres*k)*.75
        cu=niv[3]; f=np.clip(1-(t-cu)/420,0,1)[:,None]; mus[:n1]*=f
        # puis le diamant du site : on relit le disque à la position notée image par image
        L=np.array([p for p in j['platine'] if p[0]>=dia-20]); tt=np.arange(n1,N)/SR*1000; ps=np.interp(tt,L[:,0],L[:,2]); vit=np.interp(tt,L[:,0],np.abs(L[:,3]))
        y=np.stack([np.interp(ps%len(x),np.arange(len(x)+1),np.append(x[:,c],x[0,c])) for c in (0,1)],1); y*=np.clip(vit*1.6,0,1)[:,None]; mus[n1:]=y
        met(B.sillon(D-dia/1000),dia,-15,0,0,lit); met(B.sillon(dia/1000),0,-24,0,0,lit)
        # arrêt du plateau sur la dernière image
        z=int(1.5*SR); mus[-z:]*=np.linspace(1,0,z)[:,None]**1.3
        gz=(9,4)
        for v,t0 in niv.items():  # un vrai scratch marque le passage
            u=np.linspace(0,1,int(.42*SR)); q=20000+5200*np.sin(u*np.pi*3)*(1-u*.3); s=np.interp(q,np.arange(len(x)),x[:,0])*np.sin(np.pi*u)**.4; met(B.norme(s),t0-60,-9,.1,.2)
    else:
        p=getattr(M,i)(b2,b3,bf,be); mus=p.rendre(T,D)
        if i=='minett':
            for t,v in p.enclume: met(B.verre(1180,.8,.8),t*T,-23+20*np.log10(v),.35,.5)
    mus/=np.sqrt((mus**2).mean()+1e-12)/db(-19.5)
    # chaque formule monte d'un cran
    t=np.arange(N)/SR*1000; e=np.interp(t,[0,niv[2]-1,niv[2]+80,niv[3]-1,niv[3]+80,D*1000],[db(1.6 if i!='forno' else 0)]*2+[db(.6)]*2+[db(.8)]*2) if i!='vinyl' else np.ones(N); mus*=e[:,None]
    # ---- les bruitages, au millième ----
    met(B.porte(),380,-15,-.2,.5); k=0
    for e in J:
        n,t=e['n'],e['t']; pan=np.clip((e.get('x',195)-195)/260,-.6,.6); k0=int(e.get('i',0)); d=e.get('d',0)/1000; s=None
        if n=='appui': s=(B.appui(),-17,pan,.12)
        elif n=='glisse': s=(B.glisse(d),-31,0,.1)
        elif n=='mot': s=(B.balaye(.32,900,2600,.6),-34,0,.1)
        elif n=='entree': s=(B.balaye(.8,240,1500,.7),-22,0,.3)
        elif n=='elan': s=(B.elan(d),-16,0,.3)
        elif n=='niveau': met(B.impact(1 if e['v']==3 else .7),t,-11 if e['v']==3 else -13,0,.35); s=(B.compteur(),-27,.1,.1)
        elif n=='page': s=(B.page(),-19,0,.2)
        elif n=='sonne': s=(B.sonne(),-10,0,.3)
        elif n=='ouvre': s=(B.ouvre(),-24,0,.2)
        elif n=='touche': s=(B.touche()*(.7 if e.get('f') else 1),-15.5,R(.2),.08)
        elif n=='envoi': s=(B.envoi(),-14,.2,.3)
        elif n=='valide':
            for q,h in enumerate((g[0],g[2],g[4])): met(B.cloche(B.hz(h),1.2,.6),t+q*85,-17,-.1+q*.1,.4)
            if i=='lenz':  # le couvercle retombe, le ruban passe dans un sens, dans l'autre, et le nœud se serre
                met(B.bois(140,.06),t+430,-14,0,.3); met(B.satin(),t+800,-14,-.2,.3); met(B.satin()[::-1],t+1120,-16,.2,.3); met(B.cloche(B.hz(g[7]),1.4,.8),t+1560,-19,0,.6)
        elif n=='fin': met(B.porte(),t+250,-15,.2,.5); s=(B.impact(.8),-15,0,.4)
        elif n=='ouvreBonbon':
            met(B.craque(),t+430,-19,0,.2)
            for q in range(5): met(B.cloche(B.hz(g[q]),.9,.5),t+440+q*70,-24,-.3+q*.15,.5)
            s=(B.satin(),-26,0,.3)
        elif n=='fermeBonbon':
            for q in range(4): met(B.cloche(B.hz(g[4-q]),.7,.4),t+q*65,-26,0,.4)
            s=(B.plop(210,.05),-15,0,.2) ; t+=300
        elif n=='craque': s=(B.craque(),-10,pan,.25)
        elif n=='pose': met(B.cloche(B.hz(g[k0%8]-12),.5,.3),t+90,-20,pan,.3); s=(B.plop(330+k0*22,.04),-13,pan,.2)
        elif n=='pluie':
            for q in range(4): met(B.plop(420+q*40,.035),t+275+q*55,-15,-.3+q*.2,.2); met(B.cloche(B.hz(g[4+q]-12),.6,.35),t+300+q*55,-22,-.3+q*.2,.35)
        elif n=='ruban': met(B.cloche(B.hz(g[5]),1,.5),t+260,-23,0,.4); s=(B.satin(),-15,0,.3)
        elif n=='vent': s=(B.vent(2),-19,-.2,.3)
        elif n=='neige': s=(B.neige(),-18,.2,.5)
        elif n=='oiseaux': s=(B.oiseaux(2.2),-21,.3,.4)
        elif n=='nuit': met(B.grillons(d+1.4),t+d*500,-29,-.4,.3); s=(B.chouette(),-19,.35,.6); t+=d*750
        elif n=='jour': s=(B.oiseaux(2),-22,.2,.4) if i=='becker' else (B.cloche(B.hz(g[3]),1.2,.6),-21,0,.5); t+=d*500
        elif n=='verse': s=(B.verse(d,e.get('bulles',0)),-10,.15,.2); t+=700
        elif n=='bouchon': s=(B.bouchon(),-9,pan,.4)
        elif n=='bouteille': s=(B.bouteille(k0),-13,-.45+k0*.18,.25); t+=60
        elif n=='cloue': s=(B.cloue(),-11,0,.35); t+=120
        elif n=='tire': s=(B.tire(d,e['k']),-9,0,.2)
        elif n=='ballotte': s=(B.ballotte(d),-13,0,.2)
        elif n=='chaise': s=(B.chaise(),-13,pan,.3)
        elif n=='verreplein': s=(B.verreplein(k0),-14,pan,.25)
        elif n=='trinque': s=(B.trinque(),-10,0,.45)
        elif n=='pochettes': s=(B.pochettes(),-15,0,.2)
        elif n=='retourne': s=(B.retourne(),-15,pan,.2)
        elif n=='bras': s=(B.levier(),-14,.3,.2)
        elif n=='diamant': s=(B.diamant(),-8,.1,.1)
        elif n=='feu': met(B.feu(max(1,(fin-t)/1000)),t,-27,0,.1,lit)
        elif n=='garnit': s=(B.garnit(),-15,0,.2)
        elif n=='four': s=(B.four(d),-13,0,.25)
        elif n=='cuit': s=(B.cloche(B.hz(93),1.8,.9),-12,0,.4)
        elif n=='tic': s=(B.levier(),-20,pan,.15)
        elif n=='ingredient': met(B.cloche(B.hz(g[k0%8]-12),.5,.25),t,-22,pan,.3); s=(B.plop(280+k0*35,.035),-11,pan,.2)
        elif n=='scooter': s=(B.scooter(d),-9,0,.15)
        elif n=='facettes': s=(B.facettes(d,[h+12 if h<92 else h for h in g]),-15,0,.6)
        elif n=='soir': s=(B.allumette(),-14,0,.4)
        elif n=='gemme': met(B.verre(3100+k0*320,1.1,.9),t+30,-19,.2,.5); s=(B.cloche(B.hz(g[3+k0]),1.3,.7),-17,0,.6)
        elif n=='metal': s=(B.verre(1420,1.4,1.4),-16,pan,.5)
        elif n=='grave': met(B.cloche(B.hz(g[4]),1.3,.7),t+520,-19,0,.5); s=(B.grave(),-15,0,.3)
        elif n in ('debut','duree','bout','_attente','pince'): continue
        else: raise SystemExit('son inconnu : '+n)
        if s: met(s[0],t,*s[1:])
        rep.append((round(t),n))
    if i=='becker':  # la Moselle, tout au fond
        r=B.norme(B.bp(B.br(D),250,1100)*(1+.35*np.sin(2*np.pi*.23*B.T(D)))); met(r,0,-39,0,0,lit)
    fx+=B.reverbe(sec,B.piece_reverbe(1.6))*.55
    # la musique s'efface un peu sous les gestes
    env=np.sqrt(np.convolve((fx**2).sum(1),np.ones(2400)/2400,'same')); env=np.maximum.accumulate(env[::-1])[::-1]*0+env; cre=np.clip(env/db(-20),0,1); cre=np.convolve(cre,np.hanning(7200)/np.hanning(7200).sum(),'same')
    z=mus*(1-.36*cre)[:,None]+fx+lit; f=int(.9*SR); z[-f:]*=np.cos(np.linspace(0,np.pi/2,f))[:,None]**1.2; z[:240]*=np.linspace(0,1,240)[:,None]
    mm=mus*(1-.36*cre)[:,None]; bil={}
    for t,n in rep:
        k=int(t*48); w=[k+q*2400 for q in range(0,8)]; a=max([(fx[q:q+2400]**2).mean() for q in w if q+2400<N] or [1e-9]); b=np.mean([(mm[q:q+2400]**2).mean() for q in w if q+2400<N] or [1e-9]); bil.setdefault(n,[]).append(10*np.log10(a/b+1e-9))
    print('   ',i,'bruitage/musique (dB) :',', '.join('%s %+.0f'%(n,np.median(v)) for n,v in bil.items()))
    z=np.stack([B.hp(z[:,c],28) for c in (0,1)],1); z/=max(1e-9,np.abs(z).max())/.7; br=ICI+'son/%s-brut.wav'%i; wavfile.write(br,SR,z.astype('f4'))
    def mesure(f,af=''):
        o=subprocess.run(['ffmpeg','-hide_banner','-i',f,'-af',af+'ebur128=peak=true','-f','null','-'],capture_output=True,text=True).stderr; o=o[o.rindex('Summary'):]; return float(re.search(r'I:\s+(-?[\d.]+)',o)[1]),float(re.search(r'Peak:\s+(-?[\d.]+)',o)[1]),float(re.search(r'LRA:\s+([\d.]+)',o)[1])
    gain=-14-mesure(br)[0]; af=lambda x:'volume=%.2fdB,aresample=192000,alimiter=limit=%.4f:attack=3:release=70:level=disabled,aresample=48000,'%(x,db(-2))
    I=mesure(br,af(gain))[0]; gain+=-14-I; sortie=ICI+'son/%s.wav'%i
    subprocess.run(['ffmpeg','-y','-loglevel','error','-i',br,'-af',af(gain).rstrip(','),'-c:a','pcm_s24le',sortie],check=True); I,pk,lra=mesure(sortie)
    print('%-7s %.1f s, mesures %d/%d/%d/%d, %d bruitages, %.1f LUFS, crête %.1f dB, dynamique %.1f, gain %.1f'%(i,D,b2,b3,bf,be,len(rep),I,pk,lra,gain))
def R(a): return float(B.R.uniform(-a,a))
for i in sys.argv[1:]: mixe(i)

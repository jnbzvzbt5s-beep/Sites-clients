"""La bande-son du « Phare » : 75 à la noire (un temps = 0,8 s, une mesure = 3,2 s). Le même thème, en ré mineur dans le noir, en ré majeur quand la lampe s'allume."""
import os,sys,re,json,subprocess,numpy as np
from sons import *
import musiques as M
from scipy.io import wavfile
ICI=os.path.dirname(os.path.abspath(__file__))+'/'; D=43.2; N=int(D*SR); R=np.random.default_rng(11); TP=.8
db=lambda x:10**(x/20); T=B.T; dec=B.dec; pose=B.pose; norme=B.norme
fx=np.zeros((N,2)); env=np.zeros((N,2)); amb=np.zeros((N,2)); J=[]
def met(x,t,gain,pan=0,rev=.25,bus=None,nom=None):
    x=np.asarray(x,float); a=np.zeros((len(x),2))
    if x.ndim==1: p=(pan+1)*np.pi/4; a[:,0]=x*np.cos(p)*1.414; a[:,1]=x*np.sin(p)*1.414
    else: a[:]=x
    a*=db(gain); k=int(round(t*SR))
    if k<0: a=a[-k:]; k=0
    n=min(len(a),N-k)
    if n>0: (fx if bus is None else bus)[k:k+n]+=a[:n]; env[k:k+n]+=a[:n]*rev
    if nom: J.append((t,nom))
# ---------- la mer, le vent, le phare ----------
def houle(d,per=4.2,ph=0,grave=700,clair=.35):
    t=T(d); e=(.5-.5*np.cos(2*np.pi*(t/per+ph)))**1.7; e2=(.5-.5*np.cos(2*np.pi*(t/per+ph-.16)))**3; return norme(B.lp(B.br(d),grave)*(.35+.65*e)*2.2+B.bp(B.br(d),1200,6500)*(.1+.9*e2)*clair)
def deferle(d=1.9,fort=1):
    """un mur d'eau qui monte et passe"""
    n=int(d*SR); u=np.arange(n)/n; f=np.where(u<.38,(u/.38)**2.2,np.exp(-(u-.38)*4.2)); x=B.balaye(d,260,2600,.9,lambda v:np.interp(v,u,f)); g=B.lp(B.br(d),260)*f*2.4; h=B.hp(B.br(d),3000)*np.where(u<.38,(u/.38)**4,np.exp(-(u-.38)*3))*.35; return norme(x+g*fort+h)
def paquet(d=1.8): t=T(d); return norme(B.lp(B.br(d),190)*dec(t,.28)*3+B.bp(B.br(d),350,2600)*dec(t,.34)*1.5*np.minimum(1,t/.012)+B.hp(B.br(d),2600)*dec(t,.6)*.42*np.minimum(1,t/.05)+np.sin(2*np.pi*(48*t+40*.05*(1-np.exp(-t/.05))))*dec(t,.25)*.9)
def corne(f,d):
    t=T(d); e=np.minimum(1,t/.16)*np.minimum(1,(d-t)/.5); v=1+.004*np.sin(2*np.pi*4.6*t); p=2*np.pi*np.cumsum(f*v)/SR; return norme(sum(np.sin(k*p+k)/k**.8*np.exp(-((k*f-330)/520)**2) for k in range(1,16))*e)
def faisceau(d=1.5): return B.balaye(d,240,1500,.65,lambda u:np.sin(np.pi*u)**2.6)
def allume():
    """l'interrupteur, le contact, la lampe qui prend"""
    z=np.zeros(int(2.6*SR)); pose(z,interrupteur(),0,1); pose(z,B.levier(),.0,.7); t=T(1.1); pose(z,norme(np.sin(2*np.pi*100*t)*.5+np.sin(2*np.pi*200*t)*.35+np.sin(2*np.pi*400*t)*.2)*dec(t,.4)*np.minimum(1,t/.02),.02,.3); pose(z,B.impact(.6),.0,.8); t=T(2.2); pose(z,norme(B.hp(B.br(2.2),4000)*dec(t,.7)*np.minimum(1,t/.02)),.0,.28); return norme(z)
def toile(i):
    d=.75; t=T(d); return norme(B.bp(B.br(d),170+i*20,1500)*(dec(t,.05)+.55*np.exp(-((t-.13)/.03)**2)+.35*np.exp(-((t-.27)/.05)**2))*1.6+np.sin(2*np.pi*(88-i*8)*t)*dec(t,.09)*.8+B.hp(B.br(d),2600)*dec(t,.03)*.3)
def clapot(): d=R.uniform(.12,.3); t=T(d); f=R.uniform(380,820); return norme(np.sin(2*np.pi*(f*t+R.uniform(200,900)*t*t))*np.sin(np.pi*t/d)**2+B.bp(B.br(d),500,2200)*np.sin(np.pi*t/d)**3*.35)
def sable(d=1.1): t=T(d); return norme(B.hp(B.br(d),2400)*(R.random(len(t))>.72)*np.sin(np.pi*t/d)**.8+B.lp(B.br(d),500)*np.sin(np.pi*t/d)*1.4)
def mouette(k=1.):
    z=np.zeros(int(1.5*SR)); u0=0
    for i,d in enumerate((.42,.3,.26)):
        t=T(d); u=t/d; f=k*(1180+520*np.sin(np.pi*np.clip(u*1.5,0,1))-260*u); p=2*np.pi*np.cumsum(f)/SR; x=(np.sin(p)+.55*np.sin(2*p+.4)+.3*np.sin(3*p))*np.sin(np.pi*u)**.7*(1+.25*np.sin(2*np.pi*38*t)); pose(z,x,u0,1-.2*i); u0+=d+.07
    return B.lp(norme(z),4200)
ster=lambda f,*a:np.stack([f(*a),f(*a)],1)
met(ster(houle,D),0,-27,0,.05,amb); met(houle(D,6.1,.4,480,.2),0,-29,-.4,.05,amb)
for t in np.arange(.25,6.2,.43): met(clapot(),t+R.uniform(-.1,.1),R.uniform(-31,-25),R.uniform(-.7,.7),.2)
for t,f in ((.7,150),(2.1,132),(3.0,168)): met(B.bois(f,.07),t,-27,-.2,.4)
for t0,g in ((6.4,-8),(25.6,-8),(28.8,-5),(35.2,-9)): met(deferle(),t0-.72,g,0,.3,nom='vague')
met(corne(hz(38),1.7),7.3,-21,.5,1.1); met(corne(hz(45),1.5),10.4,-23,-.1,1.1)
met(B.balaye(.75,300,2200,.7),9.25,-13,0,.3,nom='panoramique')
met(gresille(.14),13.62,-23,0,.4); met(gresille(.1),13.9,-25,0,.4)
met(allume(),14.4,-4,0,.7,nom='la lampe'); met(corne(hz(38),2.4),14.75,-17,-.3,1); met(corne(hz(45),2.4),14.75,-20,.3,1)
for t,p in ((16,0),(19.2,-.5),(22.4,.4),(28.8+.8,-.4),(32,0),(41.6,0)): met(faisceau(),t-.75,-13,p,.5)
for i,t in enumerate((16.5,16.62,16.78,16.9,17.05)): met(clapot(),t,-22,(i-2)*.35,.3)
for i,t in enumerate((19.45,19.75,20.05)): met(toile(i),t,-8+i,(-.2,.2,0)[i],.35,nom='voile %d'%(i+1))
met(norme(B.craque()) if len(B.craque()) else 0,19.3,-24,.1,.4)
for i,(t,n) in enumerate(((23.2,86),(24.0,90),(24.8,93))): met(B.plop(420+60*i,.06),t,-10,(-.3,.1,.3)[i],.4,nom='message %d'%(i+1)); met(B.verre(hz(n),.7,.6),t+.03,-20,(-.3,.1,.3)[i],.6); met(etincelles([n,n+5],.07,.8),t+.05,-21,(-.3,.1,.3)[i],.6)
met(souffle(),22.75,-24,-.2,.2)
met(deferle(1.7),26.75,-10,0,.25,nom='la marée'); met(sable(),27.35,-12,0,.2,nom='le sable'); met(sable(.7),28.0,-19,.2,.2)
w=B.balaye(3.6,420,760,.45,lambda u:np.sin(np.pi*u)**.6*(1+.35*np.sin(u*23))); met(w,28.6,-17,-.2,.3); met(ster(houle,3.4,1.6,.2,900,.6),28.7,-16,0,.1)
for t,p,g in ((28.98,.6,-4),(30.35,-.7,-6),(31.2,.7,-9)): met(paquet(),t,g,p,.4,nom='paquet de mer')
met(mouette(),32.7,-24,-.6,.7); met(mouette(1.12),33.05,-28,.6,.9); met(mouette(.95),34.5,-26,.4,.8)
for i in range(5): met(pas(i),32.2+i*.5,-17,-.3+i*.12,.15)
met(B.porte(),33.3,-15,.4,.5,nom='la porte')
met(gresille(.14),37.2,-24,0,.4); met(gresille(.12),37.7,-22,0,.4)
met(allume(),38.4,-6,0,.7,nom='Studio Marcus'); met(etincelles([74,78,81,86,90],.06,1.4),38.6,-19,.1,.8); met(corne(hz(38),2.2),38.6,-19,-.2,1)
met(B.plop(560,.05),39.6,-15,0,.4,nom='adresse'); met(B.cloche(hz(86),1.4,.6),39.62,-23,0,.6); met(B.cloche(hz(93),1.4,.6),40.2,-26,.2,.6)
# ---------- la musique ----------
P=M.Partition(); m=lambda k,b=0:k*4+b
for c,pr,v,pan,rev in ((0,0,112,60,60),(1,46,108,44,70),(2,48,104,64,80),(3,42,116,76,60),(4,60,112,50,80),(5,52,92,64,90),(6,47,118,64,70),(7,73,96,80,70),(8,10,112,58,70),(10,9,84,84,80),(11,61,104,66,70),(12,45,96,40,50),(13,43,112,70,40),(14,49,96,64,90)): P.inst(c,pr,0,v,pan,rev)
AC={'Dm':(38,[57,62,65,69]),'Bb':(34,[58,62,65,70]),'Gm':(43,[55,58,62,67]),'As':(45,[57,62,64,69]),'A':(45,[57,61,64,69]),'D':(38,[62,66,69,74]),'AC':(37,[61,64,69,73]),'Bm':(35,[59,62,66,71]),'dim':(37,[58,61,64,67]),'C':(36,[60,64,67,72]),'G':(31,[59,62,67,74])}
def arp(c,t,ac,n,v,pas=.5,sens=(0,1,2,3,2,1,2,3)):
    a=AC[ac][1]
    for i in range(n): P.j(c,t+i*pas,pas*2.2,a[sens[i%8]]+(12 if c==1 else 0),v*(1.12 if i%4==0 else .92))
def nappe(c,t,d,ac,v,tr=0): P.j(c,t,d,[x+tr for x in AC[ac][1]],v)
def basse(t,d,ac,v,oc=0): P.j(13,t,d,AC[ac][0]+oc,v)
# le noir : piano seul, puis violoncelle
P.melodie(0,m(0),[(1.5,69),(.5,74),(2,77)],92); P.melodie(0,m(1),[(1.5,76),(.5,74),(2,70)],90)
for k,ac in ((0,'Dm'),(1,'Bb')): P.j(0,m(k),3.8,[AC[ac][0]+12,AC[ac][0]+19],64); arp(0,m(k,.5),ac,7,50); nappe(14,m(k),4,ac,40+k*8)
arp(1,m(1),'Bb',8,58)
P.melodie(3,m(2),[(1.5,67),(.5,70),(2,74)],96,-12); nappe(14,m(2),4,'Gm',52); basse(m(2),3.9,'Gm',72,-12); arp(0,m(2,.5),'Gm',7,46); P.j(6,m(2),1.5,43,60)
P.melodie(3,m(3),[(2,74),(1,73),(1,69)],98,-12); P.melodie(0,m(3),[(2,74),(1,73),(1,69)],78,12); nappe(14,m(3),2,'Bb',58); nappe(14,m(3,2),1.9,'A',60); basse(m(3),2,'Bb',74); basse(m(3,2),1.8,'A',74,-12); arp(1,m(3),'Bb',4,64); arp(1,m(3,2),'A',4,64)
# presque le silence, puis la lampe
P.j(13,m(4),2,26,58); P.j(0,m(4,.0),1.9,[50,57],58); P.j(0,m(4,1),1,69,50)
for i in range(10): P.j(6,m(4,1.2)+i*.08,.1,38,40+i*7)
P.j(6,m(4,2),2,38,122); nappe(2,m(4,2),2,'D',98); nappe(5,m(4,2),2,'D',88); P.melodie(4,m(4,2),[(.5,62),(.5,69),(1,74)],112); nappe(11,m(4,2),2,'D',80,-12); basse(m(4,2),2,'D',108,-12)
for i,h in enumerate([50,57,62,66,69,74,78,81,86,90]): P.j(1,m(4,2)+i*.07,1.6,h,96)
# le thème, en majeur
def grand(k,ac,l,v,der=False):
    P.melodie(4,m(k),l,v,0); P.melodie(2,m(k),l,v*.95,12); P.melodie(7,m(k),l,v*.7,12); nappe(14,m(k),4,ac,v*.66); nappe(5,m(k),4,ac,v*.6); basse(m(k),1.9,ac,v*.95); basse(m(k,2),1.9,ac,v*.9)
    arp(1,m(k),ac,8,v*.78); [P.j(12,m(k)+i*.5,.3,AC[ac][1][(0,2,1,3)[i%4]],v*.8*(1.1 if i%2==0 else .85)) for i in range(8)]; P.j(6,m(k),1,38 if ac!='AC' else 45,v); P.j(6,m(k,2.5),.4,45,v*.7); P.j(6,m(k,3),1,38,v*.8)
grand(5,'D',[(1.5,69),(.5,74),(2,78)],108); grand(6,'AC',[(1.5,76),(.5,73),(2,81)],112); P.j(10,m(5),2,86,70); P.j(10,m(6),2,88,70)
# la nuit : boîte à musique
P.melodie(8,m(7),[(.5,78),(.5,76),(.5,74),(.5,73),(1,74),(1,71)],104,12); arp(1,m(7),'Bm',8,60); nappe(14,m(7),4,'Bm',54); basse(m(7),3.9,'Bm',62); P.melodie(3,m(7),[(2,66),(2,62)],66,-12)
# le sable
P.melodie(3,m(8),[(2,70),(2,67)],100,-12); nappe(14,m(8),2,'Gm',66); nappe(14,m(8,2),2,'dim',74); basse(m(8),2,'Gm',84,-12); basse(m(8,2),2,'dim',88); arp(0,m(8),'Gm',4,62); arp(0,m(8,2),'dim',4,64)
for i in range(12): P.j(6,m(8,3)+i*.08,.1,43,44+i*6)
# la tempête : sixte, septième, puis la lumière
for b,ac,l in ((0,'Bb',[(1,77),(1,74)]),(2,'C',[(1,79),(1,76)])):
    P.melodie(11,m(9,b),l,118,-12); P.melodie(4,m(9,b),l,116); P.melodie(2,m(9,b),l,108,12); nappe(2,m(9,b),2,ac,92); nappe(5,m(9,b),2,ac,96); basse(m(9,b),1.9,ac,116); nappe(11,m(9,b),1.9,ac,88,-12)
    [P.j(12,m(9,b)+i*.25,.2,AC[ac][1][i%4],96 if i%2==0 else 78) for i in range(8)]; [P.j(6,m(9,b)+x,.6,h,v) for x,h,v in ((0,38,124),(.75,38,96),(1,45,112),(1.5,38,104),(1.75,45,96))]
# le matin
grand(10,'D',[(1.5,81),(.5,79),(2,78)],106); P.j(10,m(10),2,93,78); P.j(10,m(10,1.5),1,91,66); P.j(10,m(10,2),2,90,72)
# la question : piano seul
P.melodie(0,m(11),[(1,79),(1,76),(2,73)],88); nappe(14,m(11),2,'As',48); nappe(14,m(11,2),1.9,'A',50); P.j(0,m(11),3.6,[45,52],58); arp(0,m(11,.5),'As',3,44); arp(0,m(11,2.5),'A',3,44)
for i in range(10): P.j(6,m(11,3.2)+i*.08,.1,45,38+i*7)
# la réponse
grand(12,'D',[(1.5,69),(.5,74),(1,78),(1,81)],112); nappe(11,m(12),4,'D',74,-12); P.j(10,m(12),2,90,76)
for c,h,v in ((2,[74,78,81,86],96),(5,[62,66,69,74],84),(4,[62,69,74],100),(14,[50,57,62,66],84),(13,[26,38],104),(6,[38],118),(0,[38,50,62,69,74,78],84),(11,[50,57,62],72)): P.j(c,m(13),1.9,h,v)
for i,h in enumerate([62,66,69,74,78,81,86,90,93]): P.j(1,m(13)+i*.08,1.6,h,88)
mus=P.rendre(800,D); mus/=np.sqrt((mus[int(16*SR):int(22*SR)]**2).mean())/db(-15); tt=np.arange(N)/SR
mus*=np.interp(tt,[0,6.4,12.7,12.9,14.3,14.4,22.3,22.5,25.5,25.7,28.7,28.8,31.9,32.1,35.1,35.3,38.3,38.4,43.2],[db(8),db(7),db(6),db(6),db(4),1,1,db(6),db(6),db(4),db(3),db(-1),db(-1),0+1,1,db(8),db(7),1,1])[:,None]
fx+=B.reverbe(env,B.piece_reverbe(2.4))*.55
e=np.sqrt(np.convolve((fx**2).sum(1),np.ones(2400)/2400,'same')); c=np.clip(e/db(-13),0,1); c=np.convolve(c,np.hanning(6000)/np.hanning(6000).sum(),'same')
ambi=np.interp(tt,[0,14.3,14.6,25.5,25.7,32,32.4,35.2,38.4,43.2],[1,1.1,.6,.6,1.1,.9,.5,.8,.6,.7]); z=mus*(1-.28*c)[:,None]+fx+amb*ambi[:,None]; f=int(1.1*SR); z[-f:]*=np.cos(np.linspace(0,np.pi/2,f))[:,None]
z=np.stack([B.hp(z[:,k],32)-.3*B.lp(z[:,k],120)+.32*B.bp(z[:,k],700,3200)+.22*B.hp(z[:,k],3200) for k in (0,1)],1); z=np.tanh(z*.9)/.9; br=ICI+'phare-brut.wav'; wavfile.write(br,SR,(z/np.abs(z).max()*.7).astype('f4'))
def mesure(f,af=''):
    o=subprocess.run(['ffmpeg','-hide_banner','-i',f,'-af',af+'ebur128=peak=true','-f','null','-'],capture_output=True,text=True).stderr; o=o[o.rindex('Summary'):]; return [float(re.search(k,o)[1]) for k in (r'I:\s+(-?[\d.]+)',r'Peak:\s+(-?[\d.]+)',r'LRA:\s+([\d.]+)')]
g=-14-mesure(br)[0]; af=lambda x:'volume=%.2fdB,aresample=192000,alimiter=limit=%.4f:attack=3:release=80:level=disabled,aresample=48000,'%(x,db(-2))
for _ in range(2): g+=-14-mesure(br,af(g))[0]
subprocess.run(['ffmpeg','-y','-loglevel','error','-i',br,'-af',af(g).rstrip(','),'-c:a','pcm_s24le',ICI+'son-phare.wav'],check=True); print('%.1f LUFS, crête %.1f dB, dynamique %.1f'%tuple(mesure(ICI+'son-phare.wav')),'gain %.1f'%g); json.dump(sorted(J),open(ICI+'son-phare.json','w'),ensure_ascii=False)
rms=lambda x,a,c:np.sqrt((x[int(a*SR):int(c*SR)]**2).mean()+1e-12); dB=lambda x,a,c:20*np.log10(rms(x,a,c))
w=np.frombuffer(subprocess.run(['ffmpeg','-loglevel','error','-i',ICI+'son-phare.wav','-f','f32le','-'],capture_output=True).stdout,'<f4').reshape(-1,2).astype(float); tel=B.hp(w.mean(1),480,3)
for n,a,c in (('seul',0,3.2),('la foule',3.2,6.4),('dans le noir',6.4,9.6),('le voisin',9.6,12.8),('silence',12.8,14.4),('la lampe',14.4,16),('on vous trouve',16,19.2),('les voiles',19.2,22.4),('vous dormez',22.4,25.6),('le sable',25.6,28.8),('la tempête',28.8,32),('le matin',32,35.2),('la question',35.2,38.4),('Studio Marcus',38.4,41.6),('fin',41.6,43.2)): print('  %-15s %.0f dB, au téléphone %.0f, musique %.0f, bruitages %.0f'%(n,dB(w.mean(1),a,c),dB(tel,a,c),dB(mus.mean(1),a,c),dB(fx.mean(1),a,c)))

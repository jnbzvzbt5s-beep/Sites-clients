"""La bande-son du film : une musique originale en ré (120 à la noire, une mesure = 2 s) et les bruitages posés à l'image près."""
import os, sys, subprocess, re, numpy as np
ICI=os.path.dirname(os.path.abspath(__file__))+'/'; sys.path.insert(0,ICI+'../video')
import bruits as B, musiques as M
from scipy.io import wavfile
SR=48000; D=42.0; N=int(D*SR); R=np.random.default_rng(11)
db=lambda x:10**(x/20)
fx=np.zeros((N,2)); env=np.zeros((N,2)); amb=np.zeros((N,2)); J=[]
def met(x,t,gain,pan=0,rev=.25,bus=None,nom=None):
    x=np.asarray(x,float); a=np.zeros((len(x),2))
    if x.ndim==1: p=(pan+1)*np.pi/4; a[:,0]=x*np.cos(p)*1.414; a[:,1]=x*np.sin(p)*1.414
    else: a[:]=x
    a*=db(gain); k=int(round(t*SR)); 
    if k<0: a=a[-k:]; k=0
    n=min(len(a),N-k)
    if n>0: (fx if bus is None else bus)[k:k+n]+=a[:n]; env[k:k+n]+=a[:n]*rev
    if nom: J.append((t,nom))
# ---------- sons neufs ----------
def rideau(d,monte=False):
    """le rideau de fer : une lame toutes les quelques millisecondes, de plus en plus vite"""
    z=np.zeros(int((d+.5)*SR)); k=0; n=26
    for i in range(n):
        u=i/n; t=d*(u**(1/3) if not monte else 1-(1-u)**(1/3)); x=B.T(.06); f=B.R.uniform(700,1500); pas=B.norme(B.bp(B.br(.06),f,f*4)*B.dec(x,.008)+.6*np.sin(2*np.pi*f*.6*x)*B.dec(x,.012)); B.pose(z,pas,t,.35+.5*u if not monte else .8-.4*u)
    w=B.norme(B.bp(B.br(d),260,2400))*np.linspace(.1,.5,int(d*SR))*(1+.5*np.sin(2*np.pi*31*B.T(d))); B.pose(z,w,0,.5); return B.norme(z)
def claque():
    """le rideau touche le sol : tôle, bois et sol"""
    d=1.9; t=B.T(d); z=sum(a*np.sin(2*np.pi*f*t+i)*B.dec(t,k) for i,(f,a,k) in enumerate([(143,.7,.22),(231,.6,.26),(377,.5,.3),(612,.35,.22),(894,.3,.16),(1460,.2,.1)])); z+=B.bp(B.br(d),300,5000)*B.dec(t,.035)*1.1+B.hp(B.br(d),2500)*B.dec(t,.2)*.1; b=np.sin(2*np.pi*(44*t+40*.05*(1-np.exp(-t/.05))))*B.dec(t,.3)*1.5; e=np.zeros_like(z); B.pose(e,z*.35,.085); return B.norme(z+b+e)
def interrupteur(): z=np.zeros(int(.14*SR)); t=B.T(.05); B.pose(z,B.bp(B.br(.05),1800,8000)*B.dec(t,.0022),0,1); B.pose(z,B.bois(820,.006)[:int(.05*SR)],.003,.7); B.pose(z,B.bp(B.br(.05),1200,5000)*B.dec(t,.002),.045,.35); return B.norme(z)
def pas(i,loin=0):
    t=B.T(.22); f=1+.08*(-1)**i; z=B.norme(B.bp(B.br(.22),180*f,1500*f)*B.dec(t,.016)+.8*np.sin(2*np.pi*(78*f*t+26*.02*(1-np.exp(-t/.02))))*B.dec(t,.035)); q=np.zeros(int(.3*SR)); B.pose(q,z,0,1); B.pose(q,B.norme(B.bp(B.br(.1),700,4200)*B.dec(B.T(.1),.01)),.075,.32); return B.lp(q,2600-1500*loin)
def gresille(d): t=B.T(d); return B.norme((np.sign(np.sin(2*np.pi*100*t))*.5+B.hp(B.br(d),2000)*.5)*(np.sin(2*np.pi*23*t)>-.3)*np.minimum(1,t/.004))
def montee(d):
    """la tension avant la lumière"""
    n=int(d*SR); u=np.arange(n)/n; f=hz(50)*2**(u*2); s=sum(np.sign(np.sin(2*np.pi*np.cumsum(f*k)/SR))*.2 for k in (1,1.006,.5)); s=B.lp(s,900)+B.lp(s,3800)*u; w=B.balaye(d,300,7000,.6,lambda v:v**2); return B.norme((s*.5*u**2+w[:n]*.9)*(1-np.clip((u-.985)/.015,0,1)))
hz=B.hz
def etincelles(notes,pas_=.045,d=1.2): z=np.zeros(int((d+len(notes)*pas_+.3)*SR)); [B.pose(z,B.cloche(hz(m),d,.55),i*pas_,.55+.4*i/len(notes)) for i,m in enumerate(notes)]; return B.norme(z)
def refus():
    z=np.zeros(int(.8*SR)); t=B.T(.3)
    for k,m in ((0,50),(.17,46)): x=np.sin(2*np.pi*hz(m)*t)+.5*np.sin(2*np.pi*hz(m)*2*t)+.3*np.sin(2*np.pi*hz(m)*3.02*t); B.pose(z,x*B.dec(t,.09),k,1)
    return B.norme(z)
def ronron(d): t=B.T(d); return B.norme(B.lp(B.br(d),420)*(.5+.5*np.sin(2*np.pi*25*t))*np.sin(np.pi*np.clip((t%2.6)/2.4,0,1))**.7)
def souffle(): return B.norme(np.concatenate([B.balaye(1.1,260,520,.6),np.zeros(int(.12*SR)),B.balaye(1.2,480,230,.6)*.8]))
def tictac(d,i0=0):
    z=np.zeros(int(d*SR+4000))
    for i in range(int(d/.5)): t=B.T(.05); f=2600 if i%2 else 2050; B.pose(z,B.norme(np.sin(2*np.pi*f*t)*B.dec(t,.004)+B.bp(B.br(.05),2500,8000)*B.dec(t,.002)*.5),i*.5,.8)
    return z
# ---------- 1. le soir ----------
met(B.oiseaux(1.3),0,-31,.4,.4); met(B.porte(),.02,-21,.3,.4); met(B.bois(520,.012),.74,-17,.35,.2); met(B.bois(400,.016),.9,-15,.35,.2,nom='panneau'); met(interrupteur(),1.2,-10,.1,.25,nom='lumière')
met(rideau(.58),1.42,-13,0,.3); met(claque(),2.0,-3.5,0,.5,nom='rideau')
met(B.grillons(5.6),2.6,-37,-.5,.3,amb); met(B.vent(4.5,300),3,-34,.2,.4,amb); met(B.chouette(),4.55,-22,.5,.8)
for i in range(6): met(pas(i),3.5+i*.5,-15+min(0,i-1)*2,-.65+i*.12,.3,nom='pas')
met(B.elan(.92),7.08,-15,0,.3); met(B.ouvre(),7.9,-16,0,.2)
for i in range(9): met(B.touche(),8.02+(i+1)*.085,-12.5,(-.3,.0,.1,.15,-.1,0,.25,.1,.2)[i],.06,nom='touche')
met(B.appui(),8.87,-14,.3,.1); met(refus(),9.0,-7,0,.35,nom='aucun site'); met(B.lp(claque(),900),9.0,-16,0,.4); met(B.balaye(.35,1500,220,.5),9.7,-22,0,.3)
# ---------- 2. ailleurs ----------
met(B.grillons(3.6),10.1,-38,-.5,.3,amb); met(B.vent(3.6,260),10.2,-29,-.2,.5,amb)
for i in range(6): met(pas(i,.12*i),10.25+i*.5,-15-i*2.1,.1+i*.14,.35+.06*i,nom='pas')
met(interrupteur(),11.6,-14,0,.4,nom='lanternes'); met(interrupteur(),12.1,-24,-.6,.6); met(interrupteur(),12.9,-22,.7,.6)
for t,d in ((13.42,.08),(13.58,.04),(13.72,.2)): met(gresille(d),t,-23,0,.3)
met(montee(1.5),12.48,-15,0,.2)
# ---------- 3. la lumière ----------
met(rideau(.4,True),14.0,-14,0,.3); met(B.impact(1),14.0,-5,0,.45,nom='lumière'); met(etincelles([74,78,81,86,90,93,98]),14.02,-14,.1,.7)
for t,m,p in ((14.5,86,-.4),(14.75,90,0),(15.0,93,.4)): met(B.cloche(hz(m),.9,.5),t,-20,p,.6)
met(B.elan(.8),15.2,-13,0,.3); met(B.impact(1),16.0,-7,0,.35,nom='téléphone'); met(B.bois(260,.03),16.0,-13,0,.3); met(B.appui(),16.5,-9,.1,.1,nom='appui'); met(etincelles([81,86,90],.075,.9),16.53,-15,.1,.4)
met(B.balaye(.6,2600,300,.5),16.98,-14,0,.3)
for i in range(16): met(B.plop(330*2**(i%8/12*1.6),.035),17.03+i*.03,-22,R.uniform(-.8,.8),.2)
met(B.elan(.42),17.58,-13,0,.2)
# ---------- 4. les six boutiques ----------
for i in range(6): met(B.balaye(.26,700,4200,.5),18+i-.13,-17,-.3+.12*i,.2); met(B.impact(.7),18+i,-13.5,0,.25,nom='boutique')
met(B.craque(),18.08,-9,-.1,.25); met(B.satin(),18.1,-18,0,.2); met(B.bouchon(),19.02,-8,.1,.3); met(B.verse(.8,1),19.12,-9,.1,.2); met(B.trinque(),20.05,-9,-.1,.4); met(B.mousse(.8),20.1,-17,0,.2); met(B.levier(),20.45,-15,.1,.2)
u=np.linspace(0,1,int(.62*SR)); sc=B.lp(sum(np.sign(np.sin(2*np.pi*np.cumsum(f*(.25+1.5*np.abs(np.sin(u*np.pi*3))))/SR)) for f in (196,293.7,370)),2600)*np.abs(np.sin(u*np.pi*3))**.5; met(B.norme(sc),21.06,-15,.1,.2,nom='scratch'); met(B.sillon(.9),21.0,-13,0,.1)
met(B.garnit()[:int(.9*SR)],22.03,-13,0,.2); met(B.feu(.95),22.0,-20,.1,.2); met(B.facettes(.8,[86,90,93,98,102]),23.02,-13,0,.6); met(B.verre(3150,1,.9),23.03,-17,.1,.5)
# ---------- 5. la nuit ----------
met(interrupteur(),23.98,-8,.2,.3,nom='nuit'); met(tictac(5.5),24.0,-29,.45,.2,amb); met(B.grillons(5),24.2,-39,-.6,.3,amb)
for i in range(2): met(souffle(),24.25+i*2.6,-28,-.4,.25)
met(ronron(5.3),24.3,-31,.25,.1,amb)
for i,(t,n) in enumerate(((25,(86,90,93)),(26,(88,91,95)),(27,(90,93,98)),(28,(93,98,102)))):
    z=np.zeros(int(1.4*SR)); v=B.T(.3); B.pose(z,B.lp(np.sin(2*np.pi*152*v)*(.6+.4*np.sign(np.sin(2*np.pi*31*v))),700)*np.sin(np.pi*v/.3)**.3,0,.3); [B.pose(z,(np.sin(2*np.pi*hz(m)*B.T(.9))+.25*np.sin(2*np.pi*hz(m)*3.9*B.T(.9))*B.dec(B.T(.9),.03))*B.dec(B.T(.9),.2),k*.085,.9) for k,m in enumerate(n)]; met(B.norme(z),t,-10,.35,.35,nom='message'); met(B.plop(420,.04),t+.03,-21,.35,.2)
met(B.oiseaux(2.6),28.7,-25,-.4,.4)
# ---------- 6. le matin ----------
met(B.balaye(.7,300,5200,.5),29.5,-19,0,.4); met(B.oiseaux(3.6),30.1,-26,.5,.4); met(rideau(.62,True),30.27,-15,0,.3); met(B.porte(),31.2,-9,.3,.45,nom='porte')
for i in range(5): met(pas(i),30.0+i*.5,-18,-.6+i*.13,.25)
met(etincelles([86,90,93],.07,.8),32.3,-18,.1,.4)
# ---------- 7. à vous ----------
met(B.balaye(1.1,2400,280,.6),34.0,-19,0,.4); met(etincelles([74,78,81,86,90,93],.07),34.85,-15,0,.7); met(B.impact(.8),35.0,-9,0,.4,nom='titre'); met(etincelles([81,86,93],.09),36.02,-15,0,.6,nom='logo'); met(B.impact(1),37.0,-7,0,.4,nom='prix'); met(B.cloche(hz(86),1.6,.9),37.0,-16,0,.6)
met(B.plop(420,.05),38.5,-10,0,.3,nom='adresse'); met(etincelles([86,90,93,98],.06),38.53,-14,0,.6); met(B.porte(),40.0,-14,-.2,.5,nom='porte')

# ---------- la musique ----------
p=M.Partition(); I=p.inst
I(0,0,vol=112,pan=58,rev=55); I(1,48,vol=84,pan=64,rev=80); I(2,42,vol=96,pan=50,rev=80); I(3,45,vol=100,pan=76,rev=60); I(4,33,vol=112,pan=64,rev=10); I(5,9,vol=78,pan=82,rev=70); I(6,8,vol=112,pan=48,rev=80); I(7,61,vol=74,pan=70,rev=60); I(8,49,vol=70,pan=64,rev=90); I(10,11,vol=96,pan=70,rev=70); I(11,25,vol=88,pan=36,rev=50); I(12,60,vol=70,pan=56,rev=80)
b=lambda m:m*4
# le soir : piano seul, si mineur
p.j(0,b(0),7,[47,54,62],58); p.melodie(0,b(0)+.5,[(1.5,78),(1,76),(1,74)],66); p.j(0,b(1),4,[35,47],84); p.melodie(0,b(1)+1,[(1.5,73),(1.5,74)],56)
for k,(m,a) in enumerate(((2,[43,50,59]),(3,[42,49,57]))):
    p.j(0,b(m),4,a,52); p.j(1,b(m),4,[x+12 for x in a],34+k*4)
    for q in range(8): p.j(3,b(m)+q*.5,.3,[a[1]+12,a[2]+12,a[1]+24,a[2]+12][q%4],50+(q%4==0)*12)
p.melodie(0,b(2)+.5,[(1,78),(.5,79),(2,74)],62); p.melodie(0,b(3)+.5,[(1,76),(.5,78),(1.5,73)],62)
p.j(3,b(4),.4,[47,59],62); [p.j(3,b(4)+q*.5,.2,71 if q%2 else 66,44+q*3) for q in range(1,2)]  # l'écran : presque rien
# ailleurs : le violoncelle
p.melodie(2,b(5),[(1.5,62),(.5,61),(2,59)],84); p.j(0,b(5),4,[35,47,54],54); p.j(1,b(5),4,[59,62,66],36)
p.j(1,b(6),3.5,[57,62,64,69],46); p.j(8,b(6),3.5,[45,57,64],40); [p.j(0,b(6)+q*.5,.4,69,40+q*7) for q in range(7)]
# la lumière : tout l'orchestre, ré majeur
A={'D':(38,[62,66,69,74]),'A':(45,[61,64,69,73]),'A/C#':(37,[61,64,69,73]),'Bm':(47,[62,66,71,74]),'G':(43,[62,67,71,74]),'Em':(40,[64,67,71,76]),'A7':(45,[61,64,67,73]),'D/F#':(42,[62,66,69,74])}
def plein(m,ks,v=0,mel=None,cuivre=True):
    """une mesure pleine ; ks : un accord ou deux"""
    ks=ks if isinstance(ks,list) else [ks,ks]
    for h,k in enumerate(ks):
        ba,ac=A[k]; t=b(m)+h*2
        for q in (0,.75,1.5): p.j(4,t+q,.55 if q<1.5 else .4,ba,104+v)
        for q in (0,.75,1.25): p.j(0,t+q,.4,ac+[ac[0]-12],88+v if q==0 else 74+v)
        for q in range(4): p.j(11,t+q*.5,.3,[ac[1],ac[2],ac[3],ac[2]][q],64+v)
        for q in range(8): p.j(3,t+q*.25,.18,[ac[0],ac[2],ac[1],ac[3],ac[2],ac[1],ac[3],ac[2]][q]+12,56+(q%4==0)*14+v)
        p.j(1,t,2,ac,66+v); p.j(8,t,2,[ba+12,*ac[:3]],58+v)
        if cuivre and h==0: p.j(7,t,.35,ac,78+v); p.j(7,t+.75,.3,ac,66+v)
    if mel: p.melodie(5,b(m),mel,74+v,12); p.melodie(1,b(m),mel,84+v); p.melodie(0,b(m),mel,82+v)
TH=[(.75,78),(.75,81),(.5,83),(1,81),(.5,78),(.5,76)]
plein(7,'D',0,TH); plein(8,['A/C#','A'],2,[(.75,76),(.75,78),(.5,81),(1.5,76),(.5,73)])
plein(9,'Bm',4,[(.75,78),(.75,81),(.5,83),(1,86),(.5,83),(.5,81)]); plein(10,'G',5,[(.75,83),(.75,81),(.5,79),(1,78),(1,79)]); plein(11,['D/F#','A'],8,[(.75,78),(.75,81),(.5,86),(1,85),(.95,88)])
# la nuit : boîte à musique, le même thème, à demi-voix
p.inst(13,10,vol=112,pan=58,rev=90)
for m,ac,me in ((12,[50,57,66],[(.75,78),(.75,81),(.5,83),(1.5,81),(.5,78)]),(13,[47,54,62],[(.75,78),(.75,81),(.5,83),(2,86)]),(14,[43,50,59],[(.75,83),(.75,81),(.5,79),(1,78),(1,76)])):
    p.melodie(13,b(m),me,78,0,1.4); L=2 if m==14 else 4; p.j(6,b(m),L-.2,[x+12 for x in ac],46); p.j(1,b(m),L,[x+12 for x in ac],32+(m-12)*7); p.j(10,b(m)+2,1.8,(69 if m==14 else ac[2]+12),44)
p.j(8,b(14)+2,2,[57,61,64,69],50); [p.j(3,b(14)+2+q*.25,.2,[57,61,64,69,73,76,81,85][q],46+q*6) for q in range(8)]
# le matin et la fin
plein(15,'D',-8,TH,False); plein(16,['G','A'],-3,[(.75,83),(.75,81),(.5,79),(.75,78),(.75,81),(.5,76)],False)
plein(17,['Bm','G'],-4,[(2,78),(1,79),(1,81)],False); plein(18,'D',0,[(.75,78),(.75,81),(.5,83),(1,81),(1,78)]); plein(19,['G','A'],4,[(.75,83),(.75,81),(.5,79),(1,81),(.95,85)])
for i,k in enumerate([38,45,50,54,57,62,66,69,74,78,81,86]): p.j(0,b(20)+i*.03,4,k,96); 
p.j(1,b(20),3.6,[62,66,69,74,78],78); p.j(8,b(20),3.6,[50,57,62,66],70); p.j(4,b(20),3,38,110); p.j(5,b(20),3,[90,98],78); p.j(7,b(20),2.4,[62,66,69,74],70); p.j(12,b(20),3,[50,57,62],62); [p.j(5,b(20)+.5+i*.25,1.5,n,62) for i,n in enumerate((86,90,93,98))]
mus=p.rendre(500,D)
# batterie fabriquée
def kick(): t=B.T(.4); return B.norme(np.sin(2*np.pi*(48*t+105*.028*(1-np.exp(-t/.028))))*B.dec(t,.12)+.25*B.bp(B.br(.4),1500,6000)*B.dec(t,.003))
def clap():
    z=np.zeros(int(.4*SR))
    for k in (0,.011,.023): t=B.T(.05); B.pose(z,B.bp(B.br(.05),900,4200)*B.dec(t,.006),k,.8)
    t=B.T(.3); B.pose(z,B.bp(B.br(.3),1000,5000)*B.dec(t,.065),.03,.8); return B.norme(z)
def hat(o=0): d=.24 if o else .07; t=B.T(d); return B.norme(B.hp(B.br(d),7200)*B.dec(t,.07 if o else .014))
def cymbale(): t=B.T(2.6); return B.norme(B.hp(B.br(2.6),3200)*B.dec(t,.55)+.4*B.bp(B.br(2.6),5000,11000)*B.dec(t,.9))
bat=np.zeros((N,2)); K=[]
def bt(x,t,g,pan=0): met(x,t,g,pan,.1,bat)
for m in list(range(7,12))+list(range(15,20)):
    v=0 if 7<=m<12 or m>=18 else -4
    for q in range(4):
        t=m*2+q*.5
        if not(m==11 and q==3): bt(kick(),t,-8+v); K.append(t)
        if q%2: bt(clap(),t,-14+v,.05)
        for e in range(4): bt(hat(e==2),t+e*.125,(-27,-31,-24,-30)[e]+v,.35)
for t in (14,18,35,37,40): bt(cymbale(),t,-19 if t!=40 else -17,-.2)
for i in range(6): bt(clap(),23.5+i*.0833,-20+i*1.6)  # roulement vers la nuit
for i in range(8): bt(clap(),39.5+i*.0625,-23+i*1.4)
# un trait de basse synthétique sous le plein
sub=np.zeros(N)
for m,ns in {7:[38]*2,8:[37,33],9:[35]*2,10:[31]*2,11:[30,33],15:[38]*2,16:[31,33],17:[35,31],18:[38]*2,19:[31,33],20:[38]*2}.items():
    for h,k in enumerate(ns): t=B.T(1.0 if m<20 else 1.9); x=(np.sin(2*np.pi*hz(k)*t)+.28*np.sin(2*np.pi*hz(k)*2*t))*np.minimum(1,t/.006)*np.minimum(1,(t[-1]-t)/.03); B.pose(sub,x,m*2+h,.9 if m<20 else .8*(h==0))
pompe=np.ones(N)
for t in K: i=int(t*SR); n=min(N-i,int(.3*SR)); pompe[i:i+n]=np.minimum(pompe[i:i+n],1-.5*np.exp(-np.arange(n)/SR/.075))
rms=lambda x,a,c:np.sqrt((x[int(a*SR):int(c*SR)]**2).mean()+1e-12)
mus/=rms(mus,14,24)/db(-19); tt=np.arange(N)/SR
niv=np.interp(tt,[0,7.8,8.05,9.9,10.1,12,13.72,13.76,13.98,14,23.9,24,29.4,30,34,35,42],[db(9),db(9),db(3),db(3),db(9),db(8),db(8),0,0,1,1,db(9),db(8),db(2),db(1),1,1])
mus*=niv[:,None]*pompe[:,None]; mus+=(sub*db(-19)*pompe)[:,None]
def ecrete(x): return np.tanh(x*1.15)/1.15
fx+=B.reverbe(env,B.piece_reverbe(1.7))*.55
e=np.sqrt(np.convolve((fx**2).sum(1),np.ones(2400)/2400,'same')); c=np.clip(e/db(-18),0,1); c=np.convolve(c,np.hanning(6000)/np.hanning(6000).sum(),'same')
z=mus*(1-.30*c)[:,None]+bat*db(-1)+fx*db(1)+amb; f=int(1.3*SR); z[-f:]*=np.cos(np.linspace(0,np.pi/2,f))[:,None]**1.3
z=np.stack([B.hp(z[:,k],28) for k in (0,1)],1); z=ecrete(z*1.0); br=ICI+'son-brut.wav'; wavfile.write(br,SR,(z/np.abs(z).max()*.7).astype('f4'))
def mesure(f,af=''):
    o=subprocess.run(['ffmpeg','-hide_banner','-i',f,'-af',af+'ebur128=peak=true','-f','null','-'],capture_output=True,text=True).stderr; o=o[o.rindex('Summary'):]; return [float(re.search(k,o)[1]) for k in (r'I:\s+(-?[\d.]+)',r'Peak:\s+(-?[\d.]+)',r'LRA:\s+([\d.]+)')]
g=-14-mesure(br)[0]; af=lambda x:'volume=%.2fdB,aresample=192000,alimiter=limit=%.4f:attack=3:release=70:level=disabled,aresample=48000,'%(x,db(-2))
for _ in range(2): g+=-14-mesure(br,af(g))[0]
subprocess.run(['ffmpeg','-y','-loglevel','error','-i',br,'-af',af(g).rstrip(','),'-c:a','pcm_s24le',ICI+'son.wav'],check=True); print('%.1f LUFS, crête %.1f dB, dynamique %.1f'%tuple(mesure(ICI+'son.wav')),'gain %.1f'%g)
import json; json.dump(sorted(J),open(ICI+'son.json','w'),ensure_ascii=False)
# contrôle : niveau par scène, en entier et sur un haut-parleur de téléphone ; frottements et notes hors gamme
_,w=wavfile.read(br); w=np.frombuffer(subprocess.run(['ffmpeg','-loglevel','error','-i',ICI+'son.wav','-f','f32le','-'],capture_output=True).stdout,'<f4').reshape(-1,2).astype(float); tel=B.hp(w.mean(1),480,3); dB=lambda x,a,c:20*np.log10(rms(x,a,c))
for n,a,c in (('soir',0,2),('nuit',2,8),('écran',8,10),('ailleurs',10,14),('lumière',14,18),('rafale',18,24),('chambre',24,30),('matin',30,34),('à vous',34,40),('dernier accord',40,42)): print('  %-15s %.0f dB, au téléphone %.0f, musique/bruitages %+.0f'%(n,dB(w.mean(1),a,c),dB(tel,a,c),20*np.log10(rms(mus.mean(1),a,c)/rms((fx+bat).mean(1),a,c))))
G={2,4,6,7,9,11,1}; no=[x for x in p.n if x[0]!=9]; print('hors gamme :',[(x[1]/4,x[3]) for x in no if x[3]%12 not in G][:8]); fr={}
for i,x in enumerate(no):
    for y in no[i+1:]:
        d=min(x[1]+x[2],y[1]+y[2])-max(x[1],y[1])
        if d>.7 and abs(x[3]-y[3]) in (1,13): fr[(round(max(x[1],y[1])/2,1),min(x[3],y[3]),max(x[3],y[3]),x[0],y[0])]=round(d,1)
print('frottements longs :',fr)

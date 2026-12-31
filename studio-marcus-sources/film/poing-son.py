"""La bande-son de « Vos excuses ? » : ré mineur, 150 à la noire (un temps = 0,4 s, une mesure = 1,6 s). Tout est fabriqué ici."""
import os,sys,re,json,subprocess,numpy as np
from sons import *
import musiques as M
from scipy.io import wavfile
ICI=os.path.dirname(os.path.abspath(__file__))+'/'; D=25.6; N=int(D*SR); R=np.random.default_rng(5); TP=.4
db=lambda x:10**(x/20); T=B.T; dec=B.dec; pose=B.pose; norme=B.norme
fx=np.zeros((N,2)); env=np.zeros((N,2)); bat=np.zeros((N,2)); J=[]
def met(x,t,gain,pan=0,rev=.2,bus=None,nom=None):
    x=np.asarray(x,float); a=np.zeros((len(x),2))
    if x.ndim==1: p=(pan+1)*np.pi/4; a[:,0]=x*np.cos(p)*1.414; a[:,1]=x*np.sin(p)*1.414
    else: a[:]=x
    a*=db(gain); k=int(round(t*SR))
    if k<0: a=a[-k:]; k=0
    n=min(len(a),N-k)
    if n>0: (fx if bus is None else bus)[k:k+n]+=a[:n]; env[k:k+n]+=a[:n]*rev
    if nom: J.append((t,nom))
# ---------- les coups ----------
def cogne(f=52,d=1.1,dur=1):
    """un mot qui s'écrase : grosse caisse, bois, claque"""
    t=T(d); z=np.sin(2*np.pi*(f*t+95*.035*(1-np.exp(-t/.035))))*dec(t,.13)*.8+norme(B.bp(B.br(d),350,1800)*dec(t,.045))*1.1+norme(B.bp(B.br(d),1800,7000)*dec(t,.025))*.8*dur; return norme(np.tanh(z*2.2))*.8
def claquage():
    z=np.zeros(int(.5*SR))
    for k in (0,.009,.02): t=T(.06); pose(z,B.bp(B.br(.06),800,5200)*dec(t,.007),k,.8)
    t=T(.45); pose(z,norme(B.bp(B.br(.45),900,6500)*dec(t,.09)),.028,.9); pose(z,np.sin(2*np.pi*190*t)*dec(t,.05),0,.7); return norme(np.tanh(z*1.6))
def verres(d=1.5,n=70):
    """la vitre : un éclatement, puis les morceaux qui tombent"""
    z=np.zeros(int((d+.8)*SR)); t=T(.5); pose(z,norme(B.hp(B.br(.5),2600)*dec(t,.07)),0,1); pose(z,norme(B.bp(B.br(.5),900,4200)*dec(t,.025)),0,.9)
    for i in range(n): u=(i/n)**1.7*d; pose(z,B.verre(R.uniform(2300,6800),R.uniform(.08,.35),R.uniform(.12,.45)),u+R.uniform(0,.02),R.uniform(.12,.55)*(1-u/d*.75))
    return norme(z)
def poing():
    t=T(.6); return norme(np.tanh(2.2*(np.sin(2*np.pi*(58*t+150*.03*(1-np.exp(-t/.03))))*dec(t,.12)+norme(B.bp(B.br(.6),300,2600)*dec(t,.02))*1.1+norme(B.bp(B.br(.6),2000,9000)*dec(t,.006))*.8)))
def ressort(d=.55): t=T(d); f=150+130*np.exp(-t/.12)+40*np.sin(2*np.pi*27*t)*np.exp(-t/.25); return norme(np.sin(2*np.pi*np.cumsum(f)/SR+1.4*np.sin(2*np.pi*np.cumsum(f*2.01)/SR))*dec(t,.17)*np.minimum(1,t/.004))
def acier(f=96,d=1.8): t=T(d); return norme(np.tanh(1.5*sum(a*np.sin(2*np.pi*f*r*t+i)*dec(t,k) for i,(r,a,k) in enumerate([(1,1,.5),(1.62,.7,.4),(2.41,.6,.34),(3.83,.45,.26),(5.7,.35,.18),(8.3,.22,.1)]))+norme(B.bp(B.br(d),400,6000)*dec(t,.02))*1.2))
def chaine(d=.5):
    z=np.zeros(int((d+.2)*SR))
    for i in range(int(d*34)): t=T(.06); f=R.uniform(1500,3600); pose(z,(np.sin(2*np.pi*f*t)+.6*np.sin(2*np.pi*f*1.47*t))*dec(t,.009)+B.hp(B.br(.06),3000)*dec(t,.002)*.4,i/34+R.uniform(0,.012),R.uniform(.3,1)*(.4+.6*i/(d*34)))
    return norme(z)
def souffle_(d,f0,f1): return B.balaye(d,f0,f1,.6,lambda u:u**2*(1-np.clip((u-.9)/.1,0,1)))
def tiroir(i=0):
    """la caisse : levier, sonnette, pièces"""
    z=np.zeros(int(1.3*SR)); t=T(.12); pose(z,norme(B.bp(B.br(.12),500,3800)*dec(t,.014)),0,.8); pose(z,B.bois(150,.05),.012,.7)
    for f,k,g in ((2637,.03,.9),(3520,.045,.7),(5274,.03,.35)): pose(z,B.cloche(f,1.1,.7),k,g)
    for j in range(16): pose(z,B.verre(R.uniform(3400,7600),.12,.16),.07+R.uniform(0,.42),R.uniform(.12,.42))
    return norme(z)
def fissure():
    z=np.zeros(int(.5*SR))
    for i in range(16): t=T(.03); pose(z,B.hp(B.br(.03),1500)*dec(t,.0022),(i/16)**1.6*.26+R.uniform(0,.01),R.uniform(.3,1))
    t=T(.3); pose(z,norme(B.bp(B.br(.3),200,1200)*dec(t,.05)),0,.7); return norme(z)
def coeur():
    z=np.zeros(int(.5*SR))
    for k,g in ((0,1),(.16,.7)): t=T(.26); pose(z,np.sin(2*np.pi*(46*t+24*.03*(1-np.exp(-t/.03))))*dec(t,.06),k,g)
    return norme(np.tanh(z*2))
def geint(l=((57,.2),(56,.2),(55,.36))):
    """l'excuse geint : une trompette bouchée qui descend"""
    z=np.zeros(int(1*SR)); k=0
    for i,(m,d) in enumerate(l): t=T(d); f=hz(m+12)*(1-.05*(t/d)**2*(i==len(l)-1)*1.6); ph=2*np.pi*np.cumsum(f*(1+.012*np.sin(2*np.pi*6.5*t)))/SR; s=sum(np.sin(ph*h)/h**.7 for h in range(1,9)); w=.5+.5*np.sin(np.pi*np.minimum(1,t/d*1.15)); s=B.lp(s,900)*(1-w)+B.bp(s,900,2600)*w*1.6; pose(z,s*np.minimum(1,t/.015)*np.minimum(1,(d-t)/.03),k,1); k+=d
    return norme(z)
def tic(f=2400): t=T(.03); return norme(np.sin(2*np.pi*f*t)*dec(t,.003)+B.hp(B.br(.03),3000)*dec(t,.0015)*.5)
# ---------- 1. il vous cherche ----------
for i,t in enumerate((0,.4,.8)): met(cogne(50+i*3),t,-5+i*.8,0,.35,nom='mot'); met(claquage(),t,-7,.1,.35)
for i in range(16): met(tic(2100 if i%4 else 2700),i*.1,-19+i*.4,.5*(-1)**i,.1)
met(souffle_(.62,260,5200),.98,-14,0,.2); met(B.grillons(1.5),0,-40,-.5,.2)
# ---------- 2. il trouve les autres ----------
for i in range(7): met(B.touche(),1.6+i*.045,-10,-.3+i*.09,.05)
for i,t in enumerate((2.0,2.4,2.8)): met(cogne(60+i*6,.6,.8),t,-8.5,(-.2,0,.2)[i],.2,nom='concurrent'); met(B.plop(420+i*110,.05),t,-17,0,.2)
t=3.2; i=0
while t<3.98: u=(t-3.2)/.8; met(tic(1500+1500*u),t,-14+7*u,.4*(-1)**i,.05); t+=.075*(1-u)**1.2+.014; i+=1
met(souffle_(.8,300,8000),3.2,-8,0,.15); met(cogne(44,1.6),4.0,-2.5,0,.6,nom='et vous ?'); met(claquage(),4.0,-10,0,.6); met(acier(73,2),4.0,-13,0,.7)
# ---------- 3. la caisse ----------
met(souffle_(.25,500,4000),4.56,-17,0,.2)
for i,t in enumerate((4.8,5.2,5.6,6.0)): met(tiroir(),t,-10,.12*(-1)**i,.25,nom='caisse')
met(cogne(50),4.8,-7,0,.25); met(cogne(56),5.2,-9,0,.25); met(cogne(42,1.4),6.4,-4,0,.5,nom='vous'); met(claque(),6.4,-11,0,.5); met(cogne(50),6.8,-9,0,.4)
for i,t in enumerate((6.4,6.8,7.2,7.6)): met(B.lp(tiroir(),2600),t,-20,0,.3)
met(B.grillons(1.5),6.75,-25,.4,.4); met(B.vent(1.3,340),6.6,-20,-.2,.5)
for i in range(4): met(B.balaye(.14,900,2600,.6),6.98+i*.2,-25,-.6+i*.4,.3)
# ---------- 4. vos excuses ? ----------
met(cogne(40,1.8),8.0,-2,0,.7,nom='excuses'); met(claquage(),8.0,-9,0,.7); met(acier(65,2.2),8.0,-14,0,.8)
met(fissure(),8.8,-8,-.2,.4,nom='fêlure'); met(fissure(),9.2,-6,.2,.4,nom='fêlure'); met(coeur(),8.4,-8,0,.2); met(coeur(),8.8,-7,0,.2); met(coeur(),9.2,-6,0,.2); met(montee(.8),8.8,-11,0,.2)
# ---------- 5. trois excuses, trois coups ----------
for k,(t,n) in enumerate(((9.6,((57,.2),(56,.2),(55,.36))),(12.0,((57,.14),(57,.14),(55,.2),(52,.3))),(14.4,((55,.14),(57,.14),(60,.18),(59,.32))))):
    met(B.plop(300,.05),t,-13,0,.2); met(geint(n),t+.02,-12.5,.1,.25)
met(ressort(),10.06,-14,-.5,.2); met(souffle_(.16,500,5000),10.24,-9,-.3,.1); met(poing(),10.4,-1.5,0,.35,nom='gant'); met(verres(),10.4,-7,0,.35)
met(chaine(.4),12.32,-17,.4,.3); met(souffle_(.32,160,1800),12.49,-8,.4,.2); met(acier(92),12.8,-4,0,.45,nom='boulet'); met(poing(),12.8,-4,0,.3); met(verres(),12.8,-7,0,.35)
met(souffle_(.3,240,3200),14.9,-8,.3,.2); met(acier(147,1.2),15.2,-6,0,.4,nom='masse'); met(poing(),15.2,-2,0,.3); met(verres(),15.2,-7,0,.35)
met(cogne(54),16.4,-5,0,.3,nom='vous payez'); met(cogne(46),16.6,-4,0,.4); met(claquage(),16.6,-12,0,.4); met(tiroir(),16.6,-16,.1,.3)
for i,t in enumerate((15.36,15.46,15.56)): met(B.balaye(.18,600,3600,.5),t-.05,-18,(-.4,.4,0)[i],.2); met(B.bois(210+i*40,.03),t+.12,-15,(-.4,.4,0)[i],.2)
# ---------- 6. la vidéo dans la vidéo ----------
for i,t in enumerate((17.6,18.0,18.4)): met(cogne(44+i*2,1.4),t,-3.5+i*.5,0,.6,nom='concurrent voit'); met(claquage(),t,-8,0,.6)
for i in range(5): met(coeur(),18.8+i*.4,-9+i*.8,0,.2)
for i in range(24): met(tic(2100 if i%4 else 2700),17.6+i*.1,-20+i*.3,.5*(-1)**i,.15)
met(montee(1.6),19.2,-10,0,.2)
for t in (20.0,20.38,20.6,20.72): met(B.balaye(.3,400,5200,.5),t-.15,-14,0,.2)
# ---------- 7. écrivez avant lui ----------
for i,t in enumerate((20.8,21.2,21.6)): met(cogne(44+i*3,1.4),t,-3+i*.3,0,.45,nom='écrivez'); met(claquage(),t,-12,0,.4)
met(acier(73,2),20.8,-14,0,.6); met(B.plop(420,.05),22.4,-8,0,.2,nom='adresse'); met(cogne(60,.7),22.4,-9,0,.3); met(etincelles([86,89,93,98],.05,1.0),22.42,-15,0,.5); met(B.balaye(.2,700,4200,.5),23.1,-18,0,.2); met(cogne(62,.6),23.2,-10,0,.2); met(cogne(38,1.6),24.0,-2.5,0,.7,nom='fin'); met(claquage(),24.0,-9,0,.7)

# ---------- la musique ----------
G=M.Partition(); G.inst(0,30,vol=112,pan=34,rev=20); G.inst(1,29,vol=112,pan=94,rev=20); G.inst(2,33,vol=120,pan=64,rev=0)
O=M.Partition(); O.inst(0,48,vol=104,pan=50,rev=50); O.inst(1,61,vol=112,pan=78,rev=50); O.inst(2,116,vol=127,pan=64,rev=60); O.inst(3,52,vol=100,pan=64,rev=90); O.inst(4,45,vol=100,pan=30,rev=40); O.inst(5,58,vol=112,pan=60,rev=50); O.inst(6,47,vol=120,pan=64,rev=60)
q=lambda t:t/TP
def riff(t0,n,r,v=0):
    """n temps de riff sur la quinte r ; le dernier demi-temps mord le demi-ton du dessus"""
    for i in range(n):
        a=q(t0)+i
        for d,l,h in ((0,.42,0),(.5,.2,0),(.75,.2,0)) if i%2==0 else ((0,.2,0),(.25,.2,0),(.5,.42,1 if i%4==3 else 3 if i%4==1 else 0)):
            for c in (0,1): G.j(c,a+d,l,[r+h,r+h+7,r+h+12],112+v)
            G.j(2,a+d,l,r+h-12 if r>40 else r+h,118)
        for e in range(4): O.j(0,a+e*.25,.18,[r+24,r+24,r+25 if i%2 else r+27,r+24][e],92+v+(e==0)*18)
def tenue(t0,n,r,v=110):
    for c in (0,1): G.j(c,q(t0),n,[r,r+7,r+12],v)
    G.j(2,q(t0),n,r if r<41 else r-12,118)
def cuivre(t0,l,a,v=112): O.j(1,q(t0),l,a,v); O.j(5,q(t0),l,a[0]-12,v)
for i,t in enumerate((0,.4,.8)): O.j(2,q(t),.8,38+i*2,120); O.j(6,q(t),.8,38,112); cuivre(t,.5,[50,57,62],96+i*8)
O.j(3,q(0),4,[38,50,57],60)
for i in range(16): O.j(0,q(1.6)+i*.25,.18,[62,62,63,62,65,62,63,62][i%8],70+i*2)
for i,(t,r) in enumerate(((1.6,38),(2.0,38),(2.4,39),(2.8,41))): G.j(2,q(t),.8,r-12+12,116); [G.j(c,q(t),.3,[r,r+7],96) for c in (0,1)]
for i,(t,a) in enumerate(((2.0,[50,57,62]),(2.4,[51,58,63]),(2.8,[53,60,65]))): cuivre(t,.45,a,104)
for i in range(16): O.j(0,q(3.2)+i*.125,.12,62+i//2,80+i*2)
tenue(4.0,1.6,38); cuivre(4.0,1.2,[50,57,62],120)
riff(4.8,4,38); tenue(6.4,.8,38); cuivre(6.4,.7,[50,57,62],116)
[O.j(4,q(6.8)+i*.5,.3,[62,57][i%2],70) for i in range(6)]
tenue(8.0,1.7,38,118); cuivre(8.0,1.4,[50,57,62],124); O.j(3,q(8.4),3,[38,45,50],54)
for t,r,n in ((10.4,38,4),(12.8,41,4),(15.2,43,3)): riff(t,n,r,4); cuivre(t,.5,[r+12,r+19,r+24],122); O.j(2,q(t),1,38,124)
riff(16.4,3,45,6); cuivre(16.4,.4,[57,64,69],122); cuivre(16.6,.4,[57,64,69],124)
for t in (9.6,12.0,14.4): [O.j(4,q(t)+i*.5,.25,[50,53,51,50][i],82) for i in range(4)]
O.j(3,q(17.6),8,[38,50,53,57],76); O.j(0,q(17.6),8,[38,50],64)
for i,t in enumerate((17.6,18.0,18.4)): O.j(2,q(t),.9,36+i,122); cuivre(t,.6,[38+12,45+12-i*0],100)
for i in range(16): O.j(0,q(19.2)+i*.25,.2,62+i,66+i*3)
riff(20.8,2,46,6); riff(21.6,2,48,6); riff(22.4,4,50,6)
for t,a in ((20.8,[58,65,70]),(21.2,[58,65,70]),(21.6,[60,67,72]),(22.4,[62,69,74]),(23.2,[62,69,74])): cuivre(t,.55,a,122)
O.melodie(1,q(20.8),[(1,74),(1,74),(1.5,76),(.5,72),(3,74)],108) if hasattr(O,'melodie') else None
tenue(24.0,3.6,38,120); cuivre(24.0,3.2,[50,57,62,69],124); O.j(3,q(24.0),3.6,[50,57,62],90); O.j(2,q(24.0),2,38,127); O.j(6,q(24.0),2,38,120)
gui=G.rendre(400,D); orc=O.rendre(400,D)
gui=np.tanh(gui/np.abs(gui).max()*3.2)*.5; gui=np.stack([B.lp(B.hp(gui[:,k],62),6800) for k in (0,1)],1)
# batterie : demi-tempo, caisse claire sur le trois, charlestons qui roulent
def kick(): t=T(.5); return norme(np.tanh(2.4*(np.sin(2*np.pi*(47*t+130*.026*(1-np.exp(-t/.026))))*dec(t,.085)+.8*norme(B.bp(B.br(.5),1200,6000)*dec(t,.006)))))*.62
def hat(o=0): d=.22 if o else .055; t=T(d); return norme(B.hp(B.br(d),7000)*dec(t,.06 if o else .011))
def cymbale(): t=T(2.4); return norme(B.hp(B.br(2.4),3000)*dec(t,.5)+.4*B.bp(B.br(2.4),4500,11000)*dec(t,.8))
bt=lambda x,t,g,p=0: met(x,t,g,p,.12,bat); K=[]
def tambour(t0,n,v=0):
    for i in range(n):
        t=t0+i*TP
        for d in ((0,.3) if i%2==0 else (.1,)) if i%4!=2 else (0,.2,.3):
            bt(kick(),t+d,-7+v); K.append(t+d)
        if i%2==1: bt(claquage(),t,-9+v,.04)
        for e in range(4): bt(hat(e==2 and i%2==1),t+e*.1,(-23,-28,-22,-27)[e]+v,.35)
        if i%4==3: [bt(hat(),t+.3+j*.033,-25+v+j,.35) for j in range(3)]
tambour(1.6,4,-3); tambour(4.8,4); tambour(10.4,4); tambour(12.8,4); tambour(15.2,3); tambour(16.4,3); tambour(20.8,8,1)
for i in range(16): bt(claquage(),3.2+i*.05,-24+i*.8)
for i in range(6): bt(claquage(),9.36+i*.04,-20+i); bt(claquage(),20.5+i*.05,-19+i*1.2)
for t in (4.0,4.8,8.0,10.4,12.8,15.2,20.8,22.4,24.0): bt(cymbale(),t,-16,-.2)
for t in (9.6,10.0,12.0,12.4,14.4,14.8): bt(hat(1),t,-24,.3); bt(tic(1800),t+.2,-22,-.3)
# sous-basse saturée
sub=np.zeros(N)
for t0,n,r in ((1.6,4,26),(4.8,4,26),(10.4,4,26),(12.8,4,29),(15.2,3,31),(16.4,3,33),(20.8,2,34),(21.6,2,36),(22.4,4,26)):
    t=T(n*TP); x=np.tanh(2.6*np.sin(2*np.pi*hz(r)*t))*np.minimum(1,t/.004)*np.minimum(1,(t[-1]-t)/.03); pose(sub,x,t0,.8)
for t0,d in ((4.0,.75),(6.4,.5),(8.0,1.1),(24.0,1.6)): t=T(d); pose(sub,np.tanh(3*np.sin(2*np.pi*(hz(26)*t+18*.05*(1-np.exp(-t/.05)))))*dec(t,d*.45),t0,1)
pompe=np.ones(N)
for t in K+[4.0,6.4,8.0,24.0]: i=int(t*SR); n=min(N-i,int(.25*SR)); pompe[i:i+n]=np.minimum(pompe[i:i+n],1-.55*np.exp(-np.arange(n)/SR/.06))
rms=lambda x,a,c:np.sqrt((x[int(a*SR):int(c*SR)]**2).mean()+1e-12)
gui/=rms(gui,10.4,12)/db(-14); orc/=rms(orc,10.4,12)/db(-15.5); tt=np.arange(N)/SR
orc*=np.interp(tt,[0,1.6,1.7,17.5,17.6,20.7,20.8,25.6],[db(2),db(2),db(4),1,db(4),db(3),1,1])[:,None]
mus=(gui+orc+(sub*db(-23.5))[:,None])*pompe[:,None]
fx+=B.reverbe(env,B.piece_reverbe(1.3))*.5
e=np.sqrt(np.convolve((fx**2).sum(1),np.ones(2400)/2400,'same')); c=np.clip(e/db(-15),0,1); c=np.convolve(c,np.hanning(4000)/np.hanning(4000).sum(),'same')
z=mus*(1-.35*c)[:,None]+bat*db(-1)+fx*db(1); f=int(.7*SR); z[-f:]*=np.cos(np.linspace(0,np.pi/2,f))[:,None]**1.2
# un téléphone ne rend presque rien sous 400 Hz : moins de grave, plus de présence
z=np.stack([B.hp(z[:,k],34)-.42*B.lp(z[:,k],130)+.55*B.bp(z[:,k],700,3200)+.4*B.hp(z[:,k],3200) for k in (0,1)],1)
z*=np.interp(tt,[0,9.58,9.62,10.36,10.4,11.98,12.02,12.76,12.8,14.38,14.42,15.16,15.2,25.6],[1,1,1.7,1.7,1,1,1.7,1.7,1,1,1.7,1.7,1,1])[:,None]; z=np.tanh(z*.8)/.8; br=ICI+'poing-brut.wav'; wavfile.write(br,SR,(z/np.abs(z).max()*.7).astype('f4'))
def mesure(f,af=''):
    o=subprocess.run(['ffmpeg','-hide_banner','-i',f,'-af',af+'ebur128=peak=true','-f','null','-'],capture_output=True,text=True).stderr; o=o[o.rindex('Summary'):]; return [float(re.search(k,o)[1]) for k in (r'I:\s+(-?[\d.]+)',r'Peak:\s+(-?[\d.]+)',r'LRA:\s+([\d.]+)')]
g=-14-mesure(br)[0]; af=lambda x:'volume=%.2fdB,aresample=192000,alimiter=limit=%.4f:attack=2:release=50:level=disabled,aresample=48000,'%(x,db(-2))
for _ in range(2): g+=-14-mesure(br,af(g))[0]
subprocess.run(['ffmpeg','-y','-loglevel','error','-i',br,'-af',af(g).rstrip(','),'-c:a','pcm_s24le',ICI+'son-poing.wav'],check=True); print('%.1f LUFS, crête %.1f dB, dynamique %.1f'%tuple(mesure(ICI+'son-poing.wav')),'gain %.1f'%g); json.dump(sorted(J),open(ICI+'son-poing.json','w'),ensure_ascii=False)
w=np.frombuffer(subprocess.run(['ffmpeg','-loglevel','error','-i',ICI+'son-poing.wav','-f','f32le','-'],capture_output=True).stdout,'<f4').reshape(-1,2).astype(float); tel=B.hp(w.mean(1),480,3); dB=lambda x,a,c:20*np.log10(rms(x,a,c))
for n,a,c in (('client',0,1.6),('autres',1.6,4),('et vous',4,4.8),('caisse',4.8,6.4),('attendez',6.4,8),('excuses',8,9.6),('trop cher',9.6,10.4),('299',10.4,12),('le temps',12,12.8),('7 à 14',12.8,14.4),('plaît pas',14.4,15.2),('maquette',15.2,16.4),('payez après',16.4,17.6),('concurrent',17.6,20.8),('écrivez',20.8,24),('fin',24,25.6)): print('  %-12s %.0f dB, au téléphone %.0f, musique %.0f, bruitages %.0f, batterie %.0f'%(n,dB(w.mean(1),a,c),dB(tel,a,c),dB(mus.mean(1),a,c),dB(fx.mean(1),a,c),dB(bat.mean(1),a,c)))

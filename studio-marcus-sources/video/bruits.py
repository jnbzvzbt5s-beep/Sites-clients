"""Les bruitages, fabriqués de toutes pièces (48 kHz). Chaque fonction rend un tableau mono ou stéréo, crête à 1 environ."""
import numpy as np
from scipy.signal import butter, sosfilt, fftconvolve
SR=48000; R=np.random.default_rng(7)
def T(d): return np.arange(int(d*SR))/SR
def br(d): return R.normal(0,1,int(d*SR))
def bp(x,a,b,o=2): return sosfilt(butter(o,[a,min(b,SR/2-200)],'band',fs=SR,output='sos'),x)
def lp(x,f,o=2): return sosfilt(butter(o,f,'low',fs=SR,output='sos'),x)
def hp(x,f,o=2): return sosfilt(butter(o,f,'high',fs=SR,output='sos'),x)
def dec(t,k): return np.exp(-t/k)
def att(x,a): n=int(a*SR); x=x.copy(); x[:n]*=np.linspace(0,1,n)**.7; return x
def norme(x): m=np.abs(x).max(); return x/m if m>0 else x
def pose(z,x,t,g=1):
    i=int(t*SR)
    if i<0: x=x[-i:]; i=0
    n=min(len(x),len(z)-i)
    if n>0: z[i:i+n]+=x[:n]*g
def hz(m): return 440*2**((m-69)/12)
def balaye(d,f0,f1,q=.5,forme=None):
    """souffle dont la bande glisse de f0 à f1"""
    n=int(d*SR); x=br(d+.05); z=np.zeros(n); H=2048; w=np.hanning(H)
    for i in range(0,n-H,H//4):
        u=i/n; f=f0*(f1/f0)**u; S=np.fft.rfft(x[i:i+H]*w); fr=np.fft.rfftfreq(H,1/SR); S*=np.exp(-(np.log((fr+1)/f)/q)**2); z[i:i+H]+=np.fft.irfft(S)*w
    u=np.arange(n)/n; return norme(z*(forme(u) if forme else np.sin(np.pi*u)))
def verre(f=2300,d=.9,k=1):
    t=T(d); return norme(sum(a*np.sin(2*np.pi*f*r*t+i)*dec(t,k*c) for i,(r,a,c) in enumerate([(1,1,.28),(1.58,.7,.2),(2.32,.5,.14),(3.16,.35,.09),(4.4,.2,.05)]))+bp(br(d),3000,12000)*dec(t,.004)*.3)
def cloche(f=1318,d=1.6,k=1):
    t=T(d); return norme(sum(a*np.sin(2*np.pi*f*r*t)*dec(t,k*c) for r,a,c in [(1,1,.55),(2.005,.35,.4),(2.76,.5,.3),(5.4,.28,.12),(8.9,.15,.05)]))
def porte():
    z=np.zeros(int(1.9*SR)); pose(z,cloche(2093,1.5,.8),0,.8); pose(z,cloche(2637,1.5,.8),.13,1); pose(z,cloche(2093,1.3,.7),.30,.45); pose(z,cloche(2637,1.2,.6),.41,.35); return norme(z)
def appui():
    t=T(.09); return norme(np.sin(2*np.pi*(420*t+90*.012*(1-np.exp(-t/.012))*6))*dec(t,.014)+.35*bp(br(.09),1500,6000)*dec(t,.0035))
def glisse(d): return balaye(max(.25,d),500,1700,.7)
def page(): return norme(balaye(.75,260,2600,.6,lambda u:np.sin(np.pi*u)**1.3)+.35*balaye(.75,3000,7000,.4))
def elan(d):
    n=int(d*SR); u=np.arange(n)/n; x=balaye(d,220,6500,.55,lambda u:u**2.4); f=110*2**(u*2.2); s=np.sin(2*np.pi*np.cumsum(f)/SR)*u**2*.35; z=x*.9+s
    cy=hp(br(d),5000)*u**5*.22; z=z+cy; z[-240:]*=np.linspace(1,0,240); return norme(z)
def impact(fort=1):
    t=T(2.2); b=np.sin(2*np.pi*(46*t+34*.05*(1-np.exp(-t/.05))))*dec(t,.32); c=hp(br(2.2),4500)*dec(t,.45)*.16; k=lp(br(2.2),900)*dec(t,.02)*.7
    return norme(att(b,.002)+c*fort+k)
def compteur():
    z=np.zeros(int(.95*SR)); t=0; i=0
    while t<.86: x=T(.03); pose(z,np.sin(2*np.pi*(1900+i*45)*x)*dec(x,.004),t,.5+.5*(i%2)); u=t/.9; t+=.028+.06*u*u; i+=1
    return norme(z)
def sonne():
    z=np.zeros(int(1.5*SR)); t=T(.42); v=np.sin(2*np.pi*152*t)*(.6+.4*np.sign(np.sin(2*np.pi*31*t)))*np.sin(np.pi*np.minimum(1,t/.42))**.3
    for k in (0,.46): pose(z,lp(v,700),k,.30)
    for f,k,g in ((hz(86),0,1),(hz(91),.13,1),(hz(98),.26,.9)): x=T(.9); pose(z,(np.sin(2*np.pi*f*x)+.3*np.sin(2*np.pi*f*3.9*x)*dec(x,.03))*dec(x,.17),k,g*.8)
    return norme(z)
def ouvre(): return balaye(.42,600,2600,.6,lambda u:np.sin(np.pi*u)**1.2)
def touche(): t=T(.05); f=R.uniform(.88,1.14); return norme(bp(br(.05),1400*f,5200*f)*dec(t,.005)+.5*np.sin(2*np.pi*310*f*t)*dec(t,.009))*R.uniform(.6,1)
def envoi():
    z=np.zeros(int(.7*SR)); pose(z,balaye(.38,700,4200,.5,lambda u:u*(1-u)*4*u),0,.8); t=T(.2); pose(z,np.sin(2*np.pi*(680*t+900*t*t*2))*dec(t,.05),.3,.8); return norme(z)
def plop(f=520,k=.05):
    t=T(.3); return norme(np.sin(2*np.pi*(f*t+f*.9*.02*(1-np.exp(-t/.02))))*dec(t,k)+.25*bp(br(.3),900,3500)*dec(t,.006))
def craque():
    z=np.zeros(int(.4*SR))
    for k,g in ((0,1),(.011,.55),(.024,.75),(.052,.3),(.08,.18)): t=T(.05); pose(z,hp(br(.05),1700)*dec(t,.0032),k,g)
    t=T(.2); pose(z,np.sin(2*np.pi*(150*t+60*.02*(1-np.exp(-t/.02))))*dec(t,.03),0,.5); return norme(z)
def satin(): return norme(balaye(.62,1400,5200,.45,lambda u:np.sin(np.pi*u)*(1+.6*np.sin(u*40))))
def bulles(d,dens,f0,f1,monte=.35,k=.018):
    z=np.zeros(int((d+.25)*SR)); t=0
    while t<d:
        u=t/d; f=R.uniform(f0,f1)*(1+monte*u); x=T(.12); kk=k*R.uniform(.5,1.6); pose(z,np.sin(2*np.pi*(f*x+f*.55*x*x/.12))*dec(x,kk),t,R.uniform(.25,1)); t+=R.exponential(1/dens)
    return z
def verse(d,petille=0):
    n=int((d+.6)*SR); z=np.zeros(n); u=np.linspace(0,1,int(d*SR)); f=np.minimum(1,np.minimum(u*9,(1-u)*7))
    pose(z,norme(bulles(d,58,360,980,.9))*np.pad(f,(0,len(bulles(d,1,360,980))-len(f)) if len(bulles(d,1,360,980))>len(f) else (0,0))[:int((d+.25)*SR)],0,.9)
    pose(z,norme(bp(br(d),900,3600))*f*.13,0)
    for k,g in ((.03,1),(.17,.8),(.33,.7)): pose(z,plop(240+k*300,.045),k,.5*g)
    if petille: x=mousse(d+.5); pose(z,x,.1,.35)
    return norme(z)
def mousse(d):
    z=np.zeros(int(d*SR)); m=int(d*900)
    for i,g in zip(R.integers(0,len(z)-300,m),R.exponential(.35,m)): x=T(.004); z[i:i+len(x)]+=np.sin(2*np.pi*R.uniform(3500,9500)*x)*dec(x,.0007)*g
    u=np.arange(len(z))/len(z); return norme(z+hp(br(d),6000)[:len(z)]*.05)*np.minimum(1,u*8)*(1-u)**.8
def tire(d,k):
    g={'stout':.72,'ambree':.9,'blonde':1.05}.get(k,1); z=np.zeros(int((d+1.6)*SR)); u=np.linspace(0,1,int(d*SR)); f=np.minimum(1,np.minimum(u*12,(1-u)*9))
    t=T(.06); pose(z,norme(bp(br(.06),700,3000)*dec(t,.01)),.42,.5)
    pose(z,norme(bp(br(d),420*g,2300*g))*f*(1+.2*np.sin(u*60)),.5,.34); b=norme(bulles(d,46,250*g,640*g,1.1,.026)); pose(z,b[:len(f)]*f,.5,.85); pose(z,mousse(1.9),.5+d*.5,.42); return norme(z)
def trinque():
    z=np.zeros(int(1.3*SR)); pose(z,verre(2150,1.2,1.1),0,1); pose(z,verre(2710,1.1,1),.012,.8); t=T(.06); pose(z,bp(br(.06),900,3000)*dec(t,.006),0,.5); return norme(z)
def bouchon():
    z=np.zeros(int(1.5*SR)); t=T(.25); pose(z,np.sin(2*np.pi*(120*t+330*.018*(1-np.exp(-t/.018))))*dec(t,.045),0,1); pose(z,bp(br(.25),500,5000)*dec(t,.009),0,.55); pose(z,mousse(1.35),.06,.4); return norme(z)
def bouteille(i=0):
    z=np.zeros(int(.5*SR)); t=T(.16); pose(z,np.sin(2*np.pi*(190+i*6)*t)*dec(t,.028)+.5*lp(br(.16),1100)*dec(t,.012),0,.9); pose(z,verre(1250*2**((i*2%7)/12),.45,.35),.012,.5); return norme(z)
def bois(f=230,k=.03): t=T(.2); return norme(np.sin(2*np.pi*f*t)*dec(t,k)+.5*np.sin(2*np.pi*f*2.7*t)*dec(t,k*.5)+.5*bp(br(.2),500,2800)*dec(t,.006))
def cloue():
    z=np.zeros(int(1.0*SR))
    for i,k in enumerate((0,.21,.42)): pose(z,bois(175,.05),k,1); pose(z,verre(1750+i*110,.3,.25),k,.28)
    return norme(z)
def vent(d=2.0,f=420): u=lambda x:np.sin(np.pi*x)**1.4*(1+.35*np.sin(x*17)); return balaye(d,f,f*2.1,.5,u)
def neige():
    z=np.zeros(int(2*SR)); pose(z,vent(1.9,900),0,.35)
    for i,m in enumerate((98,103,107,110,115)): pose(z,cloche(hz(m-12),1,.45),.05+i*.13,.4)
    return norme(z)
def oiseaux(d=2.2):
    z=np.zeros(int((d+.4)*SR)); t=0
    while t<d:
        f=R.uniform(2700,4300)
        for i in range(R.integers(2,6)): x=T(.075); pose(z,np.sin(2*np.pi*(f*x+R.uniform(-1,1)*5200*x*x))*np.sin(np.pi*x/.075)**2,t+i*.095,R.uniform(.4,1))
        t+=R.uniform(.35,.75)
    return norme(z)
def grillons(d):
    t=T(d); return norme(np.sin(2*np.pi*4300*t)*(np.sin(2*np.pi*30*t)>.1)*(np.sin(2*np.pi*1.9*t)>-.1)*np.sin(np.pi*t/d)**.6)
def chouette():
    z=np.zeros(int(1.2*SR))
    for k,d in ((0,.22),(.36,.5)): t=T(d); pose(z,np.sin(2*np.pi*(392*t-22*t*t))*np.sin(np.pi*t/d)**.8,k)
    return lp(norme(z),1400)
def ballotte(d):
    t=T(d); z=norme(bp(br(d),260,1300))*np.abs(np.sin(2*np.pi*t/d*2))**2.2*.55; b=norme(bulles(d,26,260,620,.1,.03))[:len(t)]; return norme(z+b*np.abs(np.sin(2*np.pi*t/d*2))**1.2)
def chaise():
    z=np.zeros(int(.6*SR)); t=T(.24); pose(z,bp(br(.24),300,1500)*(1+np.sign(np.sin(2*np.pi*62*t)))*np.sin(np.pi*t/.24),0,.35); pose(z,bois(150,.04),.25,1); return norme(z)
def verreplein(i): z=np.zeros(int(1.1*SR)); pose(z,verse(.5),0,.7); pose(z,verre(1500+i*230,.4,.35),.55,.6); return norme(z)
def pochettes():
    z=np.zeros(int(.7*SR))
    for i in range(7): t=T(.05); pose(z,bp(br(.05),700,4200)*dec(t,.012),i*.062+R.uniform(0,.012),R.uniform(.5,1))
    return norme(z)
def retourne(): z=np.zeros(int(.6*SR)); pose(z,balaye(.3,500,2600,.6),0,.7); t=T(.08); pose(z,bp(br(.08),350,2200)*dec(t,.012),.34,.8); return norme(z)
def levier(): z=np.zeros(int(.3*SR)); pose(z,bois(420,.012),0); pose(z,bois(300,.02),.07,.8); return norme(z)
def diamant():
    z=np.zeros(int(.9*SR)); t=T(.3); pose(z,np.sin(2*np.pi*72*t)*dec(t,.05),0,1); pose(z,sillon(.85)*np.exp(-T(.85)/.3),0,1.2); return norme(z)
def sillon(d):
    """la poussière du disque"""
    n=int(d*SR); z=np.zeros(n); m=int(d*22)
    for i,g in zip(R.integers(0,max(1,n-400),m),R.exponential(.3,m)): x=T(.004); z[i:i+len(x)]+=hp(br(.004),900)*dec(x,.0007)*g
    return z+lp(hp(br(d),500),5200)*.012
def feu(d):
    n=int(d*SR); z=lp(br(d),260)*.30*(1+.4*np.sin(2*np.pi*.37*T(d)+1)); m=int(d*9)
    for i,g in zip(R.integers(0,max(1,n-2000),m),R.exponential(.4,m)): x=T(.03); z[i:i+len(x)]+=bp(br(.03),R.uniform(600,1500),R.uniform(3000,8000))*dec(x,R.uniform(.001,.005))*g*1.6
    return norme(z)
def four(d):
    n=int((d+.4)*SR); z=np.zeros(n); u=np.linspace(0,1,int(d*SR)); f=np.minimum(1,np.minimum(u*8,(1-u)*6)); pose(z,balaye(.7,160,900,.7,lambda x:np.sin(np.pi*x)**.8),0,.8); pose(z,feu(d)*f,0,.8); pose(z,norme(hp(br(d),3800))*f*(.7+.3*R.random(len(f))),0,.10); return norme(z)
def garnit():
    z=np.zeros(int(1.5*SR))
    for i in range(9): pose(z,plop(300+60*(i*3%7),.03),.12+i*.115,R.uniform(.5,.9))
    return norme(z)
def scooter(d):
    t=T(d); u=t/d; f=62+26*np.minimum(1,u*5)+7*np.sin(2*np.pi*.6*t); ph=np.cumsum(f)/SR; x=np.exp(-((ph%1)/.16)**2)-.28; x=lp(x,1500)+.3*lp(hp(br(d),300),2200)*np.exp(-((ph%1)/.2)**2); x=norme(x)*np.minimum(1,np.minimum(u*6,(1-u)*4))*.55
    for k in (d-.85,d-.55): b=T(.16); pose(x,(np.sign(np.sin(2*np.pi*440*b))+np.sign(np.sin(2*np.pi*554*b)))*np.sin(np.pi*b/.16)**.4*.2,k)
    x=lp(x,4200); p=u; return np.stack([x*np.cos(p*np.pi/2),x*np.sin(p*np.pi/2)],1)
def facettes(d,notes):
    z=np.zeros((int((d+1)*SR),2)); t=0; i=0
    while t<d: m=notes[(i*3+R.integers(0,2))%len(notes)]; x=cloche(hz(m),.8,.4); p=.5+.42*np.sin(t*3); a=np.zeros(len(z)); pose(a,x,t,R.uniform(.25,.8)); z[:,0]+=a*(1-p); z[:,1]+=a*p; t+=R.uniform(.09,.24); i+=1
    return z/np.abs(z).max()
def allumette(): z=np.zeros(int(1.4*SR)); t=T(.45); pose(z,bp(br(.45),1800,8000)*dec(t,.12)*np.minimum(1,t/.02),0,.8); pose(z,lp(br(1.1),700)*np.sin(np.pi*T(1.1)/1.1)**2,.2,.22); return norme(z)
def grave():
    d=.7; t=T(d); return norme(bp(br(d),2400,6800)*(1+np.sin(2*np.pi*88*t))*np.sin(np.pi*t/d)**.5+.25*np.sin(2*np.pi*88*t))
def piece_reverbe(d=1.5,clair=5200):
    t=T(d); g=np.stack([lp(R.normal(0,1,len(t)),clair)*np.exp(-t/(d/5.2)) for _ in 'gd'],1); g[:int(.008*SR)]*=.2; return g/np.sqrt((g**2).sum(0))
def reverbe(x,ir): return np.stack([fftconvolve(x[:,k],ir[:,k])[:len(x)] for k in (0,1)],1)

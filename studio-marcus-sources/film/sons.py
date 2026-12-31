"""Les bruits fabriqués pour les films, en plus de ceux de video/bruits.py."""
import os,sys,numpy as np
sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),"../video"))
import bruits as B
SR=48000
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

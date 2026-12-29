"""Une musique par boutique, écrite sur la grille du film : un instrument s'ajoute à chaque formule. Jouée par FluidSynth (banque FluidR3, licence MIT)."""
import struct, subprocess, os, tempfile, numpy as np
SF='/usr/share/sounds/sf2/FluidR3_GM.sf2'; SR=48000
class Partition:
    def __init__(s): s.n=[]; s.p={}
    def inst(s,c,prog,banque=0,vol=100,pan=64,rev=40): s.p[c]=(banque,prog,vol,pan,rev)
    def j(s,c,t,d,h,v):
        for k in (h if isinstance(h,(list,tuple)) else [h]): s.n.append((c,t,max(.03,d),int(k),int(max(1,min(127,v)))))
    def melodie(s,c,t0,l,v,tr=0,lie=.96):
        """l : (durée, note ou None)"""
        t=t0
        for d,h in l:
            if h is not None: s.j(c,t,d*lie,h+tr,v*(1.06 if abs(t-round(t))<.01 else .94))
            t+=d
    def rendre(s,temps_ms,duree):
        ev=[]
        for c,(b,p,vol,pan,rev) in s.p.items():
            for cc,x in ((0,b),(7,vol),(10,pan),(91,rev)): ev.append((0,0,bytes([0xB0|c,cc,x])))
            ev.append((0,1,bytes([0xC0|c,p])))
        r=np.random.default_rng(5)
        for c,t,d,h,v in s.n:
            a=max(0,int((t+(r.normal(0,.006) if c!=9 else 0))*480)); ev.append((a,3,bytes([0x90|c,h,min(127,max(1,int(v+r.normal(0,2.5))))]))); ev.append((a+max(8,int(d*480)),2,bytes([0x80|c,h,0])))
        ev.sort(key=lambda e:(e[0],e[1])); o=b'\0\xff\x51\x03'+struct.pack('>I',int(round(temps_ms*1000)))[1:]; av=0
        def v(n):
            x=[n&127]; n>>=7
            while n: x.append(n&127|128); n>>=7
            return bytes(reversed(x))
        for a,_,m in ev: o+=v(a-av)+m; av=a
        o+=v(480*8)+b'\xff\x2f\0'; f=tempfile.mktemp(suffix='.mid'); g=f[:-3]+'raw'
        open(f,'wb').write(b'MThd'+struct.pack('>IHHH',6,0,1,480)+b'MTrk'+struct.pack('>I',len(o))+o)
        subprocess.run(['fluidsynth','-ni','-q','-g','0.6','-r',str(SR),'-o','synth.polyphony=512','-o','synth.reverb.room-size=0.55','-o','synth.reverb.level=0.5','-T','raw','-O','float','-F',g,SF,f],check=True,stderr=subprocess.DEVNULL,stdout=subprocess.DEVNULL)
        x=np.fromfile(g,'<f4').reshape(-1,2).astype(float); n=int(duree*SR); x=np.pad(x[:n],((0,max(0,n-len(x))),(0,0))); os.remove(f); os.remove(g); return x
def sections(b2,b3,bf,be):
    """rend (mesure, section, rang dans la section, avant-dernière ?)"""
    for m in range(be):
        s=1 if m<b2 else 2 if m<b3 else 3 if m<bf else 4; d=(0,b2,b3,bf)[s-1]; f=(b2,b3,bf,be)[s-1]; yield m,s,m-d,f-d
def carillon(p,c,t,h,v,pas=.25):
    for i,k in enumerate(h): p.j(c,t+i*pas,1.6,k,v+i*2)

def lenz(b2,b3,bf,be):
    p=Partition(); p.inst(0,46,vol=104,pan=50,rev=70); p.inst(1,8,vol=112,pan=78,rev=70); p.inst(2,45,vol=100,pan=58,rev=50); p.inst(3,73,vol=78,pan=70,rev=70); p.inst(4,49,vol=70,pan=60,rev=80); p.inst(5,9,vol=78,pan=84,rev=80); p.inst(6,10,vol=96,pan=70,rev=70); p.inst(7,40,vol=74,pan=52,rev=80)
    A={'G':(43,[55,59,62,67]),'Em':(40,[52,55,59,64]),'C':(48,[55,60,64,67]),'D':(50,[54,57,62,66]),'G/B':(47,[55,59,62,67]),'Am':(45,[57,60,64,69]),'D7':(38,[54,57,60,66])}
    P=['G','Em','C','D','G/B','Em','Am','D7']; q=1;h=2
    MA=[[(1,74),(1,79),(1,83)],[(2,83),(.5,81),(.5,79)],[(1,76),(1,79),(1,84)],[(3,81)],[(1,74),(1,79),(1,83)],[(2,86),(1,83)],[(1,84),(1,83),(1,81)],[(2,78),(1,74)]]
    MB=[[(2,79),(1,86)],[(2,83),(1,79)],[(2,88),(.5,86),(.5,84)],[(3,86)],[(1,86),(1,83),(1,79)],[(1,76),(1,79),(1,83)],[(1,81),(1,84),(1,88)],[(2,86),(1,84)]]
    for m,s,i,n in sections(b2,b3,bf,be):
        t=m*3; k=P[i%8]; der=i==n-1
        if s==4: k={n-1:'G',n-2:'D7',n-3:'C'}.get(i,'G')
        elif der and s<3: k='D7'
        b,a=A[k]; fin=s==4 and der
        if fin:
            for u,x in enumerate([43,50,55,59,62,67,71,74,79,83,86,91]): p.j(0,t+u*.11,5,x,82)
            p.j(4,t,4,[55,62,67,71],62); p.j(5,t+.05,3,91,70); p.j(1,t,3,[79,83],80); continue
        for u,x in enumerate([b,a[1],a[2],a[3],a[2],a[1]]): p.j(0,t+u*.5,min(1.1,3.02-u*.5) if u else 2.8,x,(74 if u==0 else 56)+s*3)
        if s==1: p.melodie(6,t,MA[i%8] if not der else [(3,81)],84)
        if s==2: p.melodie(1,t,MA[i%8] if not der else [(2,81),(1,78)],92); p.melodie(3,t,MA[i%8] if not der else [(3,81)],66,-12)
        if s>=2: p.j(2,t,.5,b,92); p.j(2,t+1,.4,a[:3],66); p.j(2,t+2,.4,a[:3],62)
        if s==3:
            m_=MB[i%8] if not der else [(2,81),(1,78)]; p.melodie(3,t,m_,86); p.melodie(7,t,m_,70,-12); p.melodie(1,t,m_,72); p.j(4,t,3,a[:3],58+min(20,i*2))
            if i%2==0: p.j(5,t,1.5,a[3]+24,58)
            p.j(9,t+1,.2,81,38); p.j(9,t+2,.2,81,30)
        if s==4: p.j(4,t,3,a,64); p.melodie(3,t,[(1,86),(1,83),(1,79)] if k=='G' else [(1,88),(1,84),(1,79)] if k=='C' else [(2,81),(1,78)],84); p.melodie(1,t,[(1,86),(1,83),(1,79)] if k=='G' else [(1,88),(1,84),(1,79)] if k=='C' else [(2,81),(1,78)],84)
    p.inst(9,0,128,vol=80)
    carillon(p,5,b2*3,[79,83,86,91],74); carillon(p,5,b3*3,[79,83,86,91,95,98],80,.2); return p

def becker(b2,b3,bf,be):
    p=Partition(); p.inst(0,24,vol=112,pan=54,rev=55); p.inst(1,21,8,vol=80,pan=74,rev=60); p.inst(2,32,vol=100,pan=64,rev=30); p.inst(3,25,16,vol=74,pan=40,rev=60); p.inst(5,9,vol=74,pan=84,rev=80); p.inst(9,0,128,vol=84); p.inst(4,49,vol=52,pan=64,rev=80)
    A={'D':(38,45,[57,62,66]),'G':(43,50,[55,59,67]),'Bm':(47,42,[54,59,62]),'A':(45,40,[57,61,64]),'D/F#':(42,45,[57,62,66]),'Em':(40,47,[55,59,64]),'A7':(45,40,[55,61,64])}
    P=['D','G','Bm','A','G','D/F#','Em','A7']
    M=[[(1.5,78),(.5,76),(1,74),(1,69)],[(1.5,79),(.5,78),(2,74)],[(1.5,78),(.5,76),(1,74),(1,71)],[(3,76),(1,73)],[(1,71),(1,74),(1.5,79),(.5,78)],[(2,81),(2,78)],[(1.5,79),(.5,78),(1,76),(1,79)],[(3,76),(.5,73),(.5,76)]]
    for m,s,i,n in sections(b2,b3,bf,be):
        t=m*4; k=P[i%8]; der=i==n-1
        if s==4: k='D' if der else 'A7' if i==n-2 else 'G'
        elif der: k='A7'
        b,q,a=A[k]
        if s==4 and der:
            for u,x in enumerate([38,45,50,57,62,66,69,74]): p.j(0,t+u*.09,6,x,88)
            p.j(1,t,4,[62,66,69],58); p.j(2,t,3,38,86); p.j(5,t+.1,3,90,60); p.j(3,t,2.5,74,60); continue
        for u,x in enumerate([b,a[0],a[1],a[2],q,a[1],a[2],a[1]]): p.j(0,t+u*.5,min(1.4 if u%4 else 2,4.02-u*.5),x,(86 if u%4==0 else 62)+s*2)
        if s>=2: p.j(2,t,1.7,b if b>=40 else b,92); p.j(2,t+2,1.6,q,84)
        ph=M[i%8] if not (der and s<4) else [(2,76),(1,73),(1,71)]
        if s==2 or s==3: p.melodie(1,t,ph,78 if s==2 else 88)
        if s==1 and i>0: p.melodie(0,t,ph,70)
        if s==4: p.melodie(1,t,[(1.5,78),(.5,76),(1,74),(1,73)],84)
        if s>=3:
            tt=t
            for d,h in ph:
                for z in range(int(d*6)): p.j(3,tt+z/6,.15,h-3 if (h-3)%12 in (2,4,6,7,9,11,1) else h-4,60 if z%2 else 70)
                tt+=d
            for u in range(8): p.j(9,t+u*.5,.1,70,46 if u%2 else 30)
            p.j(9,t+1,.2,37,50); p.j(9,t+3,.2,37,54); p.j(9,t,.2,36,58); p.j(9,t+2.5,.2,36,40); p.j(4,t,4,a,48)
        elif s==2:
            for u in (1,3): p.j(9,t+u,.1,70,40)
    carillon(p,5,b2*4,[74,78,81,86],72,.17); carillon(p,5,b3*4,[74,78,81,86,90,93],78,.14); return p

def minett(b2,b3,bf,be):
    p=Partition(); p.inst(0,32,vol=118,pan=64,rev=20); p.inst(1,25,vol=92,pan=44,rev=40); p.inst(2,22,vol=88,pan=74,rev=60); p.inst(3,61,vol=74,pan=60,rev=50); p.inst(4,58,vol=88,pan=64,rev=30); p.inst(5,9,vol=74,pan=84,rev=80); p.inst(6,29,vol=52,pan=88,rev=40); p.inst(9,0,128,vol=118,rev=50)
    A={'Em':(40,[52,55,59,64]),'G':(43,[55,59,62,67]),'A':(45,[52,57,61,64]),'C':(48,[55,60,64,67]),'B7':(47,[54,57,63,66])}
    P=['Em','G','A','CB']
    L=[[(1,76),(.5,79),(.5,76),(.5,74),(1.5,71)],[(.75,74),(.25,76),(1,74),(1,71),(1,67)],[(1,69),(1,73),(1.5,76),(.5,74)],[(1.5,72),(.5,71),(1,75),(1,78)]]
    for m,s,i,n in sections(b2,b3,bf,be):
        t=m*4; k=P[i%4]; der=i==n-1
        if s==4 and der:
            p.j(0,t,3,40,120); p.j(1,t,3.5,[40,47,52,55,59,64],104); p.j(3,t,2.5,[64,67,71],92); p.j(4,t,2.5,[40,52],96); p.j(9,t,1,[36,49],118); p.j(6,t,3,[40,47],70); p.j(9,t+.01,.3,39,110); continue
        if der and s<4: k='CB'
        deux=[('C',0,2),('B7',2,2)] if k=='CB' else [(k,0,4)]
        for c,o,d in deux:
            b,a=A[c]
            r=[(0,b),(.75,b),(1.5,b+3 if c=='Em' else b),(2.5,b+7 if b<46 else b-5),(3,b+5 if c=='Em' else b),(3.5,b+3 if c=='Em' else b)]
            for u,h in r:
                if u<d: p.j(0,t+o+u,.55,h,112 if u==0 else 96)
            if s>=2:
                for u in np.arange(0,d,.5):
                    if u%1==0 and s==2 and u%2==0: p.j(1,t+o+u,.4,a[:2],86)
                    else: p.j(1,t+o+u,.22 if u%1 else .4,a[1:],78 if u%1 else 88)
            if s==3: p.j(4,t+o,.7,b-0,96); p.j(3,t+o+1,.35,a[1:],70); p.j(3,t+o+2.5,.35,a[1:],74); p.j(6,t+o,d*.95,[b,b+7],58)
            if s==4: p.j(4,t+o,.7,b,96); p.j(3,t+o,d*.9,a[1:],80)
        if s>=2: p.melodie(2,t,L[3 if k=='CB' else P.index(k)],82 if s==2 else 98)
        for u,h,v in ((0,36,122),(2,36,116),(2.5,36,80),(1,39,104),(3,39,112)): p.j(9,t+u,.2,h,v)
        if s>=2:
            for u in range(8): p.j(9,t+u*.5,.1,54,58 if u%2 else 36)
        if s>=3:
            p.j(9,t+1,.2,38,86); p.j(9,t+3,.2,38,92); p.j(9,t+3.75,.1,38,50)
            if i==0: p.j(9,t,2,49,96)
        if der: 
            for u in range(4): p.j(9,t+3+u*.25,.2,(43,45,47,50)[u],84+u*8)
    p.enclume=[(m*4+1.75,1) for m in range(b2,bf)]+[(m*4+3.5,.7) for m in range(b3,bf)]
    carillon(p,5,b2*4,[76,79,83,88],70,.17); carillon(p,5,b3*4,[76,79,83,88,91,95],76,.14); return p

def forno(b2,b3,bf,be):
    p=Partition(); p.inst(0,25,16,vol=108,pan=78,rev=45); p.inst(1,21,8,vol=84,pan=46,rev=45); p.inst(2,32,vol=112,pan=64,rev=20); p.inst(3,24,vol=84,pan=34,rev=40); p.inst(4,40,vol=70,pan=88,rev=60); p.inst(5,9,vol=78,pan=80,rev=70); p.inst(6,71,vol=68,pan=54,rev=50); p.inst(9,0,128,vol=100,rev=40)
    A={'Am':(45,40,[57,60,64]),'Dm':(50,45,[57,62,65]),'E7':(40,47,[56,59,62]),'F':(41,48,[57,60,65]),'C':(48,43,[55,60,64]),'A':(45,40,[57,61,64])}
    PA=['Am','Am','Dm','Am','E7','E7','Am','Am']; PB=['F','C','E7','Am','F','C','E7','Am']; e=1/3
    MA=[[76,75,76,81,76,72],[76,75,76,(81,3)],[77,76,77,81,77,74],[(76,3),(72,3)],[74,72,74,77,74,71],[74,72,74,(77,3)],[72,71,72,76,72,69],[(69,3),71,72,74]]
    MB=[[81,79,81,84,81,77],[79,77,79,84,79,76],[83,81,80,77,76,74],[72,76,(81,4)],[81,84,81,77,81,77],[(79,3),(76,3)],[76,77,76,74,72,71],[(69,4),71,72]]
    for m,s,i,n in sections(b2,b3,bf,be):
        t0=m*4; der=i==n-1
        for x in (0,1):
            t=t0+x*2; r=(i*2+x)%16; B=r>7 and s!=1; k=(PB if B else PA)[r%8]; me=(MB if B else MA)[r%8]
            if s==4:
                if der:
                    if x==0: 
                        p.j(0,t,.3,[69,73,76,81],112); p.j(1,t,2.2,[57,61,64,69],92); p.j(2,t,1.5,45,116); p.j(3,t,3,[45,52,57,61,64],100); p.j(9,t,.5,[54,49],110); p.j(4,t,2.2,81,84)
                    continue
                k,me=(('Am',MA[0]),('E7',MB[6]))[x] if i==n-2 else (('F',MB[0]),('C',MB[1]))[x]
            elif der and x==1: k='E7'; me=MB[2]
            b,q,a=A[k]
            for z in (0,1):
                p.j(2,t+z,.6,q if z else b,108 if z==0 else 94); p.j(3,t+z+e,.25,a,66+s*4); p.j(3,t+z+2*e,.25,a,58+s*4)
                if s>=2: p.j(1,t+z+e,.22,a,70); p.j(1,t+z+2*e,.22,a,62)
                if s>=2:
                    for u in range(3): p.j(9,t+z+u*e,.1,54,(88 if z==0 else 72) if u==0 else 44)
                if s>=3: p.j(9,t+z,.2,36,84 if z==0 else 60); p.j(9,t+z+2*e,.1,85,48)
            tt=t
            for h in me:
                h,d=h if isinstance(h,tuple) else (h,1)
                if d>1:
                    for u in range(d*2): p.j(0,tt+u*e/2,.12,h,86 if u%2==0 else 72)
                else: p.j(0,tt,.3,h,100 if abs(tt-round(tt))<.01 else 86)
                if s==3 or s==4: p.j(4,tt,d*e*.92,h,78); p.j(6,tt,d*e*.9,h-12,70)
                tt+=d*e
    carillon(p,5,b2*4,[76,81,85,88],76,.2); carillon(p,5,b3*4,[76,81,85,88,93,97],82,.17); return p

def thill(b2,b3,bf,be):
    p=Partition(); p.inst(0,0,vol=108,pan=64,rev=75); p.inst(1,49,vol=66,pan=56,rev=90); p.inst(2,46,vol=74,pan=86,rev=80); p.inst(3,42,vol=82,pan=44,rev=80); p.inst(4,8,vol=74,pan=92,rev=90); p.inst(5,9,vol=66,pan=84,rev=95); p.inst(6,43,vol=70,pan=64,rev=60); p.inst(7,40,vol=62,pan=76,rev=90)
    A={'D':(38,[45,50,54,57,64]),'A/C#':(37,[45,49,52,57,61]),'Bm':(35,[42,50,54,57,62]),'G':(43,[50,55,59,62,66]),'Em':(40,[47,50,55,59,66]),'D/F#':(42,[50,54,57,62,64]),'A':(45,[52,57,59,64,69]),'A7':(45,[52,55,61,64,69])}
    P=['D','A/C#','Bm','G','Em','D/F#','G','A']
    M=[[(3,81),(1,78)],[(2,76),(2,85)],[(2.5,86),(.5,85),(1,83)],[(4,83)],[(1,79),(1,81),(2,83)],[(2,81),(2,78)],[(1,83),(1,85),(2,86)],[(2,88),(2,85)]]
    C=[[(4,57)],[(2,57),(2,52)],[(2,54),(2,57)],[(3,59),(1,57)],[(4,55)],[(2,57),(2,54)],[(2,55),(2,59)],[(4,61)]]
    for m,s,i,n in sections(b2,b3,bf,be):
        t=m*4; k=P[i%8]; der=i==n-1
        if s==4: k='D' if der else 'G' if n<3 or i%2==0 else 'A7'
        elif der: k='A7'
        b,a=A[k]
        if s==4 and der:
            for u,x in enumerate([26,38,45,50,54,57,64,69,74,78]): p.j(0,t+u*.12,7,x,74)
            p.j(1,t,5,[50,57,62,66,69],62); p.j(3,t,4,50,60)
            for u,x in enumerate([74,78,81,86,90,93]): p.j(2,t+1+u*.16,3,x,60)
            p.j(5,t+2,3,98,50); continue
        for u,x in enumerate([b,a[0],a[1],a[2],a[3],a[4],a[3],a[2]]): p.j(0,t+u*.5,3.6-u*.4 if u<5 else .9,x,(66 if u==0 else 48)+s*4)
        ph=M[i%8] if not (der and s<4) else [(2,88),(1,85),(1,81)]
        if s==4: ph=[(1,86),(1,85),(2,83)]
        p.melodie(0,t,ph,76+s*5)
        if s>=2: p.j(1,t,4.05,[x+12 if x<50 else x for x in a[1:4]],46+s*6); 
        if s==2 or s==3:
            for u,x in enumerate(sorted(a)[1:]): p.j(2,t+2+u*.25,1.4,x+24,46)
        if s==3:
            p.melodie(3,t,C[i%8] if not der else [(4,57)],78); p.j(6,t,3.9,b if b>=36 else b+12,70); p.melodie(7,t,ph,58)
            if i%2: p.j(4,t+3,1,a[4]+24,52); p.j(4,t+3.5,1,a[2]+24,48)
    carillon(p,5,b2*4,[86,90,93,98],62,.2); carillon(p,5,b3*4,[86,90,93,98,102,105],66,.17); return p

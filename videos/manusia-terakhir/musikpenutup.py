"""Score for the closing message: felt piano and warm strings in D. The tune starts with three equal notes, the three knocks. compose(t) -> stereo array"""
import numpy as np
SR=48000; hz=lambda m:440*2**((m-69)/12)
def piano(m,v=1.,d=4.5):
    k=np.arange(int(d*SR))/SR; f=hz(m); x=np.zeros(len(k)); bright=.55+.45*v
    for h in range(1,9):
        fh=f*h*np.sqrt(1+.00035*h*h)
        if fh<9000: x+=np.sin(2*np.pi*fh*k+h*.7)*bright**(h-1)/h**1.25*(.7*np.exp(-k*(1.1+.55*h)*(f/260)**.4)+.3*np.exp(-k*(.4+.25*h)*(f/260)**.4))
    r=np.random.default_rng(m); th=np.convolve(r.standard_normal(int(.05*SR)),np.ones(60)/60,'same')*np.exp(-np.arange(int(.05*SR))/SR*90); x[:len(th)]+=th*.5
    return x*np.minimum(1,k/.006)*np.minimum(1,(d-k)/.4)*v
def strings(m,d,v=1.):
    k=np.arange(int(d*SR))/SR; x=np.zeros(len(k)); f=hz(m); r=np.random.default_rng(m*7)
    for c in (-7,-2,3,8):   # four players, slightly apart
        p=r.uniform(0,6.28); ph=2*np.pi*np.cumsum(f*2**(c/1200)*(1+.0035*np.sin(2*np.pi*(4.7+.2*r.random())*k+p)*np.minimum(1,k/1.5)))/SR
        for h in range(1,8): x+=np.sin(h*ph+p*h)/h**1.7*(1 if f*h<4200 else 0)
    return x*np.minimum(1,k/1.3)**1.3*np.minimum(1,(d-k)/1.6)*v*.25
BM,G,DF,A,D,AC,EM,GA=[35,54,59,62],[43,50,55,59],[42,50,57,62],[45,52,57,61],[38,54,57,62],[37,52,57,64],[40,52,55,59],[43,55,59,62]
# per section: chords, one tune per chord as (beat, note, beats), four beats in a bar of four seconds
KNOCK=[(0,66,1),(1,66,1),(2,66,2)]
SAD=([BM,G,DF,A],[KNOCK,[(0,71,2),(2,69,1),(3,67,1)],[(0,66,2),(2,62,2)],[(0,64,4)]])
ASK=([G,DF,EM,A],[[(0,71,1),(1,71,1),(2,71,1),(3,74,1)],[(0,73,1),(1,69,3)],[(0,67,1),(1,69,1),(2,71,2)],[(0,69,4)]])
EMPTY=([EM,BM],[[(0,71,2),(2,67,2)],[(0,66,4)]])
LOVE=([D,AC,BM,G,DF,G,A,A],[[(0,78,1),(1,78,1),(2,78,1),(3,81,1)],[(0,76,3),(3,74,1)],[(0,74,1),(1,78,1),(2,74,2)],[(0,71,2),(2,74,2)],[(0,69,1),(1,74,1),(2,78,2)],[(0,79,2),(2,78,1),(3,76,1)],[(0,76,2),(2,73,2)],[(0,69,2),(2,73,2)]])
HOME=([D,G,D,A],[[(0,78,1),(1,78,1),(2,78,2)],[(0,79,1),(1,78,1),(2,74,2)],[(0,81,2),(2,78,2)],[(0,76,4)]])
def compose(s):   # s: seconds of the scene starts penutup pesanmu kursinanti cinta ketukpintu undang, the empty chair, the open door, the comfort, the end
    P,M,K,C,T,U,ko,op,ka,E=[x-s[0] for x in s]; n=int(E*SR); out=np.zeros((n+8*SR,2))
    def add(t,x,pan):
        i=int(max(0,t)*SR); j=min(len(out),i+len(x)); x=x[:j-i]; out[i:j,0]+=x*np.sqrt(.5-pan/2); out[i:j,1]+=x*np.sqrt(.5+pan/2)
    # bars run from section to section, so every section opens on its own first chord
    secs=[(P,M,SAD,.35,.0),(M,K,ASK,.5,.35),(K,ko+.2,EMPTY,.55,.75),(ka,C,ASK,.6,.6),(C,T,LOVE,.8,.75),(T,op,SAD,.6,.45),(op,E-3,HOME,1.,1.)]; rng=np.random.default_rng(5)
    for a,b,(ch,tune),pv,sv in secs:
        nb=max(1,round((b-a)/4)); L=(b-a)/nb; beat=L/4
        for i in range(nb):
            t=a+i*L; c=ch[i%len(ch)]; mel=tune[i%len(tune)]; grow=.75+.25*(i+1)/nb
            fade=min(1,max(.35,(E-3-t)/14)) if a==op else 1
            add(t,piano(c[0],.55*pv*fade,6),-.25); add(t,piano(c[0]+12,.35*pv*fade,6),-.2)
            if a!=K:
                for q in range(8):
                    if a==P and q%2: continue
                    add(t+q*beat/2+rng.uniform(0,.018),piano(c[[1,2,3,2,1,3,2,3][q]],(.26 if q%4 else .34)*pv*fade,3),-.15+.05*(q%4))
            for bt,m,l in mel: add(t+bt*beat+rng.uniform(0,.02),piano(m,(.78 if l>1 else .7)*pv*fade,5),.12)
            if sv:
                for j,m in enumerate(c): add(t-.5,strings(m+(12 if j==0 else 0),L+1.9,(.5 if j else .6)*sv*grow*fade),(j-1.5)*.35)
                if sv>.7:
                    for bt,m,l in mel:
                        if l>1: add(t+bt*beat,strings(m,l*beat+1.2,.55*sv*grow*fade),.3)
    # the empty chair: nothing but one note, three times, slower each time
    for t,v in ((ko+1.6,.5),(ko+3.4,.4),(ko+5.6,.3)):
        if t<ka-1: add(t,piano(66,v,6),0)
    add(E-4.2,piano(38,.5,7),-.2); add(E-4.2,piano(62,.4,7),0); add(E-4.1,piano(66,.4,7),.1); add(E-4,piano(69,.4,7),.2)
    r=np.random.default_rng(3); q=np.arange(int(2.8*SR))/SR; N=1
    while N<len(out)+len(q): N*=2
    for c in range(2):
        ir=np.convolve(r.standard_normal(len(q)),np.ones(14)/14,'same')*np.exp(-q*2.4); ir/=np.sqrt((ir**2).sum()); out[:,c]=.8*out[:,c]+.42*np.fft.irfft(np.fft.rfft(out[:,c],N)*np.fft.rfft(ir,N),N)[:len(out)]
    b=SR//10; e=np.sqrt(np.convolve(np.pad((out[:n//b*b]**2).mean(1).reshape(-1,b).mean(1),25,'edge'),np.ones(51)/51,'valid'))+1e-5; g=np.clip((np.median(e)/e)**.55,.5,2.6); g=np.convolve(np.pad(g,10,'edge'),np.ones(21)/21,'valid')   # lift the quiet opening half way, so it stays audible under the voice
    out[:n]*=np.interp(np.arange(n),np.arange(len(g))*b,g)[:,None]
    return out[:n]*np.minimum(1,(n-np.arange(n))/SR/2.5)[:,None]

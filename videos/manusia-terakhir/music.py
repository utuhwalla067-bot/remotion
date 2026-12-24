"""Score and effects, mixed under the narration into out/mix.wav. What plays where is in sound.py.
python music.py 0..3 (side by side) builds the score, then python music.py mixes. Delete seg/score*.npy after changing moods or timing."""
from concurrent.futures import ThreadPoolExecutor
import json,wave,sys,os
import numpy as np
from sound import CHAPTERS,AMBIENCE,SFX
tl=json.load(open('src/timeline.json')); DUR=tl['duration']; SR=48000; rng=np.random.default_rng(23)
hz=lambda m:440*2**((m-69)/12)
def env(n,a,r):
    e=np.ones(n); a=min(int(a*SR),n//2); r=min(int(r*SR),n//2)
    e[:a]=np.sin(np.linspace(0,np.pi/2,a))**2; e[n-r:]=np.cos(np.linspace(0,np.pi/2,r))**2
    return e
def add(buf,at,sig,pan=0.0):
    i=int(at*SR); n=min(len(sig),len(buf)-i)
    if n<=0: return
    buf[i:i+n,0]+=sig[:n]*(1-pan)*.5*1.4; buf[i:i+n,1]+=sig[:n]*(1+pan)*.5*1.4
def pad(f,n):
    t=np.arange(n)/SR; out=0
    for det,amp in ((-.18,1),(0,1),(.21,1)):
        ph=2*np.pi*(f+det)*t+rng.random()*6
        out=out+amp*(np.sin(ph)+.28*np.sin(2*ph)+.1*np.sin(3*ph))
    return out*(.8+.2*np.sin(2*np.pi*(.07+rng.random()*.08)*t+rng.random()*6))
def bell(f):
    t=np.arange(int(3.5*SR))/SR
    s=np.sin(2*np.pi*f*t)*np.exp(-t*1.5)+.35*np.sin(2*np.pi*f*2.0*t)*np.exp(-t*2.6)+.12*np.sin(2*np.pi*f*3.01*t)*np.exp(-t*4)
    return s*np.minimum(1,t/.008)
def thud(f):
    t=np.arange(int(.9*SR))/SR
    return np.sin(2*np.pi*(f*t+14*(1-np.exp(-t*18))/18*3))*np.exp(-t*6)*np.minimum(1,t/.004)
def wind(n):
    x=rng.standard_normal(n//64+2)
    x=np.convolve(x,np.ones(6)/6,'same')
    s=np.interp(np.arange(n),np.arange(len(x))*64,x)
    t=np.arange(n)/SR
    return s*(.55+.45*np.sin(2*np.pi*.045*t))
def drone(f,n):
    t=np.arange(n)/SR; out=0
    for k,a in ((1,1),(1.006,.9),(2.01,.45),(2.98,.22),(4.03,.12)):
        out=out+a*np.sin(2*np.pi*f*k*t+rng.random()*6)
    return np.tanh(out*(.8+.35*np.sin(2*np.pi*.11*t)))
def bowed(f):   # thin, trembling high string that slides out of tune
    n=int(rng.uniform(4,7)*SR); t=np.arange(n)/SR
    fr=f*(1+rng.choice([-1,1])*.035*(t/t[-1])**2)*(1+.006*np.sin(2*np.pi*5.5*t))
    ph=2*np.pi*np.cumsum(fr)/SR
    s=sum(np.sin(k*ph)/k for k in (1,2,3,4,5))
    return s*(.65+.35*np.sin(2*np.pi*rng.uniform(7,10)*t))*env(n,n/SR*.55,n/SR*.3)
def metal():
    n=int(4*SR); t=np.arange(n)/SR; base=rng.uniform(160,420)
    s=sum(np.sin(2*np.pi*base*r*t+4*np.sin(2*np.pi*base*.51*r*t)*np.exp(-t*2))*np.exp(-t*(.9+r*.3)) for r in (1,1.41,2.17,2.89))
    return s*np.minimum(1,t/.25)
def boom():
    n=int(4.5*SR); t=np.arange(n)/SR
    ph=2*np.pi*(34*t+30*(1-np.exp(-t*7))/7)
    return (np.sin(ph)+.3*np.sin(2.02*ph))*np.exp(-t*1.1)*np.minimum(1,t/.006)+rng.standard_normal(n)*np.exp(-t*30)*.35
def riser(d):
    n=int(d*SR); t=np.arange(n)/SR; x=(t/d)
    ph=2*np.pi*np.cumsum(90+520*x**2.5)/SR
    noise=np.convolve(rng.standard_normal(n),np.ones(8)/8,'same')
    return (np.sin(ph)+.5*np.sin(ph*1.06)+1.6*noise)*x**3*env(n,.1,.03)
def reverb(x):
    L=int(3.2*SR); t=np.arange(L)/SR; out=np.empty_like(x)
    N=1
    while N<len(x)+L: N*=2
    for c in range(2):
        ir=rng.standard_normal(L)*np.exp(-t*2.1); ir=np.convolve(ir,np.ones(10)/10,'same'); ir/=np.sqrt((ir**2).sum())
        out[:,c]=np.fft.irfft(np.fft.rfft(x[:,c],N)*np.fft.rfft(ir,N),N)[:len(x)]
    return .65*x+.55*out
M=lambda ch,len=9,bell=.1,pulse=0,wind=.7,eerie=4,heart=0,metal=1.5:dict(ch=ch,len=len,bell=bell,pulse=pulse,wind=wind,eerie=eerie,heart=heart,metal=metal)
MOOD=dict(
 misteri=M([[38,50,51,57],[37,49,50,56],[36,48,54,55]],heart=50),
 gersang=M([[33,45,52,57],[31,43,50,55],[34,46,53,58]],bell=.14,wind=1.4,eerie=2),
 penguasa=M([[36,48,51,55],[34,46,50,53],[32,44,48,55]],len=8,bell=.16,pulse=.8,eerie=3),
 penemuan=M([[41,53,56,60],[39,51,55,58],[37,49,53,56]],bell=.28,wind=.3,eerie=2,metal=.7),
 api=M([[26,38,44,45],[25,37,43,44],[24,36,42,49]],len=7,bell=.02,pulse=1.4,eerie=6,metal=5),
 ancaman=M([[31,43,46,50],[29,41,44,51],[32,44,47,50]],bell=.08,heart=56,eerie=6,metal=3),
 taman=M([[38,50,57,62],[36,48,55,60],[34,46,53,57],[37,49,52,56]],len=10,bell=.32,wind=.4,eerie=3,metal=1),
 renungan=M([[40,52,55,59],[38,50,53,59],[36,48,52,55]],bell=.34,wind=.3,eerie=2,metal=.5),
 kehilangan=M([[31,43,46,50],[29,41,44,48],[32,44,47,51]],len=10,bell=.2,wind=1.1,eerie=5,heart=38),
 petualangan=M([[36,48,52,55],[41,53,57,60],[43,55,59,62],[38,50,53,57]],len=8,bell=.24,pulse=1.0,wind=.4,eerie=1,metal=.5),
 fajar=M([[41,53,57,60],[36,48,55,64],[38,50,57,62],[34,46,53,62]],len=9,bell=.34,wind=.3,eerie=1,metal=.3),
 perpisahan=M([[38,50,53,57],[34,46,53,58],[31,43,50,55],[33,45,49,52]],len=10,bell=.28,wind=.6,eerie=2,heart=42,metal=.6))
MOODS=[MOOD[c] for c in CHAPTERS]; assert len(MOODS)==len(tl['chapters'])+1,'sound.py: one mood per chapter'
starts=[0]+[c['start'] for c in tl['chapters']]+[DUR]
n=int(DUR*SR); total=np.zeros((n+SR,2),np.float32); XF=4.
for k in range(len(starts)-1):
    f=f"seg/score{k}.npy"
    if len(sys.argv)>1:
        if k%4!=int(sys.argv[1]): continue
        rng=np.random.default_rng(100+k)
    elif getattr(__import__('sound'),'CERITA',False): continue
    elif os.path.exists(f):
        a=max(0,starts[k]-XF/2); buf=np.load(f); i0=int(a*SR); total[i0:i0+len(buf)]+=buf[:len(total)-i0]; continue
    m=MOODS[k]; a=max(0,starts[k]-XF/2); b=min(DUR,starts[k+1]+XF/2); L=b-a; buf=np.zeros((int(L*SR),2)); t=0.;i=0
    while t<L:
        ch=m['ch'][i%len(m['ch'])]; q=int((m['len']+3)*SR); e=env(q,2.8,3.)
        for j,note in enumerate(ch): add(buf,t,pad(hz(note),q)*e*(.085 if j else .13),pan=(j-1.5)*.35)
        for s in np.arange(1.,m['len'],1.25):
            if rng.random()<m['bell']: add(buf,t+s,bell(hz(int(rng.choice(ch[1:]))+12))*.11,pan=rng.uniform(-.6,.6))
        t+=m['len'];i+=1
    root=max(38,hz(m['ch'][0][0]-12))
    if m['pulse']:
        for j,s in enumerate(np.arange(0,L,1/m['pulse'])): add(buf,s,thud(root)*(.34 if j%4==0 else .2))
    add(buf,0,drone(hz(m['ch'][0][0]),len(buf))*.1)
    for s in np.arange(3,L-8,60/m['eerie']): add(buf,s+rng.uniform(0,3),bowed(hz(m['ch'][0][0]+36+int(rng.choice([0,7,12,1,6]))))*.032,pan=rng.uniform(-.8,.8))
    for s in np.arange(8,L-6,60/m['metal']): add(buf,s+rng.uniform(0,6),metal()*.03,pan=rng.uniform(-.8,.8))
    if m['heart']:
        for s in np.arange(2,L-2,60/m['heart']): add(buf,s,thud(48)*.34); add(buf,s+.24,thud(44)*.24)
    add(buf,0,wind(len(buf))*.05*m['wind']); buf=reverb(buf); buf/=max(1e-9,np.sqrt((buf**2).mean())/.1); buf*=env(len(buf),XF,XF)[:,None]
    np.save(f,buf.astype("f4"))
if len(sys.argv)>1: sys.exit()
import sound; CERITA=getattr(sound,'CERITA',False)
if CERITA:   # the composed score (musikcerita.py): chapters simply overlap, nothing is faded in between
    total[:]=0; import glob
    for f in glob.glob('seg/cerita*.npy'): q=np.load(f); i0=int(round(float(q[0,0])*SR)); q=q[1:]; m9=min(len(q),len(total)-i0); total[i0:i0+m9]+=q[:m9]; del q
    total*=.1/np.sqrt((total**2).mean())
total=total[:n].astype('f4')
import sound; FILE=getattr(sound,'MUSIC_FILE',None)
if FILE:   # a finished track (48 kHz stereo wav) in place of the synthesised score
    w=wave.open(FILE); assert (w.getframerate(),w.getnchannels())==(SR,2),'MUSIC_FILE must be 48 kHz stereo'
    x=np.frombuffer(w.readframes(w.getnframes()),'<i2').reshape(-1,2)/32768; total=np.zeros((n,2)); k=min(n,len(x)); total[:k]=x[:k]; total*=.1/np.sqrt((x**2).mean())
# ---- effects ----
sc={s['name']:(s['start'],(tl['scenes'][i+1]['start'] if i+1<len(tl['scenes']) else DUR)) for i,s in enumerate(tl['scenes'])}
def level(D):
    lv=np.zeros(int(DUR*10)+2)
    for k,g in D.items(): lv[int(sc[k][0]*10):int(sc[k][1]*10)]=g
    lv=np.convolve(np.pad(lv,8,'edge'),np.ones(17)/17,'valid'); return np.interp(np.arange(n)/SR,np.arange(len(lv))/10,lv)
def ma(x,w): c=np.cumsum(np.pad(x,(w//2+1,w-w//2-1))); return (c[w:]-c[:-w])[:len(x)]/w if len(c)>w else x*0
def nz(k,lo): x=rng.standard_normal(k); return x-ma(x,lo)
def dull(k,w): return ma(rng.standard_normal(k),w)*np.sqrt(w)
fx=np.zeros((n,2),'f4'); lr,dry,sea,night=(level(AMBIENCE.get(k,{})).astype('f4') for k in ('hujan','angin','laut','malam'))
B=30*SR
for a in range(0,n,B):   # in blocks: a long video does not fit in memory at once
    b=min(n,a+B); T=np.arange(a,b)/SR; k=b-a; L,D_,E_,N_=(x[a:b] for x in (lr,dry,sea,night))
    for c in range(2):
        if L.any(): fx[a:b,c]+=(nz(k,14)*.03+dull(k,60)*.012)*L
        if D_.any(): fx[a:b,c]+=dull(k,90)*.012*(1+.7*np.sin(.5*T+c))*D_
        if E_.any(): fx[a:b,c]+=dull(k,220)*.022*(1+.4*np.sin(.8*T+c))*E_
        if N_.any(): fx[a:b,c]+=np.sin(2*np.pi*4300*T)*np.maximum(0,np.sin(2*np.pi*15*T))*np.maximum(0,np.sin(2*np.pi*.6*T))*.012*N_
K=lambda d:np.arange(int(d*SR))/SR
def thunder(): k=K(4.5); return dull(len(k),240)*.45*np.exp(-k*.9)*np.minimum(1,k/.04)*(1+.6*np.sin(2*np.pi*1.7*k+1))
def step(g=1): k=K(.35); return (np.sin(2*np.pi*(52*k+2*(1-np.exp(-k*30))))*np.exp(-k*14)+dull(len(k),30)*.1*np.exp(-k*30))*g
def crunch(): k=K(.16); return nz(len(k),40)*np.exp(-k*26)*np.minimum(1,k/.004)*.32
def popp(f=520): k=K(.14); return np.sin(2*np.pi*(f*k+900*k*k))*np.exp(-k*32)*.35
def drip(f=900): k=K(.4); return np.sin(2*np.pi*(f*k+800*k*k))*np.exp(-k*18)*.3
def bubble(): k=K(.25); f=rng.uniform(260,520); return np.sin(2*np.pi*(f*k+900*k*k))*np.exp(-k*13)*np.minimum(1,k/.01)*.16
def growl(d=1.6): k=K(d); ph=2*np.pi*(58*k+3*np.sin(2*np.pi*3*k)); return np.tanh(2*np.sin(ph)*(1+.8*np.sin(2*np.pi*27*k)))*np.sin(np.pi*k/d)**.7*.3
def call(): k=K(2.); ph=2*np.pi*np.cumsum(210-60*(k/2)+7*np.sin(2*np.pi*5*k))/SR; return (np.sin(ph)+.45*np.sin(2*ph)+.2*np.sin(3*ph))*np.sin(np.pi*k/2)**.8*.26
def chirp(): k=K(.13); f=rng.uniform(2300,3100); return np.sin(2*np.pi*(f*k+rng.choice([-1,1])*2600*k*k))*np.sin(np.pi*k/.13)*.05
def buzz(d=4.): k=K(d); ph=2*np.pi*np.cumsum(196+22*np.sin(2*np.pi*.9*k)+12*np.sin(2*np.pi*2.3*k))/SR; return (np.sin(ph)+.5*np.sin(2*ph)+.3*np.sin(3*ph))*env(len(k),.5,1.)*.018
def whoosh(): k=K(1.2); return dull(len(k),25)*np.sin(np.pi*k/1.2)**2*.05
def knock(): k=K(.28); return (np.sin(2*np.pi*(188*k))*np.exp(-k*30)+.6*np.sin(2*np.pi*410*k)*np.exp(-k*48)+dull(len(k),6)*.3*np.exp(-k*90))*.5
def heartthud(): k=K(.9); return (np.sin(2*np.pi*(46*k+1.5*(1-np.exp(-k*14))))+.5*np.sin(2*np.pi*(92*k+2*(1-np.exp(-k*14)))))*np.exp(-k*5.5)*np.minimum(1,k/.006)*.75
def song(d=4.6): k=K(d); f=118+34*np.sin(np.pi*k/d)-22*(k/d)+3*np.sin(2*np.pi*4.2*k); ph=2*np.pi*np.cumsum(f)/SR; return (np.sin(ph)+.55*np.sin(2*ph+.4)+.38*np.sin(3*ph)+.2*np.sin(4.99*ph))*np.sin(np.pi*k/d)**.8*.24
def pour(d=2.4):
    k=K(d); y=nz(len(k),9)*.05*env(len(k),.3,.6)
    for q in np.arange(.1,d-.4,.13): j=drip(rng.uniform(600,1500))*.22; i=int(q*SR); y[i:i+len(j)]+=j[:len(y)-i]
    return y
def static(d=2.2): k=K(d); return nz(len(k),12)*(.35+.65*(np.repeat(rng.random(int(d*22)+1),SR//22+1)[:len(k)]>.45))*env(len(k),.1,.4)*.075
def rocket(d=5.): k=K(d); return (dull(len(k),160)*.34+dull(len(k),24)*.07)*env(len(k),.5,2.2)
def tick(): k=K(.05); return nz(len(k),14)*np.exp(-k*130)*.4
def cheer(d=2.6): k=K(d); return sum(np.sin(2*np.pi*np.cumsum(f*(1+.25*np.sin(2*np.pi*r*k+p)))/SR)*(np.sin(2*np.pi*r*1.7*k+p)>0) for f,r,p in ((720,2.1,0),(910,2.7,1),(1130,3.3,2),(560,1.7,3)))*env(len(k),.1,.8)*.045
def rain(d=3.4): k=K(d); return nz(len(k),14)*.07*env(len(k),.6,1.)
amb=fx; fx=np.zeros((n,2),'f4')   # wind, sea and night stay apart: their volume never moves
SOUND=dict(ketuk=knock,dentum=heartthud,nyanyi=song,siram=pour,radio=static,roket=rocket,detik=tick,sorak=cheer,hujan=rain,guntur=thunder,langkah=step,kunyah=crunch,muncul=popp,tetes=drip,gelembung=bubble,geram=growl,panggil=call,kicau=chirp,ledakan=lambda:boom()*.6,dengung=buzz,desir=whoosh,lonceng=lambda:bell(1047)*.18)
LOUD=dict(ketuk=-14,dentum=-14,ledakan=-15,roket=-18,nyanyi=-15,sorak=-19,radio=-19,siram=-19,langkah=-19,desir=-21,detik=-19,lonceng=-19,muncul=-20,gelembung=-20,hujan=-21,dengung=-21); room=[]
for name,at,snd,gain in SFX:   # at: fraction of the scene, or a list of them
    a,b=sc[name]
    for q in np.atleast_1d(at):
        x=SOUND[snd](); w=max(1,min(len(x),SR//10)); top=np.sqrt(ma(x**2,w).max() if len(x)>w else (x**2).mean())   # same loudness for every kind, whatever its raw level
        add(fx,a+q*(b-a),x*10**((LOUD.get(snd,-24)+np.clip(20*np.log10(gain),-3,2))/20)/(top+1e-9),rng.uniform(-.4,.4)); room.append((a+q*(b-a),len(x)/SR))
for nm,snd,every in [(k,'kicau',2.9) for k in AMBIENCE.get('burung',{})]+[(k,'gelembung',2.3) for k in AMBIENCE.get('laut',{})]:
    a,b=sc[nm]
    for q in np.arange(a+1,b-.8,every):
        for r in range(rng.integers(2,5) if snd=='kicau' else 1): add(fx,q+r*.17+rng.uniform(0,.04),SOUND[snd]()*.7,rng.uniform(-.8,.8))
if not FILE:
  for c in tl['chapters']:
    k=1. if not CERITA or c['num'] in (2,4,11) else .4   # gentle chapters open gently
    if k==1: add(fx,max(0,c['start']-2.6),riser(2.6)*.05)
    add(fx,c['start'],boom()*.38*k)
s0=tl['scenes'][1]['start']+1; tc=K(.05)
if not FILE: add(fx,s0+3.4,nz(len(tc),30)*np.exp(-tc*160)*.3); add(fx,s0+3.55,bell(1568)*.18); add(fx,s0+3.7,bell(2093)*.13)
# ---- a scene at breaking point: drums that speed up, strings that climb, a hit, then sudden silence (TENSE in sound.py) ----
tense=np.zeros(int(DUR*20)+2)
for T0,T1,T2,T3 in getattr(sound,'TENSE',[]):
    if CERITA: tense[int(T0*20):int(T3*20)]=1; continue   # written into the score itself
    # seconds: tension starts, first peak, breaking point, sudden silence
    rng=np.random.default_rng(7); L=T3-T0; q=np.zeros((int((L+4)*SR),2)); x=np.arange(int(L*SR))/SR; r=np.interp(x,[0,T1-T0,T2-T0,L],[.15,.75,1,.9]); t=0.
    while t<L-.1:
        g=np.interp(t,[0,T1-T0,T2-T0,L],[.35,.8,1,.85]); add(q,t,thud(49)*.5*g); add(q,t,thud(98)*.32*g)
        if g>.6: add(q,t+.17,thud(74)*.26*g)
        t+=np.interp(t,[0,T1-T0,T2-T0],[.92,.56,.38])
    for j,(f,p) in enumerate(((147,-.5),(155.6,.5),(220,-.2),(233.1,.2),(311,0))):   # semitone clashes, sliding upward
        ph=2*np.pi*np.cumsum(f*(1+.34*r**2)*(1+.006*np.sin(2*np.pi*(5.2+j*.3)*x)))/SR; add(q,0,(np.sin(ph)+.5*np.sin(2*ph)+.33*np.sin(3*ph)+.2*np.sin(4*ph))*r**1.6*(.7+.3*np.sin(2*np.pi*np.cumsum(5+5*r)/SR))*.07,pan=p)
    add(q,0,drone(36.7,len(x))*.16*r)
    for u in np.arange(3,L-2,4.5): add(q,u,metal()*.08,pan=rng.uniform(-.7,.7))
    for u in (T1-T0,T2-T0): add(q,max(0,u-2.6),riser(min(2.6,u))*.16); add(q,u,boom()*.75)
    q[int(L*SR):]*=np.exp(-np.arange(len(q)-int(L*SR))/SR*5)[:,None]; w8=q[int((T1-T0)*SR):int(L*SR)]; q*=.15/np.sqrt((w8**2).mean())
    base=np.interp(np.arange(n)/SR,[T0,T1,T3-.1,T3+.1,T3+7,T3+12],[1,.6,.6,.12,.3,1]).astype('f4'); total*=base[:,None]; i0=int(T0*SR); m9=min(len(q),n-i0); total[i0:i0+m9]+=q[:m9].astype('f4')
    tense[int(T0*20):int(T3*20)]=1
CL=getattr(sound,'CLOSE',None)
if CL:   # piano and strings for the closing message, in place of the last chapter's mood
    from musikpenutup import compose
    q=compose(CL); q*=.115/np.sqrt((q**2).mean()); i0=int(CL[0]*SR); total*=np.interp(np.arange(n)/SR,[CL[0]-2.5,CL[0]+.5],[1,0]).astype('f4')[:,None]; m9=min(len(q),n-i0); total[i0:i0+m9]+=q[:m9].astype('f4')
tense=np.convolve(np.pad(tense,20,'edge'),np.ones(41)/41,'valid')
# ---- mix: the narration always wins ----
import sound; MUSIC=getattr(sound,'MUSIC',1.05); CLEAR=getattr(sound,'CLEAR',15.); BED=getattr(sound,'BED',11.)   # score loudness, and how many dB the voice stays above it
w=wave.open('seg/voice.wav'); v=np.frombuffer(w.readframes(w.getnframes()),'<i2')/32768; v=np.interp(np.arange(n)/2,np.arange(len(v)),v).astype('f4')
# lift lines that were spoken softly, at most 7 dB, with gentle edges
rms=lambda x:20*np.log10(np.sqrt((x**2).mean())+1e-9)
cl=[(c['start'],c['end'],rms(v[int(c['start']*SR):int(c['end']*SR)])) for c in tl['captions']]; mid=np.median([c[2] for c in cl]); gv=np.zeros(int(DUR*20)+2)
for s,e,l in cl: gv[int(s*20):int(e*20)+1]=np.clip(mid-1.5-l,0,7)
gv=np.convolve(np.pad(gv,3,'edge'),np.ones(7)/7,'valid'); v*=(10**(np.interp(np.arange(n)/SR,np.arange(len(gv))/20,gv)/20)).astype('f4')
def blocks(x,W,step=60*SR,pad=SR):   # filter with gain curve W(f), minute by minute, with a second of overlap on both sides
    N=step+2*pad; g=W(np.fft.rfftfreq(N,1/SR)).astype('f4'); y=np.empty(len(x),'f4')
    def one(a):
        q=np.zeros(N,'f4'); lo=max(0,a-pad); p=x[lo:a+step+pad]; o=pad-(a-lo); q[o:o+len(p)]=p; e=min(len(x),a+step); y[a:e]=np.fft.irfft(np.fft.rfft(q)*g,N)[pad:pad+e-a]
    with ThreadPoolExecutor(4) as T: list(T.map(one,range(0,len(x),step)))
    return y
def band(x,lo,hi,g=0.):   # scale the lo..hi band by g (0 keeps only that band)
    def W(f): w=1/(1+(lo/np.maximum(f,1))**6)/(1+(f/hi)**6); return w if not g else 1-(1-g)*w
    return blocks(x,W)
for c in range(2): total[:,c]=band(total[:,c],700,4200,.6); fx[:,c]=band(fx[:,c],900,4200,.62)
hop=480; fr=lambda x:np.sqrt(np.convolve((x**2)[:n//hop*hop].reshape(-1,hop).mean(1),np.ones(30)/30,'same')+1e-12)
en=fr(v); talk=np.clip((20*np.log10(en)+42)/10,0,1); talk=np.convolve(np.pad(talk,20,'edge'),np.ones(41)/41,'valid')
up=lambda g:np.interp(np.arange(n)/hop,np.arange(len(g)),g).astype('f4')[:,None]
# phone speakers drop everything under ~200 Hz: thin the drone, lift the part of the score they can play
if CERITA:
  for c in range(2): total[:,c]=band(total[:,c],20,130,.7)+.5*band(total[:,c],220,6000)
elif not FILE:
  for c in range(2): total[:,c]=band(total[:,c],20,130,.55)+1.6*band(total[:,c],220,6000)
if FILE:   # even out loud and quiet passages by half, at most 6 dB, so none of it sinks under the voice
    lv=20*np.log10(np.convolve(np.pad(fr(total.mean(1)),60,'edge'),np.ones(121)/121,'valid')+1e-6); total*=up(10**(np.clip((np.median(lv)-lv)*.5,-6,6)/20))
def hard(x): return blocks(x,lambda f:((f>=300)&(f<=4000))*1.)
lin=lambda x:float(np.sqrt((x**2).mean())+1e-9); sp=lambda x,t:[x[int(c['start']*SR):int(c['end']*SR)] for c in tl['captions'] if t(c)]
# The score is one unbroken piece: one fixed volume per chapter, set BED dB under the voice. It never reacts to the narrator or to an effect; the voice adapts instead.
vh=hard(v); vl=np.median([20*np.log10(lin(x)*1.05) for x in sp(vh,lambda c:True)]); th=hard(total.mean(1)); lv=[]; st=[c['start'] for c in tl['chapters']]+[DUR]; tk=np.interp(np.arange(n)/SR,np.arange(len(tense))/20,tense)<.05
for a,b in zip(st,st[1:]):
    if CL: b=min(b,CL[0]) if a<CL[0] else b
    i,j=int(a*SR),int(b*SR); x=th[i:j]; k=tk[i:j]; x=x[k] if k.sum()>5*SR else x; lv.append(vl-BED-20*np.log10(lin(x)))
print('fixed score volume per chapter, dB:',np.round(lv,1))
xs=[]; ys=[]
for i,a in enumerate(st[:-1]): xs+=[a+(1.5 if i else 0),st[i+1]-1.5]; ys+=[lv[i]]*2   # moves only across the crossfade of two chapters
mus=total*(10**(np.interp(np.arange(n)/SR,xs,ys)/20)).astype('f4')[:,None]; low=np.zeros((1,2),'f4'); del total,th,tk
eff=fx*up(1-.45*talk)   # fx itself is kept: effects that end up buried are put back from it below
vb=fr(band(v,300,4000)); TARGET=CLEAR; LOOSE=2.
for _ in range(5):   # pull single effects (never the score) down wherever the speech band is not clear enough
    bb=fr(band(eff.mean(1),300,4000)); need=np.where(en>.01,np.clip(TARGET-LOOSE*np.interp(np.arange(len(en))*hop/SR,np.arange(len(tense))/20,tense)-20*np.log10(vb/bb),0,18),0)
    need=np.array([need[max(0,i-12):i+13].max() for i in range(len(need))]); need=np.convolve(np.pad(need,8,'edge'),np.ones(17)/17,'valid'); g=10**(-need/20); eff*=up(g**.8)
nm=[(k,) for _,at,k,_ in SFX for _ in np.atleast_1d(at)]
if CL:   # the closing message keeps its music as composed: one calm step under the voice, no pumping
    i0=int(CL[0]*SR); m9=min(len(q),n-i0); qh=hard(np.pad(q[:m9].mean(1),(0,n-i0-m9)).astype('f4')); sel=[(int(c['start']*SR),int(c['end']*SR)) for c in tl['captions'] if c['start']>=CL[0]]
    lvq=np.median([20*np.log10(lin(vh[x:y])*1.05/lin(qh[x-i0:y-i0])) for x,y in sel])-BED; print('closing: one fixed volume, dB',round(float(lvq),1)); qq=q[:m9].astype('f4')*np.float32(10**(lvq/20)); del qh
    mus*=np.interp(np.arange(n)/SR,[CL[0]-.5,CL[0]+.5],[1,0]).astype('f4')[:,None]; mus[i0:i0+m9]+=qq
back=0
for (k,),(t0,d) in zip(nm,room):   # an effect the ducking has buried comes back, still well under the voice
    if k not in ('ketuk','detik','muncul','dentum','lonceng','dengung','gelembung','siram','ledakan'): continue
    a=max(0,int((t0-.01)*SR)); b=min(n,int((t0+min(d,2.2)+.05)*SR)); W=SR//10; end=bool(CL) and t0>=CL[0]
    if b-a<W: continue
    pk=lambda x:max(lin(x[i:i+W]) for i in range(0,max(1,min(len(x),SR)-W),W//2)); V,M=lin(v[a:a+SR])*1.05,lin(mus[a:a+SR]); have,raw=pk(eff[a:b]),pk(fx[a:b]); strong=k=='ketuk'
    goal=min(max(V*10**(-(8 if strong else 13)/20),M*10**(-(-1 if strong else 5)/20),.02),max(V*10**(-(4 if strong and end else 6 if strong else 9)/20),.02))
    if have<goal*.8 and raw>1e-5: g9=np.minimum(1,np.minimum(np.arange(b-a)/240,(b-a-np.arange(b-a))/2400)).astype('f4')[:,None]; eff[a:b]=eff[a:b]*(1-g9)+fx[a:b]*g9*min(goal/raw,6.); back+=1
print('effects brought back:',back,'of',len(nm)); del fx
amb*=.6
for _ in range(3):   # a line that is too close to the bed: lift the voice for that whole line, not the music down
    bh=hard((mus+amb+eff).mean(1)); vh=hard(v); lift=np.zeros(int(DUR*20)+2)
    for c in tl['captions']:
        x,y=int(c['start']*SR),int(c['end']*SR); d=BED-2.5-20*np.log10(lin(vh[x:y])*1.05/lin(bh[x:y]))
        if d>0: lift[max(0,int(c['start']*20)-2):int(c['end']*20)+2]=min(d,3)
    if not lift.any(): break
    v*=(10**(np.interp(np.arange(n)/SR,np.arange(len(lift))/20,np.convolve(np.pad(lift,3,'edge'),np.ones(7)/7,'valid'))/20)).astype('f4')
eff+=amb; bed=(mus+eff)*env(n,.2,1.6).astype('f4')[:,None]; out=np.tanh(v*1.12)[:,None]*.92+bed   # only the voice is compressed, so a loud word never presses the music down
k=np.abs(out)>.88; out[k]=np.sign(out[k])*(.88+.1*np.tanh((np.abs(out[k])-.88)/.1))
def save(p,x):
    o=wave.open(p,'wb');o.setnchannels(2);o.setsampwidth(2);o.setframerate(SR);o.writeframes((np.clip(x,-1,1)*32767).astype('<i2').tobytes());o.close()
save('out/mix.wav',out)
if os.environ.get('BED'): save('out/bed.wav',bed)   # score and effects alone
np.savez('seg/audit.npz',v=v[::3].astype('f4'),m=mus.mean(1)[::3].astype('f4'),e=eff.mean(1)[::3].astype('f4'),o=out.mean(1)[::3].astype('f4'))

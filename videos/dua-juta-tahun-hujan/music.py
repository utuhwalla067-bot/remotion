"""Original score and sound effects, one mood per chapter, mixed under the narration into out/mix.wav."""
import json,wave,re,sys,os
import numpy as np
src=open('../video/music.py').read()
tl=json.load(open('src/timeline.json')); DUR=tl['duration']; SR=48000; rng=np.random.default_rng(23)
exec(src[src.index('hz=lambda'):src.index('# chords as MIDI')])
exec(src[src.index('def env('):src.index('total=np.zeros')])
M=lambda ch,len=9,bell=.1,pulse=0,wind=.7,eerie=4,heart=0,metal=1.5:dict(ch=ch,len=len,bell=bell,pulse=pulse,wind=wind,eerie=eerie,heart=heart,metal=metal)
MOODS=[M([[38,50,51,57],[37,49,50,56],[36,48,54,55]],heart=50),                        # hook
 M([[33,45,52,57],[31,43,50,55],[34,46,53,58]],bell=.14,wind=1.4,eerie=2),               # thirst
 M([[36,48,51,55],[34,46,50,53],[32,44,48,55]],len=8,bell=.16,pulse=.8,eerie=3),         # old rulers
 M([[41,53,56,60],[39,51,55,58],[37,49,53,56]],bell=.28,wind=.3,eerie=2,metal=.7),       # the rock
 M([[26,38,44,45],[25,37,43,44],[24,36,42,49]],len=7,bell=.02,pulse=1.4,eerie=6,metal=5),# fire
 M([[31,43,46,50],[29,41,44,51],[32,44,47,50]],bell=.08,heart=56,eerie=6,metal=3),       # first drop
 M([[38,50,57,62],[36,48,55,60],[34,46,53,57],[37,49,52,56]],len=10,bell=.32,wind=.4,eerie=3,metal=1), # garden
 M([[40,52,55,59],[38,50,53,59],[36,48,52,55]],bell=.34,wind=.3,eerie=2,metal=.5),       # resin
 M([[31,43,46,50],[29,41,44,48],[32,44,47,51]],len=10,bell=.2,wind=1.1,eerie=5,heart=38),# empty table
 M([[36,48,52,55],[41,53,57,60],[43,55,59,62],[38,50,53,57]],len=8,bell=.24,pulse=1.0,wind=.4,eerie=1,metal=.5), # footprints
 M([[41,53,57,60],[36,48,55,64],[38,50,57,62],[34,46,53,62]],len=9,bell=.34,wind=.3,eerie=1,metal=.3), # dawn
 M([[38,50,53,57],[34,46,53,58],[31,43,50,55],[33,45,49,52]],len=10,bell=.28,wind=.6,eerie=2,heart=42,metal=.6)]
starts=[0]+[c['start'] for c in tl['chapters']]+[DUR]
n=int(DUR*SR); total=np.zeros((n+SR,2),np.float32); XF=4.
for k in range(len(starts)-1):
    f=f"seg/score{k}.npy"
    if len(sys.argv)>1:
        if k%4!=int(sys.argv[1]): continue
        rng=np.random.default_rng(100+k)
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
total=total[:n]
# ---- effects, each tied to what is on screen ----
sc={s['name']:(s['start'],(tl['scenes'][i+1]['start'] if i+1<len(tl['scenes']) else DUR)) for i,s in enumerate(tl['scenes'])}
RAIN=dict(hook=1,hookprint=.55,storm=1,swimaway=.7,pulses=.25,generationsrain=.25,resin=.35,gnat=.25,greening=.35,wrongfood=.4,lastherd=.55,lastone=.9,clearing=.3,window=.7)
def level(D):
    lv=np.zeros(int(DUR*10)+2)
    for k,g in D.items(): lv[int(sc[k][0]*10):int(sc[k][1]*10)]=g
    lv=np.convolve(np.pad(lv,8,'edge'),np.ones(17)/17,'valid'); return np.interp(np.arange(n)/SR,np.arange(len(lv))/10,lv)
def ma(x,w): c=np.cumsum(np.pad(x,(w//2+1,w-w//2-1))); return (c[w:]-c[:-w])[:len(x)]/w if len(c)>w else x*0
def nz(k,lo): x=rng.standard_normal(k); return x-ma(x,lo)
def dull(k,w): return ma(rng.standard_normal(k),w)*np.sqrt(w)
fx=np.zeros((n,2)); lr=level(RAIN)
dry=level({k:1 for k in ('desert','ghosts','waterhole','evaporate')}); sea=level({k:1 for k in ('seafloor','crinoids','ammonites','murky','emptysea','reef')})
night=level(dict(mammal=1)); day=level({k:1 for k in ('emptyland','explore','herd','newcast','clearing','ending')})
T=np.arange(n)/SR
for c in range(2): fx[:,c]+=(nz(n,14)*.03+dull(n,60)*.012)*lr+dull(n,90)*.012*(1+.7*np.sin(.5*T+c))*dry+dull(n,220)*.022*(1+.4*np.sin(.8*T+c))*sea
fx+=(np.sin(2*np.pi*4300*T)*np.maximum(0,np.sin(2*np.pi*15*T))*np.maximum(0,np.sin(2*np.pi*.6*T))*.012*night)[:,None]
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
def put(name,at,sig,pan=0.,g=1.): a,b=sc[name]; add(fx,a+at*(b-a),sig*g,pan)
for nm,a in [('hook',.01),('hook',.62),('storm',.03),('storm',.45),('brink',.72),('lastone',.12),('lastone',.78)]: put(nm,a,thunder(),rng.uniform(-.4,.4))
for a,p in ((.36,-.5),(.56,0),(.79,.5)): put('hookcast',a,popp(420+a*300),p)
for a in (.02,.038,.055): put('hookcast',a,popp(300),0,.6)
for a in (.36,.4): put('hookdino',a,step(.7))
for a in np.arange(.62,.97,.05): put('rhyncho',a,crunch(),.3)
for a in np.arange(.39,.56,.06): put('rhyncho',a,crunch(),.2,.6)
for a in np.arange(.05,.42,.055): put('oldteeth',a,crunch(),0,.8)
for a in np.arange(.04,.9,.085): put('dicyno',a,step(1.1),a-.5)
for a in np.arange(.08,.4,.04): put('predator',a,step(1),-.6+a)
put('predator',.72,growl(),-.2)
for a in np.arange(.46,.6,.018): put('predator',a,step(.35),.5)
for a in np.arange(.62,.97,.02): put('minority',a,step(.3),a-.5)
put('geologist',.73,crunch(),.3); put('layers',.74,popp(660)); put('rejected',.905,step(2.2)); put('rejected',.905,crunch(),0,1.4)
for a,p in ((.04,-.6),(.29,-.2),(.33,.2),(.38,.6)): put('worldmap',a,popp(380),p); put('worldmap',a,step(.6),p)
for nm in ('seafloor','crinoids','ammonites','murky','reef'):
    a,b=sc[nm]
    for q in np.arange(a+.5,b,1.1 if nm=='seafloor' else 2.3): add(fx,q+rng.uniform(0,.8),bubble(),rng.uniform(-.7,.7))
put('seafloor',.42,thunder(),0,.8); a,b=sc['volcano']; add(fx,a+1.6,boom()*.6); add(fx,a+1.7,thunder()*1.2)
for q in np.arange(a+3,b-.5,.8): add(fx,q,step(.6),rng.uniform(-.6,.6))
put('firstdrop',.76,drip(700),0,2.); put('swimaway',.3,growl(1.2),0,.6)
for a in (.36,.45,.54,.62): put('pulses',a,dull(int(1.2*SR),25)*np.sin(np.pi*np.linspace(0,1,int(1.2*SR)))**2*.05)
for a in np.arange(.08,.98,.16): put('resin',a,drip(420),rng.uniform(-.3,.3),.6)
a,b=sc['gnat']; k=K((b-a)*.72); wing=1-.85*np.clip((k-(b-a)*.27)/1.2,0,1)+.12*np.exp(-((k-(b-a)*.5)/1.5)**2)
ph=2*np.pi*np.cumsum(196+22*np.sin(2*np.pi*.9*k)+12*np.sin(2*np.pi*2.3*k))/SR; add(fx,a,(np.sin(ph)+.5*np.sin(2*ph)+.3*np.sin(3*ph))*wing*env(len(k),.5,1.)*.018,.2)
put('gnat',.77,drip(240),0,1.6)
for a in np.arange(.14,.72,.022): put('amber',a,crunch(),0,.12)
for a in (.8,.85,.9): put('amber',a,popp(700),(a-.85)*8)
for a in np.arange(.61,.86,.06): put('wrongfood',a,crunch(),.2,.8)
put('lastone',.52,call(),0,1.)
for a in np.arange(.63,.97,.035): put('emptyland',a,step(.4),a-.5)
put('explore',.3,drip(500)); put('explore',.38,drip(560)); 
for a in np.arange(.8,.98,.03): put('footprints',a,step(.5),a-.7)
for a in np.arange(.29,.6,.04): put('numbers',a,popp(300+900*a),0,.5)
for a in np.arange(.03,.97,.022): put('herd',a,step(.28),rng.uniform(-.7,.7))
for nm in ('emptyland','explore','herd','newcast','clearing','ending','window'):
    a,b=sc[nm]
    for q in np.arange(a+1,b-.8,2.9):
        for r in range(rng.integers(2,5)): add(fx,q+r*.17+rng.uniform(0,.04),chirp()*(.6 if nm!='window' else 1),rng.uniform(-.8,.8))
for c in tl['chapters']: add(fx,max(0,c['start']-2.6),riser(2.6)*.05); add(fx,c['start'],boom()*.38)
s0=tl['scenes'][1]['start']+1; tc=K(.05); add(fx,s0+3.4,nz(len(tc),30)*np.exp(-tc*160)*.3); add(fx,s0+3.55,bell(1568)*.18); add(fx,s0+3.7,bell(2093)*.13)
# ---- mix: the narration always wins ----
w=wave.open('seg/voice.wav'); v=np.frombuffer(w.readframes(w.getnframes()),'<i2')/32768; v=np.interp(np.arange(n)/2,np.arange(len(v)),v)
# lift lines that were spoken softly, at most 5 dB, with gentle edges
rms=lambda x:20*np.log10(np.sqrt((x**2).mean())+1e-9)
cl=[(c['start'],c['end'],rms(v[int(c['start']*SR):int(c['end']*SR)])) for c in tl['captions']]; mid=np.median([c[2] for c in cl]); gv=np.zeros(int(DUR*20)+2)
for s,e,l in cl: gv[int(s*20):int(e*20)+1]=np.clip(mid-1.5-l,0,5)
gv=np.convolve(np.pad(gv,3,'edge'),np.ones(7)/7,'valid'); v=v*10**(np.interp(np.arange(n)/SR,np.arange(len(gv))/20,gv)/20)
def band(x,lo,hi,g=0.):   # scale the lo..hi band by g (0 keeps only that band)
    N=int(np.ceil(len(x)/SR/60))*60*SR; F=np.fft.rfft(x,N); f=np.fft.rfftfreq(N,1/SR); W=1/(1+(lo/np.maximum(f,1))**6)/(1+(f/hi)**6)
    return np.fft.irfft(F*W if not g else F*(1-(1-g)*W),N)[:len(x)]
for c in range(2): total[:,c]=band(total[:,c],700,4200,.6); fx[:,c]=band(fx[:,c],900,4200,.62)
hop=480; fr=lambda x:np.sqrt(np.convolve((x**2)[:n//hop*hop].reshape(-1,hop).mean(1),np.ones(30)/30,'same')+1e-12)
en=fr(v); talk=np.clip((20*np.log10(en)+42)/10,0,1); talk=np.convolve(np.pad(talk,20,'edge'),np.ones(41)/41,'valid')
up=lambda g:np.interp(np.arange(n)/hop,np.arange(len(g)),g)[:,None]
mus=total*up(1-.5*talk)*1.05; eff=fx*up(1-.45*talk)
vb=fr(band(v,300,4000)); TARGET=15.
for _ in range(3):   # pull effects, then score, down wherever the speech band is not clear enough
    bb=fr(band((mus+eff).mean(1),300,4000)); need=np.where(en>.01,np.clip(TARGET-20*np.log10(vb/bb),0,18),0)
    need=np.array([need[max(0,i-12):i+13].max() for i in range(len(need))]); need=np.convolve(np.pad(need,8,'edge'),np.ones(17)/17,'valid'); g=10**(-need/20); eff*=up(g); mus*=up(np.sqrt(g))
bed=(mus+eff)*env(n,.4,5)[:,None]; out=v[:,None]*1.05+bed; out=np.tanh(out*1.02)*.97
def save(p,x):
    o=wave.open(p,'wb');o.setnchannels(2);o.setsampwidth(2);o.setframerate(SR);o.writeframes((np.clip(x,-1,1)*32767).astype('<i2').tobytes());o.close()
save('out/mix.wav',out); np.savez('seg/audit.npz',v=v[::3].astype('f4'),m=mus.mean(1)[::3].astype('f4'),e=eff.mean(1)[::3].astype('f4'),o=out.mean(1)[::3].astype('f4'))

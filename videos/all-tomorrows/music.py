"""Original synthesized score, one mood per chapter. Writes out/music.wav (48 kHz stereo)."""
import json,wave
import numpy as np
SR=48000; rng=np.random.default_rng(11)
tl=json.load(open('src/timeline.json')); DUR=tl['duration']
starts=[0]+[c['start'] for c in tl['chapters']]+[DUR]
hz=lambda m:440*2**((m-69)/12)
# chords as MIDI notes; seconds per chord; melody density; low pulse (beats per second); wind level
# chords as MIDI notes (minor seconds and tritones on purpose); eerie = high bowed swells per minute;
# heart = heartbeats per minute; metal = scraped-metal hits per minute
MOODS=[
 dict(ch=[[38,50,51,57],[37,49,50,56],[36,48,54,55]],len=9,bell=.16,pulse=0,wind=1.0,eerie=5,heart=50,metal=1.5),  # 1 omen
 dict(ch=[[33,45,46,52],[32,44,50,51],[35,47,48,53]],len=6,bell=.04,pulse=1.8,wind=.5,eerie=3,heart=0,metal=3),     # 2 war
 dict(ch=[[41,53,56,60],[40,52,55,59],[39,51,54,60]],len=9,bell=.22,pulse=0,wind=.5,eerie=3,heart=0,metal=1),       # 3 false calm
 dict(ch=[[26,38,44,45],[25,37,43,44],[24,36,42,49]],len=9,bell=.03,pulse=.6,wind=1.4,eerie=8,heart=62,metal=5),    # 4 Qu
 dict(ch=[[33,45,48,51],[31,43,49,50],[34,46,47,53],[32,44,47,50]],len=9,bell=.2,pulse=0,wind=1.1,eerie=5,heart=44,metal=2.5), # 5 the lost
 dict(ch=[[31,43,46,50],[29,41,44,48],[32,44,47,51]],len=10,bell=.24,pulse=0,wind=1.3,eerie=4,heart=36,metal=1.5), # 6 extinction
 dict(ch=[[28,40,46,47],[29,41,42,48],[28,40,43,46]],len=8,bell=.07,pulse=0,wind=.9,eerie=6,heart=70,metal=2),      # 6 suspense
 dict(ch=[[38,50,53,57],[39,51,55,58],[36,48,51,55],[37,49,52,56]],len=8,bell=.25,pulse=0,wind=.6,eerie=3,heart=40,metal=1), # 7 uneasy dawn
 dict(ch=[[25,37,40,44],[24,36,42,43],[27,39,40,45]],len=6,bell=0,pulse=2.0,wind=.8,eerie=6,heart=0,metal=7),        # 8 machines
 dict(ch=[[29,41,48,54],[31,43,49,55],[33,45,51,57]],len=9,bell=.14,pulse=.5,wind=.7,eerie=4,heart=0,metal=2),       # 9 gods
 dict(ch=[[36,48,52,55],[34,46,50,57],[33,45,52,53]],len=10,bell=.22,pulse=0,wind=.6,eerie=3,heart=0,metal=1),       # 11 after the war
 dict(ch=[[38,50,53,57],[34,46,53,58],[31,43,50,55],[33,45,49,52]],len=10,bell=.3,pulse=0,wind=.7,eerie=2.5,heart=42,metal=.7), # 10 farewell
]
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
total=np.zeros((int(DUR*SR)+SR,2),np.float32)
XF=4.0
for k,m in enumerate(MOODS):
    a=max(0,starts[k]-XF/2); b=min(DUR,starts[k+1]+XF/2); L=b-a
    buf=np.zeros((int(L*SR),2))
    t=0.0;i=0
    while t<L:
        chord=m['ch'][i%len(m['ch'])]; n=int((m['len']+3)*SR); e=env(n,2.8,3.0)
        for j,note in enumerate(chord):
            add(buf,t,pad(hz(note),n)*e*(.085 if j else .13),pan=(j-1.5)*.35)
        for s in np.arange(1.0,m['len'],1.25):
            if rng.random()<m['bell']:
                add(buf,t+s,bell(hz(int(rng.choice(chord[1:]))+12))*.11,pan=rng.uniform(-.6,.6))
        t+=m['len'];i+=1
    if m['pulse']:
        root=hz(m['ch'][0][0]-12)
        for j,s in enumerate(np.arange(0,L,1/m['pulse'])):
            add(buf,s,thud(max(38,root))*(.34 if j%4==0 else .2))
    add(buf,0,drone(hz(m['ch'][0][0]),len(buf))*.11)
    for s0 in np.arange(3,L-8,60/m['eerie']):
        add(buf,s0+rng.uniform(0,3),bowed(hz(m['ch'][0][0]+36+int(rng.choice([0,1,6,7,13]))))*.035,pan=rng.uniform(-.8,.8))
    for s0 in np.arange(8,L-6,60/m['metal']):
        add(buf,s0+rng.uniform(0,6),metal()*.035,pan=rng.uniform(-.8,.8))
    if m['heart']:
        for s0 in np.arange(2,L-2,60/m['heart']):
            add(buf,s0,thud(48)*.34); add(buf,s0+.24,thud(44)*.24)
    if m['wind']:
        add(buf,0,wind(len(buf))*.05*m['wind'],pan=0)
    buf=reverb(buf)
    buf/=max(1e-9,np.sqrt((buf**2).mean())/0.1)   # same loudness for every chapter
    buf*=env(len(buf),XF,XF)[:,None]
    i0=int(a*SR); total[i0:i0+len(buf)]+=buf[:len(total)-i0]
    print('chapter',k+1,flush=True)
total=total[:int(DUR*SR)]
hits=np.zeros_like(total)
for c in tl['chapters']:
    add(hits,max(0,c['start']-3.5),riser(3.5)*.10); add(hits,c['start'],boom()*.55)
add(hits,0.05,boom()*.5)
total+=reverb(hits.astype(np.float64)).astype(np.float32)
total*=env(len(total),1.5,6)[:,None]
# click and bell for the on-screen subscribe button (button starts at 1.5 s, click at +3.4 s)
tc=np.arange(int(.05*SR))/SR
add(total,4.9,rng.standard_normal(len(tc))*np.exp(-tc*160)*.5)
add(total,5.05,bell(1568)*.35); add(total,5.2,bell(2093)*.25)
total=np.tanh(total*1.1)/1.1
w=wave.open('out/music.wav','wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR)
w.writeframes((np.clip(total,-1,1)*32767).astype('<i2').tobytes());w.close()

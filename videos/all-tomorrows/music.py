"""Original synthesized score, one mood per chapter. Writes out/music.wav (48 kHz stereo)."""
import json,wave
import numpy as np
SR=48000; rng=np.random.default_rng(11)
tl=json.load(open('src/timeline.json')); DUR=tl['duration']
starts=[0]+[c['start'] for c in tl['chapters']]+[DUR]
hz=lambda m:440*2**((m-69)/12)
# chords as MIDI notes; seconds per chord; melody density; low pulse (beats per second); wind level
MOODS=[
 dict(ch=[[50,57,62,65],[46,53,58,65],[43,50,58,62],[45,52,57,61]],len=8,bell=.22,pulse=0,wind=.5),   # 1 mystery
 dict(ch=[[45,52,57,60],[41,48,57,60],[43,50,55,59],[40,47,56,59]],len=6,bell=.08,pulse=1.6,wind=.2),  # 2 war
 dict(ch=[[48,55,64,67],[53,60,65,69],[57,60,64,69],[55,62,67,71]],len=8,bell=.35,pulse=0,wind=.1),   # 3 golden age
 dict(ch=[[38,44,50,51],[37,43,49,56],[36,42,48,49],[39,45,46,51]],len=9,bell=.05,pulse=.55,wind=.8),  # 4 Qu
 dict(ch=[[45,52,57,60],[41,48,53,57],[48,55,60,64],[43,50,55,59],[38,45,53,57],[40,47,52,55]],len=9,bell=.28,pulse=0,wind=.35), # 5 lament
 dict(ch=[[40,47,52,55],[41,48,53,57],[40,47,52,55],[38,45,50,54]],len=7,bell=.1,pulse=.8,wind=.4),    # 6 suspense
 dict(ch=[[48,55,60,64],[55,59,62,67],[57,60,64,69],[53,57,60,65]],len=7,bell=.4,pulse=.0,wind=.1),    # 7 dawn
 dict(ch=[[37,44,49,52],[33,40,45,49],[36,43,48,51],[32,39,44,48]],len=6,bell=.04,pulse=2.0,wind=.45), # 8 machines
 dict(ch=[[41,53,60,69],[43,55,62,71],[45,57,64,72],[48,55,64,74]],len=9,bell=.25,pulse=.5,wind=.2),   # 9 ascension
 dict(ch=[[48,55,64,67],[45,52,60,64],[41,48,57,65],[43,50,59,62]],len=9,bell=.45,pulse=0,wind=.15),   # 10 farewell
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
    if m['wind']:
        add(buf,0,wind(len(buf))*.05*m['wind'],pan=0)
    buf=reverb(buf)
    buf/=max(1e-9,np.sqrt((buf**2).mean())/0.1)   # same loudness for every chapter
    buf*=env(len(buf),XF,XF)[:,None]
    i0=int(a*SR); total[i0:i0+len(buf)]+=buf[:len(total)-i0]
    print('chapter',k+1,flush=True)
total=total[:int(DUR*SR)]
total*=env(len(total),1.5,6)[:,None]
# click and bell for the on-screen subscribe button (button starts at 1.5 s, click at +3.4 s)
tc=np.arange(int(.05*SR))/SR
add(total,4.9,rng.standard_normal(len(tc))*np.exp(-tc*160)*.5)
add(total,5.05,bell(1568)*.35); add(total,5.2,bell(2093)*.25)
total=np.tanh(total*1.1)/1.1
w=wave.open('out/music.wav','wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR)
w.writeframes((np.clip(total,-1,1)*32767).astype('<i2').tobytes());w.close()

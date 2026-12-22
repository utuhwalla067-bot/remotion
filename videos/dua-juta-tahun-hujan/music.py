"""Original score and sound effects, one mood per chapter, mixed under the narration into out/mix.wav."""
import json,wave,re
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
    i0=int(a*SR); total[i0:i0+len(buf)]+=buf[:len(total)-i0]
total=total[:n]
# rain and thunder follow the pictures
sc={s['name']:(s['start'],(tl['scenes'][i+1]['start'] if i+1<len(tl['scenes']) else DUR)) for i,s in enumerate(tl['scenes'])}
RAIN=dict(hook=1,hookprint=.6,storm=1,swimaway=.8,pulses=.35,generationsrain=.35,resin=.4,gnat=.35,greening=.4,wrongfood=.45,lastherd=.6,lastone=.95,clearing=.35,window=.7)
lv=np.zeros(int(DUR*10)+2)
for k,g in RAIN.items():
    if k in sc: lv[int(sc[k][0]*10):int(sc[k][1]*10)]=g
lv=np.convolve(np.pad(lv,8,'edge'),np.ones(17)/17,'valid'); lv=np.interp(np.arange(n)/SR,np.arange(len(lv))/10,lv)
fx=np.zeros((n,2))
for c in range(2):
    x=rng.standard_normal(n); hiss=x-np.convolve(x,np.ones(14)/14,'same'); low=np.convolve(x,np.ones(60)/60,'same')*3; fx[:,c]=(hiss*.05+low*.03)*lv
def thunder():
    k=np.arange(int(4.5*SR))/SR; r=np.convolve(rng.standard_normal(len(k)),np.ones(240)/240,'same')*7
    return r*np.exp(-k*.9)*np.minimum(1,k/.04)*(1+.6*np.sin(2*np.pi*1.7*k+1))
for name,off in [('hook',.1),('hook',4.),('storm',.4),('storm',5.5),('brink',7.),('lastone',2.),('lastone',9.)]:
    if name in sc: add(fx,sc[name][0]+off,thunder()*.32,pan=rng.uniform(-.4,.4))
if 'volcano' in sc: add(fx,sc['volcano'][0]+1.6,boom()*.7); add(fx,sc['volcano'][0]+1.7,thunder()*.5)
if 'firstdrop' in sc:
    a,b=sc['firstdrop']; k=np.arange(int(.5*SR))/SR; add(fx,a+(b-a)*.62,np.sin(2*np.pi*(900*k+700*k*k))*np.exp(-k*16)*.5)
if 'rejected' in sc: a,b=sc['rejected']; add(fx,a+(b-a)*.8+.18,thud(60)*.9)
for c in tl['chapters']: add(fx,max(0,c['start']-3),riser(3)*.07); add(fx,c['start'],boom()*.4)
s0=tl['scenes'][1]['start']+1; tc=np.arange(int(.05*SR))/SR
add(fx,s0+3.4,rng.standard_normal(len(tc))*np.exp(-tc*160)*.4); add(fx,s0+3.55,bell(1568)*.25); add(fx,s0+3.7,bell(2093)*.18)
w=wave.open('seg/voice.wav'); v=np.frombuffer(w.readframes(w.getnframes()),'<i2')/32768; v=np.interp(np.arange(n)/2,np.arange(len(v)),v)
en=np.convolve(np.abs(v[::48]),np.ones(250)/250,'same'); en=np.interp(np.arange(n)/48,np.arange(len(en)),en); duck=1-.55*np.clip(en*16,0,1)
bed=(total*.8+fx)*duck[:,None]*env(n,.6,5)[:,None]; out=v[:,None]*1.05+bed; out=np.tanh(out*1.02)*.97
o=wave.open('out/mix.wav','wb');o.setnchannels(2);o.setsampwidth(2);o.setframerate(SR);o.writeframes((np.clip(out,-1,1)*32767).astype('<i2').tobytes());o.close()
db=lambda x:round(20*np.log10(np.sqrt((x**2).mean())+1e-9),1); sp=en>.02
print('voice',db(v[sp]),'bed under voice',db(bed[sp]),'bed in pauses',db(bed[~sp]),'peak',round(np.abs(out).max(),2))

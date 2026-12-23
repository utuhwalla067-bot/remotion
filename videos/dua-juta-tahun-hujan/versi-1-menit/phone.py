import numpy as np,json
tl=json.load(open('src/timeline.json')); SR=16000
def bp(x): F=np.fft.rfft(x); f=np.fft.rfftfreq(len(x),1/SR); F[(f<250)|(f>6000)]=0; return np.fft.irfft(F,len(x))
db=lambda x:20*np.log10(np.sqrt((x**2).mean())+1e-9)
for p in('seg/audit-lama.npz','seg/audit.npz'):
    z=np.load(p); v,m=bp(z['v']),bp(z['m']); sp=np.zeros(len(v),bool)
    for c in tl['captions']: sp[int(c['start']*SR):int(c['end']*SR)]=1
    print(p,'phone band | voice',round(db(v[sp]),1),'music while talking',round(db(m[sp]),1),'music in pauses',round(db(m[~sp]),1))

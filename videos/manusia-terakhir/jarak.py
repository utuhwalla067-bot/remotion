"""How far the voice stays above everything else (300-4000 Hz), line by line; lines closest to the bed first."""
import json,numpy as np
z=dict(np.load('seg/audit.npz')); SR=16000; tl=json.load(open('src/timeline.json')); o=[]
for c in tl['captions']:
    a,b=int(c['start']*SR),int(c['end']*SR); N=1<<int(np.ceil(np.log2(b-a))); f=np.fft.rfftfreq(N,1/SR); k=(f>300)&(f<4000); p=lambda x:(np.abs(np.fft.rfft(x[a:b],N))[k]**2).sum()+1e-9
    o.append((10*np.log10(p(z['v'])/p(z['m']+z['e'])),10*np.log10(p(z['v'])/p(z['m'])),c['start'],c['text'][:60]))
A=np.array([x[:2] for x in o]); print('voice above all: median %.1f, lowest %.1f | above score: median %.1f, lowest %.1f'%(np.median(A[:,0]),A[:,0].min(),np.median(A[:,1]),A[:,1].min()))
for x in sorted(o)[:8]: print('%.1f %.1f  %d s  %s'%x)
print('climax:',[(int(x[2]),round(x[0],1)) for x in o if 1416<x[2]<1512])

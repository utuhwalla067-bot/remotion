"""Is every caption clearly audible over score and effects? Then: does speech recognition still hear it in the mix?"""
import json,sys
import numpy as np
SR=16000; z=np.load('seg/audit.npz'); tl=json.load(open('src/timeline.json'))
def bp(x): N=int(np.ceil(len(x)/SR/60))*60*SR; F=np.fft.rfft(x,N); f=np.fft.rfftfreq(N,1/SR); F[(f<300)|(f>4000)]=0; return np.fft.irfft(F,N)[:len(x)]
v,m,e=bp(z['v']),bp(z['m']),bp(z['e']); db=lambda x:20*np.log10(np.sqrt((x**2).mean())+1e-9)
rows=[]
for c in tl['captions']:
    a,b=int(c['start']*SR),int(c['end']*SR); rows.append((db(v[a:b])-db((m+e)[a:b]),db(v[a:b]),c['start'],c['text']))
r=np.array([x[0] for x in rows]); print('captions',len(r),'| voice above bed dB: min',round(r.min(),1),'median',round(np.median(r),1),'| under 12 dB:',int((r<12).sum()))
for x in sorted(rows)[:4]: print('  ',round(x[0],1),'dB at',x[2],x[3][:60])
lv=np.array([x[1] for x in rows]); print('voice level spread',round(lv.min(),1),round(np.median(lv),1),round(lv.max(),1),'| peak',round(float(np.abs(z['o']).max()),2))
f=lambda x,a,b:db(x[int(a*SR):int(b*SR)])
st=[0]+[c['start'] for c in tl['chapters']]+[tl['duration']]
print('chapter: score dB / effects dB'); print(' '.join(f"{i+1}:{f(z['m'],a,b):.0f}/{f(z['e'],a,b):.0f}" for i,(a,b) in enumerate(zip(st,st[1:]))))

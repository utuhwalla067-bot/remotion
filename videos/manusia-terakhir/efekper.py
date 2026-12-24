"""Each effect of the given scenes: time, effect dB, score dB, voice dB. python efekper.py scene,scene | low (every one below -14)"""
import sys; A=sys.argv[1]; sys.argv=['x']
import numpy as np,sound
z=np.load('seg/audit.npz'); SR=16000; v,m,e=z['v'],z['m'],z['e']; db=lambda x:round(20*np.log10(np.sqrt((x**2).mean())+1e-9),1); st={s['name']:s['start'] for s in sound.tl['scenes']}
for n,at,k,g in sound.SFX:
    for q in np.atleast_1d(at):
        t=st[n]+q*sound.dur(n); a=int(t*SR); W=max((e[a+i:a+i+1600] for i in range(0,16000,800)),key=lambda x:(x**2).sum()) if a+16000<len(e) else e[-1600:]; r=db(W)-db(m[a:a+16000])
        if n in A.split(',') or (A=='low' and r<-14): print(f'{int(t)//60}:{t%60:05.2f} {n:12}{k:9} gain {g} effect {db(W)} score {db(m[a:a+16000])} voice {db(v[a:a+16000])}')

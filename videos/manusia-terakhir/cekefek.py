"""Does every effect stand out from the score at its moment? Loudest 0.1 s of the effect against the score around it."""
import numpy as np,sys
sys.argv=['x']; import sound
z=np.load('seg/audit.npz'); SR=16000; m,e=z['m'],z['e']; db=lambda x:20*np.log10(np.sqrt((x**2).mean())+1e-9)
st={s['name']:s['start'] for s in sound.tl['scenes']}; res={}
for n,at,k,g in sound.SFX:
    for q in np.atleast_1d(at):
        a=int((st[n]+q*sound.dur(n))*SR); W=max((e[a+i:a+i+1600] for i in range(0,16000,800)),key=lambda x:(x**2).sum()); res.setdefault(k,[]).append((db(W)-db(m[a:a+16000]),n))
for k,x in sorted(res.items()): print(f"{k:10} n={len(x)} dB over score: median {np.median([y[0] for y in x]):.1f} min {min(x)[0]:.1f} ({min(x)[1]})")

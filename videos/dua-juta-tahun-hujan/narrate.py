"""Two chapters per request: the free tier allows ten requests a day."""
import os,sys
exec(open('../video/narrate.py').read().split("os.makedirs('seg'")[0])
sec=sections()
for k in range(0,12,2):
    p=f'seg/p{k//2}.wav'
    if os.path.exists(p): continue
    tts('\n\n'.join(spoken(t) for s in sec[k:k+2] for _,t in s['blocks']),p)
    print(p,round((os.path.getsize(p)-44)/48000),'s',flush=True)

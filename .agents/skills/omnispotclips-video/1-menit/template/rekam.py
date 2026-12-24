"""GKEY=... python rekam.py  -> seg/p0.wav: every line of script.txt that is not cut from a long video, in one request."""
import os
from narrate import spoken,tts
from waktu import script
t='\n\n'.join(spoken(b['text']) for b in script() if b['src']=='p0.wav')
if not t: print('nothing to record')
elif os.path.exists('seg/p0.wav'): print('seg/p0.wav exists; delete it to record again')
else: tts(t,'seg/p0.wav'); print('seg/p0.wav ready')

"""Is the narration understood through the finished mix?  dengar.py from to"""
import sys,wave,numpy as np
from faster_whisper import WhisperModel
a,b=map(float,sys.argv[1:3]); w=wave.open('out/mix-akhir.wav'); R=w.getframerate(); w.setpos(int(a*R)); k=np.frombuffer(w.readframes(int((b-a)*R)),'<i2').reshape(-1,2).mean(1)/32768; k=np.convolve(k,np.ones(3)/3,'same')[::3].astype('f4')
s,_=WhisperModel('small',device='cpu',compute_type='int8',cpu_threads=2).transcribe(k,language='id',beam_size=1,condition_on_previous_text=False); print(a,' '.join(x.text for x in s))

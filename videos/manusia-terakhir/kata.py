import json,sys,wave,numpy as np
from faster_whisper import WhisperModel
n=sys.argv[1]; w=wave.open(f'seg/{n}.wav'); k=np.frombuffer(w.readframes(w.getnframes()),'<i2')/32768
x=np.interp(np.arange(0,len(k),1.5),np.arange(len(k)),k).astype(np.float32); s,_=WhisperModel('small',device='cpu',compute_type='int8',cpu_threads=2).transcribe(x,language='id',word_timestamps=True,condition_on_previous_text=False,beam_size=2,initial_prompt='Kelu, antena, rebahan')
W=[(w.word,float(w.start),float(w.end)) for g in s for w in g.words]; json.dump(W,open(f'seg/{n}.json','w')); print(n,' '.join(f'{a.strip()}[{b:.1f}]' if i%6==0 else a.strip() for i,(a,b,c) in enumerate(W)))

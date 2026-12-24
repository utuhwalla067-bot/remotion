import wave,sys,json,numpy as np
from faster_whisper import WhisperModel
w=wave.open(sys.argv[1]); c=w.getnchannels(); a=(np.frombuffer(w.readframes(w.getnframes()),'<i2')/32768).reshape(-1,c).mean(1); r=w.getframerate()
y=np.interp(np.arange(0,len(a),r/16000),np.arange(len(a)),a).astype(np.float32)
for s in WhisperModel('small',device='cpu',compute_type='int8',cpu_threads=2).transcribe(y,language='id',beam_size=5)[0]: print(round(s.start,1),round(s.end,1),s.text)

"""Record scenes amuk, remuk, jawab on their own and put them in p5 in place of the old jawab (GKEY in the environment)."""
import json,os,wave,numpy as np
from narrate import sections,tts,spoken
SR=24000
if not os.path.exists('seg/klimaks.wav'):
    b=dict(b for s in sections() if s['num']==11 for b in s['blocks']); tts('\n\n'.join(spoken(b[n]) for n in ('amuk','remuk','jawab')),'seg/klimaks.wav')
w=wave.open('seg/klimaks.wav'); print('klimaks',round(w.getnframes()/SR,1),'s')
A,B=162.75,189.0   # the old jawab inside p5 (lama4), silence on both sides
def rd(p): w=wave.open(p); return np.frombuffer(w.readframes(w.getnframes()),'<i2')/32768
rms=lambda a:np.sqrt((a[np.abs(a)>.01]**2).mean())
o=rd('lama4/p5.wav'); k=rd('seg/klimaks.wav'); k=np.clip(k*rms(o)/rms(k),-1,1); D=len(k)/SR
if not os.path.exists('seg/klimaks.json'):
    from faster_whisper import WhisperModel
    x=np.interp(np.arange(0,len(k),1.5),np.arange(len(k)),k).astype(np.float32); s,_=WhisperModel('base',device='cpu',compute_type='int8',cpu_threads=2).transcribe(x,language='id',word_timestamps=True,condition_on_previous_text=False,beam_size=1,initial_prompt='Kelu, Kota Kaca')
    json.dump([(w.word,float(w.start),float(w.end)) for g in s for w in g.words],open('seg/klimaks.json','w'))
kw=json.load(open('seg/klimaks.json')); ow=json.load(open('lama4/p5.json')); print(' '.join(w[0].strip() for w in kw))
json.dump([w for w in ow if w[1]<A]+[(w,s+A,e+A) for w,s,e in kw]+[(w,s-B+A+D,e-B+A+D) for w,s,e in ow if s>=B],open('seg/p5.json','w'))
y=np.concatenate([o[:int(A*SR)],k,o[int(B*SR):]]); w=wave.open('seg/p5.wav','wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((y*32767).astype('<i2').tobytes()); w.close()

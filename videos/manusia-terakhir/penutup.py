"""Put the deeper closing message (seg/pesan.wav) at the end of p6 in place of the old one."""
import json,os,wave,numpy as np
SR=24000
def rd(p): w=wave.open(p); return np.frombuffer(w.readframes(w.getnframes()),'<i2')/32768
rms=lambda a:np.sqrt((a[np.abs(a)>.01]**2).mean())
k=rd('seg/pesan.wav'); o=rd('lama4/p6.wav')
if not os.path.exists('seg/pesan.json'):
    from faster_whisper import WhisperModel
    x=np.interp(np.arange(0,len(k),1.5),np.arange(len(k)),k).astype(np.float32); s,_=WhisperModel('small',device='cpu',compute_type='int8',cpu_threads=4).transcribe(x,language='id',word_timestamps=True,condition_on_previous_text=False,beam_size=1,initial_prompt='Kelu, OmniSpotClips')
    json.dump([(w.word,float(w.start),float(w.end)) for g in s for w in g.words],open('seg/pesan.json','w'))
W=json.load(open('seg/pesan.json')); O=json.load(open('lama4/p6.json')); print(' '.join(w[0].strip() for w in W))
j=max(i for i,w in enumerate(O) if 'cerita' in w[0].lower() and 'ini' in O[i+1][0].lower()); g=np.arange(O[j-1][2]-.1,O[j][1],.02); A=float(g[int(np.argmin([np.abs(o[int(z*SR):int((z+.08)*SR)]).mean() for z in g]))])+.04; print('cut',A,O[j-1:j+3])
y=np.concatenate([o[:int(A*SR)],np.clip(k*rms(o)/rms(k),-1,1)]); json.dump([w for w in O[:j]]+[(w,s+A,e+A) for w,s,e in W],open('seg/p6.json','w'))
w=wave.open('seg/p6.wav','wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(y,-1,1)*32767).astype('<i2').tobytes()); w.close()

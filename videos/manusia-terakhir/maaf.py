"""Put the two late recordings in: the longer apology into p5; words of both for the timing. python maaf.py PAD (seconds of silence before the apology)"""
import json,os,sys,wave,numpy as np
SR=24000; PAD=float(sys.argv[1]) if len(sys.argv)>1 else .3
def rd(p): w=wave.open(p); return np.frombuffer(w.readframes(w.getnframes()),'<i2')/32768
rms=lambda a:np.sqrt((a[np.abs(a)>.01]**2).mean())
for n in ('cemilan','maaf'):
    if os.path.exists(f'seg/{n}.json'): continue
    from faster_whisper import WhisperModel
    k=rd(f'seg/{n}.wav'); x=np.interp(np.arange(0,len(k),1.5),np.arange(len(k)),k).astype(np.float32); s,_=WhisperModel('base',device='cpu',compute_type='int8',cpu_threads=4).transcribe(x,language='id',word_timestamps=True,condition_on_previous_text=False,beam_size=1)
    json.dump([(w.word,float(w.start),float(w.end)) for g in s for w in g.words],open(f'seg/{n}.json','w'))
W=json.load(open('seg/maaf.json')); O=json.load(open('lama4/p5b.json')); o=rd('lama4/p5b.wav'); k=rd('seg/maaf.wav')
def quiet(a,lo,hi): g=np.arange(lo,hi,.02); return float(g[int(np.argmin([np.abs(a[int(z*SR):int((z+.08)*SR)]).mean() for z in g]))])+.04
low=lambda w:w[0].strip().lower().strip('.,')
i=[j for j,w in enumerate(W) if low(w)=='aku'][0]; c=quiet(k,W[i-1][2]-.1,W[i][1]+.1)
j=[q for q,w in enumerate(O) if low(w).startswith('terlambat')][0]; q=max(p for p in range(j) if low(O[p]).startswith('dengar'))-1
A=quiet(o,O[q-1][2]-.1,O[q][1]+.1); B=quiet(o,O[j][2]-.05,O[j+1][1]); print('old',round(A,2),round(B,2),'new from',round(c,2),[w[0] for w in W[i:]],'|',' '.join(w[0].strip() for w in json.load(open('seg/cemilan.json'))))
k=np.clip(k*rms(o)/rms(k),-1,1)[int(c*SR):]; D=PAD+len(k)/SR-(B-A)
y=np.concatenate([o[:int(A*SR)],np.zeros(int(PAD*SR)),k,o[int(B*SR):]])
json.dump([w for w in O if w[1]<A]+[(w,s-c+A+PAD,e-c+A+PAD) for w,s,e in W[i:]]+[(w,s+D,e+D) for w,s,e in O if s>=B-.05],open('seg/p5.json','w'))
w=wave.open('seg/p5.wav','wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((y*32767).astype('<i2').tobytes()); w.close()

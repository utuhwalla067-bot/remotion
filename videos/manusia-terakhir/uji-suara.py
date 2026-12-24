"""Stand-in speech where the captions are, only to test the mix before the narration is recorded: python uji-suara.py other-voice.wav"""
import wave,json,sys,numpy as np
D=json.load(open('src/timeline.json')); n=int(D['duration']*24000)
w=wave.open(sys.argv[1]); v=np.frombuffer(w.readframes(w.getnframes()),'<i2').astype('f4')
src=v[np.convolve(np.abs(v),np.ones(4800)/4800,'same')>120]; out=np.zeros(n); p=0
for c in D['captions']:
    a=int(c['start']*24000); k=min(int((c['end']-c['start'])*24000),n-a); out[a:a+k]=np.take(src,range(p,p+k),mode='wrap'); p+=k
o=wave.open('seg/voice.wav','wb');o.setnchannels(1);o.setsampwidth(2);o.setframerate(24000);o.writeframes(out.astype('<i2').tobytes());o.close()

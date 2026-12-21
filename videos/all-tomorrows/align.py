"""Join the section audio and time captions/scenes from speech recognition."""
import re,json,wave,difflib
import numpy as np
from faster_whisper import WhisperModel
exec(open('narrate.py').read().split("os.makedirs('seg'")[0])
SR=24000
m=WhisperModel('small',device='cpu',compute_type='int8',cpu_threads=4)
pcm=bytearray(); t=lambda:len(pcm)/2/SR
def sil(s): pcm.extend(bytes(int(s*SR)*2))
norm=lambda x:re.sub(r'[^a-z0-9]','',x.lower())
def split(text):
    out=[]
    for x in re.split(r'(?<=[.?!:])(?<!C\.M\.)\s+',text):
        if out and len(out[-1])+len(x)<90: out[-1]+=' '+x
        else: out.append(x)
    return out
scenes=[];caps=[];chapters=[];sil(1.0)
for s in sections():
    if s['num']>1:
        sil(0.6); chapters.append({'start':t(),'num':s['num'],'title':s['title']}); sil(3.4)
    path=f"seg/sec-{s['num']:02d}.wav"
    w=wave.open(path); assert w.getframerate()==SR; data=w.readframes(w.getnframes()); w.close()
    audio=np.frombuffer(__import__('subprocess').run(['ffmpeg','-v','error','-i',path,'-f','s16le','-ac','1','-ar','16000','-'],capture_output=True,check=True).stdout,np.int16).astype(np.float32)/32768
    segs,_=m.transcribe(audio,language='id',word_timestamps=True,condition_on_previous_text=False,
                        initial_prompt='Manusia Bintang, Kyu, Mantelope, Gravital, Asteromorf.')
    hs='';ht=[]
    for g in segs:
        for wd in g.words:
            c=norm(wd.word); n=len(c)
            for i in range(n): ht.append((wd.start+(wd.end-wd.start)*i/n, wd.start+(wd.end-wd.start)*(i+1)/n))
            hs+=c
    ref='';items=[]
    for head,text in s['blocks']:
        for i,x in enumerate(split(text)):
            c=norm(spoken(x)); items.append((head,i==0,x.replace('*',''),len(ref),len(ref)+len(c))); ref+=c
    sm=difflib.SequenceMatcher(None,ref,hs,autojunk=False)
    pos={}
    for a,b,n in sm.get_matching_blocks():
        for k in range(n): pos[a+k]=b+k
    keys=sorted(pos)
    def when(i,end):
        import bisect
        j=bisect.bisect_left(keys,i)
        if j<len(keys) and keys[j]==i: return ht[pos[i]][1 if end else 0]
        lo=keys[j-1] if j else None; hi=keys[j] if j<len(keys) else None
        a=(lo,ht[pos[lo]][1]) if lo is not None else (0,0.0)
        b=(hi,ht[pos[hi]][0]) if hi is not None else (len(ref),len(data)/2/SR)
        return a[1]+(b[1]-a[1])*(i-a[0])/max(1,b[0]-a[0])
    off=t()
    for head,first,text,a,b in items:
        st=off+when(a,False); en=off+when(b-1,True)
        caps.append({'start':st,'end':max(en,st+0.6),'text':text})
        if first:
            name,_,label=head.partition(':')
            if not scenes or scenes[-1]['name']!=name or label: scenes.append({'start':max(0,st-0.25),'name':name,'label':label})
    pcm.extend(data)
    matched=len(pos)/len(ref)
    print(s['num'],'matched',round(matched,3),'chars/s',round(len(ref)/(len(data)/2/SR),1),flush=True)
sil(8)
w=wave.open('public/narration.wav','wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(SR);w.writeframes(bytes(pcm));w.close()
json.dump({'duration':t(),'scenes':scenes,'captions':caps,'chapters':chapters},open('src/timeline.json','w'))
print('minutes',round(t()/60,2),len(scenes),len(caps))

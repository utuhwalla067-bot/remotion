"""One-minute narration and its timing.
script.txt: '##number|music mood', then '@scene' blocks. '@scene 12.4-18.0' cuts that line out of seg/panjang.wav, the finished narration of a long video;
a plain '@scene' takes it from seg/p0.wav, made by rekam.py. '@penutup' with the standard sentence uses the stored seg/ajakan.flac.
python waktu.py --draft guesses the timing without any recording. Longer silence after a scene: PAUSE."""
import json,re,sys,wave,subprocess,difflib,os
import numpy as np
PAUSE={}   # scene -> seconds of silence after it, default .2
TAIL=1.3; SR=24000; DRAFT='--draft' in sys.argv; norm=lambda x:re.sub(r'[^a-z0-9]','',x.lower())
INVITE='Mau tahu cerita lengkapnya? Tonton di channel YouTube OmniSpotClips.'
def script():
    out=[];ch=1;mood=''
    for b in re.split(r'\n\s*\n',open('script.txt').read().strip()):
        if b.startswith('##'): n,mood=b[2:].split('|'); ch=int(n); continue
        head,text=b.split('\n',1); m=re.match(r'@(\w+)(?:\s+([\d.]+)-([\d.]+))?',head); text=' '.join(text.split())
        out.append(dict(name=m[1],text=text,ch=ch,cut=(float(m[2]),float(m[3])) if m[2] else None,src='panjang.wav' if m[2] else 'ajakan.flac' if m[1]=='penutup' and text==INVITE else 'p0.wav'))
    assert len({b['name'] for b in out})==len(out),'scene names must be unique'; assert out[-1]['name']=='penutup','the last scene must be @penutup'
    return out
def bites(words):
    r=[];q=[]
    for w in words:
        q.append(w)
        if len(q)>=4 or re.search(r'[.?!,:]$',w['w']) or sum(len(z['w'])+1 for z in q)>15: r.append(q);q=[]
    return r+[q] if q else r
def main():
    B=script(); src={}; model=None
    def load(f):
        if f not in src:
            if not os.path.exists('seg/'+f): sys.exit(f'seg/{f} is missing')
            a=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i','seg/'+f,'-ar',str(SR),'-ac','1','-f','s16le','-'],capture_output=True,check=True).stdout,'<i2')/32768
            src[f]=a if f=='panjang.wav' else a*10**(-15/20)/np.sqrt((a[np.abs(a)>.01]**2).mean())
        return src[f]
    def hear(x):   # letters heard, and the moment of each one
        nonlocal model
        if model is None:
            from faster_whisper import WhisperModel; model=WhisperModel('small',device='cpu',compute_type='int8',cpu_threads=4)
        hs='';ht=[]
        for g in model.transcribe(np.interp(np.arange(0,len(x),1.5),np.arange(len(x)),x).astype(np.float32),language='id',word_timestamps=True,beam_size=5,condition_on_previous_text=False)[0]:
            for q in g.words:
                n=len(norm(q.word))
                for i,c in enumerate(norm(q.word)): hs+=c; ht.append((q.start+(q.end-q.start)*i/n,q.start+(q.end-q.start)*(i+1)/n))
        return hs,ht
    def match(ref,heard):   # start and end of every letter of ref, and how much of it was really heard
        hs,ht=heard; pos={}
        for m in difflib.SequenceMatcher(None,ref,hs,autojunk=False).get_matching_blocks():
            if m.size>2: pos.update({m.a+k:m.b+k for k in range(m.size)})
        ks=sorted(pos); assert ks,'nothing recognised: wrong recording or wrong times?'
        return [np.interp(np.arange(len(ref)),ks,[ht[pos[k]][e] for k in ks]) for e in (0,1)]+[len(ks)/len(ref)]
    def quiet(a):   # silent stretches (start, end) in seconds
        q=SR//100; E=np.sqrt(np.convolve(np.abs(a[:len(a)//q*q]).reshape(-1,q).max(1)**2,np.ones(3)/3,'same')); s=np.r_[0,(E<.012).astype(int),0]; d=np.flatnonzero(np.diff(s))
        return [(0.,0.)]+[(i/100,j/100) for i,j in zip(d[::2],d[1::2]) if j-i>=12]+[(len(a)/SR,)*2]
    if not DRAFT:
        new=[b for b in B if b['src']=='p0.wav']
        if new:   # one recording holds all new lines: find where each begins and ends
            ref=''.join(norm(b['text']) for b in new); t0,t1,_=match(ref,hear(load('p0.wav'))); i=0
            for b in new: n=len(norm(b['text'])); b['cut']=(t0[i],t1[i+n-1]); i+=n
    out=[np.zeros(int(.25*SR))]; T=lambda:sum(map(len,out))/SR; scenes=[];caps=[];chapters=[]
    for b in B:
        start=round(max(0,T()-.12),2) if scenes else 0; scenes.append({'start':start,'name':b['name'],'ch':b['ch']})
        if len(scenes)>1 and b['ch']!=scenes[-2]['ch']: chapters.append({'start':start,'num':b['ch'],'title':''})
        W=b['text'].split(); ref=norm(b['text']); base=T()
        if DRAFT:
            d=len(W)/2.3; seg=np.zeros(int(d*SR)); N=np.cumsum([0]+[len(w)+1 for w in W])/sum(len(w)+1 for w in W)*d; words=[{'w':w,'a':round(float(base+x),2),'b':round(float(base+y-.03),2)} for w,x,y in zip(W,N,N[1:])]; ok=1
        else:
            a=load(b['src'])
            if b['src']=='ajakan.flac': h=np.flatnonzero(np.abs(a)>.02); lo,hi=max(0,h[0]/SR-.08),h[-1]/SR+.12
            else:
                Q=quiet(a); s,e=b['cut']; A=min(Q,key=lambda g:abs(g[1]-s)); Z=min(Q,key=lambda g:abs(g[0]-e))
                # cut inside the pause beside the line; without a pause nearby, cut at the word itself
                near=(abs(A[1]-s)<.6,abs(Z[0]-e)<.6); lo=max(A[0],A[1]-.08) if near[0] else max(0,s-.03); hi=min(Z[1],Z[0]+.12) if near[1] else min(len(a)/SR,e+.05)
                if not all(near): print('  CHECK',b['name'],'no pause near',[round(x,2) for x,n in zip((s,e),near) if not n],'- listen with say.py')
            seg=a[int(lo*SR):int(hi*SR)].copy(); f=int(.02*SR); seg[:f]*=np.linspace(0,1,f); seg[-f:]*=np.linspace(1,0,f)
            t0,t1,ok=match(ref,hear(seg)); words=[];i=0
            for w in W: n=max(1,len(norm(w))); words.append({'w':w,'a':round(float(base+t0[min(i,len(ref)-1)]),2),'b':round(float(base+t1[min(i+n,len(ref))-1]),2)}); i+=len(norm(w))
        caps+=bites(words); out+=[seg,np.zeros(int(PAUSE.get(b['name'],.2)*SR))]; print(b['name'],f'{len(seg)/SR:.2f} s, recognised {ok:.0%}',flush=True)
    out.append(np.zeros(int(TAIL*SR))); v=np.concatenate(out); D=round(len(v)/SR,2)
    o=wave.open('seg/voice.wav','wb');o.setnchannels(1);o.setsampwidth(2);o.setframerate(SR);o.writeframes((np.clip(v,-1,1)*32767).astype('<i2').tobytes());o.close()
    json.dump({'duration':D,'scenes':scenes,'bites':caps,'captions':[{'start':c[0]['a'],'end':c[-1]['b'],'text':' '.join(q['w'] for q in c)} for c in caps],'chapters':chapters},open('src/timeline.json','w'),ensure_ascii=False)
    moods=[l.split('|')[1].strip() for l in open('script.txt') if l.startswith('##')]; print('total',D,'s','TOO LONG, at most 60' if D>60 else '','| CHAPTERS in sound.py:',moods)
if __name__=='__main__': main()

"""python align.py --draft: guess the timing from the script, before any recording exists.
Time every caption and scene from speech recognition, and open a gap for each chapter card."""
import re,json,wave,difflib,bisect,os,sys
import numpy as np
from faster_whisper import WhisperModel
from narrate import sections
NAMES='Kelu, Narawastu, Sagarwa, Bu Wulanggeni, Lindap, Gaungsa, OmniSpotClips'   # unusual names in the script, comma separated: helps the timing
PAUSE=dict(kursi=.8,pintudibuka=1,sebab=1,diam=1.2,pesandarma=1.5,berhenti=.8,kursitamu=1.2,surat=.6,salam=1,samasama=1.4,tangan=1,tenggelam=2.2,tanganbatu=.8,tamupesta=1.2,telur=.8,cermin=.6,pasir=1.4,pesan=1.6,amuk=1,remuk=2.4,jawab=2.,malam=1.4,makhlukterakhir=3.2,renung=4,lambai=4.5,alasan=1.6,padam=2.6,ceret=1,tubuhmu=1.2,luka=.8,tunas=1.8,menua=1,kuepasir=1.2,pergi=2.8,buku=1.8,kotak=1.8,penutup=1,pesanmu=1.2,kursinanti=1.6,cinta=1.2,ketukpintu=1)   # scene -> extra seconds of silence after it
SR=24000; sec=sections(); norm=lambda x:re.sub(r'[^a-z0-9]','',x.lower())
model=None
def words(k,a):
    global model
    c=f'seg/p{k}.json'
    if os.path.exists(c): return json.load(open(c))
    model=model or WhisperModel('base',device='cpu',compute_type='int8',cpu_threads=4)
    x=np.interp(np.arange(0,len(a),1.5),np.arange(len(a)),a).astype(np.float32)
    segs,_=model.transcribe(x,language='id',word_timestamps=True,condition_on_previous_text=False,beam_size=1,initial_prompt=NAMES)
    r=[(w.word,float(w.start),float(w.end)) for g in segs for w in g.words]; json.dump(r,open(c,'w')); return r
def split(text):   # whole sentences: short ones share a caption, a long one is divided at the comma nearest its middle; a sentence never starts at the end of a caption and runs on in the next
    out=[];M=76
    def halve(x):
        if len(x)<=M+8: return [x]
        c=[m.end() for m in re.finditer(r'[,:] ',x)] or [m.end() for m in re.finditer(r' (?=yang |dan |untuk |sampai |supaya |karena )',x)] or [m.end() for m in re.finditer(' ',x)]; k=min(c,key=lambda q:abs(q-len(x)/2)); return halve(x[:k].strip())+halve(x[k:].strip())
    whole=False
    for x in re.split(r'(?<=[.?!])\s+',text.strip()):
        h=halve(x)
        if out and whole and len(h)==1 and len(out[-1])+len(x)<M: out[-1]+=' '+x
        else: out+=h
        whole=len(h)==1
    return out
pcm=[np.zeros(int(.4*SR))]; T=lambda:sum(map(len,pcm))/SR
scenes=[];caps=[];chapters=[]
def card(n,title): pcm.append(np.zeros(int(.35*SR))); chapters.append({'start':T(),'num':n,'title':title}); pcm.append(np.zeros(int(2.75*SR)))
DRAFT='--draft' in sys.argv
if DRAFT:
    for s in sec:
        if s['num']>1: card(s['num'],s['title'])
        for name,text in s['blocks']:
            for i,x in enumerate(split(text)):
                d=len(x.split())/2.05; caps.append({'start':round(T(),2),'end':round(T()+d,2),'text':x})
                if i==0: scenes.append({'start':round(max(0,T()-.3),2),'name':name,'ch':s['num']})
                pcm.append(np.zeros(int(d*SR)))
for k in range(0 if DRAFT else (len(sec)+1)//2):
    if not os.path.exists(f'seg/p{k}.wav'): print('MISSING recording',k); continue
    w=wave.open(f'seg/p{k}.wav'); a=np.frombuffer(w.readframes(w.getnframes()),'<i2')/32768; L=len(a)/SR
    a=a*10**(-15/20)/np.sqrt((a[np.abs(a)>.01]**2).mean())
    hs='';ht=[]
    for wd,s,e in words(k,a):
        c=norm(wd)
        for i in range(len(c)): ht.append((s+(e-s)*i/len(c),s+(e-s)*(i+1)/len(c)))
        hs+=c
    ref='';items=[]
    for si,s in enumerate(sec[2*k:2*k+2]):
        for name,text in s['blocks']:
            for i,x in enumerate(split(text)):
                c=norm(x); items.append((si,name,i==0,x,len(ref),len(ref)+len(c))); ref+=c
    pos={}
    for x,y,n in difflib.SequenceMatcher(None,ref,hs,autojunk=False).get_matching_blocks():
        if n>2:
            for q in range(n): pos[x+q]=y+q
    keys=sorted(pos)
    def when(i,end):
        j=bisect.bisect_left(keys,i)
        if j<len(keys) and keys[j]==i: return ht[pos[i]][1 if end else 0]
        p=(keys[j-1],ht[pos[keys[j-1]]][1]) if j else (0,0.); n=(keys[j],ht[pos[keys[j]]][0]) if j<len(keys) else (len(ref),L)
        return p[1]+(n[1]-p[1])*(i-p[0])/max(1,n[0]-p[0])
    # quietest moment just before the second chapter starts
    two=len(sec[2*k:2*k+2])==2; f=next((x for x in items if x[0]==1),None); g=when(f[4],False) if two else L; fr=np.arange(max(0,g-1.6),g+.15,.02)
    env=[np.abs(a[int(z*SR):int((z+.1)*SR)]).mean() if two else 0 for z in fr]; cut=fr[int(np.argmin(env))]+.05 if two else L
    print('part',k,'matched',round(len(pos)/len(ref),3),'cut',round(cut,2),'next',round(g,2),flush=True)
    for si,(lo,hi) in enumerate(((0,cut),(cut,L))[:2 if two else 1]):
        s=sec[2*k+si]
        if s['num']>1: card(s['num'],s['title'])
        off=T()-lo
        for x in items:
            if x[0]!=si: continue
            st,en=when(x[4],False)+off,when(x[5]-1,True)+off
            p0=x[4]; ws=[]
            for y in x[3].split(' '): ws.append(round(when(min(p0,x[5]-1),False)+off,2)); p0+=len(norm(y))
            caps.append({'start':round(st,2),'end':round(max(en,st+.5),2),'text':x[3],'w':ws})
            if x[2]: scenes.append({'start':round(max(0,st-.3),2),'name':x[1],'ch':s['num']})
        pcm.append(a[int(lo*SR):int(hi*SR)])
pcm.append(np.zeros(int(6*SR))); v=np.concatenate(pcm)
for i in reversed(range(len(scenes)-1)):   # hold the last picture of a scene: extra silence before the next line
    p=PAUSE.get(scenes[i]['name'],0)
    if not p: continue
    b=min(c['start'] for c in caps if c['start']>=scenes[i+1]['start']); e=max([c['end'] for c in caps if c['start']<scenes[i+1]['start']]); nx=[c['start'] for c in chapters if e-.6<=c['start']<=b]
    hi=min([b]+nx); g=np.arange(max(e-.1,hi-1.2),max(hi-.05,e),.02); x=float(g[int(np.argmin([np.abs(v[int(z*SR):int((z+.08)*SR)]).mean() for z in g]))])+.04 if len(g) else hi
    v=np.concatenate([v[:int(x*SR)],np.zeros(int(p*SR)),v[int(x*SR):]])
    for q in caps+scenes[i+1:]+chapters:
        if q['start']>=x-.35 and q is not scenes[i]:
            q['start']=round(q['start']+p,2)
            if 'end' in q: q['end']=round(q['end']+p,2); q['w']=[round(y+p,2) for y in q['w']]
if os.path.exists('seg/cemilan.wav') and not DRAFT:   # the snack line, just before the card of chapter 2: exactly a whole number of seconds, so rendered pieces after it stay valid
    from pembuka import LINES
    w=wave.open('seg/cemilan.wav'); k=np.frombuffer(w.readframes(w.getnframes()),'<i2')/32768; k=k*10**(-15/20)/np.sqrt((k[np.abs(k)>.01]**2).mean()); X=chapters[0]['start']-1.3; D=int(np.ceil(len(k)/SR+.6)); kw=json.load(open('seg/cemilan.json')); n=0
    v=np.concatenate([v[:int(X*SR)],k,np.zeros(D*SR-len(k)),v[int(X*SR):]])
    for q in caps+scenes+chapters:
        if q['start']>=X:
            q['start']=round(q['start']+D,2)
            if 'end' in q: q['end']=round(q['end']+D,2); q['w']=[round(y+D,2) for y in q['w']]
    tot=sum(len(norm(z[0])) for z in kw); full=norm(LINES['seg/cemilan.wav'])
    def at(f):   # time at a fraction of the letters
        g=0
        for z in kw:
            m=len(norm(z[0]))
            if g+m>=f*tot: return z[1]+(z[2]-z[1])*(f*tot-g)/max(1,m)
            g+=m
        return kw[-1][2]
    new=[]
    for x in split(LINES['seg/cemilan.wav']): m=len(norm(x)); new.append({'start':round(X+at((n+.5)/len(full)),2),'end':round(X+at((n+m)/len(full)),2),'text':x,'w':[round(X+at((n+.5+sum(len(norm(y)) for y in x.split(' ')[:h]))/len(full)),2) for h in range(len(x.split(' ')))]}); n+=m
    caps=sorted(caps+new,key=lambda c:c['start']); print('snack line at',round(X,2),'for',D,'s',new)
o=wave.open('seg/voice.wav','wb');o.setnchannels(1);o.setsampwidth(2);o.setframerate(SR);o.writeframes((np.clip(v,-1,1)*32767).astype('<i2').tobytes());o.close()
json.dump({'duration':round(len(v)/SR,2),'scenes':scenes,'captions':caps,'chapters':chapters},open('src/timeline.json','w'),ensure_ascii=False)
D=[b['start']-a['start'] for a,b in zip(scenes,scenes[1:])]
print(round(len(v)/SR/60,2),'min',len(scenes),'scenes; shortest',min(D),'longest',max(D)); print([(s['name'],round(d,1)) for s,d in zip(scenes,D)])
bad=[c for c in caps if c['end']-c['start']>8]; print('long captions',bad)

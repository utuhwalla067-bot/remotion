import wave,json,re,difflib,numpy as np
from faster_whisper import WhisperModel
SR=24000; w=wave.open('../hujan12/seg/voice.wav'); a=np.frombuffer(w.readframes(w.getnframes()),'<i2')/32768
P=[('hujan',.4,5.68,'Bayangkan musim hujan yang berlangsung sekitar dua juta tahun.'),
('jejak',6.72,8.0,'Ini bukan legenda.'),
('kuasa',106.36,110.14,'Siapa yang menguasai genangan air, dialah yang berkuasa.'),
('batu',195.36,199.9,'Lalu, di mana dinosaurusnya? Itu, di balik batu.'),
('tetes',363.09,369.17,'Lalu, di suatu sore yang tidak pernah dicatat siapa pun, setetes air jatuh ke tanah yang retak.'),
('badai',369.83,371.3,'Lalu sejuta tetes.'),
('laut',485.2,491.0,'Menurut satu penelitian, sekitar sepertiga kelompok marga hewan laut lenyap.'),
('jebakan',578.8,583.98,'Tetapi bagi rinkosaurus, dunia hijau ini adalah jebakan.'),
('terakhir',621.12,625.06,'Pasti ada satu yang terakhir. Ia tidak tahu bahwa ia yang terakhir.'),
('keluar',639.12,641.92,'Hewan kecil yang dulu bersembunyi di balik batu itu keluar.'),
('angka',681.4,687.2,'Dari kurang dari lima persen, menjadi lebih dari sembilan puluh persen di beberapa tempat.'),
('berdiri',694.22,696.74,'Mereka hanya masih berdiri ketika yang lain sudah pergi.'),
('youtube',810.82,814.68,'Mau tahu cerita lengkapnya? Tonton di channel YouTube OmniSpotClips.')]
q=int(.01*SR); E=np.sqrt(np.convolve(np.abs(a[:len(a)//q*q]).reshape(-1,q).max(1)**2,np.ones(3)/3,'same'))
def pauses(lo,hi):
    r=[];i=int(lo*100)
    while i<hi*100:
        if E[i]<.012:
            j=i
            while E[j]<.012: j+=1
            if j-i>=12: r.append((i/100,j/100))
            i=j
        i+=1
    return r
def nearest(z,side):
    c=pauses(z-1.6,z+1.6); return min(c,key=lambda g:abs(g[side]-z))
m=WhisperModel('small',device='cpu',compute_type='int8',cpu_threads=4); norm=lambda x:re.sub(r'[^a-z0-9]','',x.lower())
out=[np.zeros(int(.25*SR))]; scenes=[];caps=[]
print('near batu',pauses(198,201.5))
for name,s,e,text in P:
    # wide window, find where the wanted words really begin and end, then cut in the silence next to them
    A=nearest(s,1) if s>1 else (0,.4); B=nearest(e,0); a0=max(A[0],A[1]-.08); x=a[int(a0*SR):int(min(B[1],B[0]+.12)*SR)]
    if name=='youtube':   # recorded separately, see invite.py
        w=wave.open('seg/ajakan2.wav'); x=np.frombuffer(w.readframes(w.getnframes()),'<i2')/32768; h=np.where(np.abs(x)>.02)[0]; x=x[max(0,h[0]-1900):h[-1]+2900]*.92
    y=np.interp(np.arange(0,len(x),1.5),np.arange(len(x)),x).astype(np.float32)
    ws=[q for g in m.transcribe(y,language='id',word_timestamps=True,beam_size=5,condition_on_previous_text=False,initial_prompt='rinkosaurus')[0] for q in g.words]
    hs='';ht=[]
    for q in ws:
        for i,c in enumerate(norm(q.word)): n=len(norm(q.word)); hs+=c; ht.append((q.start+(q.end-q.start)*i/n,q.start+(q.end-q.start)*(i+1)/n))
    ref=norm(text); pos={}
    for b in difflib.SequenceMatcher(None,ref,hs,autojunk=False).get_matching_blocks():
        for k in range(b.size): 
            if b.size>2: pos[b.a+k]=b.b+k
    ks=sorted(pos); t=np.interp(np.arange(len(ref)),ks,[ht[pos[k]][0] for k in ks]); t1=np.interp(np.arange(len(ref)),ks,[ht[pos[k]][1] for k in ks])
    env=lambda z:np.abs(x[max(0,int((z-.02)*SR)):int((z+.03)*SR)+1]).mean()
    lo=0; hi=len(x)/SR
    seg=x[int(lo*SR):int(hi*SR)].copy(); f=int(.02*SR); seg[:f]*=np.linspace(0,1,f); seg[-f:]*=np.linspace(1,0,f)
    T=sum(map(len,out))/SR; scenes.append({'start':round(max(0,T-.12),2) if scenes else 0,'name':name,'ch':1})
    # captions in small bites, each word with its own moment
    i=0;bite=[]
    for wd in text.split():
        n=len(norm(wd)); bite.append({'w':wd,'a':round(float(t[i]-lo+T),2),'b':round(float(t1[i+n-1]-lo+T),2)}); i+=n
        if len(bite)>=4 or re.search(r'[.?,]$',wd) or sum(len(q['w'])+1 for q in bite)>15: caps.append(bite); bite=[]
    if bite: caps.append(bite)
    out+=[seg,np.zeros(int({'tetes':.4,'terakhir':.4,'badai':1.2}.get(name,.2)*SR))]
    print(name,round(len(seg)/SR,2),'edges',round(env(lo),4),round(env(hi),4),'match',round(len(pos)/len(ref),2),flush=True)
out.append(np.zeros(int(1.3*SR))); v=np.concatenate(out); D=len(v)/SR
o=wave.open('seg/voice.wav','wb');o.setnchannels(1);o.setsampwidth(2);o.setframerate(SR);o.writeframes((np.clip(v,-1,1)*32767).astype('<i2').tobytes());o.close()
st={s['name']:s['start'] for s in scenes}
json.dump({'duration':round(D,2),'scenes':scenes,'bites':caps,'captions':[{'start':c[0]['a'],'end':c[-1]['b'],'text':' '.join(q['w'] for q in c)} for c in caps],'chapters':[{'start':st['tetes'],'num':2,'title':''},{'start':st['keluar'],'num':3,'title':''}]},open('src/timeline.json','w'),ensure_ascii=False)
print('total',round(D,2)); print(st)

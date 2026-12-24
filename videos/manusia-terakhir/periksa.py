"""Final audit. python periksa.py naskah | gambar FILE | sambungan FILE | suara FILE K (K = 0..3, a quarter of the narration) | berkas FILE"""
import json,re,subprocess,sys,difflib,numpy as np
tl=json.load(open('src/timeline.json')); FPS=24; N=round(tl['duration']*FPS); mode=sys.argv[1]; F=sys.argv[2] if len(sys.argv)>2 else None
sh=lambda *a:subprocess.run(a,capture_output=True,text=True); mm=lambda s:f'{int(s)//60:02d}:{s%60:05.2f}'
norm=lambda x:re.sub(r'[^a-z0-9 ]','',x.lower().replace('-',' '))
if mode=='naskah':
    from narrate import sections
    S=[b for s in sections() for b in s['blocks']]; C=tl['captions']; print('scenes',len(S),len(tl['scenes']),'same order',[b[0] for b in S]==[s['name'] for s in tl['scenes']])
    print('subtitles equal script',norm(' '.join(b[1] for b in S)).split()==norm(' '.join(c['text'] for c in C)).split())
    print('overlaps',[mm(a['start']) for a,b in zip(C,C[1:]) if b['start']<a['end']-.05],'too short',[(mm(c['start']),c['text']) for c in C if len(c['text'])/(c['end']-c['start'])>24],'too long',[(mm(c['start']),len(c['text'])) for c in C if len(c['text'])>90])
    print('silence over 5 s',[(mm(a['end']),round(b['start']-a['end'],1)) for a,b in zip(C,C[1:]) if b['start']-a['end']>5])
    w=norm(' '.join(b[1] for b in S)).split(); print('double words',[(a,b) for a,b in zip(w,w[1:]) if a==b])
if mode=='berkas':
    print(sh('ffprobe','-v','error','-count_packets','-show_entries','stream=codec_name,width,height,r_frame_rate,nb_read_packets,duration,sample_rate,channels','-of','compact',F).stdout,'expected frames',N)
    print(sh('ffmpeg','-hide_banner','-i',F,'-map','0:a','-af','ebur128=peak=true','-f','null','-').stderr[-620:])
def small(a,n,w=160,h=90,step=1):
    r=subprocess.run(['ffmpeg','-v','error','-ss',str(a/FPS),'-i',F,'-frames:v',str(n),'-vf',(f"select='not(mod(n,{step}))'," if step>1 else '')+f'scale={w}:{h}','-fps_mode','passthrough','-f','rawvideo','-pix_fmt','gray','pipe:'],capture_output=True); return np.frombuffer(r.stdout,'u1').reshape(-1,h,w).astype(float)
if mode=='gambar':   # quarter K: every frame at small size: blank pictures, freezes, single-frame flashes
    from collections import deque
    K=int(sys.argv[3]); a,b=N*K//4,N*(K+1)//4; x=small(a,b-a); print('frames',len(x),'of',b-a); d=np.abs(np.diff(x,axis=0)).mean((1,2)); sd=x.std((1,2)); cards=[(c['start']-1,c['start']+4.2) for c in tl['chapters']]; card=lambda s:any(p<=s<=q for p,q in cards)
    def runs(m,k):
        o=[];s=None
        for i,v in enumerate(list(m)+[False]):
            if v and s is None: s=i
            if not v and s is not None:
                if i-s>=k and not card((a+s)/FPS): o.append((mm((a+s)/FPS),round((i-s)/FPS,1)))
                s=None
        return o
    print('blank',runs(sd<9,10),'black',runs(x.mean((1,2))<12,3),'frozen',runs(d<.02,24))
    print('flashes',[mm((a+i+1)/FPS) for i in range(1,len(d)-1) if d[i]>9 and d[i+1]>9 and np.abs(x[i+2]-x[i]).mean()<.35*min(d[i],d[i+1])])
if mode=='sambungan':
    L=re.findall("'(.*)'",open('out/list2.txt').read()); s=0; T=0
    for f in L[:-1]:
        s+=int(sh('ffprobe','-v','error','-select_streams','v','-show_entries','stream=nb_frames','-of','default=nk=1:nw=1','out/'+f).stdout.split()[0]); x=small(s-6,12); d=np.abs(np.diff(x,axis=0)).mean((1,2)); r=d[5]/(np.median(np.delete(d,5))+.05)
        if r>3: print('jump after',f,mm(s/FPS),'x',round(r,1)); T+=1
    print('joins',len(L)-1,'suspicious',T)
if mode=='suara':   # is every line understood in the final mix, and does it start when its subtitle does
    from faster_whisper import WhisperModel
    K=int(sys.argv[3]); a,b=tl['duration']*K/4,tl['duration']*(K+1)/4; r=subprocess.run(['ffmpeg','-v','error','-ss',str(a),'-t',str(b-a),'-i',F,'-ac','1','-ar','16000','-f','f32le','pipe:'],capture_output=True); x=np.frombuffer(r.stdout,'f4')
    m=WhisperModel('base',device='cpu',compute_type='int8',cpu_threads=1); g,_=m.transcribe(x,language='id',word_timestamps=True,condition_on_previous_text=False,beam_size=1,initial_prompt='Kelu, Narawastu, Sagarwa, Bu Wulanggeni, Lindap, Gaungsa, OmniSpotClips'); W=[(norm(w.word).replace(' ',''),w.start+a) for q in g for w in q.words]
    C=[c for c in tl['captions'] if a+1<c['start'] and c['end']<b-1]; ref=[(ch,c) for c in C for ch in norm(c['text']).replace(' ','')]; hy=[(ch,s) for w,s in W for ch in w]; ok={}; lag=[]
    for p,q,n in difflib.SequenceMatcher(None,''.join(z[0] for z in ref),''.join(z[0] for z in hy),autojunk=False).get_matching_blocks():
        for i in range(n): c=ref[p+i][1]; ok[c['start']]=ok.get(c['start'],0)+1
        if n>3 and (p==0 or ref[p-1][1] is not ref[p][1]): lag.append((hy[q][1]-ref[p][1]['start'],ref[p][1]['start']))
    print('heard',round(sum(ok.values())/len(ref),3),'lines',len(C),'unclear',[(mm(c['start']),c['text'],round(ok.get(c['start'],0)/len(norm(c['text']).replace(' ','')),2)) for c in C if ok.get(c['start'],0)/len(norm(c['text']).replace(' ',''))<.7]); print('subtitle lag median',round(float(np.median([l[0] for l in lag])),2),'off by >0.8 s',[(mm(s),round(l,2)) for l,s in lag if abs(l)>.8])

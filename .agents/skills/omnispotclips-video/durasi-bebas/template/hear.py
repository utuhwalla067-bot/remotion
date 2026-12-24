import json,re,sys,difflib,numpy as np
from faster_whisper import WhisperModel
z=np.load('seg/audit.npz'); tl=json.load(open('src/timeline.json')); norm=lambda x:re.sub(r'[^a-z0-9 ]','',x.lower())
m=WhisperModel('base',device='cpu',compute_type='int8',cpu_threads=2)
# a 24 s sample from every chapter, with and without the score and effects
st=[0]+[c['start']+4 for c in tl['chapters']]; w0=w1=0
def heard(x): s,_=m.transcribe(x.astype(np.float32),language='id',beam_size=1,condition_on_previous_text=False); return norm(' '.join(g.text for g in s)).split()
for s in st:
    a,b=int((s+12)*16000),int((s+36)*16000); ref=norm(' '.join(c['text'] for c in tl['captions'] if s+12<=c['start'] and c['end']<=s+36)).split()
    if not ref: continue
    r=[sum(q.size for q in difflib.SequenceMatcher(None,''.join(ref),''.join(heard(z[k][a:b])),autojunk=False).get_matching_blocks() if q.size>2)/len(''.join(ref)) for k in 'vo']; w0+=r[0]; w1+=r[1]
    print(round(s),f'{r[0]:.0%} -> {r[1]:.0%}',end=' | ')
print('\nmean clean',f'{w0/len(st):.1%}','in the mix',f'{w1/len(st):.1%}')

"""Recognise recordings side by side, so align.py finds the words ready: python kenali.py 0 1"""
import json,sys,wave,re,os,numpy as np
from faster_whisper import WhisperModel
N=re.search(r"^NAMES='(.*)'",open('align.py').read(),re.M).group(1); m=WhisperModel('base',device='cpu',compute_type='int8',cpu_threads=2)
for k in sys.argv[1:]:
    w=wave.open(f'seg/p{k}.wav'); a=np.frombuffer(w.readframes(w.getnframes()),'<i2')/32768; a=a*10**(-15/20)/np.sqrt((a[np.abs(a)>.01]**2).mean())
    s,_=m.transcribe(np.interp(np.arange(0,len(a),1.5),np.arange(len(a)),a).astype('f4'),language='id',word_timestamps=True,condition_on_previous_text=False,beam_size=1,initial_prompt=N)
    json.dump([(x.word,float(x.start),float(x.end)) for g in s for x in g.words],open(f'seg/p{k}.json','w'))

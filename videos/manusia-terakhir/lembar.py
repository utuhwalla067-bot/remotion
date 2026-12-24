"""Contact sheets of every scene at three moments, named and timed: python lembar.py video outdir [from to]"""
import json,subprocess,sys
from concurrent.futures import ThreadPoolExecutor
F,O=sys.argv[1:3]; tl=json.load(open('src/timeline.json')); s=tl['scenes']; J=[]
for i,x in enumerate(s):
    e=s[i+1]['start'] if i+1<len(s) else tl['duration']
    for k,p in enumerate((.22,.55,.9)): t=x['start']+(e-x['start'])*p; J.append((f'{i:03d}{k}',t,f"{i} {x['name']} {int(t//60)}m{t%60:04.1f}"))
import os
def one(j):
    n,t,l=j
    if os.path.exists(f'{O}/{n}.jpg'): return
    subprocess.run(['ffmpeg','-v','error','-y','-ss',f'{t:.2f}','-i',F,'-frames:v','1','-vf',f"scale=640:-1,drawtext=text='{l}':x=6:y=6:fontsize=20:fontcolor=yellow:box=1:boxcolor=black",f'{O}/{n}.jpg'],check=True)
with ThreadPoolExecutor(4) as T: list(T.map(one,J))
for b in range(0,len(s),6):
    fs=[f'{O}/{i:03d}{k}.jpg' for i in range(b,min(b+6,len(s))) for k in range(3)]
    subprocess.run(['ffmpeg','-v','error','-y',*sum((['-i',f] for f in fs),[]),'-filter_complex',''.join(f'[{q}]' for q in range(len(fs)))+f"xstack=inputs={len(fs)}:layout="+'|'.join(f'{(q%3)*640}_{(q//3)*360}' for q in range(len(fs))),f'{O}/L{b//6:02d}.jpg'],check=True)

# which frames to render again: list of scene numbers -> parts of about 330 frames; also writes the list used by the final join
import json
s=json.load(open('src/timeline.json'))['scenes']; N=50261
want=[1,4,6,8,10,12,13,15,16,17,18,22,28,30,31,32,33,38,39,43,45,53,54,57,60,67,68,69,70,71,72,73,85,90,92,96,100]
R=[]
for i in want:
    a=round(s[i]['start']*24)-14; b=(round(s[i+1]['start']*24) if i<101 else N)+14
    if R and a<=R[-1][1]: R[-1][1]=b
    else: R.append([a,b])
parts=[]
for a,b in R:
    n=max(1,round((b-a)/330)); c=[a+(b-a)*k//n for k in range(n+1)]
    parts+=[(f'u{c[k]:05d}',c[k],c[k+1]-1) for k in range(n)]
open('ulang.txt','w').write(''.join('%s %d %d\n'%p for p in parts)); print(len(parts),'parts',sum(p[2]-p[1]+1 for p in parts),'frames'); print(R)

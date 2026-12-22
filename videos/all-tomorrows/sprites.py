"""Paper cut-out sprites of the book creatures: public/cut/<name>.webp + src/sprites.json (sizes)."""
import json,os
import numpy as np, cv2
from PIL import Image
os.makedirs('public/cut',exist_ok=True)
rng=np.random.default_rng(3)
def load(p):
    a=np.array(Image.open(f'../book/cut{p}.png').convert('RGBA')).astype(np.float32)
    a[...,3]=np.clip((a[...,3]-15)*3.2,0,255)
    a=a.astype(np.uint8)
    if p in (81,106,108,112,73):  # pale parts came out see-through
        cs,_=cv2.findContours((a[...,3]>25).astype(np.uint8),cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_SIMPLE)
        cv2.fillPoly(a[...,3],cs,255) if False else None
        m=np.zeros(a.shape[:2],np.uint8); cv2.drawContours(m,cs,-1,255,-1); a[...,3]=np.maximum(a[...,3],m)
    return a
def trim(a):
    ys,xs=np.where(a[...,3]>60); return a[ys.min():ys.max()+1,xs.min():xs.max()+1]
def tone(rgb):
    rgb=rgb.astype(np.float32)
    sep=rgb@np.array([[.393,.349,.272],[.769,.686,.534],[.189,.168,.131]],np.float32)
    return np.clip((rgb*.6+np.clip(sep,0,255)*.4-128)*1.1+126,0,255).astype(np.uint8)
def leaves(c,spots):
    """paper leaves over the parts that should not be on screen; (x, y, size) as fractions of the figure"""
    h,w=c.shape[:2]
    for fx,fy,fs in spots:
        for k in range(9):
            ang=(k-4)*24+rng.uniform(-8,8); L=fs*h*rng.uniform(.75,1.05)
            cx,cy=fx*w+(k-4)*fs*h*.17, fy*h+rng.uniform(-.1,.1)*fs*h
            pts=cv2.ellipse2Poly((int(cx),int(cy)),(int(L*.52),int(L*.22)),int(90+ang*.6),0,360,20)
            cv2.fillPoly(c,[pts+np.array([3,5])],(30,30,20,255),cv2.LINE_AA)
            cv2.fillPoly(c,[pts],[(74,122,62,255),(98,140,68,255),(58,100,58,255)][k%3],cv2.LINE_AA)
            d=np.array([np.cos(np.radians(90+ang*.6)),np.sin(np.radians(90+ang*.6))])*L*.45
            cv2.line(c,tuple((np.array([cx,cy])-d).astype(int)),tuple((np.array([cx,cy])+d).astype(int)),(168,190,120,255),2,cv2.LINE_AA)
    return c
def finish(a,name,meta,spots=(),H=900):
    k=H/a.shape[0]
    if a.shape[1]*k>1300: k=1300/a.shape[1]
    c=cv2.resize(a,None,fx=k,fy=k,interpolation=cv2.INTER_LANCZOS4)
    rgb=tone(c[...,:3]); rgb=cv2.addWeighted(rgb,1.35,cv2.GaussianBlur(rgb,(0,0),2),-.35,0)
    c=np.dstack([rgb,c[...,3]]); c=leaves(c.copy(),spots)
    pad=40; c=cv2.copyMakeBorder(c,pad,pad,pad,pad,cv2.BORDER_CONSTANT,value=(0,0,0,0))
    al=(c[...,3]>110).astype(np.uint8)*255
    rim=cv2.dilate(al,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(21,21)))
    cs,_=cv2.findContours(rim,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_SIMPLE)
    r=np.zeros_like(c); cv2.fillPoly(r,[cv2.approxPolyDP(x,3,True) for x in cs],(246,236,212,255),cv2.LINE_AA)
    sa=c[...,3:4]/255.; rgbo=c[...,:3]*sa+r[...,:3]*(1-sa); ao=np.maximum(r[...,3],c[...,3])
    body=np.dstack([np.clip(rgbo+rng.normal(0,5,al.shape)[...,None],0,255),ao]).astype(np.float32)
    sh=cv2.GaussianBlur(np.roll(ao.astype(np.float32),(14,16),(0,1)),(0,0),10)*.55
    a1=body[...,3:4]/255; a2=sh[...,None]/255; out_a=a1+a2*(1-a1)
    out=np.dstack([body[...,:3]*a1/np.maximum(out_a,1e-6),out_a*255]).astype(np.uint8)
    Image.fromarray(out).save(f'public/cut/{name}.webp',quality=92)
    meta[name]=[out.shape[1],out.shape[0]]
meta={}
COVER={41:[(.5,.69,.13)],43:[(.55,.71,.1)],51:[(.5,.62,.13)],53:[(.42,.31,.075),(.36,.50,.09)],
       95:[(.5,.55,.1),(.17,.72,.08),(.82,.70,.08)],87:[(.5,.50,.08)]}
for p in [9,16,20,22,24,25,27,29,35,39,41,43,45,47,49,51,53,55,57,59,62,65,67,69,71,73,75,77,79,81,83,85,87,90,95,102,104,106,108,112]:
    finish(trim(load(p)),str(p),meta,COVER.get(p,()))
for p,cut,names in ((31,.44,('man','lizard')),(33,.66,('mound','male'))):
    a=load(p); a=trim(a); x=int(a.shape[1]*cut)
    finish(trim(a[:,:x]),names[0],meta,H=600)
    q=a[:,x:].copy()
    n,l,st,c=cv2.connectedComponentsWithStats((q[...,3]>60).astype(np.uint8))
    k=max((i for i in range(1,n) if st[i,4]>400),key=lambda i:c[i][1])  # the lowest real piece
    q[...,3]=np.where(l==k,q[...,3],0)
    finish(trim(q),names[1],meta,H=600)
a=np.array(Image.open(__import__('glob').glob('../book/img/p-037-*.png')[0]).convert('RGB'))
Image.fromarray(tone(a)).save('public/cut/flesh.webp',quality=92)
json.dump(meta,open('src/sprites.json','w'))
print(len(meta))

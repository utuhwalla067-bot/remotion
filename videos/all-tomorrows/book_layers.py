"""Put the book's creatures into the video's sepia style, as 12 animated poses per scene.
Needs ../book/cut<page>.png and the extracted page images (both outside the repository)."""
import glob,json
import numpy as np, cv2
from PIL import Image
from multiprocessing import Pool
W,H,GY=1920,1080,880
rng=np.random.default_rng(11)
grain=(cv2.resize(rng.normal(0,1,(H//2,W//2)).astype(np.float32),(W,H))*7+cv2.resize(rng.normal(0,1,(H//14,W//14)).astype(np.float32),(W,H))*5)[...,None]
def shadow(a,dx=16,dy=20,blur=11,k=.55):
    s=np.zeros((H,W,4),np.uint8)
    m=cv2.warpAffine(a,np.float32([[1,0,dx],[0,1,dy]]),(W,H))
    s[...,3]=(cv2.GaussianBlur(m.astype(np.float32),(0,0),blur)*k).astype(np.uint8)
    return s
def sheet(pts,color):
    l=np.zeros((H,W,4),np.uint8)
    cv2.fillPoly(l,[pts.astype(np.int32)],(*color,255),cv2.LINE_AA)
    l[...,:3]=np.clip(l[...,:3]+grain,0,255)
    return l
def add(dst,l,**k): return over(over(dst,shadow(l[...,3],**k)),l)
def cutout(layer):
    """die-cut: cream paper rim with slightly ragged scissor edge (tiny specks get no rim)"""
    al=(layer[...,3]>110).astype(np.uint8)
    n,lab,st,_=cv2.connectedComponentsWithStats(al)
    al=np.isin(lab,np.where(st[:,4]>1200)[0][1:] if n>1 else []).astype(np.uint8)*255
    rim=cv2.dilate(al,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(25,25)))
    cs,_=cv2.findContours(rim,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_SIMPLE)
    r=np.zeros((H,W,4),np.uint8)
    cv2.fillPoly(r,[cv2.approxPolyDP(c,3.5,True) for c in cs],(246,236,212,255),cv2.LINE_AA)
    r[...,:3]=np.clip(r[...,:3]+grain,0,255)
    body=layer.copy(); body[...,:3]=np.clip(body[...,:3]+grain*.8,0,255)
    return over(r,body)
def background():
    y=np.linspace(0,1,H)[:,None,None]
    bg=np.array([52,22,30])*(1-y)+np.array([214,120,70])*y
    bg=np.dstack([np.clip(np.broadcast_to(bg,(H,W,3))+grain,0,255),np.full((H,W),255)]).astype(np.uint8)
    for r,c in ((250,(196,108,70)),(190,(224,146,82)),(135,(244,196,120))):
        a=np.linspace(0,2*np.pi,90); rr=r+rng.normal(0,3,90)
        bg=add(bg,sheet(np.c_[1420+rr*np.cos(a),330+rr*np.sin(a)],c),dx=8,dy=10)
    for base,amp,c in ((640,90,(120,52,48)),(735,70,(88,38,42)),(830,50,(58,27,34))):
        xs=np.arange(-40,W+80,70); ys=base+amp*np.sin(xs/260+base)+rng.normal(0,14,len(xs))
        bg=add(bg,sheet(np.array([*zip(xs,ys),(W+80,H+40),(-40,H+40)]),c),dx=0,dy=-10,blur=14)
    return bg
def front():
    l=np.zeros((H,W,4),np.uint8)
    for base,c in ((905,(38,20,24)),(975,(22,12,16))):
        xs=np.arange(-40,W+80,45); ys=base+22*np.sin(xs/180+base)+rng.normal(0,11,len(xs))
        l=add(l,sheet(np.array([*zip(xs,ys),(W+80,H+40),(-40,H+40)]),c),dx=0,dy=-9,blur=10)
    return l
def night():
    y=np.linspace(0,1,H)[:,None,None]
    bg=np.array([14,12,28])*(1-y)+np.array([66,32,52])*y
    bg=np.dstack([np.clip(np.broadcast_to(bg,(H,W,3))+grain,0,255),np.full((H,W),255)]).astype(np.uint8)
    for _ in range(46):
        cx,cy,r=rng.uniform(0,W),rng.uniform(0,H),rng.uniform(5,13)
        a=np.linspace(0,2*np.pi,9)[:-1]; rr=np.where(np.arange(8)%2,r*.38,r)
        bg=add(bg,sheet(np.c_[cx+rr*np.cos(a),cy+rr*np.sin(a)],(232,214,170)),dx=4,dy=5,blur=3)
    return bg
def raise_(layer): return add(np.zeros((H,W,4),np.uint8),cutout(layer),dx=22,dy=18,blur=13,k=.6)
def rgba(p):
    a=np.array(Image.open(f'../book/cut{p}.png').convert('RGBA')).astype(np.float32)
    a[...,3]=np.clip((a[...,3]-15)*3.2,0,255)
    ys,xs=np.where(a[...,3]>60)
    return a[ys.min():ys.max()+1,xs.min():xs.max()+1].astype(np.uint8)
def tone(rgb):
    rgb=rgb.astype(np.float32)
    sep=rgb@np.array([[.393,.349,.272],[.769,.686,.534],[.189,.168,.131]],np.float32)
    return np.clip((rgb*.55+np.clip(sep,0,255)*.45-128)*1.08+124,0,255)
def creature(page,cx,vis,feet,cover=1.0,maxw=1500,float_=False):
    c=rgba(page); c=c[:int(len(c)*cover)]
    if cover<1: feet=950
    k=vis/c.shape[0]
    if c.shape[1]*k>maxw: k=maxw/c.shape[1]
    c=cv2.resize(c,None,fx=k,fy=k,interpolation=cv2.INTER_LANCZOS4)
    c=np.dstack([tone(c[...,:3]).astype(np.uint8),c[...,3]])
    c=np.dstack([cv2.addWeighted(c[...,:3],1.35,cv2.GaussianBlur(c[...,:3],(0,0),2),-.35,0),c[...,3]])
    top=feet-c.shape[0]
    return c,int(cx-c.shape[1]/2),int(top)
def place(c,x,y):
    out=np.zeros((H,W,4),np.uint8)
    x0,y0=max(0,x),max(0,y); x1,y1=min(W,x+c.shape[1]),min(H,y+c.shape[0])
    out[y0:y1,x0:x1]=c[y0-y:y1-y,x0-x:x1-x]
    return out
def over(dst,src):
    sa=src[...,3:4].astype(np.float32)/255; da=dst[...,3:4].astype(np.float32)/255
    a=sa+da*(1-sa)
    rgb=(src[...,:3]*sa+dst[...,:3]*da*(1-sa))/np.maximum(a,1e-6)
    return np.dstack([rgb,a*255]).astype(np.uint8)
def inked(layer):
    al=layer[...,3]
    fat=cv2.dilate((al>110).astype(np.uint8)*255,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(7,7)))
    line=np.zeros_like(layer); line[...,:3]=(24,15,9); line[...,3]=cv2.GaussianBlur(fat,(0,0),.8)
    glow=np.zeros_like(layer); glow[...,:3]=(255,232,190)
    glow[...,3]=(cv2.GaussianBlur(fat.astype(np.float32),(0,0),28)*.38).astype(np.uint8)
    return over(over(glow,line),layer)
def warp(layer,i,seed):
    ys,xs=np.where(layer[...,3]>90)
    y0,y1,x0,x1=ys.min(),ys.max(),xs.min(),xs.max(); hh,ww=max(1,y1-y0),max(1,x1-x0)
    top=ys<y0+hh*.22; hx,hy=xs[top].mean(),y0+hh*.13
    br=-np.cos(np.pi*i/11); br2=np.sin(np.pi*i/11)
    y,x=np.mgrid[0:H,0:W].astype(np.float32)
    g=lambda cx,cy,r: np.exp(-((x-cx)**2+(y-cy)**2)/(2*r*r)).astype(np.float32)
    cx,cy=(x0+x1)/2,y0+hh*.5
    chest=g(cx,cy,min(ww,hh)*.28); head=g(hx,hy,max(60,min(ww,hh)*.2))
    lift=np.clip((y1-y)/hh,0,1)**1.5
    ang=.06*br*(1 if seed%2 else -1)
    dx=-(x-cx)*chest*.04*br-lift*br*11+head*((y-(hy+hh*.14))*ang)
    dy=-(y-cy)*chest*.028*br+lift*br2*5-head*((x-hx)*ang)
    return cv2.remap(layer,(x+dx).astype(np.float32),(y+dy).astype(np.float32),cv2.INTER_LINEAR,borderValue=(0,0,0,0))
def ground(grass=False):
    rng=np.random.default_rng(5)
    xs=np.arange(-20,W+40,20); ys=GY-18+26*np.sin(xs/310)+8*np.sin(xs/97)+rng.normal(0,2.5,len(xs))
    pts=np.array([*zip(xs,ys),(W+40,H+20),(-20,H+20)],np.int32)
    g=np.zeros((H,W,4),np.uint8)
    cv2.fillPoly(g,[pts],(58,42,29,255),cv2.LINE_AA)
    cv2.polylines(g,[pts[:-2]+np.array([0,9])],False,(122,97,68,255),5,cv2.LINE_AA)
    cv2.polylines(g,[pts[:-2]],False,(22,14,8,255),5,cv2.LINE_AA)
    n=rng.normal(0,1,(H//4,W//4)); n=cv2.resize(n,(W,H))
    g[...,:3]=np.clip(g[...,:3]+n[...,None]*16,0,255).astype(np.uint8)
    if grass:
        for x in range(0,W,17):
            yb=int(np.interp(x,xs,ys))+20; dx=int(rng.normal(0,16)); L=int(rng.uniform(30,95))
            cv2.line(g,(x,yb),(x+dx,yb-L),(105,86,48,255),4,cv2.LINE_AA)
    return g
def plate(page,cx,h,angle,crop=(0,1),cy=500):
    im=np.array(Image.open(glob.glob(f'../book/img/p-{page:03d}-*.png')[0]).convert('RGB'))
    im=im[int(crop[0]*len(im)):int(crop[1]*len(im))]
    k=h/len(im)
    if im.shape[1]*k>1500: k=1500/im.shape[1]
    im=tone(cv2.resize(im,None,fx=k,fy=k,interpolation=cv2.INTER_LANCZOS4)).astype(np.uint8)
    im=cv2.copyMakeBorder(im,3,3,3,3,cv2.BORDER_CONSTANT,value=(30,20,12))
    im=cv2.copyMakeBorder(im,22,22,22,22,cv2.BORDER_CONSTANT,value=(214,196,160))
    c=np.dstack([im,np.full(im.shape[:2],255,np.uint8)])
    c=place(c,int(cx-c.shape[1]/2),int(cy-c.shape[0]/2))
    c=cv2.warpAffine(c,cv2.getRotationMatrix2D((cx,cy),angle,1),(W,H),flags=cv2.INTER_LINEAR)
    sh=np.zeros_like(c); sh[...,3]=(cv2.GaussianBlur(np.roll(c[...,3],(22,18),(0,1)).astype(np.float32),(0,0),18)*.6).astype(np.uint8)
    return over(sh,c)
# art id -> what is in it.  C=creature(page,cx,visible height,feet y,cover)  P=plate(page,cx,height,tilt)
def C(*a,**k): return ('C',a,k)
def P(*a,**k): return ('P',a,k)
ART={
 'crowd':[C(22,300,500,900),C(24,760,600,900),C(29,1180,520,800),C(49,1620,520,900)],
 'mars':[P(4,960,800,-2)], 'starman':[P(9,960,840,1.5)], 'qu':[P(16,960,840,-1.5)],
 'pyramids':[P(18,960,840,1.5)], 'worm':[C(20,960,760,905)], 'titan':[C(22,960,790,915)],
 'predator':[C(24,620,740,910),C(25,1340,600,900)], 'mantelope':[C(27,960,770,880,cover=.5)],
 'swimmer':[C(29,960,800,940)], 'herder':[P(31,960,840,-1.5)], 'colonial':[P(37,960,840,1)],
 'flyer':[C(39,960,800,940)], 'lopsider':[C(45,960,790,880,cover=.76)], 'strider':[C(47,960,800,915)],
 'parasite':[C(49,960,720,910)], 'hedonist':[C(53,960,720,880,cover=.29)], 'temptor':[P(33,960,840,-1)],
 'bonecrusher':[C(35,960,740,915)], 'insect':[C(55,960,750,915)], 'spacer':[C(57,960,800,930)],
 'ruins':[P(59,960,840,1.5)], 'snake':[C(65,960,760,915)], 'killer':[C(67,960,800,900)],
 'breeder':[C(69,960,800,930)], 'modular':[C(73,960,790,915)],
 'satyriac':[P(83,960,800,-1.5)], 'bugface':[C(85,960,820,900)],
 'winged':[C(75,400,650,915),C(77,980,700,915),C(79,1550,560,900)],
 'saurian':[C(71,960,780,915)],
 'network':[C(65,300,430,900),C(73,750,560,900),C(75,1200,560,900),C(85,1640,620,890)],
 'empire2':[C(67,270,540,900),C(69,740,700,900),C(65,1220,520,900),C(71,1680,620,900)],
 'gravital':[P(90,960,840,-1)], 'invasion':[P(92,960,840,1.5)],
 'subjects':[C(95,960,760,880,cover=.5)], 'astero':[C(87,960,760,880,cover=.5)],
 'newage':[P(102,520,780,-3),P(104,1400,780,3)],
 'flappers':[C(41,960,780,915,cover=.5)], 'blindfolk':[C(43,960,780,915,cover=.5)], 'fisher':[C(51,960,780,915,cover=.48)],
 'fossil':[P(62,960,840,-1.5)], 'sail':[P(81,960,800,1.5)], 'terrestrial':[P(102,960,840,-1.5)], 'newmachine':[P(104,960,840,1.5)],
 'contact':[P(106,960,800,-1.5)], 'researcher':[P(108,960,840,1)],
 'earthback':[P(110,960,840,-1.5)], 'author':[P(112,960,840,1)],
}
FLOAT={'swimmer','flyer','spacer','breeder'}
NOGROUND=FLOAT|{'starman','qu','pyramids','mars','herder','colonial','temptor','ruins','satyriac','gravital','invasion','newage','earthback','author','fossil','sail','terrestrial','newmachine','contact','researcher'}
SPACE={'contact','terrestrial','newmachine','fossil','galaxy','quship','empire','radio','spacewar','dyingsun','starman','spacer','invasion','gravital','newage','network','astero','title','earth','ruinedworlds','twoworlds','war','lonely'}
def build(art):
    if art in ART:
        items=[]
        for n,(kind,a,k) in enumerate(ART[art]):
            if kind=='P': items.append(('P',add(np.zeros((H,W,4),np.uint8),plate(*a,**k),dx=20,dy=22,blur=14),n))
            else: c,x,y=creature(*a,**k); items.append(('C',raise_(place(c,x,y)),n))
        g=None if art in NOGROUND else front()
        for i in range(12):
            out=np.zeros((H,W,4),np.uint8)
            for kind,layer,n in items: out=over(out,warp(layer,i,n+len(art)) if kind=='C' else layer)
            if g is not None: out=over(out,g)
            Image.fromarray(out).save(f'public/book/{art}-{i}.webp',quality=90,method=1)
    else:  # the earlier drawings, cut out of paper the same way
        for i in range(12):
            a=np.array(Image.open(f'public/baked/{art}-{i}.webp').convert('RGBA'))
            Image.fromarray(a if art=='title' else raise_(a)).save(f'public/book/{art}-{i}.webp',quality=90,method=1)
    return art
# scene name, or name|label, -> art id.  Scenes not listed keep the original drawings.
MAP={'mutants':'crowd','mars':'mars','starman':'starman','qu':'qu','mutation':'qu','pyramids':'pyramids','worm':'worm','titan':'titan',
 'predator':'predator','mantelope':'mantelope','swimmer':'swimmer','lizard|Penggembala Kadal':'herder','lizard|Reptil Cerdas':'saurian',
 'colonial':'colonial','flyer|Para Penerbang':'flyer','flyer|Bangsa Bersayap':'winged','lopsided':'lopsider','strider':'strider','parasite':'parasite',
 'hedonist|Para Penikmat':'hedonist','hedonist|Satyriac':'satyriac','temptor':'temptor','bonecrusher':'bonecrusher',
 'bugfacer|Pemakan Serangga':'insect','bugfacer|Manusia Muka Serangga':'bugface','spacer':'spacer','ruins':'ruins','snake':'snake','killer':'killer',
 'toolbreeder':'breeder','modular':'modular','network':'network','empire|Kekaisaran Galaksi Kedua':'empire2','empire':'newage',
 'gravital':'gravital','invasion':'invasion','subjects':'subjects','astero':'astero','earth|Bumi':'earthback','return':'earthback','flappers':'flappers','blindfolk':'blindfolk','fisher':'fisher','fossil':'fossil','sail':'sail','terrestrial':'terrestrial','newmachine':'newmachine','contact':'contact','researcher':'researcher','skull':'author'}
json.dump(MAP,open('src/bookmap.json','w'))
json.dump(sorted(SPACE),open('src/space.json','w'))
if __name__=='__main__':
    Image.fromarray(background()).save('public/book/bg-day.webp',quality=92)
    Image.fromarray(night()).save('public/book/bg-night.webp',quality=92)
    tl=json.load(open('src/timeline.json'))
    todo=set(ART)
    for sc in tl['scenes']:
        if f"{sc['name']}|{sc['label']}" not in MAP and sc['name'] not in MAP: todo.add(sc['name'])
    with Pool(4) as p:
        for a in p.imap_unordered(build,sorted(todo)): print(a,flush=True)

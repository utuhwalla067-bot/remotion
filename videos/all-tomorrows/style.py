import glob
import numpy as np
from PIL import Image, ImageFilter, ImageOps, ImageDraw, ImageFont
rng=np.random.default_rng(3)
def load(p): return Image.open(glob.glob(f'img/p-{p:03d}-*.png')[0]).convert('RGB')
def grid(h,w): return np.mgrid[0:h,0:w]
def duotone(g,stops):
    x=[s[0] for s in stops]
    return np.dstack([np.interp(g,x,[s[1][c] for s in stops]) for c in range(3)])
def gray(im): return np.array(ImageOps.autocontrast(im.convert('L'),1),float)/255
def horror(im):
    g=gray(im.filter(ImageFilter.UnsharpMask(3,120))); h,w=g.shape; y,x=grid(h,w)
    g=np.clip((g-.5)*1.45+.42,0,1)
    out=duotone(g,[(0,(5,2,3)),(.35,(70,8,10)),(.7,(170,90,70)),(1,(236,214,186))])
    v=np.clip(1.15-(((x-w/2)/(w*.62))**2+((y-h*.45)/(h*.6))**2),0,1)[...,None]
    return Image.fromarray(np.clip(out*v+rng.normal(0,9,(h,w,1)),0,255).astype('uint8'))
def engraving(im):
    g=gray(im.filter(ImageFilter.GaussianBlur(.6))); h,w=g.shape; y,x=grid(h,w)
    a=((x+y)%7)/7; b=((x-y)%7)/7
    ink=(a<np.clip((.78-g)*1.3,0,.8))|(b<np.clip((.45-g)*1.6,0,.8))
    e=np.array(im.convert('L').filter(ImageFilter.GaussianBlur(1)).filter(ImageFilter.FIND_EDGES),float)
    ink[2:-2,2:-2]|=e[2:-2,2:-2]>22
    out=np.where(ink[...,None],[34,22,14],[226,208,170])+rng.normal(0,7,(h,w,1))
    return Image.fromarray(np.clip(out,0,255).astype('uint8'))
def midnight(im):
    g=gray(im); h,w=g.shape
    edge=np.array(im.convert('L').filter(ImageFilter.GaussianBlur(1)).filter(ImageFilter.FIND_EDGES),float)/255
    edge[:2]=edge[-2:]=0; edge[:,:2]=edge[:,-2:]=0
    base=duotone(g,[(0,(2,4,14)),(.5,(16,32,70)),(1,(96,150,176))])
    e=Image.fromarray(np.clip(edge*900,0,255).astype('uint8'))
    glow=np.array(e.filter(ImageFilter.GaussianBlur(5)),float)[...,None]/255
    line=np.array(e,float)[...,None]/255
    out=base+glow*np.array([40,230,220])*1.6+line*np.array([190,255,240])*.8
    return Image.fromarray(np.clip(out,0,255).astype('uint8'))
STYLES=[('ASLI',lambda i:i),('A: HOROR',horror),('B: UKIRAN TINTA',engraving),('C: CAHAYA MALAM',midnight)]
if __name__=='__main__':
    font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',34)
    sheet=Image.new('RGB',(4*620,2*877),'black')
    for r,p in enumerate((22,24)):
        im=load(p)
        for c,(n,f) in enumerate(STYLES):
            out=f(im); d=ImageDraw.Draw(out); d.rectangle([0,0,d.textlength(n,font=font)+24,50],fill='black'); d.text((12,6),n,font=font,fill='yellow')
            sheet.paste(out,(c*620,r*877))
    sheet.resize((1860,1316),Image.LANCZOS).save('../contoh-gaya-gambar-buku.png')

import glob
import numpy as np, cv2
from PIL import Image, ImageDraw, ImageFont
from rembg import remove,new_session
from style import load
PAGES=[9,16,20,22,24,25,27,29,31,33,35,39,41,43,45,47,49,51,53,55,57,59,62,65,67,69,71,73,75,77,79,81,83,85,87,90,95,102,104,106,108,112]
s=new_session('isnet-general-use')
font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',30)
sheet=Image.new('RGB',(9*260,5*368),(0,150,60))
for i,p in enumerate(PAGES):
    im=load(p); m=np.array(remove(im,session=s,only_mask=True))
    n,lab,st,_=cv2.connectedComponentsWithStats((m>90).astype(np.uint8))
    keep=np.isin(lab,[k for k in range(1,n) if st[k,4]>max(350,st[1:,4].max()*.02)])
    a=np.where(cv2.dilate(keep.astype(np.uint8),np.ones((3,3),np.uint8))>0,m,0).astype(np.uint8)
    Image.fromarray(np.dstack([np.array(im),a])).save(f'cut{p}.png')
    t=Image.open(f'cut{p}.png'); t.thumbnail((260,368)); x,y=(i%9)*260,(i//9)*368
    sheet.paste(t,(x,y),t); ImageDraw.Draw(sheet).text((x+6,y+4),str(p),font=font,fill='yellow')
sheet.save('cuts.png')

"""What plays where, one mood per ## section of script.txt."""
import json,re
CHAPTERS=['misteri','ancaman','kehilangan']
AMBIENCE=dict(angin=dict(pembuka=.8,hari=.7,antena=1.1,tanya=.9),malam=dict(balas=.5),laut={},burung={})
tl=json.load(open('src/timeline.json')); norm=lambda x:re.sub('[^a-z0-9]','',x.lower())
def dur(scene): i=next(i for i,s in enumerate(tl['scenes']) if s['name']==scene); return (tl['scenes'][i+1]['start'] if i+1<len(tl['scenes']) else tl['duration'])-tl['scenes'][i]['start']
def K(scene,word,k=1,d=0.):   # the moment (0..1) a word is spoken, d seconds later
    a=next(s['start'] for s in tl['scenes'] if s['name']==scene)
    for b in tl['bites']:
        for w in b:
            if a-.1<=w['a']<a+dur(scene) and norm(w['w']).startswith(word):
                k-=1
                if not k: return max(0,(w['a']-a+d)/dur(scene))
    raise SystemExit(f'not spoken: {scene} {word}')
SFX=[('pembuka',.02,'dentum',1.2),('hari',[K('hari','sudah',1,.4*i) for i in range(4)],'desir',.6),('hari',K('hari','hanya'),'dentum',.8),('kursi',K('kursi','satu',2),'dentum',.8),('kelu',[.05,.13,.21],'langkah',.8),('kelu',K('kelu','menyiram'),'siram',.9),
 ('antena',K('antena','menangkap'),'radio',1),('antena',K('antena','dari'),'dengung',.8),('ketuk',[K('ketuk','tok',k) for k in (1,2,3)],'ketuk',1.4),('balas',[K('balas','tiga',1,.5*i) for i in range(3)],'ketuk',1.3),
 ('kapal',.03,'roket',1.2),('kapal',K('kapal','terbesar'),'ledakan',.8),('tanya',[K('tanya','lalu',1,.5*i-.1) for i in range(3)],'ketuk',1.4),('penutup',.03,'dentum',1),('penutup',K('penutup','omni'),'lonceng',.7)]
MUSIC=6.   # the short must be heard on a phone: louder score than the long video
CLEAR=9.5
BED=12.   # dB the voice stays above the score, which keeps one fixed volume

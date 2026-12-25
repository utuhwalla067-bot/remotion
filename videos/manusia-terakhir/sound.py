"""What plays where. One mood per chapter, in order:
misteri gersang penguasa penemuan api ancaman taman renungan kehilangan petualangan fajar perpisahan"""
import json,re
CHAPTERS=['misteri','ancaman','kehilangan','penemuan','renungan','gersang','perpisahan','taman','kehilangan','gersang','ancaman','perpisahan','fajar','renungan']
# background per scene, 0..1: hujan, angin, laut (with bubbles), malam (crickets), burung
AMBIENCE=dict(angin=dict(bangun=.8,dinding=.7,debu=1,bukanperang=.8,ayunan=1.2,guru=.8,lampu=1,antena=1,pelita=1.2,mesin=.8,berhenti=.9,tanganbatu=1.2,telur=1,pantai=.8,hutan=1,pasir=1.3,pesan=.9,jawab=1.1,malam=.8,makhlukterakhir=.6,renung=.45,lambai=.5,amuk=1.4,remuk=1.1),
  laut=dict(laut=1.2,muncul=1.2,salam=1,bercerita=1.1,samasama=1.1,redup=1.1,tangan=1.2,tenggelam=1.4,janjilaut=1,pantai=.9,tinggal=1.1,pertanyaan=1,tempattepat=.9,tunas=.8,menua=.9,kuepasir=.9,hutan=.7,pergi=1.5,buku=.9,mikro=1.2,makhlukbaru=1.1,kotak=1),malam=dict(kotak=.7),burung={})
tl=json.load(open('src/timeline.json')); norm=lambda x:re.sub('[^a-z0-9]','',x.lower())
def kata(scene,word,k=1,d=0.):   # the moment (0..1) at which a word is spoken, d seconds later: effects follow the recording by themselves
    i=next(i for i,s in enumerate(tl['scenes']) if s['name']==scene); a=tl['scenes'][i]['start']; b=tl['scenes'][i+1]['start'] if i+1<len(tl['scenes']) else tl['duration']
    for c in tl['captions']:
        if a<=c['start']<b:
            for n,w in enumerate(c['text'].split(' ')):
                if norm(w).startswith(word):
                    k-=1
                    if k==0: return (c['w'][n]-a+d)/(b-a)
    raise SystemExit(f'{scene}: "{word}" is not spoken')
def tiga(scene,t,d=.5): return [t+q/dur(scene) for q in (0,d,2*d)]
def dur(scene): i=next(i for i,s in enumerate(tl['scenes']) if s['name']==scene); return (tl['scenes'][i+1]['start'] if i+1<len(tl['scenes']) else tl['duration'])-tl['scenes'][i]['start']
K=kata; TOK=lambda s,ks=(1,2,3):[K(s,'tok',k) for k in ks]
SFX=[('dinding',K('dinding','menggores'),'desir',2),('janji',tiga('janji',K('janji','ketukan',1,.2)),'ketuk',.8),('janji',K('janji','robot'),'muncul',.6),('janji',K('janji','makhluk'),'nyanyi',.7),('janji',K('janji','benda'),'muncul',.6),('janji',K('janji','camilan'),'muncul',.7),('janji',K('janji','air'),'tetes',.8),
 ('debu',.05,'desir',2.5),('bukanperang',[K('bukanperang','ledakan',1,q) for q in (0,.7,1.4)],'ledakan',.9),('bawahtanah',K('bawahtanah','pintu',1,.5),'dentum',1),('pintubaja',tiga('pintubaja',K('pintubaja','ketukan')),'ketuk',1.2),('pintubaja',[K('pintubaja','satu',1,.4*i) for i in range(8)],'langkah',.5),
 ('tulisankaca',K('tulisankaca','mengembuskan'),'desir',2.5),('pintudibuka',K('pintudibuka','dibuka',1,-.3),'dentum',1),('guru',K('guru','menulis'),'detik',.8),('lampu',[K('lampu','dipadamkan',1,.6*i) for i in range(8)],'detik',.9),
 ('radio',K('radio','setiap'),'radio',1),('diam',[K('diam','jawaban',1,.4),K('diam','menunggu')],'radio',1),('pesandarma',K('pesandarma','satu'),'radio',1.2),('tumi',K('tumi','menyiram'),'siram',1),('siram',[K('siram','tetap'),K('siram','besoknya')],'siram',1),
 ('antena',TOK('antena')+tiga('antena',K('antena','lalu',2,1),.6),'ketuk',1.2),('peta',K('peta','sebuah'),'desir',2),('pelita',[.02,.05,.08,.11],'langkah',.5),('berangkat',K('berangkat','menyalakan',1,.4),'detik',1),('berangkat',K('berangkat','lalu'),'roket',1.3),
 ('cepat',K('cepat','mendekati'),'roket',.8),('jam',[K('jam','tetapi',1,.5*i) for i in range(12)],'detik',.7),('tidur',K('tidur','dingin'),'desir',2),('lorong',[.03+.025*i for i in range(8)],'langkah',.35),('lilin',K('lilin','lilin'),'lonceng',1),('bangunlagi',.02,'dentum',.7),('bangunlagi',K('bangunlagi','mengangkat'),'muncul',.7),
 ('mendarat',.02,'roket',1),('pintu',.06,'desir',2.5),('meja',K('meja','kursi'),'muncul',.5),('mesin',TOK('mesin')+tiga('mesin',K('mesin','tok',3,3))+tiga('mesin',K('mesin','tok',3,6.2))+tiga('mesin',K('mesin','tok',3,9.4))[:2],'ketuk',1.2),('berhenti',[.2/dur('berhenti'),.7/dur('berhenti')]+TOK('berhenti'),'ketuk',1.3),
 ('petakaca',[K('petakaca','enam',1,.25*i) for i in range(6)],'detik',1),('teleskop',K('teleskop','cahaya'),'lonceng',.8),('jendela',K('jendela','padahal',1,1.4),'detik',1.2),('surat',K('surat','melipatnya'),'desir',2),('panggilan',.03,'radio',.8),('panggilan',K('panggilan','menyerahkan',1,2),'roket',1.1),
 ('laut',K('laut','pendarat'),'roket',.7),('laut',K('laut','terdengar'),'nyanyi',1.2),('nyanyian',[.02,.35,.7],'nyanyi',1.2),('muncul',.03,'dentum',1),('muncul',K('muncul','mata'),'nyanyi',1),('salam',TOK('salam'),'ketuk',1.2),('salam',[K('salam','dum',k) for k in (1,2,3)],'dentum',1.6),('bercerita',[.05,.38,.72],'nyanyi',1),('samasama',.25,'nyanyi',.8),
 ('redup',.6,'nyanyi',.6),('tangan',K('tangan','bernyanyi'),'nyanyi',1),('tenggelam',[.1,.3,.5,.8],'gelembung',1.5),('rekaman',.03,'nyanyi',.6),('rekaman',K('rekaman','lalu',1,2),'siram',1),
 ('tanganbatu',K('tanganbatu','menempelkan'),'muncul',.5),('tamupesta',tiga('tamupesta',K('tamupesta','mengetuk'),.45),'ketuk',1.2),('tamupesta',K('tamupesta','bersorak'),'sorak',1.6),('telur',tiga('telur',K('telur','mengetuknya')),'ketuk',1),('antargalaksi',.02,'roket',.7),
 ('marah',K('marah','lampu'),'dentum',.8),('marah',K('marah','besok',1,1),'siram',.9),('suara',[.02,K('suara','terputusputus')],'radio',1.4),('kejar',.02,'roket',1.1),('suara',K('suara','ada'),'radio',1.2),('cermin',.02,'radio',1.1),('cermin',K('cermin','lalu'),'roket',1),('cermin',K('cermin','membuka'),'dentum',1.1),('pasir',.02,'desir',3),('pasir',K('pasir','runtuh'),'desir',3),('pasir',[K('pasir','sebuah'),K('pasir','ada',2)],'radio',1.2),
 ('pesan',K('pesan','bukan'),'dentum',1.3),('pesan',K('pesan','mereka'),'radio',1),('pesan',[K('pesan','siapa',1,.55*i) for i in range(4)],'muncul',.6),('pesan',[K('pesan','mesinnya',1,.8*i) for i in range(4)],'detik',1),('pesan',K('pesan','menyapu'),'desir',2),('pesan',K('pesan','satu'),'dentum',1),('amuk',K('amuk','jeritan'),'ledakan',.7),('amuk',[K('amuk','menendang',1,.95*i) for i in range(2)],'dentum',1.1),('amuk',[K('amuk','melempar',1,.6+i*1.1) for i in range(3)],'ketuk',1.1),('amuk',K('amuk','patah',1,-.15),'ledakan',1.2),('amuk',K('amuk','patah'),'ketuk',1.2),
 ('remuk',[K('remuk','memukul',1,.57*i) for i in range(5)],'dentum',1),('remuk',K('remuk','kami',1,-.6),'radio',1.2),('remuk',K('remuk','jatuh'),'dentum',.9),('remuk',K('remuk','kesepian'),'desir',3),('jawab',.02,'desir',3),('jawab',K('jawab','meletakkan',1,1),'ketuk',.7),('jawab',K('jawab','menjawab'),'radio',.8),('pesan',K('pesan','pembuatnya',1,-1),'dengung',.8),('jawab',K('jawab','mereka',1,-.3),'dengung',.8),
 ('malam',K('malam','membentangkan'),'desir',2.5),('makhlukterakhir',.02,'radio',.7),('makhlukterakhir',K('makhlukterakhir','menggeleng'),'detik',.7),('renung',K('renung','ratusan'),'desir',4),('renung',K('renung','mungkin'),'lonceng',.7),('lambai',[K('lambai','bergeser',1,.4*i) for i in range(3)],'langkah',.5),('rusak',[.02,.05,.08,.11],'langkah',.4),('rusak',K('rusak','tertutup'),'dentum',1),
 ('rusak',K('rusak','kelu'),'dentum',.9),('baterai',K('baterai','menyambungkan'),'dengung',2),('kue',K('kue','kue',1,.8),'lonceng',1),('alasan',K('alasan','tetapi'),'siram',1),('padam',K('padam','padam'),'dentum',1),('ceret',K('ceret','menyiram',1,.4),'siram',1.3),
 ('pantai',.02,'roket',.7),('pantai',K('pantai','raksasa',1,1.9),'ledakan',1),('pantai',K('pantai','hujan'),'hujan',1),('tinggal',K('tinggal','mematikan'),'dentum',.9),('pertanyaan',.01,'hujan',1.3),('tubuhmu',K('tubuhmu','ada'),'gelembung',1),('luka',K('luka','menghantam'),'ketuk',1.2),('tunas',[.02,K('tunas','hari',2)],'siram',.9),('tunas',K('tunas','ada',3),'lonceng',1.2),
 ('menua',K('menua','nyanyian'),'nyanyi',1),('kuepasir',K('kuepasir','lilin'),'lonceng',.9),('hutan',K('hutan','angin'),'desir',3),('buku',K('buku','berbunga'),'lonceng',1),('mikro',[K('mikro','membelah'),K('mikro','dua'),K('mikro','empat')],'gelembung',1.6),('kotak',TOK('kotak'),'ketuk',1.3),
 ('penutup',K('penutup','pesan'),'radio',.8),('penutup',[K('penutup','nanti'),K('penutup','besok')],'dengung',.6),('pesanmu',K('pesanmu','lewat'),'dengung',.8),('pesanmu',[K('pesanmu','lewat',2),K('pesanmu','jarang'),K('pesanmu','atau',1,.1),K('pesanmu','atau',1,1.2),K('pesanmu','kamu',4)],'muncul',.6),('kursinanti',K('kursinanti','kosong'),'dentum',.8),('cinta',K('cinta','kelu',2),'siram',.9),('ketukpintu',tiga('ketukpintu',K('ketukpintu','ketuk')),'ketuk',1.2),('ketukpintu',K('ketukpintu','selagi'),'lonceng',.7)]
# score loudness, and how many dB the voice stays above it in the speech band
MUSIC=3.2
CLEAR=12.5

_a=lambda n,w,k=1:next(x['start'] for x in tl['scenes'] if x['name']==n)+kata(n,w,k)*dur(n)
TENSE=[(next(x['start'] for x in tl['scenes'] if x['name']=='amuk')-.5,_a('amuk','jeritan')-.2,_a('amuk','patah')-.15,_a('remuk','mesin')-.35)]   # the breakdown in chapter 11
_s=lambda n:next(x['start'] for x in tl['scenes'] if x['name']==n)
CLOSE=[_s('penutup'),_s('pesanmu'),_s('kursinanti'),_s('cinta'),_s('ketukpintu'),_s('undang'),_a('kursinanti','kosong')+.3,_a('ketukpintu','selagi'),_a('kursinanti','kalau')-.3,tl['duration']]   # the closing message has its own piano and strings
BED=12.   # dB the voice stays above the score, which keeps one fixed volume

CERITA=True   # the score is composed scene by scene in musikcerita.py
CLIMAX=[_s('amuk')-.14,_a('amuk','jeritan')-.25,_a('amuk','patah')-.15,_a('remuk','mesin')-.35,_a('remuk','lututmu')-.3,_s('jawab')+.2,_a('jawab','menjawab')-.2,_a('jawab','maaf')-.2,_s('malam')+.3]
TENSE=[(CLIMAX[0],CLIMAX[1],CLIMAX[2],CLIMAX[3])]

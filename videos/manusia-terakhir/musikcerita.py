"""The score of the story: one continuous piece in D and B minor that follows every scene, in the same felt piano and strings as the closing message.
CUES gives each scene its mood. python musikcerita.py K writes chapter K (0..14) to seg/cerita{K}.npy; the climax (ch. 11) is written out by hand below."""
import json,sys,functools,numpy as np
from musikpenutup import piano as _piano,strings as _strings,hz,SR
tl=json.load(open('src/timeline.json')); SC=tl['scenes']; ST={s['name']:s['start'] for s in SC}; END=ST['penutup']+3
Q=lambda d:max(.75,round(d*2)/2)
@functools.lru_cache(400)
def piano(m,d=4.): return _piano(m,1.,d).astype('f4')
@functools.lru_cache(400)
def soft(m,d=4.): return _piano(m,.45,d).astype('f4')/.45
@functools.lru_cache(260)
def strings(m,d): return _strings(m,d).astype('f4')
def P(m,v,d=4.): return (soft(m,d) if v<.5 else piano(m,d))*v     # quiet notes are duller, as on a real piano
@functools.lru_cache(120)
def cello(m,d):   # one player, close by, with a slow vibrato that opens
    k=np.arange(int(d*SR))/SR; f=hz(m); vib=.0055*np.sin(2*np.pi*5.1*k)*np.clip((k-.35)/.8,0,1); ph=2*np.pi*np.cumsum(f*(1+vib))/SR; x=0
    for h,a in ((1,1),(2,.75),(3,.6),(4,.32),(5,.26),(6,.14),(7,.1),(8,.07)): x=x+a*np.sin(h*ph+h)*(1 if f*h<4500 else 0)
    return (x*np.minimum(1,k/.22)*np.minimum(1,(d-k)/.6)*(.82+.18*np.sin(np.pi*k/d))*.42).astype('f4')
@functools.lru_cache(120)
def choir(m,d):   # voices far away, "aa"
    k=np.arange(int(d*SR))/SR; f=hz(m); x=0; r=np.random.default_rng(m+5)
    for c in (-9,0,8):
        ph=2*np.pi*np.cumsum(f*2**(c/1200)*(1+.004*np.sin(2*np.pi*(4.4+r.random())*k+r.random()*6)))/SR
        for h in range(1,10): x=x+np.sin(h*ph+r.random()*6)*(np.exp(-((f*h-680)/260)**2)+.55*np.exp(-((f*h-1120)/260)**2)+.35/h**2)
    return (x*np.minimum(1,k/1.4)**1.5*np.minimum(1,(d-k)/1.6)*.2).astype('f4')
@functools.lru_cache(60)
def box(m):   # music box
    k=np.arange(int(3*SR))/SR; f=hz(m); return ((np.sin(2*np.pi*f*k)*np.exp(-k*1.9)+.3*np.sin(2*np.pi*f*3.01*k)*np.exp(-k*5)+.12*np.sin(2*np.pi*f*5.4*k)*np.exp(-k*11))*np.minimum(1,k/.003)).astype('f4')
@functools.lru_cache(60)
def pluck(m):
    k=np.arange(int(1.1*SR))/SR; f=hz(m); return (sum(np.sin(2*np.pi*f*h*k)/h**1.3*np.exp(-k*(5+2.2*h)) for h in range(1,7))*np.minimum(1,k/.003)).astype('f4')
@functools.lru_cache(8)
def drum(f=52):
    k=np.arange(int(1.6*SR))/SR; r=np.random.default_rng(4); n=np.convolve(r.standard_normal(len(k)),np.ones(24)/24,'same')
    return ((np.sin(2*np.pi*(f*k+2.2*(1-np.exp(-k*22))))+.55*np.sin(2*np.pi*(f*1.9*k+2.5*(1-np.exp(-k*20))))*np.exp(-k*6))*np.exp(-k*4)+n*.9*np.exp(-k*32)).astype('f4')
def trem(m,d,r0,r1):   # bowed very fast, from r0 to r1
    k=np.arange(int(d*SR))/SR; x=_strings(m,d+1.4)[int(.7*SR):][:len(k)]; return x*np.linspace(r0,r1,len(k))*(.55+.45*np.sin(2*np.pi*np.cumsum(8.5+1.5*np.sin(k))/SR))*np.minimum(1,k/.3)*np.minimum(1,(d-k)/.5)
# ---- harmony: bass and three upper voices ----
BM,G,DF,A,D,AC,EM,GA=[35,54,59,62],[43,50,55,59],[42,50,57,62],[45,52,57,61],[38,54,57,62],[37,52,57,64],[40,52,55,59],[43,55,59,62]
FS=[42,54,58,61]; CN=[36,52,55,60]; GM=[43,50,55,58]; BO=[35,47,54,59]; DO=[38,50,57,64]; GL=[43,50,57,62]; BB=[34,53,58,62]
t3=lambda *n:[(i,m,1) for i,m in enumerate(n)]
KN=[(0,66,1),(1,66,1),(2,66,2)]   # the three knocks, the thread through the whole score
SAD=[KN,[(0,71,2),(2,69,1),(3,67,1)],[(0,66,2),(2,62,2)],[(0,64,4)],[(0,66,1),(1,66,1),(2,69,2)],[(0,71,1),(1,74,1),(2,71,2)],[(0,69,2),(2,66,2)],[(0,61,4)]]
ASK=[[(0,71,1),(1,71,1),(2,71,1),(3,74,1)],[(0,73,1),(1,69,3)],[(0,67,1),(1,69,1),(2,71,2)],[(0,69,4)],[(0,74,2),(2,71,2)],[(0,69,1),(1,66,3)],[(0,67,2),(2,64,2)],[(0,61,4)]]
WARM=[[(0,78,1),(1,78,1),(2,78,2)],[(0,79,1),(1,78,1),(2,74,2)],[(0,81,2),(2,78,2)],[(0,76,4)],[(0,74,1),(1,78,1),(2,81,2)],[(0,83,1),(1,81,1),(2,79,2)],[(0,78,2),(2,74,2)],[(0,73,4)]]
UPW=[[(0,66,1),(1,66,1),(2,66,1),(3,69,1)],[(0,71,2),(2,74,2)],[(0,73,1),(1,74,1),(2,78,2)],[(0,76,4)],[(0,78,1),(1,78,1),(2,78,1),(3,81,1)],[(0,79,2),(2,78,2)],[(0,74,2),(2,78,2)],[(0,76,4)]]
RARE=[[(0,66,2)],[],[(1,71,2)],[],[(0,66,1),(1,66,1),(2,66,2)],[],[(0,62,3)],[]]
STAR=[[(0,81,4)],[(2,78,2)],[(0,86,3)],[(1,83,3)],[(0,81,1),(1,81,1),(2,81,2)],[],[(0,85,4)],[]]
# bar = seconds per bar; arp piano figure, tune, who = who plays the tune, st strings, ch choir, low = low held fifth, beat = drums per bar, pl plucked strings
def mood(ch,tune,bar=4.4,arp=0.,lead=.5,who='piano',st=.4,ch_=0.,low=0.,beat=0,pl=0.,bas=.35): return dict(ch=ch,tune=tune,bar=bar,arp=arp,lead=lead,who=who,st=st,cho=ch_,low=low,beat=beat,pl=pl,bas=bas)
MOOD=dict(
 misteri=mood([BO,CN,BO,GM],RARE,5.0,.0,.42,'box',.42,.16,.5),
 sepi=mood([BM,G,DF,A,BM,G,EM,FS],SAD,4.8,.12,.5,'piano',.34),
 ancam=mood([EM,CN,BO,FS],RARE,4.0,.0,.4,'cello',.6,.15,.75,2,.16),
 rindu=mood([G,DF,EM,A,G,DF,EM,FS],ASK,4.4,.24,.55,'piano',.5),
 duka=mood([BM,G,DF,A,BM,G,DF,FS],SAD,4.6,.2,.6,'cello',.68),
 hangat=mood([D,G,D,A,BM,GA,D,A],WARM,4.0,.26,.36,'box',.3),
 harap=mood([D,GA,BM,A,D,GA,BM,A],UPW,3.4,.34,.6,'strings',.72,0,.25,2,.2),
 ajaib=mood([DO,GL,D,GM,DO,GL,BM,GA],STAR,5.0,.16,.34,'box',.5,.5,.25),
 kosmik=mood([DO,BB,GL,DO],STAR,5.4,.0,.4,'piano',.55,.42,.5),
 janggal=mood([BO,CN,EM,FS],RARE,4.4,.0,.42,'pluck',.45,.0,.6,1,.2),
 riang=mood([D,GA,D,A],WARM,3.0,.22,.4,'pluck',.25,0,0,0,.42),
 damai=mood([D,DF,GA,A,BM,GA,D,A],UPW,4.4,.28,.6,'piano',.62,.22))
CUES=dict(bangun='misteri',dinding='sepi',kursi='sepi',janji='rindu',debu='ancam',bukanperang='ancam',bawahtanah='misteri',pintubaja='ancam',kaca='rindu',tulisankaca='rindu',pintudibuka='duka',sebab='duka',
 ayunan='sepi',guru='rindu',lampu='sepi',ibu='duka',radio='hangat',diam='sepi',pesandarma='duka',tumi='hangat',siram='hangat',antena='janggal',peta='ajaib',pelita='harap',ranjang='rindu',berangkat='harap',
 cepat='kosmik',jam='kosmik',tidur='rindu',mimpi='rindu',lorong='hangat',lilin='hangat',bangunlagi='harap',mendarat='ajaib',pintu='ajaib',meja='misteri',mesin='janggal',berhenti='duka',petakaca='sepi',sekolahkaca='rindu',kursitamu='duka',
 teleskop='kosmik',jendela='duka',surat='rindu',panggilan='harap',laut='misteri',nyanyian='ajaib',muncul='ajaib',salam='ajaib',bercerita='rindu',samasama='damai',redup='duka',tangan='duka',tenggelam='duka',rekaman='rindu',janjilaut='rindu',
 kosong='sepi',tanganbatu='rindu',pesta='riang',tamupesta='riang',telur='sepi',terlambat='duka',antargalaksi='kosmik',catur='hangat',marah='janggal',suara='harap',kejar='harap',cermin='harap',pasir='misteri',pesan='misteri',
 malam='damai',makhlukterakhir='duka',renung='indah',lambai='indah',
 rusak='sepi',baterai='rindu',laci='rindu',kue='duka',alasan='hangat',padam='duka',ceret='rindu',tua='kosmik',pantai='ajaib',tinggal='sepi',pertanyaan='sepi',tubuhmu='ajaib',tempattepat='rindu',luka='duka',tunas='damai',menua='damai',kuepasir='hangat',hutan='damai',
 pergi='rindu',buku='damai',mikro='ajaib',makhlukbaru='harap',kotak='ajaib',penutup='sepi')
class Buf:
    def __init__(s,a,b): s.a=a; s.n=int((b-a+9)*SR); s.x=np.zeros((s.n,2),'f4'); s.r=np.random.default_rng(int(a)+3)
    def add(s,t,x,v=1.,pan=0.):
        i=int((t-s.a)*SR)
        if i<0: x=x[-i:]; i=0
        j=min(s.n,i+len(x)); x=x[:max(0,j-i)]
        if len(x): s.x[i:j,0]+=x*(v*np.sqrt(.5-pan/2)); s.x[i:j,1]+=x*(v*np.sqrt(.5+pan/2))
def lead(b,who,t,m,d,v):
    if who=='piano': b.add(t,P(m,1.),v*.95,.12)
    elif who=='cello': b.add(t,cello(m-12,Q(d+.5)),v*.85,-.12); b.add(t,P(m,.4),v*.5,.15)
    elif who=='box': b.add(t,box(m if m>=74 else m+12),v*.75,.25)
    elif who=='pluck': b.add(t,pluck(m),v*1.3,.2); b.add(t,box(m),v*.25,.2)
    else: b.add(t-.15,strings(m,Q(d+1.2)),v*.75,.25); b.add(t,P(m,.6),v*.55,.1)
def bar(b,m,i,t,L,g=1.):   # one bar of a mood
    c=m['ch'][i%len(m['ch'])]; tune=m['tune'][i%len(m['tune'])]; q=L/4; r=b.r; hu=lambda:r.uniform(0,.02)
    if m['bas']: b.add(t,P(c[0]+(12 if c[0]<38 else 0),.45,6.),m['bas']*g*1.5,-.25); b.add(t,P(c[0]+12,.4,5.),m['bas']*g*.8,-.2)
    if m['arp']:
        for k,o in enumerate([1,2,3,2,1,3,2,3]): b.add(t+k*q/2+hu(),P(c[o],.4,3.),m['arp']*g*(1.15 if k%4==0 else .85)*r.uniform(.85,1.1)*1.35,-.15+.06*(k%4))
    for bt,n,l in tune: lead(b,m['who'],t+bt*q+hu(),n,l*q,m['lead']*g)
    if m['st']:
        for j,n in enumerate(c): b.add(t-.5,strings(n+(12 if j==0 else 0),Q(L+1.9)),m['st']*g*(.5 if j else .55),(j-1.5)*.35)
    if m['cho']:
        for j,n in enumerate(c[1:]): b.add(t-.6,choir(n+(12 if n<57 else 0),Q(L+2.2)),m['cho']*g*.7,(j-1)*.5)
    if m['low']: b.add(t-.4,strings(c[0],Q(L+1.8)),m['low']*g,-.1); b.add(t-.4,strings(c[0]+7,Q(L+1.8)),m['low']*g*.55,.1)
    if m['beat']:
        for k in range(m['beat']): b.add(t+k*L/m['beat'],drum(),.17*g*(1 if k==0 else .7))
    if m['pl']:
        for k in range(8): b.add(t+k*q/2,pluck(c[[0,2,1,3,0,2,3,1][k]]+(12 if k%4==0 else 0)),m['pl']*g*(1.2 if k%4==0 else .8),.3*(-1)**k)
def story(b,names):   # neighbouring scenes of one mood run on without a restart; every new mood starts with its scene, over the tail of the one before
    runs=[]
    for n in names:
        i=next(i for i,s in enumerate(SC) if s['name']==n); a=SC[i]['start']; e=SC[i+1]['start'] if n!='penutup' else END
        if runs and runs[-1][0]==CUES[n]: runs[-1][2]=e
        else: runs.append([CUES[n],a,e])
    if names[0]=='bangun': runs[0][1]=0.
    for k,a,e in runs:
        if k=='indah': indah(b,a,e); continue
        m=MOOD[k]; nb=max(1,round((e-a)/m['bar'])); L=(e-a)/nb
        for i in range(nb): bar(b,m,i,a+i*L,L,.82+.26*np.sin(np.pi*(i+.7)/(nb+.4)))   # each scene breathes in and out
def indah(b,a,e):   # under the stars: the one long melody of the film. Wide rolling piano, a singing line that climbs twice, cello answering below, strings opening like a sky, a music box for the stars
    ch=[[38,57,62,66],[37,57,61,64],[35,54,59,62],[43,55,59,62],[42,57,62,66],[40,55,59,64],[43,55,59,62],[45,57,61,64],
        [38,57,62,66],[42,57,61,66],[43,55,59,66],[42,57,62,66],[40,55,59,62],[43,55,58,62],[38,57,62,66],[38,57,62,66]]   # the 14th bar borrows G minor: the ache before home
    mel=[[(0,66,1),(1,66,1),(2,66,.5),(2.5,69,1.5)],[(0,73,1.5),(1.5,71,.5),(2,69,2)],[(0,74,1.5),(1.5,73,.5),(2,71,1),(3,66,1)],[(0,71,3),(3,69,.5),(3.5,71,.5)],
         [(0,74,1),(1,78,2),(3,76,1)],[(0,79,1.5),(1.5,78,.5),(2,76,2)],[(0,74,1),(1,76,.5),(1.5,78,1.5),(3,83,1)],[(0,81,2.5),(2.5,79,.5),(3,76,1)],
         [(0,78,1),(1,78,1),(2,78,.5),(2.5,81,1.5)],[(0,85,1.5),(1.5,83,.5),(2,81,2)],[(0,83,1.5),(1.5,81,.5),(2,78,1),(3,74,1)],[(0,81,2),(2,78,1),(3,76,1)],
         [(0,79,1),(1,78,1),(2,76,1),(3,71,1)],[(0,74,2),(2,70,2)],[(0,69,1),(1,69,1),(2,69,2)],[(0,66,4)]]
    ans=[[],[(2.5,61,1.5)],[],[(2,59,1),(3,62,1)],[],[(2,59,2)],[],[(2,61,1),(3,57,1)],[(0,62,4)],[(0,61,4)],[(0,59,2),(2,62,2)],[(0,57,4)],[(0,59,4)],[(0,58,4)],[(0,57,4)],[(0,54,4)]]
    L=(e-a)/16; q=L/4; r=b.r
    for i in range(16):
        c=ch[i]; t=a+i*L; up=np.interp(i,[0,4,7,8,11,13,15],[.7,.82,.9,.84,.86,.76,.62]); roll=[c[0]+(12 if c[0]<40 else 0),c[1],c[2],c[3],c[1]+12,c[3],c[2],c[1]]
        b.add(t,P(c[0],.45,7.),.62*up,-.3)
        for k,n in enumerate(roll): b.add(t+k*q/2+r.uniform(0,.018),P(n,.42,3.5),(.4 if k==0 else .27)*up*r.uniform(.9,1.1),-.28+.08*k)
        for bt,n,l in mel[i]:
            b.add(t+bt*q+r.uniform(0,.02),P(n,1.,5.),.82*up,.1)
            if i>=4: b.add(t+bt*q-.14,strings(n,Q(l*q+1.3)),(.32 if i<8 else .46)*up,.25)
            if i>=8 and i<13: b.add(t+bt*q-.14,strings(n-12,Q(l*q+1.3)),.4*up,-.2)
        for bt,n,l in ans[i]: b.add(t+bt*q,cello(n,Q(l*q+.6)),.5*up,-.15)
        for j,n in enumerate(c): b.add(t-.6,strings(n+(12 if j==0 else 0),Q(L+2.2)),(.32 if i<4 else .46)*up,(j-1.5)*.4)
        if i>=6:
            for j,n in enumerate(c[1:]): b.add(t-.7,choir(n+12,Q(L+2.4)),.17*up*(1 if i<14 else .7),(j-1)*.55)
        for bt,n in ((1.75,c[3]+24),(3.25,c[2]+24)): b.add(t+bt*q,box(n),.13*up,.45 if bt<2 else -.4)
def climax(b,T):   # T: laugh, scream, chair breaks, "the machine is not angry", knees give way, lying there, he answers, "sorry", end
    a,s,k,q,l,j,w,so,e=T; H=lambda t0,t1,ch,f: [f(t0+(t1-t0)*i/len(ch),(t1-t0)/len(ch),c,i/len(ch)) for i,c in enumerate(ch)]
    def rise(t,L,c,_):   # chords that climb step by step while the beat closes in
        z=np.clip((t-a)/(k-a),0,1); g=.5+.6*z
        for i,n in enumerate(c): b.add(t-.35,strings(n+(12 if i==0 else 0),Q(L+1.3)),g*.6,(i-1.5)*.35)
        b.add(t-.3,strings(c[0],Q(L+1.2)),g*.85); b.add(t,trem(c[3]+12,L+.4,.10+.35*z,.18+.42*z),1.,.35); b.add(t,trem(c[2]+12,L+.4,.08+.3*z,.15+.36*z),1.,-.35)
        nn=4 if z<.35 else 8
        for i in range(nn): b.add(t+i*L/nn,P(c[[1,2,3,2][i%4]],.5,3.),g*.36*(1.2 if i%4==0 else .9),-.1)
        dn=2 if z<.35 else 4
        for i in range(dn): b.add(t+i*L/dn,drum(),(.22+.34*z)*(1 if i%2==0 else .6))
    H(a,s,[BM,EM],rise); H(s,k,[BM,[38,55,59,62],[40,55,59,64],[42,54,61,66]],rise)
    L1=(s-a)/2; L2=(k-s)/4   # the lament over it: three knocks, each time a step higher
    for t,nn,d in ((a,(66,66,66,62),L1),(a+L1,(67,67,67,64),L1),(s,(66,66,71,74),L2),(s+L2,(74,74,74,71),L2),(s+2*L2,(76,76,76,79),L2),(s+3*L2,(78,78,78,82),L2)):
        for i,n in enumerate(nn): z=(t-a)/(k-a); b.add(t+i*d/4,cello(n-12,Q(d/4+.4)),.6+.25*z,-.1); b.add(t+i*d/4-.1,strings(n,Q(d/4+1)),.3+.55*z,.25)
    # the chair breaks: everything at once, and the saddest line of the whole score on top
    for v,f in ((1.,44),(.8,58)): b.add(k,drum(f),v)
    ch=[BM,G,EM,FS]; L=(q-k)/4; mel=[(83,1.4),(81,.6),(78,1.),(79,1.4),(78,.6),(74,1.),(76,1.4),(74,.6),(71,1.),(73,1.5),(70,1.5)]; t=k; sc=(q-k)/sum(d for _,d in mel)
    for n,d in mel: b.add(t-.12,strings(n,Q(d*sc+1.1)),1.05,.25); b.add(t-.12,strings(n-12,Q(d*sc+1.1)),.8,-.25); b.add(t,cello(n-24,Q(d*sc+.5)),.7,-.05); b.add(t,P(n,1.),.55,.1); t+=d*sc
    for i,c in enumerate(ch):
        u=k+i*L
        for h,n in enumerate(c): b.add(u-.3,strings(n+(12 if h==0 else 0),Q(L+1.6)),.8,(h-1.5)*.35); b.add(u-.3,choir(n+12 if n<60 else n,Q(L+1.8)),.42,(1.5-h)*.35)
        b.add(u-.25,strings(c[0],Q(L+1.5)),1.05)
        for h in range(4): b.add(u+h*L/4,drum(),.55 if h%2==0 else .32)
        for h in range(8): b.add(u+h*L/8,P(c[[1,2,3,2][h%4]],.6,3.),.42,-.1)
    # it does not stop: the strings stay and sink, one piano, the knocks again
    fall=[BM,GL,DF]; L=(l-q)/3
    for i,c in enumerate(fall):
        u=q+i*L; g=(.8,.66,.6)[i]
        for h,n in enumerate(c): b.add(u-.5,strings(n+(12 if h==0 else 0),Q(L+2.)),g*.72,(h-1.5)*.35)
        b.add(u,P(c[0]+12,.45,6.),.6,-.2)
        for bt,n,d in SAD[i]: b.add(u+bt*L/4,P(n,1.),.62,.1)
        if i==0: b.add(u-.4,strings(35,Q(L+2)),.7)
    m=dict(MOOD['duka'],st=.85,cho=.2,arp=.24,lead=.8); nb=round((j-l)/4.1); L=(j-l)/nb
    for i in range(nb): bar(b,m,i,l+i*L,L,.95+.2*(i+1)/nb)
    m=dict(MOOD['rindu'],st=.5,who='cello',lead=.55); nb=round((w-j)/4.5); L=(w-j)/nb
    for i in range(nb): bar(b,m,i,j+i*L,L,.72+.3*(i/nb)**2)
    m=mood([D,AC,BM,G,EM,A],[[(0,78,1),(1,78,1),(2,78,1),(3,81,1)],[(0,76,3),(3,74,1)],[(0,74,1),(1,78,1),(2,74,2)],[(0,71,2),(2,74,2)],[(0,79,2),(2,78,1),(3,76,1)],[(0,76,2),(2,73,2)]],4,.34,.85,'strings',.95,.35,.4)
    L=(so-w)/2
    for i in range(2): bar(b,m,i,w+i*L,L,.85+.12*i)
    nb=round((e-so)/3.6); L=(e-so)/nb
    for i in range(nb): bar(b,m,i+2,so+i*L,L,(1.2,1.05,.85,.7)[min(i,3)])
def reverb(x):
    r=np.random.default_rng(3); q=np.arange(int(2.8*SR))/SR; N=1
    while N<len(x)+len(q): N*=2
    out=np.empty_like(x)
    for c in range(2):
        ir=np.convolve(r.standard_normal(len(q)),np.ones(14)/14,'same')*np.exp(-q*2.4); ir/=np.sqrt((ir**2).sum()); out[:,c]=.8*x[:,c]+.42*np.fft.irfft(np.fft.rfft(x[:,c],N)*np.fft.rfft(ir,N),N)[:len(x)]
    return out
if __name__=='__main__':
    import sound; K=int(sys.argv[1]); names=[s['name'] for s in SC if s['ch']==K and s['start']<=ST['penutup']]; T=sound.CLIMAX
    a=0. if K==1 else ST[names[0]]; i=next(i for i,s in enumerate(SC) if s['name']==names[-1]); e=END if names[-1]=='penutup' else SC[i+1]['start']; b=Buf(max(0,a-2),e)
    if K==11: story(b,[n for n in names if n not in('amuk','remuk','jawab')]); climax(b,T)
    else: story(b,names)
    x=reverb(b.x); w=SR//10; n=len(x)//w; p=(x[:n*w]**2).mean(1).reshape(-1,w).mean(1); ed=np.sqrt(np.convolve(np.pad(p,40,'edge'),np.ones(81)/81,'valid'))+1e-5   # quiet moods come up half way, so nothing drops out of hearing
    lo,hi=int((a-b.a)*10),int((e-b.a)*10); t=b.a+np.arange(n)/10; g=np.clip((np.median(ed[lo:hi])/ed)**.5,.6,2.); 
    if K==11:
        g=np.where((t>T[0]-3)&(t<T[4]+2),1.,g); g=np.where((t>T[6]-1)&(t<T[8]+1),1.,g); g=np.where(t>ST['renung']-1,1.,g); g=np.convolve(np.pad(g,20,'edge'),np.ones(41)/41,'valid')
        g=g*np.interp(t,[T[2]-1.5,T[2],T[3],T[3]+2],[1,.66,.66,1])   # the peak stays under the narrator
    g[t>e-1]=g[min(n-1,hi-10)]; x*=np.interp(np.arange(len(x)),np.arange(n)*w,g)[:,None]
    np.save(f'seg/cerita{K}.npy',np.concatenate([[[b.a,0]],x]).astype('f4')); print(K,len(names),'scenes',round(e-a,1),'s')

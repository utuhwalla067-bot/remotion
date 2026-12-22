"""Cuts a 9:16 teaser's audio from the finished narration and score; writes src/teaser.json."""
import json,subprocess
CUTS=[(15.50,21.40),(22.15,33.45),(41.45,49.30),(349.10,351.85)]
LEAD,GAP,END=0.3,0.35,5.0
pos=[];t=LEAD
for a,b in CUTS: pos.append(t); t+=b-a+GAP
endcard=t; total=round(endcard+END,2)
boom=json.load(open('src/timeline.json'))['chapters'][2]['start']
f=[]
for i,((a,b),p) in enumerate(zip(CUTS,pos)):
    f.append(f"[0:a]atrim={a}:{b},asetpts=PTS-STARTPTS,afade=t=in:d=0.02,afade=t=out:st={b-a-0.05}:d=0.05,adelay={int(p*1000)}:all=1,aformat=sample_rates=48000:channel_layouts=stereo[v{i}]")
f.append(f"[1:a]atrim={boom}:{boom+total},asetpts=PTS-STARTPTS,volume=0.6[m]")
f.append(f"[1:a]atrim={boom}:{boom+END},asetpts=PTS-STARTPTS,volume=1.0,adelay={int(endcard*1000)}:all=1[hit]")
f.append(f"[v0][v1][v2][v3][m][hit]amix=inputs=6:duration=longest:normalize=0,atrim=0:{total},afade=t=out:st={total-1}:d=1,loudnorm=I=-15:TP=-1.5,aresample=48000[a]")
subprocess.run(['ffmpeg','-v','error','-y','-i','public/narration.wav','-i','out/music.wav','-filter_complex',';'.join(f),'-map','[a]','public/teaser.wav'],check=True)
def at(cut,x): return round(pos[cut]+x-CUTS[cut][0],2)
lines=[(0,15.6,17.25,'Sekarang bayangkan tangan itu hilang.'),(0,17.9,19.0,'Bukan karena kecelakaan.'),(0,19.4,21.35,'Seseorang sengaja menghapusnya.'),
 (1,22.25,23.6,'Tulangmu dibentuk ulang,'),(1,23.69,25.4,'tubuhmu dipendekkan,'),(1,25.67,26.9,'mulutmu diubah,'),(1,26.99,28.4,'dan pikiranmu diredupkan'),(1,28.5,31.3,'sampai kamu tidak lagi ingat'),(1,31.38,33.4,'bahwa dulu kamu pernah punya nama.'),
 (2,41.55,44.5,'Ini bukan cerita tentang monster dari planet lain.'),(2,44.8,47.45,'Monster-monster di cerita ini adalah kita.'),(2,48.6,49.3,'MANUSIA.'),(3,349.2,351.85,'Hukumannya adalah tetap hidup.')]
json.dump({'duration':total,'endcard':round(endcard,2),'shots':pos,'lines':[{'start':at(c,a),'end':at(c,b),'text':x} for c,a,b,x in lines]},open('src/teaser.json','w'))
print(total,pos,endcard)

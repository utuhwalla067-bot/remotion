# final join: the old master with every re-rendered part laid over it, encoded in two passes. python3 sambung.py 1|2
import glob, os, re, subprocess, sys
N=50261; M='out/Manusia-Terakhir-OmniSpotClips-1080p.mp4'; O='out/Manusia-Terakhir-FINAL-v3-1080p.mp4'
new=[(int(a),int(b),f'sam/ulang/{n}.mp4') for n,a,b in (l.split() for l in open('ulang.txt'))]
def cnt(f): return int(subprocess.check_output(['ffprobe','-v','error','-count_packets','-select_streams','v','-show_entries','stream=nb_read_packets','-of','csv=p=0',f]).decode().strip().strip(','))
E=[]  # earlier parts (women and men), used where nothing newer exists
for names,start in ((['d0','d1','d2'],2400),(['p0','p1'],3895),(['s0','s1'],5465),(['m0','m1'],13895)):
    f=start
    for n in names: p=f'sam/orang/{n}.mp4'; c=cnt(p); E.append((f,f+c-1,p)); f+=c
for a,b,p in new: assert cnt(p)==b-a+1,(p,cnt(p),b-a+1)
src=[None]*N
for a,b,p in E+new:
    for f in range(a,min(b,N-1)+1): src[f]=(p,f-a)
segs=[]; f=0
while f<N:
    k=src[f]; g=f
    while g+1<N and (src[g+1] is None)==(k is None) and (k is None or src[g+1][0]==k[0]): g+=1
    segs.append((M,f,g-f+1) if k is None else (k[0],k[1],g-f+1)); f=g+1
print(len(segs),'pieces',sum(s[2] for s in segs),'frames'); assert sum(s[2] for s in segs)==N
I=[]; F=[]
for i,(p,a,n) in enumerate(segs):
    skip=max(0,a-6) if p==M else 0
    if skip: I+=['-ss',f'{(skip-0.5)/24:.6f}']
    if p==M: I+=['-t',f'{(a-skip+n+12)/24:.6f}']
    I+=['-threads','1','-i',p]
    F.append(f'[{i}:v]trim=start_frame={a-skip}:end_frame={a-skip+n},setpts=PTS-STARTPTS,format=yuv420p,setsar=1[v{i}]')
F.append(''.join(f'[v{i}]' for i in range(len(segs)))+f'concat=n={len(segs)}:v=1,setpts=N/24/TB,hqdn3d=2:2:5:5[v]')
X=['-fps_mode','cfr','-r','24','-c:v','libx264','-preset','medium','-tune','animation','-b:v','1365k','-maxrate','4500k','-bufsize','9000k','-level','5.0','-pix_fmt','yuv420p','-passlogfile','sam/v3']
P=sys.argv[1]; k=len(segs)
c=['ffmpeg','-v','error','-stats','-y']+I+(['-i','out/mix-akhir.wav'] if P=='2' else [])+['-filter_complex',';'.join(F),'-map','[v]']+X+['-pass',P]
c+=(['-an','-f','null','-'] if P=='1' else ['-map',f'{k}:a','-af','volume=0.2dB,alimiter=limit=0.9:attack=2:release=60:level=0,aresample=48000','-c:a','aac','-b:a','160k','-movflags','+faststart',O])
if P in '12': sys.exit(subprocess.call(c))

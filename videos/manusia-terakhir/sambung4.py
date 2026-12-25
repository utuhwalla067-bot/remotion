"""Final join of all parts (sam/v4) with the soundtrack, two passes, under 400 MiB. python3 sambung4.py 1|2"""
import subprocess,sys
from concurrent.futures import ThreadPoolExecutor
O='out/Manusia-Terakhir-FINAL-v4-1080p.mp4'; L=[(n,int(a),int(b)) for n,a,b in (l.split() for l in open('v4.txt'))]; N=L[-1][2]+1
def cnt(f): return int(subprocess.check_output(['ffprobe','-v','error','-count_packets','-select_streams','v','-show_entries','stream=nb_read_packets','-of','csv=p=0',f]).decode().strip().strip(','))
with ThreadPoolExecutor(4) as e: C=list(e.map(lambda l:cnt(f'sam/v4/{l[0]}.mp4'),L))
for l,c in zip(L,C): assert c==l[2]-l[1]+1,(l,c)
open('sam/v4.lst','w').write(''.join(f"file 'v4/{n}.mp4'\n" for n,_,_ in L))
kb=int((392*1048576*8/(N/24)-162000)/1000)-12; print(N,'frames',round(N/1440,2),'min, video',kb,'k')
P=sys.argv[1]; c=['ffmpeg','-v','error','-stats','-y','-f','concat','-safe','0','-i','sam/v4.lst']+(['-i','out/mix-akhir.wav'] if P=='2' else [])
c+=['-map','0:v','-vf','setpts=N/24/TB,hqdn3d=2:2:5:5','-fps_mode','cfr','-r','24','-c:v','libx264','-preset','medium','-tune','animation','-b:v',f'{kb}k','-maxrate','4500k','-bufsize','9000k','-level','5.0','-pix_fmt','yuv420p','-passlogfile','sam/v4p','-pass',P]
c+=(['-an','-f','null','-'] if P=='1' else ['-map','1:a','-af','volume=0.2dB,alimiter=limit=0.79:attack=2:release=60:level=0,aresample=48000','-c:a','aac','-b:a','160k','-movflags','+faststart',O])
sys.exit(subprocess.call(c))

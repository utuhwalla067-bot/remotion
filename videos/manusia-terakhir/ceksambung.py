"""Are the first and last frame of every new part at exactly the right place in the final film?  python ceksambung.py K  (K of 3)"""
import subprocess,sys,numpy as np
F='out/Manusia-Terakhir-FINAL-v3-1080p.mp4'; K=int(sys.argv[1]); W,H=320,180
def fr(p,f,n):
    t=max(0,(f-.5)/24); o=subprocess.run(['ffmpeg','-v','error','-threads','1','-ss',f'{t:.6f}','-i',p,'-frames:v',str(n),'-vf',f'scale={W}:{H}','-f','rawvideo','-pix_fmt','gray','-'],capture_output=True).stdout
    return np.frombuffer(o,'u1').reshape(-1,H,W).astype(float)
bad=0; L=[l.split() for l in open('ulang.txt')][K::3]
for n,a,b in L:
    a,b=int(a),int(b); p=f'sam/ulang/{n}.mp4'
    for f,g in ((a,0),(b,b-a)):
        x=fr(F,f,1)[0]; y=fr(p,g,1)[0]; d=np.abs(x-y).mean()
        if d>3: bad+=1; print('CHECK',n,f,round(d,1))
print(K,len(L),'parts, bad:',bad)

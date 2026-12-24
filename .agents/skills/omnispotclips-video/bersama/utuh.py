"""Does the score hold still? How much its level drops while the narrator talks compared with the pauses, and its fastest falls."""
import sys,json,numpy as np
z=np.load(sys.argv[1]); SR=16000; tl=json.load(open(sys.argv[2])); H=SR//10
f=lambda x:20*np.log10(np.sqrt((x[:len(x)//H*H]**2).reshape(-1,H).mean(1))+1e-6)
m,v=f(z['m']),f(z['v']); sm=np.convolve(m,np.ones(4)/4,'same'); t=v>-38; far=np.convolve(v>-45,np.ones(5),'same')==0
print('score while talking',round(np.median(m[t]),1),'in pauses',round(np.median(m[far]),1),'| falls over 6 dB within 0.5 s, per minute:',round(((sm[5:]-sm[:-5])<-6).sum()/10/(len(m)/600),2),'s | quiet (<-45 dB):',round((sm<-45).sum()/10,1),'s')

"""Is the composed score whole, and does it follow the story? Level of every scene, gaps, clicks, and the arc of the climax."""
import glob,json,numpy as np,sound
SR=48000; tl=json.load(open('src/timeline.json')); END=next(s['start'] for s in tl['scenes'] if s['name']=='penutup')+3; N=int((END+4)*SR); x=np.zeros(N,'f4')
for f in glob.glob('seg/cerita*.npy'): q=np.load(f,mmap_mode='r'); i=int(round(float(q[0,0])*SR)); y=q[1:].mean(1); m=min(len(y),N-i); x[i:i+m]+=y[:m]
x/=np.sqrt((x**2).mean()); h=SR//10; L=10*np.log10((x[:N//h*h]**2).reshape(-1,h).mean(1)+1e-9); s=np.convolve(L,np.ones(5)/5,'same')
E=END; e=int(E*10); print('quietest half second',round(s[5:e].min(),1),'dB at',round(s[5:e].argmin()/10+.5,1),'| under -18 dB:',round((s[5:e]<-18).sum()/10,1),'s'); print('largest sample step',round(float(np.abs(np.diff(x[:int(E*SR)])).max()),2),'at',round(float(np.abs(np.diff(x[:int(E*SR)])).argmax()/SR),1))
for i,c in enumerate(tl['scenes']):
    if c['start']<E-1: b=min(E,tl['scenes'][i+1]['start']); print(f"{c['name']}:{10*np.log10((x[int(c['start']*SR):int(b*SR)]**2).mean()):.1f}",end='  ')
print(); T=sound.CLIMAX; print('climax',[(round(a),round(float(10*np.log10((x[int(a*SR):int(b*SR)]**2).mean())),1)) for a,b in zip([T[0]-12]+T,T+[T[-1]+20])])

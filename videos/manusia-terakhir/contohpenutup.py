import sound,numpy as np,wave
from musikpenutup import compose,SR
C=sound.CLOSE; q=compose(C); q*=.115/np.sqrt((q**2).mean())
w=wave.open('seg/voice.wav'); w.setpos(int(C[0]*24000)); v=np.frombuffer(w.readframes(10**9),'<i2')/32768; v=np.interp(np.arange(len(q))/2,np.arange(len(v)),v); e=np.convolve(np.abs(v[::480]),np.ones(40)/40,'same'); du=np.interp(np.arange(len(q)),np.arange(len(e))*480,1-.45*np.clip(e/.05,0,1))
db=lambda x:round(20*np.log10(np.sqrt((x**2).mean())+1e-9),1)
print([(a,db(q[a*SR:(a+6)*SR])) for a in range(0,int(len(q)/SR)-3,6)])
m=v[:,None]*1.5+q*du[:,None]*1.15; m/=max(1,np.abs(m).max()/.95); o=wave.open('out/penutup.wav','wb'); o.setnchannels(2); o.setsampwidth(2); o.setframerate(SR); o.writeframes((m*32767).astype('<i2').tobytes()); o.close()
f=np.abs(np.fft.rfft(q[:,0][30*SR:40*SR])); fr=np.fft.rfftfreq(10*SR,1/SR); t=f.argsort()[-400:]; print('strongest Hz',sorted({int(round(12*np.log2(fr[i]/440)+69)) for i in t if fr[i]>60}))

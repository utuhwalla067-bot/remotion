"""Splice the new sentences (seg/baru1, baru2) into the old chapter recordings lama10/p*.wav -> seg/p*.wav + word times. Cuts always fall in the quietest moment between two words."""
import json,re,wave,numpy as np
SR=24000; norm=lambda x:re.sub(r'[^a-z0-9]','',x.lower())
def rd(p): w=wave.open(p); return np.frombuffer(w.readframes(w.getnframes()),'<i2')/32768
rms=lambda a:np.sqrt((a[np.abs(a)>.01]**2).mean())
def quiet(a,lo,hi): lo,hi=max(0,lo),max(hi,lo+.06); g=np.arange(lo,hi,.01); return float(g[int(np.argmin([np.abs(a[int(z*SR):int((z+.06)*SR)]).mean() for z in g]))])+.03
def find(W,ph,k=1):   # index of first and last word of a phrase
    s='';own=[]
    for i,w in enumerate(W): c=norm(w[0]); s+=c; own+=[i]*len(c)
    p=-1
    for _ in range(k): p=s.index(norm(ph),p+1)
    return own[p],own[p+len(norm(ph))-1]
B={n:(rd(f'seg/{n}.wav'),json.load(open(f'seg/{n}.json'))) for n in ('baru1','baru2')}
def cut(n,a,z):   # from the first word of a to the last word of z, with no silence around
    x,W=B[n]; i=find(W,a)[0]; j=find(W,z)[1]; lo=quiet(x,W[i-1][2]-.05,W[i][1]+.05) if i else 0; hi=quiet(x,W[j][2]-.05,W[j+1][1]+.02) if j+1<len(W) else len(x)/SR
    seg=x[int(lo*SR):int(hi*SR)]; e=np.convolve(np.abs(seg),np.ones(480)/480,'same')>.006; on=np.flatnonzero(e); a0=max(0,on[0]-int(.06*SR)); b0=min(len(seg),on[-1]+int(.14*SR)); print('  ',' '.join(w[0].strip() for w in W[i:j+1]),'|',round((b0-a0)/SR,2),'s')
    return seg[a0:b0],[(w,s-lo-a0/SR,e2-lo-a0/SR) for w,s,e2 in W[i:j+1]]
def edit(k,ops):   # op: (after phrase, occurrence, removed until phrase or None, new audio, pause before, pause after)
    x=rd(f'lama10/p{k}.wav'); W=json.load(open(f'lama10/p{k}.json')); r=rms(x); out=[];ow=[];at=0;T=0
    for aft,nth,rem,(new,nw),pa,pz in ops:
        j=find(W,aft,nth)[1]; A=quiet(x,W[j][2]-.05,W[j+1][1]); q=j
        if rem: q=find(W,rem)[1] if isinstance(rem,str) else rem(W,j)
        Bt=quiet(x,W[q][2]-.05,W[q+1][1]) if rem else A
        A2=A if rem is None else A
        old=x[int(at*SR):int(A2*SR)]; ow+=[(w,s-at+T,e-at+T) for w,s,e in W if at-.03<=s<A2-.03]; T+=len(old)/SR; out.append(old)
        z=np.zeros(int(pa*SR)); new=np.clip(new*r/rms(new),-1,1); out+=[z,new,np.zeros(int(pz*SR))]; T+=pa; ow+=[(w,s+T,e+T) for w,s,e in nw]; T+=len(new)/SR+pz; at=Bt
        print(k,aft,'->',round(A,2),round(Bt,2),'next',W[q+1][0])
    out.append(x[int(at*SR):]); ow+=[(w,s-at+T,e-at+T) for w,s,e in W if s>=at-.03]; y=np.concatenate(out)
    w=wave.open(f'seg/p{k}.wav','wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((y*32767).astype('<i2').tobytes()); w.close(); json.dump(ow,open(f'seg/p{k}.json','w')); print(k,round(len(x)/SR,1),'->',round(len(y)/SR,1))
if __name__=='__main__':
    c=cut
    edit(1,[('sempat menyentuhnya',1,None,c('baru2','semua biji lain','yang tersisa'),.25,.1),('terlembat menua',1,None,c('baru2','kapalnya kandas','bisa bertemu'),.35,.15),('sebuah kebetulan',1,None,c('baru2','kamu menatap langit','kita sendirian'),.5,.5)])
    edit(2,[('tidak ada siapa siapa',1,lambda W,j:find(W,'melintas di sini')[1],c('baru2','debu seperti itu','di sini'),.2,.15)])
    edit(5,[('membalas pesan kalian',1,None,c('baru1','hari itu','ikut masuk'),.6,.35),('supaya kamu tetap hangat',1,None,c('baru2','dan baterai','diisi lagi'),.45,.2)])
    edit(6,[('triliunan tahun',1,None,c('baru2','di seluruh semesta','hanya kamu'),.4,.2),('langit jingga',1,'tidak ada rumput',c('baru2','cahaya bintang','tidak ada rumput'),.35,.1),('ke 100 tidak ada apa apa',1,None,c('baru2','tanah itu','apapun'),.3,.2),('pohonnya berbunga',1,'manusia terakhir sudah tidak ada',c('baru2',B['baru2'][1][find(B['baru2'][1],'terakhir di semesta')[0]-1][0]+'terakhir di semesta','sudah tidak ada'),.9,.15)])

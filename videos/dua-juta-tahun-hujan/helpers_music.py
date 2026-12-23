hz=lambda m:440*2**((m-69)/12)
def env(n,a,r):
    e=np.ones(n); a=min(int(a*SR),n//2); r=min(int(r*SR),n//2)
    e[:a]=np.sin(np.linspace(0,np.pi/2,a))**2; e[n-r:]=np.cos(np.linspace(0,np.pi/2,r))**2
    return e
def add(buf,at,sig,pan=0.0):
    i=int(at*SR); n=min(len(sig),len(buf)-i)
    if n<=0: return
    buf[i:i+n,0]+=sig[:n]*(1-pan)*.5*1.4; buf[i:i+n,1]+=sig[:n]*(1+pan)*.5*1.4
def pad(f,n):
    t=np.arange(n)/SR; out=0
    for det,amp in ((-.18,1),(0,1),(.21,1)):
        ph=2*np.pi*(f+det)*t+rng.random()*6
        out=out+amp*(np.sin(ph)+.28*np.sin(2*ph)+.1*np.sin(3*ph))
    return out*(.8+.2*np.sin(2*np.pi*(.07+rng.random()*.08)*t+rng.random()*6))
def bell(f):
    t=np.arange(int(3.5*SR))/SR
    s=np.sin(2*np.pi*f*t)*np.exp(-t*1.5)+.35*np.sin(2*np.pi*f*2.0*t)*np.exp(-t*2.6)+.12*np.sin(2*np.pi*f*3.01*t)*np.exp(-t*4)
    return s*np.minimum(1,t/.008)
def thud(f):
    t=np.arange(int(.9*SR))/SR
    return np.sin(2*np.pi*(f*t+14*(1-np.exp(-t*18))/18*3))*np.exp(-t*6)*np.minimum(1,t/.004)
def wind(n):
    x=rng.standard_normal(n//64+2)
    x=np.convolve(x,np.ones(6)/6,'same')
    s=np.interp(np.arange(n),np.arange(len(x))*64,x)
    t=np.arange(n)/SR
    return s*(.55+.45*np.sin(2*np.pi*.045*t))
def drone(f,n):
    t=np.arange(n)/SR; out=0
    for k,a in ((1,1),(1.006,.9),(2.01,.45),(2.98,.22),(4.03,.12)):
        out=out+a*np.sin(2*np.pi*f*k*t+rng.random()*6)
    return np.tanh(out*(.8+.35*np.sin(2*np.pi*.11*t)))
def bowed(f):   # thin, trembling high string that slides out of tune
    n=int(rng.uniform(4,7)*SR); t=np.arange(n)/SR
    fr=f*(1+rng.choice([-1,1])*.035*(t/t[-1])**2)*(1+.006*np.sin(2*np.pi*5.5*t))
    ph=2*np.pi*np.cumsum(fr)/SR
    s=sum(np.sin(k*ph)/k for k in (1,2,3,4,5))
    return s*(.65+.35*np.sin(2*np.pi*rng.uniform(7,10)*t))*env(n,n/SR*.55,n/SR*.3)
def metal():
    n=int(4*SR); t=np.arange(n)/SR; base=rng.uniform(160,420)
    s=sum(np.sin(2*np.pi*base*r*t+4*np.sin(2*np.pi*base*.51*r*t)*np.exp(-t*2))*np.exp(-t*(.9+r*.3)) for r in (1,1.41,2.17,2.89))
    return s*np.minimum(1,t/.25)
def boom():
    n=int(4.5*SR); t=np.arange(n)/SR
    ph=2*np.pi*(34*t+30*(1-np.exp(-t*7))/7)
    return (np.sin(ph)+.3*np.sin(2.02*ph))*np.exp(-t*1.1)*np.minimum(1,t/.006)+rng.standard_normal(n)*np.exp(-t*30)*.35
def riser(d):
    n=int(d*SR); t=np.arange(n)/SR; x=(t/d)
    ph=2*np.pi*np.cumsum(90+520*x**2.5)/SR
    noise=np.convolve(rng.standard_normal(n),np.ones(8)/8,'same')
    return (np.sin(ph)+.5*np.sin(ph*1.06)+1.6*noise)*x**3*env(n,.1,.03)
def reverb(x):
    L=int(3.2*SR); t=np.arange(L)/SR; out=np.empty_like(x)
    N=1
    while N<len(x)+L: N*=2
    for c in range(2):
        ir=rng.standard_normal(L)*np.exp(-t*2.1); ir=np.convolve(ir,np.ones(10)/10,'same'); ir/=np.sqrt((ir**2).sum())
        out[:,c]=np.fft.irfft(np.fft.rfft(x[:,c],N)*np.fft.rfft(ir,N),N)[:len(x)]
    return .65*x+.55*out

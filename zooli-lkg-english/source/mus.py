import numpy as np,soundfile as sf,subprocess
r=32000; rng=np.random.default_rng(4); bpm=76; b=60/bpm; bars=16; N=int(bars*4*b*r); m=np.zeros((N,2),'float32')
f=lambda n:440*2**((n-69)/12)
def add(t,s,g,p):
    i=int(t*r)%N; k=(i+np.arange(len(s)))%N; m[k,0]+=s*g*(1-p); m[k,1]+=s*g*p
def pluck(n,d=2.2):
    t=np.arange(int(d*r))/r; h=f(n); return (np.sin(2*np.pi*h*t)*np.exp(-t*2.6)+.35*np.sin(2*np.pi*h*2.0*t)*np.exp(-t*5)+.18*np.sin(2*np.pi*h*5.4*t)*np.exp(-t*16))*np.minimum(1,t*400)
def pad(n,d):
    t=np.arange(int(d*r))/r; e=np.minimum(1,t/1.2)*np.minimum(1,(d-t)/1.2); return sum(np.sin(2*np.pi*f(n)*(1+x)*t) for x in(-.002,0,.002))/3*e
ch=[(48,[60,64,67]),(45,[60,64,69]),(41,[60,65,69]),(43,[59,62,67])]*4
mel=[[79,-1,76,-1,74,72,-1,-1],[76,-1,-1,72,69,-1,72,-1],[77,-1,76,-1,72,-1,69,-1],[74,-1,-1,-1,71,-1,74,-1],[79,-1,84,-1,83,79,-1,-1],[81,-1,-1,76,72,-1,76,-1],[77,-1,81,-1,79,-1,77,-1],[74,-1,79,-1,-1,-1,-1,-1]]*2
for i,(ba,c) in enumerate(ch):
    t0=i*4*b; add(t0,pluck(ba,3),.32,.5); add(t0+2*b,pluck(ba+7,3),.18,.5)
    for n in c: add(t0,pad(n-0,4*b+1.2),.055,.5)
    for j,n in enumerate([c[0],c[1],c[2],c[1]]*2): add(t0+j*b/2,pluck(n),.085,.3 if j%2 else .7)
    for j,n in enumerate(mel[i]):
        if n>0: add(t0+j*b/2+rng.uniform(0,.012),pluck(n),.2,.55)
w=np.copy(m)
for d,g in((.23,.25),(.41,.16),(.67,.09)): w+=np.roll(m[:,::-1],int(d*r),0)*g
sf.write('mus.wav',w/np.abs(w).max()*.7,r)
# ambience: brook + birds, loops
L=int(24*r); n=rng.normal(size=(L,2)); F=np.fft.rfft(n,axis=0); q=np.fft.rfftfreq(L,1/r)[:,None]
s=np.fft.irfft(F*np.exp(-((np.log(np.maximum(q,1)/650))**2)/1.1),L,axis=0); s/=np.abs(s).max(); tt=np.arange(L)/L; s*=(.3+.06*np.sin(2*np.pi*5*tt)+.04*np.sin(2*np.pi*13*tt))[:,None]
for _ in range(15):
    t=rng.uniform(0,22.5); p=rng.uniform(.15,.85); h=rng.uniform(2300,3900); g=rng.uniform(.03,.1)
    for k in range(rng.integers(2,6)):
        d=rng.uniform(.06,.14); x=np.arange(int(d*r))/r; fr=h*(1+rng.uniform(-.25,.35)*x/d+.03*np.sin(2*np.pi*28*x)); y=np.sin(2*np.pi*np.cumsum(fr)/r)*np.sin(np.pi*x/d)**2*g
        i=int((t+k*.16)*r); s[i:i+len(y),0]+=y*(1-p); s[i:i+len(y),1]+=y*p
sf.write('amb.wav',s*.7,r)
for a in('mus','amb'): subprocess.run(['ffmpeg','-v','error','-y','-i',a+'.wav','-b:a','96k',f'app/v/{a}.mp3'],check=True)

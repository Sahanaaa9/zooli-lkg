import json,sys,numpy as np,soundfile as sf
C=json.load(open('kchunks.json'))
def segs(a,sr,g=.16):
    n=int(sr*.01);e=np.sqrt(np.add.reduceat(a[:len(a)//n*n]**2,np.arange(0,len(a)//n*n,n))/n);v=e>max(.003,np.percentile(e,95)*.03);S=[];on=None;q=0
    for i,x in enumerate(v):
        if x:
            if on is None:on=i
            q=i
        elif on is not None and i-q>g*100:S.append([on/100,(q+1)/100]);on=None
    if on is not None:S.append([on/100,(q+1)/100])
    return [s for s in S if s[1]-s[0]>.04]
def units(t):  # rough syllable count: base letters, minus viramas
    b=sum('ಅ'<=c<='ಹ' for c in t)-sum(c=='್' for c in t);return b+.35*sum(c in 'ಾೀೂೇೋೈೌ' for c in t)
import re
def split(k):
    a,sr=sf.read(f'voice/{k}.wav',dtype='float32');L=[x[1] for x in C[k]];S=segs(a,sr);N,M=len(L),len(S);u=np.array([units(t)+.6 for t in L]);p=np.array([len(re.findall(r'[!?.,]+(?= )',t)) for t in L])
    sp=sum(t-s for s,t in S);r=sp/u.sum();gaps=[S[i+1][0]-S[i][1] for i in range(M-1)]
    best=np.full((N+1,M+1),1e9);bk=np.zeros((N+1,M+1),int);best[0,0]=0
    cs=np.concatenate([[0],np.cumsum([t-s for s,t in S])])
    for i in range(1,N+1):
        for j in range(i,M-(N-i)+1):
            for m in range(max(i-1,j-14),j):
                if best[i-1,m]>=1e9:continue
                d=cs[j]-cs[m];ex=u[i-1]*r;c=((d-ex)/(.22*ex+.18))**2+.25*max(0,abs((j-m-1)-p[i-1])-1)
                g=gaps[j-1] if j<M else 1;c+=6*max(0,.75-g)**1.3
                c+=sum(2.2*max(0,gaps[x]-.45) for x in range(m,j-1))
                if best[i-1,m]+c<best[i,j]:best[i,j]=best[i-1,m]+c;bk[i,j]=m
    j=M;R=[]
    for i in range(N,0,-1):m=bk[i,j];R.append((m,j));j=m
    R=R[::-1];out=[]
    for i,(m,j) in enumerate(R):
        s,t=S[m][0],S[j-1][1];g0=s-(S[m-1][1] if m else 0);g1=(S[j][0] if j<M else len(a)/sr)-t;x0,x1=max(0,s-min(.05,g0/2)),t+min(.12,g1/2);c=a[int(x0*sr):int(x1*sr)].copy();f=int(.008*sr);c[:f]*=np.linspace(0,1,f);c[-2*f:]*=np.linspace(1,0,2*f);out.append(c)
        ratio=(cs[j]-cs[m])/(u[i]*r)
        if ratio<.55 or ratio>1.7 or (m and gaps[m-1]<.35):print('  ?',k,i,L[i],round(cs[j]-cs[m],2),'x%.2f'%ratio,'gap',round(gaps[m-1],2) if m else '-')
    print(k,N,'lines',M,'pieces cost',round(best[N,M],1),'rate',round(r,3));return out,sr

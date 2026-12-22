"""One long recording per voice → one clip per line. Whisper finds each line, silence decides the cut."""
import json,sys,re,difflib,numpy as np,soundfile as sf,subprocess,os,glob
from faster_whisper import WhisperModel
m=WhisperModel(os.environ.get('W','small'),compute_type='int8',cpu_threads=2)
CH=json.load(open('v2/voice/chunks.json')); os.makedirs('v2/voice/c',exist_ok=True); rep=json.load(open('v2/voice/rep.json')) if os.path.exists('v2/voice/rep.json') else {}
num={'0':'zero'}
N=lambda q:re.sub('[^a-z]','',q.lower().replace('mister','mr'))
def segs(a,sr,gap):
    n=int(sr*.01); e=np.sqrt(np.add.reduceat(a[:len(a)//n*n]**2,np.arange(0,len(a)//n*n,n))/n); v=e>max(.004,np.percentile(e,95)*.035); S=[];on=None;q=0
    for i,x in enumerate(v):
        if x:
            if on is None: on=i
            q=i
        elif on is not None and i-q>gap/.01: S.append([on,q+1]);on=None
    if on is not None:S.append([on,q+1])
    return [(max(0,s*.01-.05),t*.01+.09) for s,t in S if t-s>5]
for k in sys.argv[1:]:
    a,sr=sf.read(f'v2/voice/{k}.wav',dtype='float32'); L=CH[k]; S=segs(a,sr,.28)
    H=[]
    import soxr
    a16=soxr.resample(a,sr,16000)
    # squeeze silences to .5 s so each 30 s window holds more speech, then one pass with word times
    G=[];P0=[];p=0
    for s,t in S:
        x=a16[int(s*16000):int(t*16000)]; P0.append((p,p+len(x)/16000)); G+=[x,np.zeros(9600,'float32')]; p+=len(x)/16000+.6
    W=[w for y in m.transcribe(np.concatenate(G),language='en',beam_size=1,condition_on_previous_text=False,word_timestamps=True)[0] for w in y.words]
    H=['' for _ in S]
    for w in W:
        c=(w.start+w.end)/2; q=min(range(len(S)),key=lambda z:max(P0[z][0]-c,c-P0[z][1],0)); H[q]+=N(w.word)
    # dynamic programme: each line takes 1..5 neighbouring pieces, junk may be skipped
    n,p=len(L),len(S); T=[N(l) for l in L]; INF=-1e9; D=np.full((n+1,p+1),INF);D[0,:]=[-.3*i for i in range(p+1)];B={}
    sim=lambda x,y:difflib.SequenceMatcher(None,x,y).ratio() if y else 0
    for i in range(1,n+1):
        for j in range(1,p+1):
            b=D[i,j-1]-.3; bk=('s',)
            for c in range(1,6):
                if j-c<0:break
                q=''.join(H[j-c:j]); d=S[j-1][1]-S[j-c][0]; exp=.35+len(T[i-1])*.075
                g=max([S[z][0]-S[z-1][1] for z in range(j-c+1,j)] or [0])
                sc=D[i-1,j-c]+sim(T[i-1],q)*1.5-.25*abs(np.log(d/exp))-(.5 if g>1.4 else 0)
                if sc>b:b=sc;bk=('m',c)
            D[i,j]=b;B[i,j]=bk
    i,j=n,p;out=[None]*n
    while i>0:
        if j==0: break
        bk=B[i,j]
        if bk[0]=='s': j-=1
        else: c=bk[1]; out[i-1]=(S[j-c][0],S[j-1][1],''.join(H[j-c:j])); j-=c;i-=1
    for l,o in zip(L,out):
        key=('o|' if k[0]=='o' else 't|')+l
        if not o: rep[key]=dict(r=0,k=k); print('MISS',k,l); continue
        s,t,h=o; r=sim(N(l),h); c=a[int(s*sr):int(t*sr)].copy(); f=int(.012*sr); c[:f]*=np.linspace(0,1,f); c[-f*3:]*=np.linspace(1,0,f*3)
        fn=re.sub('[^a-zA-Z0-9]+','_',key)[:90]; sf.write(f'v2/voice/c/{fn}.wav',c,sr); rep[key]=dict(r=round(r,2),f=fn,d=round(t-s,2),h=h,k=k)
        if r<.75: print(k,round(r,2),round(t-s,2),'|',l,'|',h,flush=True)
    json.dump(rep,open('v2/voice/rep.json','w'))
    print(k,'lines',n,'pieces',p,flush=True)

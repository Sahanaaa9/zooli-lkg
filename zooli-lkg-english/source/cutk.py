import json,re,numpy as np,soundfile as sf,sys,difflib,soxr
sys.argv=['x']; exec(open('cutv.py').read().split("for k in sys.argv[1:]")[0].replace("m=WhisperModel(os.environ.get('W','small'),compute_type='int8',cpu_threads=2)",''))
for k in ('k_0','k_1'):
    a,sr=sf.read(f'v2/voice/{k}.wav',dtype='float32'); L=CH[k]; S=segs(a,sr,.22); a16=soxr.resample(a,sr,16000)
    # the n-1 widest silences are the line breaks; score by length and by what whisper hears
    H=[]
    H=['']*len(S)
    T=[re.sub('[^\u0c80-\u0cff]','',l) for l in L]; tot=sum(t-s for s,t in S); rate=tot/sum(map(len,T)); n,p=len(L),len(S); D=np.full((n+1,p+1),-1e9);D[0,0]=0;B={}
    for i in range(1,n+1):
        for j in range(1,p+1):
            for c in range(1,6):
                if j-c<0 or D[i-1,j-c]<-1e8: continue
                d=sum(S[z][1]-S[z][0] for z in range(j-c,j)); g=max([S[z][0]-S[z-1][1] for z in range(j-c+1,j)] or [0]); br=S[j-c][0]-S[j-c-1][1] if j-c else 2
                sc=D[i-1,j-c]-1.2*abs(np.log(d/(rate*len(T[i-1])+.15)))-.8*g+.5*min(br,1.5)+1.5*difflib.SequenceMatcher(None,T[i-1],''.join(H[j-c:j])).ratio()
                if sc>D[i,j]:D[i,j]=sc;B[i,j]=c
    j=p;out=[]
    for i in range(n,0,-1): c=B[i,j];out.insert(0,(S[j-c][0],S[j-1][1],''.join(H[j-c:j])));j-=c
    rep=json.load(open('v2/voice/rep.json'))
    for q,(l,(s,t,h)) in enumerate(zip(L,out)):
        c=a[int(s*sr):int(t*sr)]; fn=f'{k}_{q}'; sf.write(f'v2/voice/c/{fn}.wav',c,sr); rep['k|'+l]=dict(r=round(difflib.SequenceMatcher(None,T[q],h).ratio(),2),f=fn,d=round(t-s,2)); print('  gap before',round(s-(out[q-1][1] if q else 0),2),k,q,rep['k|'+l]['r'],round(t-s,2),l,'|')
    json.dump(rep,open('v2/voice/rep.json','w'))

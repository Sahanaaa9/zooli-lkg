# many lines at once: every step reads the model once for all of them
import ctypes,llama_cpp as C,numpy as np,time,torch
from sv import L,D,prompt,B
class R:
    def __init__(s,n=8,ctx=6144):
        s.n=n;p=C.llama_context_default_params();p.n_ctx=ctx;p.n_batch=1024;p.n_ubatch=512;p.n_seq_max=n;p.n_threads=2;p.n_threads_batch=2
        try:p.kv_unified=True
        except Exception:pass
        s.c=C.llama_init_from_model(L._model.model,p);assert s.c;s.V=L.n_vocab();s.b=C.llama_batch_init(1024,0,1);s.mem=C.llama_get_memory(s.c)
    def dec(s,items):  # (tok,pos,seq,want)
        b=s.b;b.n_tokens=len(items)
        for i,(t,p,q,w) in enumerate(items):b.token[i]=t;b.pos[i]=p;b.n_seq_id[i]=1;b.seq_id[i][0]=q;b.logits[i]=1 if w else 0
        r=C.llama_decode(s.c,b);assert r==0,r
    def run(s,jobs,temp=.75,on=None,mx=900):
        """jobs: list of (key,text with speaker and tag,seed)"""
        Q=list(jobs);A={};free=list(range(s.n));out={}
        while Q or A:
            while Q and free:
                q=free.pop();k,t,sd=Q.pop(0);P=prompt(t);C.llama_memory_seq_rm(s.mem,q,-1,-1);s.dec([(x,i,q,i==len(P)-1) for i,x in enumerate(P)])
                a=dict(k=k,pos=len(P),c=[],rng=np.random.default_rng(sd));A[q]=a;lg=np.ctypeslib.as_array(C.llama_get_logits_ith(s.c,len(P)-1),(s.V,));s.pick(a,lg,temp)
            it=list(A.items());s.dec([(a['t'],a['pos'],q,1) for q,a in it])
            for i,(q,a) in enumerate(it):
                a['pos']+=1;lg=np.ctypeslib.as_array(C.llama_get_logits_ith(s.c,i),(s.V,));s.pick(a,lg,temp)
                if a['t']==128258 or len(a['c'])>=mx:
                    w=s.wav(a['c']);out[a['k']]=w;on and on(a['k'],w);del A[q];free.append(q)
        return out
    def pick(s,a,lg,temp):
        n=len(a['c'])%7;lo=B+n*4096;x=lg[lo:lo+4096].astype('float64').copy();r=[z-lo for z in a.get('h',[]) if lo<=z<lo+4096]
        for z in set(r):x[z]=x[z]/1.1 if x[z]>0 else x[z]*1.1
        e=lg[128258] if n==0 and a['c'] else -1e9;x=np.append(x,e)/temp;ix=np.argpartition(x,-40)[-40:];ix=ix[np.argsort(-x[ix])];p=np.exp(x[ix]-x[ix[0]]);p/=p.sum();cp=np.cumsum(p);m=int((cp<.9).sum())+1;p=p[:m]/p[:m].sum();z=ix[a['rng'].choice(m,p=p)]
        if z==4096:a['t']=128258
        else:a['t']=int(lo+z);a['c'].append(int(z));a.setdefault('h',[]).append(a['t']);a['h']=a['h'][-64:]
    def wav(s,c):
        c=c[:len(c)//7*7]
        if not c:return np.zeros(100,'float32')
        f=torch.tensor(c).view(-1,7);x=[f[:,0][None],f[:,[1,4]].reshape(1,-1),f[:,[2,3,5,6]].reshape(1,-1)]
        with torch.inference_mode():return D.decode(x)[0,0].numpy()
if __name__=='__main__':
    import soundfile as sf
    T=['ನಮಸ್ಕಾರ ಪುಟ್ಟ ಗೆಳೆಯ!','ನಾನು ಕೇಸರಿ, ನಿನ್ನ ಸಿಂಹ ಗೆಳೆಯ!','ವಾಹ್! ಸೂಪರ್!','ನಾಯಿಮರಿ ಹೇಗೆ ಕೂಗುತ್ತದೆ? ಹೇಳು!','ಗರಗಸ!','ಈಗ ನೀನು ಹೇಳು!','ಹುರ್ರೇ! ನಕ್ಷತ್ರ ಸಿಕ್ಕಿತು!','ರ!']
    r=R(8);t=time.time();o=r.run([(i,f'Kannada (Male): {x} <happy>',7) for i,x in enumerate(T)]);d=time.time()-t;S=sum(len(w) for w in o.values())/24000
    print('| audio',round(S,1),'s in',round(d,1),'→ x',round(d/S,1),[round(len(o[i])/24000,1) for i in range(len(T))],flush=True)
    for i in o:sf.write(f'b{i}.wav',o[i],24000)

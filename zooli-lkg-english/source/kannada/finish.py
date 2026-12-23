# joins the recorded parts, gives them Kesari's 4A voice and writes ../kesari/<line id>.wav
import sys,os,json,numpy as np,soundfile as sf,concurrent.futures as cf
from fullx import A,parts,key,letters,J
from mk4 import lion
OUT='/home/claude/w/kesari/';TT='/home/claude/w/tts_kn/out/';os.makedirs(OUT+'p',exist_ok=True)
pick=json.load(open('pick.json')) if os.path.exists('pick.json') else {}
ids={t:i for i,t in A}
def trim(w,sr=24000):
    e=np.sqrt(np.convolve(w**2,np.ones(480)/480,'same'));k=np.where(e>.012*max(1e-6,e.max())*4)[0]
    return w[max(0,k[0]-600):k[-1]+2400] if len(k) else w
def raw(p):
    q=p.strip();f=f'o/{key(q)}_{pick.get(q,1)}.wav'
    if pick.get(q)!='old' and os.path.exists(f):return sf.read(f,dtype='float32')
    return None,None
def one(p):
    q=p.strip();o=OUT+'p/'+key(q)+'.wav'
    if os.path.exists(o):return q,'have'
    w,sr=raw(q);old=w is None
    if old and pick.get(q)!='old' and not(set(q)&set(' ')==set() and q in letters):return q,'WAIT'
    if old:
        i=ids.get(p) or ids.get(q)
        if not i:return q,'MISSING'
        w,sr=sf.read(TT+i+'.wav',dtype='float32')
        if sr!=24000:
            import torch;w=torch.nn.functional.interpolate(torch.tensor(w)[None,None],scale_factor=24000/sr,mode='linear')[0,0].numpy()
    w=trim(w);y=lion(w,.86,.94,1.25 if old else 1.45,1.02,center=148);y=trim(y);r=np.sqrt(np.mean(y[abs(y)>.02]**2));y=np.clip(y*(.13/r),-.97,.97).astype('float32');n=240;y[:n]*=np.linspace(0,1,n);y[-1200:]*=np.linspace(1,0,1200);sf.write(o,y,24000);return q,'old' if old else 'new'
if __name__=='__main__':
    P=list(dict.fromkeys(p for _,t in A for p in parts(t)))
    with cf.ProcessPoolExecutor(2) as ex:R=list(ex.map(one,P,chunksize=8))
    from collections import Counter;print(Counter(s for _,s in R));print([q for q,s in R if s in('MISSING',)][:20]);print('old voice:',[q for q,s in R if s=='old'][:80])
    import shutil;bad={q for q,s in R if s in('MISSING','WAIT')};n=0
    for i,t in A:
        if any(p.strip() in bad for p in parts(t)):shutil.copy(TT+i+'.wav',OUT+i+'.wav');n+=1;continue
        L=[sf.read(OUT+'p/'+key(p.strip())+'.wav',dtype='float32')[0] for p in parts(t)];S=[]
        for k,x in enumerate(L):
            if k:S.append(np.zeros(int(24000*(.10 if len(L)==2 and any(t.endswith(e) for e in __import__("fullx").TAILS) else .22)),'float32'))
            S.append(x)
        sf.write(OUT+i+'.wav',np.concatenate(S),24000)
    print('lines',len(A),'still in the old voice',n)

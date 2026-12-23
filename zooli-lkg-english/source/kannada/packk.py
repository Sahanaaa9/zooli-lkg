import json,re,base64,subprocess,os,soundfile as sf,concurrent.futures as cf
import re
C=json.load(open("kchunks.json"))
os.makedirs('c',exist_ok=True);d=json.load(open('kannada.json'));T=d['txt'];W={}
for k in C:
    for id_,t in C[k]:W[t]=f'/home/claude/w/kesari/{id_}.wav'
def mp3(f):
    r=subprocess.run(['ffmpeg','-v','info','-i',f,'-af','apad=whole_dur=1,volumedetect','-f','null','-'],capture_output=True,text=True).stderr
    g=min(-19-float(re.search(r'mean_volume: (-?[\d.]+)',r)[1]),2-float(re.search(r'max_volume: (-?[\d.]+)',r)[1]));o=f[:-3]+'mp3'
    subprocess.run(['ffmpeg','-v','error','-y','-i',f,'-af',f'highpass=f=70,equalizer=f=230:t=q:w=0.8:g=3,equalizer=f=2600:t=q:w=1.2:g=1.5,equalizer=f=5500:t=q:w=1:g=-2,volume={g}dB,alimiter=limit=0.89:level=0','-ar','24000','-ac','1','-b:a','48k',o],check=True);return base64.b64encode(open(o,'rb').read()).decode()
U={}
for i,w in enumerate(d['worlds']):
    for x in set(re.findall(r'"(?:q[0-9a-f]{7})"',json.dumps(w['levels']))):U.setdefault(x[1:-1],set()).add(i+1)
    for l in w['levels']:U.setdefault(f'J_{l["n"]}',set()).add(i+1)
let={v['a'] for v in d['letters'].values()};P={'kcore':{}};F=sorted(set(W.values()))
with cf.ThreadPoolExecutor(2) as ex:M=dict(zip(F,ex.map(mp3,F)))
for id_,v in T.items():
    if 'kn' not in v:continue
    u=U.get(id_,set());p='kcore' if id_ in let or id_[0] in 'KW' or len(u)!=1 or id_ in d['kw'].values() else f'kw{next(iter(u))}';P.setdefault(p,{})[id_+'.kn']=M[W[v['kn'].strip()]]
for p,v in P.items():json.dump(v,open(f'../app/a/{p}.json','w'));print(p,len(v),os.path.getsize(f'../app/a/{p}.json')//1024,'KB')

import json,subprocess,os,re
from concurrent.futures import ThreadPoolExecutor
L=json.load(open('v2/lines.json'));R=json.load(open('v2/voice/rep.json'));os.makedirs('v2/a_new',exist_ok=True);J=[];miss=[]
for i,x in L.items():
    for l in ('en','kn'):
        if l not in x: continue
        q=R.get(('k|' if l=='kn' else 'o|' if x['v']=='ollie' else 't|')+x[l])
        if not q or not q.get('f'): miss.append((i,l,x[l])); continue
        J.append((q['f'],f'{i}.{l}',x['v'],q['d']))
def go(j):
    f,o,v,d=j
    # one fixed level per clip: loudness match, short clips by peak-safe gain
    r=subprocess.run(['ffmpeg','-v','info','-i',f'v2/voice/c/{f}.wav','-af','apad=whole_dur=3,volumedetect' if d<0.4 else 'volumedetect','-f','null','-'],capture_output=True,text=True).stderr
    mean=float(re.search(r'mean_volume: (-?[\d.]+)',r)[1]);pk=float(re.search(r'max_volume: (-?[\d.]+)',r)[1]);g=min(-19-mean,-1-pk+3)
    subprocess.run(['ffmpeg','-v','error','-y','-i',f'v2/voice/c/{f}.wav','-af',f'volume={g}dB,alimiter=limit=0.89:level=0','-ar','24000','-ac','1','-b:a','56k',f'v2/a_new/{o}.mp3'],check=True)
with ThreadPoolExecutor(2) as p: list(p.map(go,J))
print(len(J),'made; missing',miss)

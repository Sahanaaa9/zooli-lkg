# check.py seed : recogniser + length test for every take; writes chk_<seed>.json {text:[score,sec/char,heard]}
import sys,os,json,re,difflib,soundfile as sf,numpy as np
src=open('t1.py').read().split("if __name__")[0].replace('from sv import *','import torch,numpy as np,time\ntorch.set_num_threads(2)');exec(src)
from fullx import J,key
sd=sys.argv[1];fn=f'chk_{sd}.json';R=json.load(open(fn)) if os.path.exists(fn) else {}
def sk(s):
    s=''.join(chr(ord(c)-0x380) if 0xC80<=ord(c)<0xD00 else c for c in s);s=re.sub(r'[^\u0915-\u0939\u0905-\u0914]','',s)
    for a,b in(('ळ','ल'),('ण','न'),('श','स'),('ष','स'),('ख','क'),('घ','ग'),('छ','च'),('झ','ज'),('ठ','ट'),('ढ','ड'),('थ','त'),('ध','द'),('फ','प'),('भ','ब'),('ऐ','ए'),('आ','अ'),('ई','इ'),('ऊ','उ')):s=s.replace(a,b)
    return s
for t in J:
    f=f'o/{key(t)}_{sd}.wav'
    if t in R or not os.path.exists(f):continue
    if len(R)%8==0:json.dump(R,open(fn,'w'),ensure_ascii=False,indent=0)
    try:w,_=sf.read(f,dtype='float32')
    except Exception:continue
    h=hi(w);h=h if isinstance(h,str) else str(h);R[t]=[round(difflib.SequenceMatcher(None,sk(t),sk(h)).ratio(),2),round(len(w)/24000/max(1,len(t)),3),h]
json.dump(R,open(fn,'w'),ensure_ascii=False,indent=0)
for t,(a,b,h) in sorted(R.items(),key=lambda x:x[1][0])[:14]:print(a,b,t[:50],'|',h[:60])
print(len(R),'median',np.median([v[0] for v in R.values()]),np.median([v[1] for v in R.values()]))

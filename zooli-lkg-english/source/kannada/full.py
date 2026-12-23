import json,re,os,sys,soundfile as sf,numpy as np
from bat import R
C=json.load(open('/home/claude/w/v2/kn/kchunks.json'));A=[x for k in C for x in C[k]];os.makedirs('o',exist_ok=True)
U=lambda t:sum('ಅ'<=c<='ಹ' for c in t)-t.count('್')
TAILS=['ಎಲ್ಲಿದೆ? ಓದಿ ಮುಟ್ಟು!','ಎಲ್ಲಿದೆ? ಮುಟ್ಟು!','ಎಲ್ಲಿದೆ? ತೋರಿಸು!','ಹುಡುಕು! ವೃತ್ತ ಹಾಕು!']
def parts(t):
    """what has to be recorded for one line: whole sentences; a letter or word asked for in a pattern is joined to one shared ending"""
    for e in TAILS:
        if t.endswith(' '+e):
            h=t[:-len(e)-1]
            if ' ' not in h:return [h,e]
    if U(t)<=1:return [t]
    if len(t)>62:
        o=[];
        for s in re.findall(r'[^!?.]+[!?.]+',t):
            s=s.strip()
            if o and len(o[-1])+len(s)<52:o[-1]+=' '+s
            else:o.append(s)
        return o or [t]
    return [t]
letters=set();J=[]
for _,t in A:
    for p in parts(t):
        q=p.strip()
        if U(q)<=1 and len(q.strip('!.?'))<=3:letters.add(q);continue
        if q not in J:J.append(q)
key=lambda s:__import__('hashlib').md5(s.encode()).hexdigest()[:10]
if __name__=='__main__':
    sd=int(sys.argv[1]);only=set(json.load(open(sys.argv[2]))) if len(sys.argv)>2 else None
    PR=json.load(open('order.json'));J.sort(key=lambda t:(PR.get(t,99),-len(t)));T=[t for t in J if (only is None or t in only) and not os.path.exists(f'o/{key(t)}_{sd}.wav')];print('to do',len(T),'letters',len(letters),'chars',sum(map(len,T)),flush=True)
    n=[0]
    def on(t,w):n[0]+=1;sf.write(f'o/{key(t)}_{sd}.wav',w,24000);(n[0]%20==0) and print(n[0],flush=True)
    R(12,10240).run([(t,f'Kannada (Male): {t if t[-1] in "!?." else t+"!"} <happy>',sd*1000+i) for i,t in enumerate(T)],on=on,mx=1100);print('DONE',flush=True)

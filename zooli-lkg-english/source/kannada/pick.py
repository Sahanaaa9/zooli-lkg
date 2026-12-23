import json,sys,os
R1=json.load(open('chk_1.json'));R2=json.load(open('chk_2.json')) if os.path.exists('chk_2.json') else {};P={};redo=[]
def ok(t,r):
    a,b,h=r;w=' ' not in t.strip()
    if w:return a>=.74 and .1<=b*len(t)<=2.2 and len(t)>1
    return a>=.4 and .05<=b<=.24
GOOD=['ವೃತ್ತ','ಚೌಕ','ಗಿಳಿ','ಬಕೆಟ್','ಟಿವಿ','ಹೊಳೆಯುವ ಪಾಠ ಮುಟ್ಟು! ಹೋಗೋಣ!']
from fullx import key
for t in R1:
    if ok(t,R1[t]) or t in GOOD:continue
    if t in R2 and ok(t,R2[t]):P[t]=2;continue
    redo.append(t);P[t]='old'
json.dump(P,open('pick.json','w'),ensure_ascii=False);json.dump([t for t in redo if t not in R2],open('redo.json','w'),ensure_ascii=False);print(len(R1),'bad',len(redo),redo[:80])

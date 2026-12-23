import json,re
d=json.load(open('kannada.json'));t=d['txt']
seen={};L=[]
for k,v in t.items():
    if 'kn' not in v: continue
    s=v['kn'].strip()
    if s in seen: continue
    seen[s]=k;L.append((k,s))
# single letters/words vs sentences
n=lambda s:len(s)
A=[x for x in L if n(x[1])<=9]; B=[x for x in L if n(x[1])>9]
print(len(L),len(A),len(B),sum(n(x[1]) for x in A),sum(n(x[1]) for x in B))
C={}
def ch(P,name,maxc,maxn):
    cur=[];i=0
    for x in P:
        if cur and (sum(n(y[1]) for y in cur)+n(x[1])>maxc or len(cur)>=maxn): C[f'{name}{i}']=cur;cur=[];i+=1
        cur.append(x)
    C[f'{name}{i}']=cur
ch(A,'kwd',420,48);ch(B,'kst',900,36)
json.dump(C,open('kchunks.json','w'),ensure_ascii=False)
json.dump(seen,open('seen.json','w'),ensure_ascii=False)
for k,v in C.items():print(k,len(v),sum(n(x[1]) for x in v),v[0][1],'|',v[-1][1])

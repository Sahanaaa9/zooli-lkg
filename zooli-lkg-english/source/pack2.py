import json,base64,re,os,sys
src=sys.argv[1:]  # folders, first one wins
Z=json.load(open('v2/app/zooli.json')); L=json.load(open('v2/lines.json')); os.makedirs('v2/app/a',exist_ok=True)
ids=lambda o:{x for x in re.findall(r'"(x[0-9a-f]{8})"',json.dumps(o))}
T={i:x['en'].strip('.!') for i,x in L.items() if 'en' in x}
P={'core':ids(Z['letters'])|ids(Z['girl'])|ids(Z['boy'])|{k for k in L if not re.fullmatch('x[0-9a-f]{8}',k)}}
for i,w in enumerate(Z['worlds']): P[f'w{i+1}']=ids(w)-P['core']
miss=[];tot=0
for n,s in P.items():
    d={}
    for k in sorted(s):
        for l in ('en','kn'):
            if l in L[k]:
                f=next((f'{r}/{k}.{l}.mp3' for r in src if os.path.exists(f'{r}/{k}.{l}.mp3')),None)
                if f: d[f'{k}.{l}']=base64.b64encode(open(f,'rb').read()).decode()
                else: miss.append((k,l,L[k].get(l)))
    tot+=len(d); json.dump(d,open(f'v2/app/a/{n}.json','w'))
print(tot,'clips; missing',len(miss),miss[:12])

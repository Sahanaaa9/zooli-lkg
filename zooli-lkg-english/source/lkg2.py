"""Version 2 content: same 56 levels, same order. Adds painted story pages, picture scenes, drag-and-drop and speaking practice."""
import json,re,hashlib,sys
sys.path.insert(0,'/home/claude/w')
import lkg as K
W=K.W; VO={}
def v(t,who):
    i='x'+hashlib.md5((who+'2'+t).encode()).hexdigest()[:8]; VO[i]=dict(v=who,en=t); return i
def T(t,who='ollie'): return dict(t=t,a=v(t,who))
L={l['title']:l for w in W for l in w['levels']}
# words changed so that voice and picture say the same thing
SUB={'Oli says':'Ollie says','May I have a cookie, please?':'May I have a laddu, please?','You want a cookie. Say please! Tap the cookie.':'You want a laddu. Say please! Tap the laddu.',
 "What goes on our head?":"What goes on our head?","Look! This is your name.":"Look! This is your name."}
old={i:x for i,x in K.VO.items()}
def recast(o):
    if isinstance(o,dict):
        if 'a' in o and o['a'] in old:
            x=old[o['a']]; t=SUB.get(x['en'].rstrip('.') if x['en'].rstrip('.') in SUB else x['en'],x['en']); 
            if 't' in o: o['t']=SUB.get(o['t'],o['t']); 
            o['a']=v(t,{'rudo':'ollie','nar':'tara','oli':'ollie'}[x['v']])
        for x in o.values(): recast(x)
    elif isinstance(o,list): [recast(x) for x in o]
LV=K.LV; G,B=K.G1,K.B1
for o in (W,LV,G,B): recast(o)
for l in L.values():
    if l['title']=='Oli says': l['title']='Ollie says'; l['a']=v('Ollie says.','ollie')
L={l['title']:l for w in W for l in w['levels']}
A=lambda c:LV[c]
def drag(say,items,targets,**k): return dict(k='drag',**T(say),items=[dict(p=p,to=t) for p,t in items],targets=[dict(p=p) for p in targets],**k)
def mic(*ws): return dict(k='mic',**T('Now you say it! Tap the microphone and speak.'),words=[dict(t=t,a=a,p=p) for t,a,p in ws])
def after(title,kind,step,nth=-1):
    s=L[title]['steps']; ix=[i for i,x in enumerate(s) if x['k']==kind][nth]; s.insert(ix+1,step)
# ── story pages ──
def im(title,names,vid={}):
    ps=[x for x in L[title]['steps'] if x['k']=='watch'][0]['pages']; assert len(ps)==len(names),(title,len(ps))
    for i,(p,n) in enumerate(zip(ps,names)):
        p['im']=n; p.pop('items'); p.pop('bg'); 
        if i in vid: p['v']=vid[i]
R=lambda n,*k:[f'{n}{i}' for i in k]
im('Hello, Zooli!',R('greet',1,2,3,4),{0:'greet'}); im('Clap, clap, clap',R('clap',1,2,3),{0:'clap'}); im("Rani's first day",R('rani',1,2,3,4,5),{4:'rani'})
im('My day',R('day',*range(1,7))); im('Run and play',R('run',1,2,3,4),{0:'run'}); im('Rahim likes to read',R('rahim',*range(1,7)))
im("It's raining",R('rain',1,2,3,4),{1:'rain'}); im('The bee and the elephant',R('bee',*range(1,7)),{4:'bee'}); im('My free time',R('free',1,2,3,4))
im('Magic words',R('magic',1,2,3)); im('Chhuk-chhuk train',R('train',1,2,3,4,6),{4:'train'}); im('Our holidays',R('hol',*range(1,8))); im('Latha can dance',R('latha',*range(1,7)),{4:'latha'})
for p,n in zip(L['Name the pictures']['steps'][0]['pages'],'fan cricket car ant tap pan'.split()): p.pop('items',0);p.pop('bg',0);p['sp']=n
# ── picture scenes: boxes are left, top, right, bottom in % ──
def sc(title,img,boxes):
    s=[x for x in L[title]['steps'] if x['k']=='scene'][0]; s.pop('items');s.pop('bg');s['img']=img; asks=s['asks']; assert len(asks)==len(boxes)
    for a,b in zip(asks,boxes): a.pop('i');a['box']=b
sc('Family time','family',[[30,41,45,84],[5,36,26,91],[55,35,70,76],[74,34,95,86]])
sc('What are they doing?','living',[[62,31,81,82],[80,61,99,91],[34,44,53,92],[8,20,34,87]])
sc('At the fair','fair',[[26,23,40,48],[4,0,31,50],[51,32,78,70],[0,68,38,100],[71,58,100,92]])
def sp(title,a,b,hs): s=L[title]['steps'][0]; s.pop('base');s.pop('ch');s.pop('bg');s.update(imgs=[a,b],spots=hs)
sp('Tiger twins','tiger','tiger2',[[24,22],[12,79],[87,76]]); sp('Bicycle twins','bike','bike2',[[20,14],[36.5,29],[11,80]])
# ── drag and drop ──
after('Sleeping lines','trace',drag('Feed the animals! Drag the food to each friend.',[('carrot','rabbit'),('banana','monkey'),('bone','dog'),('bamboo','panda')],['rabbit','monkey','dog','panda']))
after('Standing lines','trace',drag('Put each pencil in the cup of the same colour.',[(f'pencil_{c}',f'cup_{c}') for c in 'rbyg'],[f'cup_{c}' for c in 'rbyg']))
after('The bee and the elephant','pick',drag('Take each friend home. Drag them to their house.',[('bee','hive'),('bird','nest'),('dog','house')],['hive','nest','house']))
after('Chhuk-chhuk train','pick',drag('Join the train! Drag the engine and the carriages.',[('engine','engine'),('carriage','carriage'),('carriage','carriage')],['engine','carriage','carriage'],ghost=1))
for t in ('Letter twins','Carrot letters'):
    s=L[t]['steps'][0]; ps=s['pairs']; L[t]['steps'][0]=drag('Find the twins! Drag each letter to its twin.' if t[0]=='L' else 'Match the same letters! Drag each letter to its twin.',[('#'+c,'#'+c) for c in ps],['#'+c for c in ps],speak=1)
# ── speaking practice ──
N=lambda t:(v(t,'tara'))
after('Hello, Zooli!','pick',mic(('Good morning!',N('Good morning!'),'st:greet1'),('Good night!',N('Good night!'),'st:greet2'),('Hello!',N('Hello!'),'st:greet3'),('Goodbye!',N('Goodbye!'),'st:greet4')))
after('Name the pictures','pick',mic(*[(w,N(w+'.'),p) for w,p in (('Fan','fan'),('Bat','cricket'),('Car','car'),('Ant','ant'),('Tap','tap'),('Pan','pan'))]))
after('Magic words','pick',mic(('Please',T('Please.')['a'],'st:magic1'),('Thank you',T('Thank you.')['a'],'st:magic2'),('Sorry',T('Sorry.')['a'],'st:magic3')))
for l in L.values():
    if l['title'].startswith('Letter') and any(s.get('L') for s in l['steps']):
        l['steps'].append(mic(*[(s['L'],A(s['L'])['a'],'#'+s['L']) for s in l['steps'] if s.get('L')]))
C=K.OL
OL={k:C[k] for k in ('yay1','yay2','yay3','try','path','locked','gift','name','nice') if k in C}
def ol(k,en,kn,who='ollie'): OL[k]=dict(v=who,en=en,kn=kn)
ol('yes1','Very good!','ತುಂಬಾ ಚೆನ್ನಾಗಿದೆ!');ol('yes2','That is right!','ಸರಿಯಾಗಿದೆ!');ol('yes3','Excellent!','ಅದ್ಭುತ!');ol('yes4','Yes! Well done.','ಹೌದು! ಶಾಬಾಶ್.')
ol('heard','Lovely! Now listen to your voice.','ಸುಂದರ! ಈಗ ನಿನ್ನ ಧ್ವನಿ ಕೇಳು.');ol('nohear','I could not hear you. Say it a little louder.','ನನಗೆ ಕೇಳಿಸಲಿಲ್ಲ. ಸ್ವಲ್ಪ ಜೋರಾಗಿ ಹೇಳು.')
ol('sayit','Say it aloud, then tap the tick.','ಜೋರಾಗಿ ಹೇಳು, ನಂತರ ಟಿಕ್ ಮುಟ್ಟು.')
for k,x in C.items():
    if k.startswith('h_'): OL[k]=x
OL['h_drag']=dict(v='panchi',kn='ಸರಿಯಾದ ಜಾಗಕ್ಕೆ ಎಳೆದು ಇಡು.');OL['h_mic']=dict(v='panchi',kn='ಈಗ ನೀನು ಹೇಳು. ಮೈಕ್ ಮುಟ್ಟಿ ಮಾತನಾಡು.')
for x in OL.values():
    if x['v']=='oli': x['v']='ollie'
if __name__=='__main__':
    n=0
    for w in W:
        w.pop('theme',0)
        for l in w['levels']: n+=1; assert l['n']==n
    IC={1:'st:greet3',2:'girl',3:'clap',4:'st:rani5',5:'a_dance',6:'elephant',7:'pencil_r',8:'st:day1',9:'grandma',10:'carrot',11:'pencil_b',12:'st:run2',13:'cup_g',14:'wheel',15:'bulb',16:'st:rahim6',17:'pencil_y',18:'sc:tiger',19:'house',20:'dog',21:'#T',22:'#I',23:'st:rain1',24:'#H',25:'#F',26:'st:bee1',27:'slide',28:'football',29:'pencil_g',30:'#A',31:'#V',32:'#W',33:'st:magic2',34:'#M',35:'#K',36:'#Z'}
    for w in W:
        for l in w['levels']:
            s0=l['steps'][0]; q=IC.get(l['n'])
            if not q or l['n']>17:
                q=next((x['L'] for x in l['steps'] if x.get('L')),None); q='#'+q if q else None
                if s0['k']=='watch': q='st:'+s0['pages'][0]['im'] if 'im' in s0['pages'][0] else 'fan'
                q=q or {'Tiger twins':'sc:tiger','Bicycle twins':'sc:bike','The four-line house':'house','What are they doing?':'dog','Letter twins':'#L','Find my letter':'#E','Slanting lines':'slide','Slants on four lines':'pencil_g','Colour the letters':'#W','Stripy letters':'#K','Curvy lines':'moon','Days of the week':'sun','Carrot letters':'carrot','Hunt the Q':'#Q','Months of the year':'moon','Trace A to Z':'pencil_b','Missing letters':'kite','ABC song':'#A','All about me':'st:clap4','I can write A to Z':'star'}[l['title']]
            l['ic']=q
    used=set(re.findall(r'"(x[0-9a-f]{8})"',json.dumps([W,LV,G,B]))); lines={**OL,**{k:x for k,x in VO.items() if k in used}}
    json.dump(lines,open('v2/lines.json','w'),ensure_ascii=False,indent=0)
    sb=[dict(id=s['id'],en=s['en'],kn=s['kn']) for s in K.C0.S]
    json.dump(dict(worlds=W,letters=LV,girl=G,boy=B,tara=[k for k,x in lines.items() if x['v']=='tara'],subjects=sb,txt={k:{q:x[q] for q in('en','kn') if q in x} for k,x in OL.items()}),open('v2/app/zooli.json','w'),ensure_ascii=False)
    from collections import Counter
    print(n,len(lines),Counter(x['v'] for x in lines.values()),[k for k in ('yay1','yay2','yay3','try') if k not in C])
    pg=sorted(p for w in W for l in w['levels'] for p in l['pages']); print(pg==list(range(7,98)))
    P=set()
    def walk(o):
        if isinstance(o,dict):
            for k,x in o.items():
                if k in('a_','s','e','shape','p') and isinstance(x,str): P.add(x)
                elif k=='o' and isinstance(x,list): P.update(x)
                else: walk(x)
        elif isinstance(o,list): [walk(x) for x in o]
    walk(W); print(sorted(P))

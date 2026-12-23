# Kannada World: every lesson, from ಬಾಲಚೇತನ-1 (KTBS, LKG Kannada). Pages are PDF pages (printed page = PDF page - 6)
import json,hashlib,re
TXT={};LETTERS={}
def A(t):            # a spoken line -> its id
    t=t.strip();i='q'+hashlib.md5(t.encode()).hexdigest()[:7];TXT[i]={'kn':t};return i
def T(t):return dict(t=t,a=A(t))
SW={} # word -> how it is said
def W(w):i='q'+hashlib.md5(w.encode()).hexdigest()[:7];TXT[i]={'kn':w};SW[w]=i;return i
def sp(w): return re.findall('ಅಂ|ಅಃ|[^\u0c82]',w)
# pictures for words
PIC={'ರಸ':'k_juice','ಅರಸ':'k_king','ಸರ':'k_necklace','ದಸರ':'k_dasara','ದರಗ':'k_dargah','ಅರ':'k_file','ಗರಗಸ':'k_saw','ನಮನ':'k_namana','ಮರ':'k_tree','ಜನ':'k_people','ಬಸವ':'k_bull','ದನ':'k_cow','ವನ':'k_forest','ನಗರ':'k_city','ಪಟ':'k_kite','ನಯನ':'k_eye','ಉಡ':'k_lizard','ಉದಯ':'k_sunrise','ಚಮಚ':'k_spoon','ಸಮಯ':'k_clock','ಊಟ':'k_meal','ಚರಕ':'k_charkha','ಕದ':'k_door','ಈಚಲ ಮರ':'k_palm','ಆಲದ ಮರ':'k_tree','ತಬಲ':'k_tabla','ನಳ':'k_tap','ಜಳಕ':'k_bath','ಓಟ':'k_race','ಶರ':'k_arrow','ಹವಳ':'k_coral','ಔತಣ':'k_feast','ಐದಳ':'k_five','ಹಣ':'k_money','ಧನ':'k_money','ಒಣಮರ':'k_drytree','ರಥ':'k_chariot','ಪಥ':'k_road','ನಭ':'k_sky','ಘಟ':'k_pot','ಫಲ':'k_fruit','ಖಗ':'k_eagle','ಫಲಕ':'k_board','ಗಜ':'elephant','ಹಯ':'k_horse','ಭಟ':'k_soldier','ಔಷಧ':'k_medicine','ಬಳಪ':'k_chalk','ಆಭರಣ':'k_jewels','ಲವಣ':'k_salt','ಅಂಗಳ':'k_yard','ಅಂಬರ':'k_sky','ಕರ':'a_raise','ಋಷಿ':'k_sage','ಛತ್ರಿ':'umbrella','ಗಗನ':'k_sky','ಭವನ':'k_palace','ಆಟ':'k_race','ಜಗ':'globe'}
def L(c):            # letter sound
    LETTERS[c]={'t':c,'a':W(c)};return c
def meet(c,w):return dict(k='meet',L=L(c),w=w,wa=W(w),p=PIC[w],pre=A('ಈ ಅಕ್ಷರ ನೋಡು!'))
def beads(c):return dict(k='cover',shape='#'+c,brush='balls',**T('ಅಕ್ಷರದ ಮೇಲೆ ಬಣ್ಣದ ಮಣಿ ಜೋಡಿಸೋಣ!'))
def tr(c):return dict(k='trace',L=L(c),**T('ನನ್ನ ಜೊತೆ ಬರೆಯೋಣ! ಹಸಿರು ಚುಕ್ಕಿಯಿಂದ ಶುರು!'))
def find(c,o,n=0):return dict(t=f'{c} ಎಲ್ಲಿದೆ? ಮುಟ್ಟು!',a=A(f'{c} ಎಲ್ಲಿದೆ? ಮುಟ್ಟು!'),a_='#'+c,o=['#'+L(x) for x in o])
def finds(cs,pool):
    r=[]
    for i,c in enumerate(cs):
        o=[x for x in cs+pool if x!=c];r.append(find(c,[o[(i)%len(o)],o[(i+1)%len(o)]]))
    return dict(k='pick',rounds=r)
PICMSG=lambda w:f'{w} ಎಲ್ಲಿದೆ? ತೋರಿಸು!'
def picks(ws,pool=None):
    r=[];pool=pool or ws
    for i,w in enumerate(ws):
        o=[PIC[x] for x in pool if PIC[x]!=PIC[w]];o=list(dict.fromkeys(o));r.append(dict(t=PICMSG(w),a=A(PICMSG(w)),a_=PIC[w],o=[o[i%len(o)],o[(i+1)%len(o)]]))
    return dict(k='pick',rounds=r)
def words(ws):return dict(k='wordpics',**T('ಚಿತ್ರ ಮುಟ್ಟು, ಪದ ಕೇಳು!'),o=[dict(t=w,a=W(w),p=PIC[w]) for w in ws])
def match(ws):return dict(k='drag',**T('ಪದವನ್ನು ಸರಿಯಾದ ಚಿತ್ರಕ್ಕೆ ಸೇರಿಸು!'),items=[dict(p='='+w,to=PIC[w],a=W(w)) for w in ws],targets=[dict(p=PIC[w]) for w in ws],shuffle=1)
def read(ws,note=None):
    for w in ws:
        for c in sp(w.replace(' ','')):
            if len(c)<3:L(c)
    return dict(k='read',**T(note or 'ಅಕ್ಷರ ಜೋಡಿಸಿ ಓದೋಣ!'),w=[dict(t=w,a=W(w),s=sp(w),**({'p':PIC[w]} if w in PIC else {})) for w in ws])
def write(w):
    for c in sp(w):L(c)
    return dict(k='trace',seq=sp(w),word=w,wa=W(w),**T('ಈ ಪದ ಬರೆಯೋಣ!'))
def make(ws,extra,hear=0,give=0):
    R=[]
    for w in ws:
        s=sp(w);[L(c) for c in s];x=[c for c in extra if c not in s][:2 if len(s)<4 else 1];[L(c) for c in x]
        R.append(dict(w=w,s=s,a=W(w),x=x,g=[0] if give else [],**({'p':PIC[w]} if w in PIC and not hear else {})))
    return dict(k='make',hear=hear,rounds=R,**T('ಕೇಳು, ಅಕ್ಷರ ಜೋಡಿಸಿ ಪದ ಮಾಡು!' if hear else 'ಚಿತ್ರ ನೋಡು, ಪದ ಮಾಡು!' if give else 'ಅಕ್ಷರ ಜೋಡಿಸಿ ಪದ ಮಾಡೋಣ!'))
def ring(rs,t):return dict(k='ring',**T(t),rounds=[dict(w=[dict(s=sp2(x),a=W(x)) for x in r[0].split()],want=r[1],shape=r[2] if len(r)>2 else 'o',t=r[3] if len(r)>3 else t,a=A(r[3] if len(r)>3 else t),first=len(r)<3,**({'p':PIC[r[0]]} if r[0] in PIC else {})) for r in rs])
def sp2(w): # whole written syllables
    return re.findall(r'(?:[\u0c85-\u0cb9\u0cde](?:\u0ccd[\u0c95-\u0cb9])*[\u0cbe-\u0ccc\u0cd5\u0cd6]*[\u0c82\u0c83]?|[^\u0c80-\u0cff])',w)
def mic(ws,t='ಈಗ ನೀನು ಹೇಳು!'):return dict(k='mic',**T(t),words=[dict(t=w,a=W(w),p=p) for w,p in ws])
def story(t,pg,**k):return dict(k='watch',**T(t),pages=[dict(t=x,a=A(x),im=im,**{}) for im,x,*v in pg],**k)
def order(pg):return dict(k='order',**T('ಮೊದಲು ಏನಾಯಿತು? ಕ್ರಮವಾಗಿ ಮುಟ್ಟು!'),pages=[dict(im=im,a=A(x),t=x) for im,x,*_ in pg])
def pk(rs,**k):return dict(k='pick',rounds=[dict(t=t,a=A(t),a_=a,o=o) for t,a,o in rs],**k)
def line(t,g,**k):return dict(k='trace',**T(t),g=[dict(dict(s='',e='',c='',f=0),**x) for x in g],**k)
def col(sh,t,**k):return dict(k='cover',shape=sh,brush='crayon',**T(t),**k)
Wd=[];N=[0]
def world(name,en,bg,line):Wd.append(dict(name=en,kn=name,bg=bg,line=A(line),levels=[]))
def lv(title,en,pages,ic,intro,steps,sec='',obj='',cat=''):
    N[0]+=1;n=N[0];TXT[f'i_{n}']={'kn':intro};Wd[-1]['levels'].append(dict(n=n,title=title,en=en,pages=pages,ic=ic,sec=sec,obj=obj,cats=cat,steps=steps))
CIR=['M50 6C-8 6 -8 94 50 94C108 94 108 6 50 6'];SQ=['M8 8L92 8L92 92L8 92L8 8'];TRI=['M50 8L94 90L6 90L50 8']
# ───────────────────────── 0 · practice pages
world('ಸ್ವಾಗತ ಅರಮನೆ','Welcome Palace','k1','ನಮಸ್ಕಾರ! ಇದು ನಮ್ಮ ಕನ್ನಡ ಲೋಕ. ಬಾ, ಆಡುತ್ತಾ ಕಲಿಯೋಣ!')
G=[('hi1','ಹಲೋ! ನಾನು ರಾಣಿ.'),('hi2','ಹಾಯ್! ನನ್ನ ಹೆಸರು ರಾಜು.'),('hi3','ನೀನು ಹೇಗಿದ್ದೀಯಾ?'),('hi4','ನಾನು ಚೆನ್ನಾಗಿದ್ದೇನೆ!')]
lv('ನನ್ನ ಪರಿಚಯ','All about me',[7],'st:hi2','ಹಲೋ ಹಲೋ! ಹೊಸ ಗೆಳೆಯರನ್ನು ಭೇಟಿ ಮಾಡೋಣ!',[story('ಇವರು ಏನು ಹೇಳುತ್ತಾರೆ? ಕೇಳು!',G),pk([('ಹಲೋ ಹೇಳುವ ಚಿತ್ರ ಮುಟ್ಟು!','st:hi1',['st:hi4']),('ನೀನು ಹೇಗಿದ್ದೀಯಾ? ಎಂದು ಕೇಳುವ ಚಿತ್ರ ಮುಟ್ಟು!','st:hi3',['st:hi1'])],wide=1),mic([('ನಮಸ್ಕಾರ!','k_namana'),('ನಾನು ಚೆನ್ನಾಗಿದ್ದೇನೆ!','st:hi4'),('ನೀನು ಹೇಗಿದ್ದೀಯಾ?','st:hi3')])],'ಪರಿಚಯ ಮಾಡಿಕೊಳ್ಳೋಣ','Greet others, say own name, ask and answer "How are you?"','Animation, speaking')
B=[('cage1','ಪುಟ್ಟ ಹಕ್ಕಿ ಪಂಜರದಲ್ಲಿ ಇತ್ತು. ಅದಕ್ಕೆ ಬೇಸರವಾಗಿತ್ತು.'),('cage2','ಹುಡುಗ ಪಂಜರದ ಬಾಗಿಲು ತೆರೆದ.'),('cage3','ಹಕ್ಕಿ ಹೊರಗೆ ಹಾರಿತು. ಹುಡುಗ ಕೈ ಬೀಸಿದ.'),('cage4','ರಾತ್ರಿ ಕನಸಿನಲ್ಲಿ ಹಕ್ಕಿಗಳು ಖುಷಿಯಾಗಿ ಹಾಡಿದವು.')]
lv('ಹಕ್ಕಿಯ ಕಥೆ','The little bird',[8],'st:cage3','ಚಿವ್ ಚಿವ್! ಪುಟ್ಟ ಹಕ್ಕಿ ಕರೆಯುತ್ತಿದೆ!',[story('ಚಿತ್ರ ನೋಡು, ಕಥೆ ಕೇಳು!',B),order(B),mic([('ಹಕ್ಕಿ ಹಾರಿತು!','st:cage3')],'ಚಿತ್ರದಲ್ಲಿ ಏನಿದೆ? ಹೇಳು!')],'ನನ್ನ ಮಾತು: ಚಿತ್ರದ ಬಗ್ಗೆ ಮಾತನಾಡೋಣ','Look at pictures in order and talk about them','Animation, story order')
lv('ಚಿತ್ರಕ್ಕೆ ಬಣ್ಣ','Colour the animals',[9],'k_squirrel','ಅಳಿಲು ಬಂತು! ಕೋತಿ ಬಂತು! ಬಣ್ಣ ಬೇಕಂತೆ!',[col('k_squirrel','ಅಳಿಲಿಗೆ ಬಣ್ಣ ಹಚ್ಚೋಣ!'),col('monkey','ಕೋತಿಗೆ ಬಣ್ಣ ಹಚ್ಚೋಣ!')],'ಚಿತ್ರಕ್ಕೆ ಬಣ್ಣ','Hold and move a crayon with control','Guided practice')
lv('ನಗುವ ಹಣ್ಣು','The smiling fruit',[10],'mango','ಈ ಹಣ್ಣು ನಗುತ್ತಿದೆ! ನೀನೂ ನಗು!',[line('ನಗುವ ಹಣ್ಣಿನ ಮೇಲೆ ಬೆರಳು ಓಡಿಸು!',[dict(d=['M50 16C6 4 -4 58 22 84C38 100 62 100 78 84C104 58 94 4 50 16','M50 16C48 8 54 2 62 -2'],f=2),dict(d=['M30 36C22 36 22 50 30 50C38 50 38 36 30 36','M70 36C62 36 62 50 70 50C78 50 78 36 70 36','M28 64C38 80 62 80 72 64'],f=2)]),col('k_fruit','ಹಣ್ಣುಗಳಿಗೆ ಬಣ್ಣ ಹಚ್ಚೋಣ!')],'ಆಕೃತಿ ತಿದ್ದೋಣ','Trace inside a shape cut-out','Guided practice')
lv('ದಾರಿ ತೋರಿಸೋಣ','Show the way',[11,12],'k_duck','ಬಾತುಕೋಳಿಗೆ ದಾರಿ ಗೊತ್ತಿಲ್ಲ! ಬೇಗ ಬಾ!',[line('ಬಾತುಕೋಳಿಯನ್ನು ಕೊಳಕ್ಕೆ ಕರೆದುಕೊಂಡು ಹೋಗು!',[dict(d=['M10 10L90 24L12 42L90 60L14 78L88 92'],s='k_duck',e='k_pond')]),line('ಹುಡುಗಿಯನ್ನು ಕಾರಿನ ಹತ್ತಿರ ಕರೆದುಕೊಂಡು ಹೋಗು!',[dict(d=['M88 8C40 0 10 14 16 34C22 54 60 50 62 34C64 18 90 24 90 44C90 66 40 54 36 74C34 90 24 92 12 90'],s='girl',e='car')])],'ಅಭ್ಯಾಸ: ದಾರಿ ತೋರಿಸೋಣ','Follow a zigzag and a winding road','Guided practice')
lv('ಚುಕ್ಕಿ ಸೇರಿಸೋಣ','Join the dots',[13,14,15],'butterfly','ಚುಕ್ಕಿ ಚುಕ್ಕಿ ಸೇರಿದರೆ ಮ್ಯಾಜಿಕ್!',[line('ಚುಕ್ಕಿಗಳ ಮೇಲೆ ಬೆರಳು ಓಡಿಸು!',[dict(d=['M4 62C20 62 30 26 20 26C10 26 18 62 34 62C50 62 58 26 48 26C38 26 46 62 62 62C78 62 86 26 76 26C66 26 76 62 96 62'],s='ant',e=''),dict(d=['M4 70L20 30L36 70L52 30L68 70L84 30L96 62'],s='butterfly',e='flower'),dict(d=['M4 70L22 70L22 30L42 30L42 70L62 70L62 30L82 30L82 70L96 70'],s='bee',e='')]),line('ಈಗ ಸುತ್ತು ಸುತ್ತು ಗೆರೆ ಎಳೆಯೋಣ!',[dict(d=CIR),dict(d=['M18 10L18 50C18 104 82 104 82 50L82 10']),dict(d=['M18 90L18 50C18 -4 82 -4 82 50L82 90'])]),line('ಅರ್ಧ ಚಂದ್ರ ಬರೆಯೋಣ!',[dict(d=['M80 16C10 -14 10 114 80 84']),dict(d=['M20 16C90 -14 90 114 20 84']),dict(d=['M32 92L32 40C32 14 60 10 72 20']),dict(d=['M28 20C40 10 68 14 68 40L68 92'])])],'ಅಭ್ಯಾಸ: ಚುಕ್ಕಿ ಸೇರಿಸೋಣ','Loops, zigzags, circles, half circles and hooks: the strokes inside Kannada letters','Guided practice')
lv('ಬಣ್ಣ ಮತ್ತು ಆಕಾರ','Colours and shapes',[16,17],'k_shapes','ಕೆಂಪು, ಹಳದಿ, ನೀಲಿ, ಹಸಿರು! ಬಣ್ಣಗಳ ಹಬ್ಬ!',[dict(k='paint',**T('ಬಣ್ಣದ ಡಬ್ಬಿ ಮುಟ್ಟು!'),o=[dict(**T('ಕೆಂಪು! ಕೆಂಪು ಸೇಬು.'),p='apple',pot='pot_r',c='#e23b3b'),dict(**T('ಹಳದಿ! ಹಳದಿ ಬಾಳೆಹಣ್ಣು.'),p='banana2',pot='pot_y',c='#f0b91a'),dict(**T('ನೀಲಿ! ನೀಲಿ ಛತ್ರಿ.'),p='umbrella',pot='pot_b',c='#2f7fe0'),dict(**T('ಹಸಿರು! ಹಸಿರು ಎಲೆ.'),p='leaf',pot='pot_g',c='#4fa52f')]),line('ಆಕಾರ ಬರೆಯೋಣ!',[dict(d=CIR,c='#e23b3b'),dict(d=SQ,c='#f0b91a'),dict(d=TRI,c='#2f8fe0')]),pk([('ವೃತ್ತ ಎಲ್ಲಿದೆ? ಮುಟ್ಟು!','k_circle',['k_square','k_triangle']),('ಚೌಕ ಎಲ್ಲಿದೆ? ಮುಟ್ಟು!','k_square',['k_circle','k_triangle']),('ತ್ರಿಭುಜ ಎಲ್ಲಿದೆ? ಮುಟ್ಟು!','k_triangle',['k_square','k_circle'])])],'ಅಭ್ಯಾಸ: ಬಣ್ಣ ತುಂಬೋಣ','Name four colours; trace circle, square and triangle','Interactive, practice')
# ───────────────────────── 1
world('ದಸರಾ ಬೀದಿ','Dasara Street','k2','ಡಂ ಡಂ ಡಂ! ದಸರಾ ಮೆರವಣಿಗೆ ಬಂತು! ಹಾಡಿ ಕುಣಿಯೋಣ!')
P1=[('pup1','ಪುಟ್ಟ ಪುಟ್ಟ ನಾಯಿಮರಿ, ಬಾಲ ಆಡಿಸಿ ಬಂತು ಮರಿ!'),('pup2','ತಟ್ಟೆ ತುಂಬ ಊಟ ತಿಂತು, ಖುಷಿಯಲಿ ಕುಣಿದು ನಿಂತು!'),('pup3','ರಾತ್ರಿ ಮನೆಯ ಬಾಗಿಲಲಿ, ಬೌ ಬೌ ಎಂದಿತು ಕಾವಲಲಿ!'),('pup4','ನನ್ನ ಜಾಣ ನಾಯಿಮರಿ, ನೀನೇ ನನ್ನ ಗೆಳೆಯ ಸರಿ!')]
lv('ನಾಯಿಮರಿ ಹಾಡು','Puppy song',[18,19],'st:pup1','ಬೌ ಬೌ! ನಾಯಿಮರಿ ಆಡಲು ಬಂತು!',[story('ಹಾಡು ಕೇಳು, ನನ್ನ ಜೊತೆ ಹಾಡು!',P1),pk([('ನಾಯಿಮರಿಗೆ ತಿಂಡಿ ಕೊಡುವ ಚಿತ್ರ ಮುಟ್ಟು!','st:pup2',['st:pup3']),('ನಾಯಿಮರಿ ಮನೆ ಕಾಯುವ ಚಿತ್ರ ಮುಟ್ಟು!','st:pup3',['st:pup4'])],wide=1),order(P1),mic([('ಬೌ ಬೌ!','dog')],'ನಾಯಿಮರಿ ಹೇಗೆ ಕೂಗುತ್ತದೆ? ಹೇಳು!')],'1.1 ಪದ್ಯ ಆಲಿಸು · 1.2 ಹಾಡು ಹಾಡೋಣ','Listen to a puppy rhyme, act it and say the next line','Animation, song')
lv('ಗಿಳಿ ಮತ್ತು ಹುಡುಗ','The parrot',[20],'parrot','ಮರದ ಮೇಲೆ ಯಾರಿದ್ದಾರೆ? ನೋಡೋಣ!',[dict(k='scene',img='kparrot',asks=[dict(box=[30,8,56,48],**T('ಗಿಳಿ ಎಲ್ಲಿದೆ? ಮುಟ್ಟು!')),dict(box=[60,38,92,98],**T('ಹುಡುಗ ಎಲ್ಲಿದ್ದಾನೆ? ಮುಟ್ಟು!'))]),mic([('ಗಿಳಿ ಮರದ ಮೇಲೆ ಇದೆ.','parrot'),('ಹುಡುಗ ಗಿಳಿಯನ್ನು ಕರೆಯುತ್ತಾನೆ.','boy')],'ಚಿತ್ರದಲ್ಲಿ ಏನಿದೆ? ಹೇಳು!')],'1.3 ನನ್ನ ಮಾತು','Look at a picture and speak about it','Interactive, speaking')
lv('ಚಿತ್ರಪದ','Picture words',[21],'k_dasara','ಈ ಚಿತ್ರಗಳಿಗೆ ಹೆಸರಿದೆ! ಕೇಳೋಣ!',[words(['ದಸರ','ರಸ','ಅರ','ಗರಗಸ']),picks(['ದಸರ','ರಸ','ಅರ','ಗರಗಸ'])],'1.4 ಚಿತ್ರಪದ','Know the words ದಸರ, ರಸ, ಅರ, ಗರಗಸ','Vocabulary')
def aks(cs,ws,b=0,pool=()):
    s=[]
    for c,w in zip(cs,ws):s+=[meet(c,w)]+([beads(c)] if b else [])+[tr(c)]
    return s+[finds(list(cs),list(pool))]
lv('ರ ಮತ್ತು ಗ','Letters ರ and ಗ',[22],'#ರ','ರ ರ ರ! ಗ ಗ ಗ! ಹೊಸ ಅಕ್ಷರ ಬಂತು!',aks('ರಗ',['ರಸ','ಗರಗಸ'],1,'ಸದ'),'1.5 ಅಕ್ಷರ ಕಲಿಕೆ','Say, bead and write ರ ಗ','Letters, tracing')
lv('ಸ ಮತ್ತು ದ','Letters ಸ and ದ',[23],'#ಸ','ಸ ಸ ಸರ! ದ ದ ದಸರ!',aks('ಸದ',['ಸರ','ದಸರ'],1,'ರಗ'),'1.6 ಅಕ್ಷರ ಕಲಿಕೆ','Say, bead and write ಸ ದ','Letters, tracing')
lv('ಅ ಮತ್ತು ಅಕ್ಷರ ರೈಲು','ಅ and the letter train',[24],'#ಅ','ಚುಕ್ಕು ಬುಕ್ಕು! ಅಕ್ಷರ ರೈಲು ಬಂತು!',aks('ಅ',['ಅರಸ'],1,'ರಗ')+[dict(k='drag',ghost=1,speak=1,**T('ಅಕ್ಷರಗಳನ್ನು ರೈಲಿಗೆ ಹತ್ತಿಸು!'),items=[dict(p='#'+c,to='#'+c) for c in 'ದರಗಸಅ'],targets=[dict(p='#'+c) for c in 'ದರಗಸಅ'])],'1.7 ಅಕ್ಷರ ಕಲಿಕೆ','Write ಅ; put ದ ರ ಗ ಸ ಅ in order in the train','Letters, game')
lv('ಮೊದಲ ಅಕ್ಷರ','First letter',[25,27],'k_king','ಪದದ ಮೊದಲ ಅಕ್ಷರ ಹಿಡಿಯೋಣ!',[words(['ಅರಸ','ದರಗ','ಸರ','ರಸ']),ring([('ರಸ','ರ'),('ಅರಸ','ಅ'),('ಸರ','ಸ'),('ದರಗ','ದ')],'ಮೊದಲ ಅಕ್ಷರಕ್ಕೆ ವೃತ್ತ ಹಾಕು!'),match(['ಸರ','ದಸರ','ಅರಸ','ದರಗ'])],'1.8 ಚಿತ್ರಪದ · 1.10 ಚಿತ್ರಪದ ಜೋಡಿಸು','Find the first letter; match word to picture','Game, matching')
lv('ಓದಿ ಬರೆ','Read and write',[26],'k_saw','ಗರಗಸದ ಗರಗರ! ಓದೋಣ ಬಾ!',[read(['ರಸ','ಸರ','ಅರ','ಗರ','ಅರಸ','ಸರಸ','ದಸರ','ಸದರ']),read(['ದರದರ','ಗರಗಸ','ಸರಸರ']),write('ರಸ'),read(['ಗರಗಸದ ಗರಗರ'],'ಈಗ ವಾಕ್ಯ ಓದೋಣ!')],'1.9 ಓದಿ-ಬರೆ','Read words made of ರ ಗ ಸ ದ ಅ','Reading, writing')
lv('ನನ್ನ ಕಲಿಕೆ 1','I can do it 1',[28],'pencil_y','ಕಿವಿ ತೆರೆ! ಪದ ಬರುತ್ತಿದೆ!',[make(['ರಸ','ಸರ','ಅರಸ','ದಸರ','ದರಗ'],'ಗದರಸಅ',hear=1),write('ಸರ')],'1.11 ನನ್ನ ಕಲಿಕೆ: ಆಲಿಸಿ ಬರೆಯೋಣ','Hear a word and spell it','Listening, assessment')
# ───────────────────────── 2
world('ಕಥೆಯ ಕಾಡು','Story Forest','k3','ಶ್! ಕಾಡಿನಲ್ಲಿ ಕಥೆಗಳು ಮಾತನಾಡುತ್ತವೆ! ಕೇಳೋಣ ಬಾ!')
LM=[('lion1','ಕಾಡಿನಲ್ಲಿ ಸಿಂಹ ಮಲಗಿತ್ತು. ಪುಟ್ಟ ಇಲಿ ಅದರ ಮೇಲೆ ಆಡಿತು.','lion1'),('lion2','ಸಿಂಹಕ್ಕೆ ಎಚ್ಚರವಾಯಿತು! ಇಲಿ ಹೇಳಿತು, ನನ್ನನ್ನು ಬಿಡು, ನಾನು ಸಹಾಯ ಮಾಡುತ್ತೇನೆ. ಸಿಂಹ ಇಲಿಯನ್ನು ಬಿಟ್ಟಿತು.','lion2'),('lion3','ಒಂದು ದಿನ ಸಿಂಹ ಬಲೆಯಲ್ಲಿ ಸಿಕ್ಕಿತು. ಅದು ಜೋರಾಗಿ ಕೂಗಿತು.','lion3'),('lion4','ಇಲಿ ಓಡಿ ಬಂತು. ಬಲೆಯನ್ನು ಕಡಿಯಿತು. ಸಿಂಹ ಮತ್ತು ಇಲಿ ಗೆಳೆಯರಾದರು!','lion4')]
lv('ಸಿಂಹ ಮತ್ತು ಇಲಿ','The lion and the mouse',[29],'st:lion1','ಘರ್! ಇದು ಸಿಂಹದ ಕಥೆ! ನನಗೆ ತುಂಬಾ ಇಷ್ಟ!',[story('ಕಥೆ ಕೇಳೋಣ!',LM),pk([('ಸಿಂಹ ಬಲೆಯಲ್ಲಿ ಸಿಕ್ಕಿದ ಚಿತ್ರ ಮುಟ್ಟು!','st:lion3',['st:lion1']),('ಸಿಂಹಕ್ಕೆ ಸಹಾಯ ಮಾಡಿದ್ದು ಯಾರು? ಮುಟ್ಟು!','mouse',['elephant','monkey'])]),order(LM)],'2.1 ಕಥೆ ಕೇಳೋ ಜಾಣ','Listen to a story and understand it','Animated story')
DG=[('bath1','ನಾಯಿ ಕೆಸರಿನಲ್ಲಿ ಆಡಿತು. ಮೈ ಎಲ್ಲ ಕೊಳೆ!'),('bath2','ಅದು ಟಬ್ಬಿನಲ್ಲಿ ಕುಳಿತಿತು. ನೊರೆ ನೊರೆ ಸೋಪು!'),('bath3','ನೀರು ಸುರಿಯಿತು. ಕೊಳೆ ಹೋಯಿತು!'),('bath4','ಅಕ್ಕ ಮೈ ಒರೆಸಿದಳು. ನಾಯಿ ಫಳಫಳ ಹೊಳೆಯಿತು!')]
lv('ನೀನೇ ಕಥೆ ಹೇಳು','You tell the story',[30],'st:bath2','ಅಯ್ಯೋ! ನಾಯಿ ಕೆಸರಾಗಿದೆ! ಏನು ಮಾಡೋಣ?',[story('ಚಿತ್ರ ನೋಡು, ಕಥೆ ಕೇಳು!',DG),order(DG),mic([('ನಾಯಿ ಕೆಸರಿನಲ್ಲಿ ಆಡಿತು.','st:bath1'),('ನಾಯಿ ಸ್ನಾನ ಮಾಡಿತು.','st:bath2')],'ಈಗ ನೀನು ಕಥೆ ಹೇಳು!')],'2.2 ಕಥೆ ಹೇಳೋ ಜಾಣ','Tell a story from pictures','Story order, speaking')
lv('ನನ್ನ ಕಥೆ','Draw my story',[31],'pots','ಬಣ್ಣ ತಗೋ! ನಿನ್ನ ಕಥೆ ಬರೆಯೋಣ!',[dict(k='cover',shape='page',brush='crayon',**T('ನಿನಗೆ ಇಷ್ಟವಾದ ಕಥೆಯ ಚಿತ್ರ ಬರೆ!'))],'2.3 ನನ್ನ ಕಥೆ','Draw a picture for a favourite story','Creative')
lv('ಪದ ಗುರುತಿಸು','Spot the word',[32],'k_city','ಜಾತ್ರೆಗೆ ಹೋಗೋಣ! ಕಾಡಿಗೆ ಹೋಗೋಣ! ನಗರಕ್ಕೂ ಹೋಗೋಣ!',[story('ಚಿತ್ರ ನೋಡು, ವಾಕ್ಯ ಕೇಳು!',[('fair','ಊರಿನ ಜನ ಜಾತ್ರೆಯಲ್ಲಿ ಸೇರಿರುವರು.'),('forest','ಹಸಿರು ವನ ಸುಂದರವಾಗಿದೆ.'),('city','ನಗರದಲ್ಲಿ ವಾಹನಗಳು ಬಹಳ.')]),pk([('ಜನ ಎಲ್ಲಿದ್ದಾರೆ? ಮುಟ್ಟು!','st:fair',['st:forest']),('ವನ ಎಲ್ಲಿದೆ? ಮುಟ್ಟು!','st:forest',['st:city']),('ನಗರ ಎಲ್ಲಿದೆ? ಮುಟ್ಟು!','st:city',['st:fair'])],wide=1),match(['ಜನ','ವನ','ನಗರ'])],'2.4 ಪದ ಗುರುತಿಸು','Hear a sentence and spot ಜನ, ವನ, ನಗರ','Listening')
lv('ಜ ಮತ್ತು ವ','Letters ಜ and ವ',[33],'#ಜ','ಜ ಜ ಜನ! ವ ವ ವನ!',aks('ಜವ',['ಜನ','ವನ'],1,'ರಸ'),'2.5 ಅಕ್ಷರ ಕಲಿಕೆ','Say, bead and write ಜ ವ','Letters, tracing')
lv('ಮ ಮತ್ತು ಬ','Letters ಮ and ಬ',[34],'#ಮ','ಮ ಮ ಮರ! ಬ ಬ ಬಸವ!',aks('ಮಬ',['ಮರ','ಬಸವ'],1,'ಜವ'),'2.6 ಅಕ್ಷರ ಕಲಿಕೆ','Say, bead and write ಮ ಬ','Letters, tracing')
lv('ನ ಅಕ್ಷರ','Letter ನ',[35],'#ನ','ನ ನ ನಮನ! ಕೈ ಜೋಡಿಸು!',aks('ನ',['ನಮನ'],1,'ಸವ')+[finds(list('ಜವಮಬನ'),[])],'2.7 ಅಕ್ಷರ ಕಲಿಕೆ','Write ನ; know ಜ ವ ಮ ಬ ನ','Letters, tracing')
lv('ಚಿತ್ರಪದ ಓದು','Picture words',[36,38],'k_bull','ಬಸವ ಬಂದ! ತಲೆ ಆಡಿಸಿದ!',[words(['ನಮನ','ಮರ','ಜನ','ಬಸವ','ವನ','ದನ']),ring([('ಬಸವ','ಬ'),('ವನ','ವ'),('ಜನ','ಜ'),('ಮರ','ಮ'),('ನಮನ','ನ'),('ದನ','ದ')],'ಮೊದಲ ಅಕ್ಷರಕ್ಕೆ ವೃತ್ತ ಹಾಕು!'),match(['ನಮನ','ಮರ','ದನ','ಬಸವ'])],'2.8 ಚಿತ್ರಪದ · 2.10 ಅಕ್ಷರಕ್ಕೆ ವೃತ್ತ','Read picture words and circle the first letter','Vocabulary, game')
lv('ಓದಿ ಬರೆ','Read and write',[37],'k_people','ನಗರದ ಜನ ಏನು ಓದುತ್ತಾರೆ? ನೋಡೋಣ!',[read(['ಜನ','ವನ','ಮನ','ಬನ','ಬಸವ','ದವಸ','ನಮನ','ಸಮರ']),read(['ಜನಮನ','ಮದಗಜ','ಅವಸರ']),write('ಜನ'),read(['ನಗರದ ಜನ'],'ಈಗ ವಾಕ್ಯ ಓದೋಣ!')],'2.9 ಓದಿ ಬರೆ','Read words with ಜ ವ ಮ ಬ ನ','Reading, writing')
lv('ನನ್ನ ಕಲಿಕೆ 2','I can do it 2',[39],'pencil_g','ಕೇಳು ಕೇಳು! ಕಿವಿ ಜಾಣ!',[make(['ಜನ','ವನ','ಮರ','ನಮನ','ಬಸವ','ನಗರ'],'ರಜವಮಬನ',hear=1),write('ಮರ')],'2.11 ನನ್ನ ಕಲಿಕೆ','Hear a word and spell it','Listening, assessment')
# ───────────────────────── 3
world('ಗಾಳಿಪಟ ಬೆಟ್ಟ','Kite Hills','k4','ಸುಯ್ ಸುಯ್! ಗಾಳಿ ಬೀಸುತ್ತಿದೆ! ಗಾಳಿಪಟ ಹಾರಿಸೋಣ!')
KT=[('kite1','ಅಣ್ಣ ನಾನು ಸೇರಿದೆವು, ಬಣ್ಣದ ಪಟ ಮಾಡಿದೆವು!'),('kite2','ಗಾಳಿ ಬೀಸಿತು ಸುಯ್ ಸುಯ್, ಪಟ ಹಾರಿತು ಜುಯ್ ಜುಯ್!'),('kite3','ಮೇಲೆ ಮೇಲೆ ಹೋಯಿತು, ಮೋಡಕೆ ನಮಸ್ತೆ ಹೇಳಿತು!'),('kite4','ದಾರ ಹಿಡಿದು ನಕ್ಕೆವು, ಕೈಯ ತಟ್ಟಿ ಕುಣಿದೆವು!')]
lv('ಗಾಳಿಪಟ ಹಾಡು','Kite song',[40],'k_kite','ಹಾರು ಹಾರು ಗಾಳಿಪಟ! ಮೇಲೆ ಹಾರು!',[story('ಹಾಡು ಕೇಳು, ನನ್ನ ಜೊತೆ ಹಾಡು!',KT),line('ಗಾಳಿಪಟವನ್ನು ಮೇಲೆ ಹಾರಿಸು!',[dict(d=['M12 92C40 92 20 60 46 58C70 56 48 26 88 10'],s='k_kite',e='')]),order(KT)],'3.1 ಹಾಡು ಹಾಡೋಣ','Listen, sing and act a kite rhyme','Animation, song')
lv('ಪ ಯ ಉ','Letters ಪ ಯ ಉ',[41],'#ಪ','ಪ ಪ ಪಟ! ಪಟ ಪಟ ಹಾರಿತು!',aks('ಪಯಉ',['ಪಟ','ನಯನ','ಉಡ'],0,'ರಸ'),'3.2 ಅಕ್ಷರ ಕಲಿಕೆ','Write ಪ ಯ ಉ in order','Letters, tracing')
lv('ಡ ಟ ಚ','Letters ಡ ಟ ಚ',[41],'#ಚ','ಚ ಚ ಚಮಚ! ಟಣ್ ಟಣ್!',aks('ಡಟಚ',['ಉಡ','ಪಟ','ಚಮಚ'],0,'ಪಉ')+[words(['ಪಟ','ನಯನ'])],'3.2 ಅಕ್ಷರ ಕಲಿಕೆ','Write ಡ ಟ ಚ; read ಪಟ, ನಯನ','Letters, tracing')
lv('ಓದಿ ಬರೆ','Read and write',[42],'k_sunrise','ಉದಯದ ಸಮಯ! ಸೂರ್ಯ ಬಂದ!',[read(['ಮನ','ಉಡ','ಪದ','ಜಪ','ಅಮರ','ಉಗಮ','ದವಸ','ವಚನ']),read(['ಸಡಗರ','ಜನಪದ','ಸಮರಸ']),write('ಉಡ'),read(['ಸಮಯದ ಗಮನ','ಉದಯದ ಸಮಯ'],'ಈಗ ವಾಕ್ಯ ಓದೋಣ!')],'3.3 ಓದಿ ಬರೆ','Read words and two short sentences','Reading, writing')
lv('ಅಕ್ಷರ ಮರ','The letter tree',[43],'k_lettertree','ಮರದಲ್ಲಿ ಅಕ್ಷರದ ಹಣ್ಣು! ಕೀಳೋಣ ಬಾ!',[make(['ಅರ','ಪದ','ಉಡ' if 0 else 'ಸರ','ಪಟ','ದಸರ','ಅರಸ'],'ಅಪಉದಸನಚಟರ')],'3.4 ಓದಿ ಬರೆ: ಪದ ರಚಿಸೋಣ','Make words from the letters on the tree','Game')
lv('ಪದ ರಚನೆ','Finish the word',[44],'k_lizard','ಅರೆ! ಒಂದು ಅಕ್ಷರ ಕಾಣುತ್ತಿಲ್ಲ!',[make(['ಉಡ','ಪಟ','ಉದಯ','ಚಮಚ'],'ಸಜಬ',give=1),write('ಪಟ')],'3.5 ಪದ ರಚನೆ','See a picture and complete its word','Game, writing')
lv('ನನ್ನ ಕಲಿಕೆ 3','I can do it 3',[45],'pencil_b','ಜಾಣ ಕಿವಿ, ಜಾಣ ಬೆರಳು! ತಯಾರಾ?',[make(['ಪಟ','ಉಡ','ಪದ','ಚಮಚ','ನಯನ','ಸಮಯ'],'ಪಯಉಡಟಚ',hear=1),write('ಚಮಚ')],'3.6 ನನ್ನ ಕಲಿಕೆ','Hear a word and spell it','Listening, assessment')
# ───────────────────────── 4
world('ಅಜ್ಜಿಯ ಹಳ್ಳಿ','Grandma\'s Village','k5','ಅಜ್ಜಿಯ ಊರು ಬಂತು! ಗದ್ದೆ, ಹೊಳೆ, ತೆಂಗಿನ ಮರ! ಮಾತನಾಡೋಣ!')
lv('ಚಿತ್ರ ನೋಡು ಮಾತನಾಡು','Look and talk',[46],'k_bucket','ಇದೇನು? ಅದೇನು? ಹೇಳು ನೋಡೋಣ!',[pk([('ಬಕೆಟ್ ಎಲ್ಲಿದೆ? ತೋರಿಸು!','k_bucket',['k_tv','umbrella']),('ಟಿವಿ ಎಲ್ಲಿದೆ? ತೋರಿಸು!','k_tv',['mango','k_bucket']),('ಛತ್ರಿ ಎಲ್ಲಿದೆ? ತೋರಿಸು!','umbrella',['k_tv','mango']),('ಮಾವಿನ ಹಣ್ಣು ಎಲ್ಲಿದೆ? ತೋರಿಸು!','mango',['umbrella','k_bucket'])]),mic([('ಇದು ಕೆಂಪು ಬಕೆಟ್.','k_bucket'),('ಮಳೆಯಲ್ಲಿ ಛತ್ರಿ ಬೇಕು.','umbrella'),('ಮಾವಿನ ಹಣ್ಣು ಸಿಹಿ!','mango')],'ಇದರ ಬಗ್ಗೆ ಹೇಳು!')],'4.1 ಚಿತ್ರ ನೋಡು ಮಾತನಾಡು','Talk about everyday things','Interactive, speaking')
FR=[('frnd1','ಆಲದ ಮರದ ಕೆಳಗೆ ಜಿಂಕೆ, ಆಮೆ ಮತ್ತು ಕಾಗೆ ಇದ್ದರು.'),('frnd2','ನೀರು ಒಣಗಿತು. ಅವರು ಹೊಸ ಜಾಗ ಹುಡುಕಿ ಹೊರಟರು.'),('frnd3','ದಾರಿಯಲ್ಲಿ ಆನೆ ಸಿಕ್ಕಿತು. ನಮ್ಮ ಜೊತೆ ಬಾ ಎಂದಿತು.'),('frnd4','ಎಲ್ಲರೂ ಹೊಸ ಮನೆಯಲ್ಲಿ ಒಟ್ಟಿಗೆ ಖುಷಿಯಾಗಿದ್ದರು.')]
lv('ಸರಣಿ ಚಿತ್ರ ಕಥೆ','Story in pictures',[47],'st:frnd1','ನಾಲ್ಕು ಗೆಳೆಯರು ಪ್ರಯಾಣ ಹೊರಟರು!',[story('ಚಿತ್ರ ನೋಡು, ಕಥೆ ಕೇಳು!',FR),order(FR),mic([('ಆನೆ ಸಹಾಯ ಮಾಡಿತು.','st:frnd3')],'ಈಗ ನೀನು ಕಥೆ ಹೇಳು!')],'4.2 ಚಿತ್ರ ನೋಡು ಮಾತನಾಡು','Talk freely about pictures in a series','Story order, speaking')
lv('ವ್ಯತ್ಯಾಸ ಹುಡುಕು','Spot the difference',[48],'football','ಎರಡೂ ಒಂದೇ ಥರ! ಆದರೆ... ಅಲ್ಲ!',[dict(k='spot',**T('ಮೂರು ವ್ಯತ್ಯಾಸ ಹುಡುಕು!'),imgs=['kball1','kball2'],spots=[[59.5,14.5],[13.8,78.7],[84.2,48.7]])],'4.3 ಚಿತ್ರ ವ್ಯತ್ಯಾಸ ಗುರುತಿಸು','Find what is the same and what is different','Game')
lv('ಲ ಷ ಈ','Letters ಲ ಷ ಈ',[49],'#ಲ','ಲ ಲ ಲಾ! ಈಚಲ ಮರ ಕುಣಿಯಿತು!',aks('ಲಷಈ',['ತಬಲ','ಔಷಧ','ಈಚಲ ಮರ'],0,'ಪವ'),'4.4 ಅಕ್ಷರ ಕಲಿಕೆ','Write ಲ ಷ ಈ in order','Letters, tracing')
lv('ಊ ಕ','Letters ಊ ಕ',[49],'#ಊ','ಊ ಊ ಊಟ! ಹೊಟ್ಟೆ ಹಸಿವು!',aks('ಊಕ',['ಊಟ','ಕದ'],0,'ಉಲ')+[words(['ಊಟ','ಚರಕ']),match(['ಊಟ','ಚರಕ'])],'4.4 ಅಕ್ಷರ ಕಲಿಕೆ','Write ಊ ಕ; read ಊಟ, ಚರಕ','Letters, tracing')
lv('ಓದಿ ಬರೆ','Read and write',[50],'k_door','ಟಕ್ ಟಕ್! ಮರದ ಕದ ತೆಗೆ!',[read(['ಕರ','ಲಯ','ಈತ','ಚಲನ','ಅಗಲ','ಊರಜನ','ಕಲರವ']),write('ಕದ'),read(['ಮರದ ಕದ','ಈಚಲ ಮರ'],'ಈಗ ವಾಕ್ಯ ಓದೋಣ!'),dict(k='pick',rounds=[dict(**T('ಮರದ ಕದ ಎಲ್ಲಿದೆ? ತೋರಿಸು!'),a_='k_door',o=['k_palm','k_tree']),dict(**T('ಈಚಲ ಮರ ಎಲ್ಲಿದೆ? ತೋರಿಸು!'),a_='k_palm',o=['k_door','k_drytree'])])],'4.5 ಓದಿ-ಬರೆ','Read words with ಲ ಈ ಊ ಕ','Reading, writing')
GV=[('ajji1','ಕವನ ಮತ್ತು ಲವ ಬಸ್ಸಿನಲ್ಲಿ ಅಜ್ಜಿಯ ಊರಿಗೆ ಬಂದರು.'),('ajji2','ಅಜ್ಜಿ ಬಿಸಿ ಬಿಸಿ ಊಟ ಬಡಿಸಿದರು.'),('ajji3','ಮಕ್ಕಳು ಈಚಲ ಮರದ ಕೆಳಗೆ ಆಡಿದರು.'),('ajji4','ಹೊಳೆಯಲ್ಲಿ ಬಿಳಿ ಬಕ ನೋಡಿ ಚಪ್ಪಾಳೆ ತಟ್ಟಿದರು.'),('ajji5','ಸಂಜೆ ಊರ ಜನರ ಜೊತೆ ಕುಳಿತು ಕಥೆ ಕೇಳಿದರು.')]
lv('ಅಜ್ಜಿಯ ಊರು','At grandma\'s village',[51],'st:ajji1','ಅಜ್ಜಿ ಕರೆದರು! ಬಸ್ಸು ಹತ್ತೋಣ!',[story('ಕಥೆ ಕೇಳೋಣ!',GV),read(['ಕವನ','ಲವ','ಊಟ','ಈಚಲ ಮರ','ಬಕ','ಊರಜನ'],'ಕಥೆಯ ಕೆಂಪು ಪದ ಓದೋಣ!'),write('ಊಟ')],'4.6 ಓದಿ-ಬರೆ: ಕೆಂಪು ಬಣ್ಣದ ಪದಗಳು','Listen to a story; read its red words','Animated story, reading')
lv('ನನ್ನ ಕಲಿಕೆ 4','I can do it 4',[52],'pencil_r','ಕೇಳಿ ಕೇಳಿ ಪದ ಕಟ್ಟೋಣ!',[make(['ಊಟ','ಕದ','ಚರಕ','ಚಲನ','ಅಗಲ','ಕರ'],'ಲಷಊಕ',hear=1),write('ಕರ')],'4.7 ನನ್ನ ಕಲಿಕೆ','Hear a word and spell it','Listening, assessment')
# ───────────────────────── 5
world('ಹಂಪಿ ಚಿತ್ರಲೋಕ','Hampi Picture Land','k6','ಕಲ್ಲಿನ ರಥ ನೋಡು! ಇಲ್ಲಿ ಎಲ್ಲೆಲ್ಲೂ ಚಿತ್ರಗಳು!')
lv('ಚುಕ್ಕಿ ಬಸ್ಸು','Dot-to-dot bus',[53],'bus','ಪೋಂ ಪೋಂ! ಬಸ್ಸು ಎಲ್ಲಿ? ಚುಕ್ಕಿಯಲ್ಲಿ!',[line('ಚುಕ್ಕಿ ಸೇರಿಸಿ ಬಸ್ಸು ಬರೆಯೋಣ!',[dict(d=['M4 72L4 26C4 20 8 16 14 16L84 16C92 16 97 26 97 36L97 72L4 72','M28 62C14 62 14 86 28 86C42 86 42 62 28 62','M74 62C60 62 60 86 74 86C88 86 88 62 74 62'],f=0),dict(d=['M12 26L28 26L28 46L12 46L12 26','M36 26L52 26L52 46L36 46L36 26','M62 26L88 26L92 46L62 46L62 26'],f=0)]),col('bus','ಬಸ್ಸಿಗೆ ಇಷ್ಟವಾದ ಬಣ್ಣ ಹಚ್ಚು!')],'5.1 ಚುಕ್ಕಿ ಚಿತ್ರ','Join dots to make a picture and colour it','Guided practice')
lv('ಎ ಏ ಇ','Letters ಎ ಏ ಇ',[54],'#ಎ','ಎ ಎ! ಏ ಏ! ಯಾರು ಯಾರು?',[*[dict(meet('ಎ','ದಸರ'),w='ಎರಕ',wa=W('ಎರಕ'),p=''),tr('ಎ'),dict(meet('ಏ','ದಸರ'),w='ಏಕ',wa=W('ಏಕ'),p=''),tr('ಏ'),dict(meet('ಇ','ದಸರ'),w='ಇನ',wa=W('ಇನ'),p='sun'),tr('ಇ')],finds(list('ಎಏಇ'),['ವ'])],'5.2 ಅಕ್ಷರ ಕಲಿಕೆ','Write ಎ ಏ ಇ in order','Letters, tracing')
lv('ಆ ತ ಳ','Letters ಆ ತ ಳ',[54],'#ಆ','ತಕಿಟ ತಕಿಟ! ತಬಲ ಬಾರಿಸೋಣ!',aks('ಆತಳ',['ಆಲದ ಮರ','ತಬಲ','ನಳ'],0,'ಅಶ')+[words(['ಆಲದ ಮರ','ತಬಲ'])],'5.2 ಅಕ್ಷರ ಕಲಿಕೆ','Write ಆ ತ ಳ; read ಆಲದ ಮರ, ತಬಲ','Letters, tracing')
lv('ಓದಿ ಬರೆ','Read and write',[55],'k_bath','ಚಳಕ್ ಚಳಕ್! ಜಳಕದ ಮಜ!',[read(['ಇನ','ಏಕ','ಎರಕ','ತನಯ','ಆಗಮನ','ಬಳಪ','ರಜತ','ಕರಗತ']),write('ಇನ'),read(['ನಳದ ಜಲ','ಜಳಕದ ಮಜ'],'ಈಗ ವಾಕ್ಯ ಓದೋಣ!'),dict(k='pick',rounds=[dict(**T('ನಳದ ಜಲ ಎಲ್ಲಿದೆ? ತೋರಿಸು!'),a_='k_tap',o=['k_bath','k_pot']),dict(**T('ಜಳಕದ ಮಜ ಎಲ್ಲಿದೆ? ತೋರಿಸು!'),a_='k_bath',o=['k_tap','k_race'])])],'5.3 ಓದಿ ಬರೆ','Read words with ಎ ಏ ಇ ಆ ತ ಳ','Reading, writing')
lv('ಬಲೂನು ಪದಗಳು','Balloon words',[56],'k_balloonele','ಆನೆಮರಿ ಬಲೂನು ತಂದಿದೆ! ಹಿಡಿ ಹಿಡಿ!',[make(['ಜಳಕ','ಆಟ','ಏಕ','ಲಯ','ಜನ','ಇನ'],'ಕಟತಏಲಷಯಇಆಳಜನ',)],'5.4 ಪದ ರಚನೆ','Make words from balloon letters','Game')
lv('ನನ್ನ ಕಲಿಕೆ 5','I can do it 5',[57],'pencil_y','ಶ್! ಮೆಲ್ಲಗೆ ಕೇಳು!',[make(['ತಬಲ','ಜಳಕ','ಬಳಪ','ಆಟ','ಏಕ','ನಳ'],'ಎಏಇಆತಳ',hear=1),write('ನಳ')],'5.5 ನನ್ನ ಕಲಿಕೆ','Hear a word and spell it','Listening, assessment')
# ───────────────────────── 6
world('ರಂಗೋಲಿ ಅಂಗಳ','Rangoli Courtyard','k7','ಚುಕ್ಕಿ ಚುಕ್ಕಿ ರಂಗೋಲಿ! ಅಂಗಳ ತುಂಬ ಚಿತ್ತಾರ!')
lv('ಚುಕ್ಕಿ ಮನೆ','Dot-to-dot house',[58],'house','ಮನೆ, ಮರ, ಕಾಮನಬಿಲ್ಲು! ಎಲ್ಲಾ ಚುಕ್ಕಿಯಲ್ಲಿ!',[line('ಚುಕ್ಕಿ ಸೇರಿಸಿ ಚಿತ್ರ ಬರೆಯೋಣ!',[dict(d=['M10 48L50 10L90 48L10 48','M18 48L18 92L82 92L82 48','M42 92L42 64L58 64L58 92'],f=0),dict(d=['M46 92L46 60','M56 92L56 60','M30 62C4 62 4 36 22 34C24 10 76 10 78 34C96 36 96 62 70 62L30 62'],f=0),dict(d=['M6 86C6 -6 94 -6 94 86','M20 86C20 16 80 16 80 86','M34 86C34 38 66 38 66 86'],f=0)]),col('house','ಮನೆಗೆ ಇಷ್ಟವಾದ ಬಣ್ಣ ಹಚ್ಚು!')],'6.1 ಚಿತ್ರ ರಚನೆ','Join dots: house, tree, rainbow; colour','Guided practice')
lv('ಓ ಔ','Letters ಓ ಔ',[59],'#ಓ','ಓ ಓ ಓಟ! ಯಾರು ಮೊದಲು?',aks('ಓಔ',['ಓಟ','ಔತಣ'],0,'ಬಜ'),'6.2 ಅಕ್ಷರ ಕಲಿಕೆ','Write ಓ ಔ in order','Letters, tracing')
lv('ಹ ಶ','Letters ಹ ಶ',[59],'#ಹ','ಹ ಹ ಹಾ! ನಗು ನಗು!',aks('ಹಶ',['ಹವಳ','ಶರ'],0,'ತವ')+[words(['ಓಟ','ಶರ'])],'6.2 ಅಕ್ಷರ ಕಲಿಕೆ','Write ಹ ಶ; read ಓಟ, ಶರ','Letters, tracing')
lv('ಓದಿ ಬರೆ','Read and write',[60],'k_feast','ಔತಣದ ಸಮಯ! ಎಲ್ಲರೂ ಬನ್ನಿ!',[read(['ಹರ','ವಶ','ಹಯ','ಶತಕ','ಓಲಗ','ಔಡಲ','ಶತಶರ','ಪರವಶ']),write('ಓಟ'),read(['ಔತಣದ ಸಮಯ','ಹವಳದ ಸರ'],'ಈಗ ವಾಕ್ಯ ಓದೋಣ!')],'6.3 ಓದಿ ಬರೆ','Read words with ಓ ಔ ಹ ಶ','Reading, writing')
lv('ಸರಿ ತಪ್ಪು','Right or wrong',[61],'k_coral','ಸರಿಯಾ? ತಪ್ಪಾ? ನೀನೇ ಹೇಳು!',[pk([('ಓಟ! ಸರಿಯಾದ ಚಿತ್ರ ಮುಟ್ಟು!','k_race',['k_cow']),('ಹವಳ! ಸರಿಯಾದ ಚಿತ್ರ ಮುಟ್ಟು!','k_coral',['rose']),('ಶರ! ಸರಿಯಾದ ಚಿತ್ರ ಮುಟ್ಟು!','k_arrow',['k_spoon']),('ಔತಣ! ಸರಿಯಾದ ಚಿತ್ರ ಮುಟ್ಟು!','k_feast',['k_door'])]),match(['ಓಟ','ಹವಳ','ದನ'])],'6.4 ಸರಿ ತಪ್ಪು','Choose the right picture for a word','Quiz')
lv('ನನ್ನ ಕಲಿಕೆ 6','I can do it 6',[62],'pencil_b','ಅರ್ಧ ದಾರಿ ಬಂದೆವು! ನೀನು ಜಾಣ!',[make(['ಓಟ','ಶರ','ಹವಳ','ಹಯ','ಶತಕ','ಔತಣ'],'ಓಔಹಶ',hear=1),write('ಶರ')],'6.5 ನನ್ನ ಕಲಿಕೆ','Hear a word and spell it','Listening, assessment')
# ───────────────────────── 7
world('ಚನ್ನಪಟ್ಟಣ ಬೊಂಬೆ ಊರು','Channapatna Toy Town','k8','ಬಣ್ಣ ಬಣ್ಣದ ಮರದ ಬೊಂಬೆಗಳು! ಎಷ್ಟು ಚೆಂದ!')
lv('ಹಸ್ತ ಚಿತ್ರ','Hand picture',[63],'k_handhen','ನಿನ್ನ ಕೈಯೇ ಕೋಳಿ! ಕೊಕ್ಕೊಕ್ಕೋ!',[dict(k='palm',**T('ನಿನ್ನ ಕೈ ಅಚ್ಚು ಹಾಕು!'),l=T('ಎಡಗೈ! ನೀಲಿ!'),r=T('ಬಲಗೈ! ಕೆಂಪು!')),col('k_handhen','ಕೈ ಕೋಳಿಗೆ ಬಣ್ಣ ಹಚ್ಚು!')],'7.1 ಹಸ್ತ ಚಿತ್ರ','Make a hand print and turn it into a hen','Creative')
lv('ಐ ಋ ಣ','Letters ಐ ಋ ಣ',[64],'#ಐ','ಐ ಐ ಐದಳ! ಐದು ದಳದ ಹೂವು!',aks('ಐಋಣ',['ಐದಳ','ಋಷಿ','ಹಣ'],0,'ಇಮ'),'7.2 ಅಕ್ಷರ ಕಲಿಕೆ','Write ಐ ಋ ಣ in order','Letters, tracing')
lv('ಛ ಒ','Letters ಛ ಒ',[64],'#ಛ','ಛ ಛ ಛತ್ರಿ! ಮಳೆ ಬಂತು!',aks('ಛಒ',['ಛತ್ರಿ','ಒಣಮರ'],0,'ಚಬ')+[read(['ಋಣ','ಹಣ','ಐದಳ','ಒಣಮರ','ಗಣ','ಪಣ','ಪಯಣ','ಜನಗಣ'])],'7.2 ಅಕ್ಷರ ಕಲಿಕೆ','Write ಛ ಒ; read words','Letters, reading')
lv('ಓದಿ ಗುರುತಿಸು','Read and spot',[65],'k_drytree','ಅಕ್ಷರ ಅಡಗಿದೆ! ಹುಡುಕಿ ಹಿಡಿ!',[ring([('ಋಷಿಯು ಮರದ ಕೆಳಗೆ ಕುಳಿತಿರುವರು','ಋ','o','ಋ ಹುಡುಕು! ವೃತ್ತ ಹಾಕು!'),('ಐವರು ಗೆಳೆಯರು ಆಟ ಆಡಿದರು','ಐಆ','o','ಐ ಮತ್ತು ಆ ಹುಡುಕು! ವೃತ್ತ ಹಾಕು!'),('ಮಳೆಗಾಲದಲ್ಲಿ ಛತ್ರಿ ಬೇಕು','ಛ','o','ಛ ಹುಡುಕು! ವೃತ್ತ ಹಾಕು!'),('ಮಳೆ ಬಾರದೆ ಮರ ಒಣಗಿತು','ಒಣ','o','ಒ ಮತ್ತು ಣ ಹುಡುಕು! ವೃತ್ತ ಹಾಕು!'),('ಒಣ ಮರದ ಚರಕ','ಒಣ','o','ಒ ಮತ್ತು ಣ ಹುಡುಕು! ವೃತ್ತ ಹಾಕು!')],'ಅಕ್ಷರ ಹುಡುಕೋಣ!'),match(['ಐದಳ','ಹಣ','ಒಣಮರ']),write('ಹಣ')],'7.3 ಓದಿ ಗುರುತಿಸು','Circle known letters in sentences; name pictures','Game, reading')
lv('ನನ್ನ ಕಲಿಕೆ 7','I can do it 7',[66],'pencil_g','ಬೊಂಬೆ ಕೇಳುತ್ತಿದೆ! ಪದ ಹೇಳು!',[make(['ಹಣ','ಐದಳ','ಪಯಣ','ಗಣ','ಋಣ'],'ಐಋಣಛಒ',hear=1),write('ಗಣ')],'7.4 ನನ್ನ ಕಲಿಕೆ','Hear a word and spell it','Listening, assessment')
# ───────────────────────── 8
world('ಜೋಗದ ಚಿಟ್ಟೆ ತೋಟ','Jog Falls Butterfly Garden','k9','ಜುಳು ಜುಳು ಜಲಪಾತ! ಚಿಟ್ಟೆಗಳ ತೋಟ!')
BF=[('chit1','ಪಟ ಪಟ ರೆಕ್ಕೆ ಬಡಿಯುತ, ಬಂತು ಚಿಟ್ಟೆ ನಲಿಯುತ!'),('chit2','ಹೂವಿನ ಮೇಲೆ ಕುಳಿತಿತು, ಸಿಹಿ ಸಿಹಿ ಜೇನು ಕುಡಿಯಿತು!'),('chit3','ಕೆಂಪು ಹಳದಿ ಹಸಿರು ನೀಲಿ, ಎಷ್ಟು ಬಣ್ಣ ರೆಕ್ಕೆಯಲಿ!'),('chit4','ನಮ್ಮ ತೋಟಕೆ ನೀನು ಬಾ, ಹೂವಿನ ಜೊತೆಗೆ ಆಡು ಬಾ!')]
lv('ಚಿಟ್ಟೆ ಹಾಡು','Butterfly song',[67],'butterfly','ಚಿಟ್ಟೆ ಚಿಟ್ಟೆ! ಎಲ್ಲಿಗೆ ಹೊರಟೆ?',[story('ಹಾಡು ಕೇಳು, ನನ್ನ ಜೊತೆ ಹಾಡು!',BF),line('ಚಿಟ್ಟೆಯನ್ನು ಹೂವಿನ ಹತ್ತಿರ ಕರೆದುಕೊಂಡು ಹೋಗು!',[dict(d=['M8 80C20 20 40 20 44 50C48 84 66 84 70 50C72 34 82 24 92 22'],s='butterfly',e='flower')]),col('butterfly','ಚಿಟ್ಟೆಗೆ ಬಣ್ಣ ಹಚ್ಚು!')],'8.1 ಹಾಡು ಹಾಡೋಣ','Listen, sing and act a butterfly rhyme','Animation, song')
lv('ಧ ಥ','Letters ಧ ಥ',[68],'#ಧ','ಧ ಧ ಧನ! ಥ ಥ ಥಳಥಳ!',aks('ಧಥ',['ಧನ','ರಥ'],0,'ದರ'),'8.2 ಅಕ್ಷರ ಕಲಿಕೆ','Write ಧ ಥ in order','Letters, tracing')
lv('ಢ ಭ','Letters ಢ ಭ',[68],'#ಭ','ಢಣ ಢಣ ಢಣ! ಗಂಟೆ ಬಾರಿಸಿತು!',[dict(meet('ಢ','ರಥ'),w='ಢಣಢಣ',wa=W('ಢಣಢಣ'),p='k_bell'),tr('ಢ'),meet('ಭ','ಭಟ'),tr('ಭ'),finds(list('ಢಭ'),list('ಡಬ')),read(['ಧನ','ರಥ','ಭಟ','ಧವಳ','ಭವನ','ಢಣಢಣ','ಥಳಥಳ','ಆಭರಣ'])],'8.2 ಅಕ್ಷರ ಕಲಿಕೆ','Write ಢ ಭ; read words','Letters, reading')
lv('ಚಿತ್ರ ಪದ ಓದು','Read picture words',[69],'k_chariot','ರಥ ಬಂತು! ದಾರಿ ಬಿಡಿ!',[words(['ಧನ','ರಥ','ಪಥ','ನಭ']),picks(['ಧನ','ರಥ','ಪಥ','ನಭ']),match(['ಧನ','ರಥ','ಪಥ','ನಭ'])],'8.3 ಚಿತ್ರ ಪದ ಓದು','Read ಧನ, ರಥ, ಪಥ, ನಭ','Vocabulary, matching')
lv('ಅಕ್ಷರ ಗುರುತಿಸು','Mark the letters',[70],'#ಢ','ವೃತ್ತ, ತ್ರಿಭುಜ, ಆಯತ! ಅಕ್ಷರ ಹಿಡಿಯೋಣ!',[ring([('ದಶರಥನ ಮಗ ಭರತ','ಥ','t','ಥ ಇರುವ ಪದಕ್ಕೆ ತ್ರಿಭುಜ ಹಾಕು!'),('ಆಭರಣದ ಫಳಫಳ','ಭ','l','ಭ ಇರುವ ಪದಕ್ಕೆ ಅಡಿಗೆರೆ ಹಾಕು!'),('ರಥದ ಪಯಣ','ಥ','t','ಥ ಇರುವ ಪದಕ್ಕೆ ತ್ರಿಭುಜ ಹಾಕು!'),('ಭಟರ ಆಗಮನ','ಭ','l','ಭ ಇರುವ ಪದಕ್ಕೆ ಅಡಿಗೆರೆ ಹಾಕು!'),('ಜನರ ಧನ','ಧ','r','ಧ ಇರುವ ಪದಕ್ಕೆ ಆಯತ ಹಾಕು!'),('ಢಣಢಣ ಢಣಢಣ','ಢ','c','ಢ ಇರುವ ಪದಕ್ಕೆ ವೃತ್ತ ಹಾಕು!')],'ಓದಿ, ಅಕ್ಷರ ಗುರುತಿಸು!')],'8.4 ಅಕ್ಷರ ಗುರುತಿಸಿ ಓದು','Read short sentences; mark ಧ ಥ ಢ ಭ with shapes','Reading, game')
lv('ನನ್ನ ಕಲಿಕೆ 8','I can do it 8',[71],'pencil_r','ಜಲಪಾತದ ಸದ್ದು! ಪದ ಕೇಳಿಸಿತಾ?',[make(['ರಥ','ಧನ','ಭಟ','ಪಥ','ಭವನ','ನಭ'],'ಧಥಢಭ',hear=1),write('ರಥ')],'8.5 ನನ್ನ ಕಲಿಕೆ','Hear a word and spell it','Listening, assessment')
# ───────────────────────── 9
world('ಕರಾವಳಿ ಸದ್ದು','Sounds of the Coast','k10','ಸಮುದ್ರ ಬಂತು! ಅಲೆಗಳ ಸದ್ದು ಕೇಳು! ನಾನು ಯಾರು ಹೇಳು?')
SO=[('ಟ್ರಿಂಗ್ ಟ್ರಿಂಗ್!','k_cyclebell','bell2'),('ಢಣ ಢಣ!','k_bell','bell'),('ಝಣ ಝಣ!','k_coins','coins')]
lv('ಶಬ್ದ ಆಟ','Sound game',[72],'k_bell','ಟ್ರಿಂಗ್! ಢಣ! ಝಣ! ಯಾರ ಸದ್ದು?',[dict(k='sounds',**T('ಮುಟ್ಟಿ ಸದ್ದು ಕೇಳು!'),o=[dict(t=t,a=A(t),p=p,x=x) for t,p,x in SO]),pk([('ಟ್ರಿಂಗ್ ಟ್ರಿಂಗ್! ನಾನು ಯಾರು?','k_cyclebell',['k_bell','k_coins']),('ಢಣ ಢಣ! ನಾನು ಯಾರು?','k_bell',['k_coins','k_cyclebell']),('ಝಣ ಝಣ! ನಾನು ಯಾರು?','k_coins',['k_cyclebell','k_bell'])]),mic([('ಢಣ ಢಣ!','k_bell')],'ನೀನೂ ಸದ್ದು ಮಾಡು!')],'9.1 ಶಬ್ದ ಆಟ','Hear and copy sounds of things','Listening game')
CR=[('kar1','ಪೀಪ್ ಪೀಪ್ ಕೆಂಪು ಕಾರು, ನಗುನಗುತ್ತ ಬಂತು ಜೋರು!'),('kar2','ಕಣ್ಣು ಮುಚ್ಚಿ ಮಲಗಿತು, ಕನಸಿನ ಲೋಕ ನೋಡಿತು!'),('kar3','ಎರಡು ರೆಕ್ಕೆ ಬಂದಿತು, ಮೋಡದ ಮೇಲೆ ಹಾರಿತು!'),('kar4','ಮಕ್ಕಳ ಜೊತೆ ಆಡಿತು, ಸಂಜೆ ಮನೆಗೆ ಓಡಿತು!')]
lv('ಮ್ಯಾಜಿಕ್ ಕಾರು','Magic car',[73],'car','ಪೀಪ್ ಪೀಪ್! ಮ್ಯಾಜಿಕ್ ಕಾರು ಬಂತು!',[story('ಹಾಡು ಕೇಳು, ನನ್ನ ಜೊತೆ ಹಾಡು!',CR),order(CR),mic([('ಪೀಪ್ ಪೀಪ್!','car')],'ಕಾರು ಹೇಗೆ ಸದ್ದು ಮಾಡುತ್ತದೆ? ಹೇಳು!')],'9.2 ಶಿಶುಗೀತೆ','Listen, sing and act a car rhyme','Animation, song')
lv('ಠ ಘ ಫ','Letters ಠ ಘ ಫ',[74],'#ಘ','ಠಣ ಠಣ! ಘಮ ಘಮ! ಫಳ ಫಳ!',[dict(meet('ಠ','ರಥ'),w='ಠಣಠಣ',wa=W('ಠಣಠಣ'),p='k_bell'),tr('ಠ'),meet('ಘ','ಘಟ'),tr('ಘ'),meet('ಫ','ಫಲ'),tr('ಫ'),finds(list('ಠಘಫ'),['ಪ'])],'9.3 ಓದಿ ಬರೆ','Write ಠ ಘ ಫ in order','Letters, tracing')
lv('ಝ ಖ','Letters ಝ ಖ',[74],'#ಖ','ಝಗ ಝಗ ಝಗಮಗ!',[dict(meet('ಝ','ರಥ'),w='ಝಣಝಣ',wa=W('ಝಣಝಣ'),p='k_coins'),tr('ಝ'),meet('ಖ','ಖಗ'),tr('ಖ'),finds(list('ಝಖ'),list('ಯಬ'))],'9.3 ಓದಿ ಬರೆ','Write ಝ ಖ in order','Letters, tracing')
lv('ಚಿತ್ರಪದ ಓದು','Picture words',[75],'k_eagle','ಖಗ ಹಾರಿತು! ರೆಕ್ಕೆ ಬಿಚ್ಚು!',[words(['ಘಟ','ಫಲ','ಖಗ','ಫಲಕ']),picks(['ಘಟ','ಫಲ','ಖಗ','ಫಲಕ']),match(['ಘಟ','ಫಲ','ಖಗ','ಫಲಕ'])],'9.4 ನನ್ನ ಕಲಿಕೆ: ಚಿತ್ರಪದ','Read ಘಟ, ಫಲ, ಖಗ, ಫಲಕ','Vocabulary, matching')
lv('ಓದಿ ಬರೆ','Read and match',[76],'k_jasmine','ಘಮ ಘಮ ಮಲ್ಲಿಗೆ! ಮೂಗು ಅರಳಿತು!',[read(['ಘಟ','ಖಗ','ಫಲ','ಫಲಕ','ಠಣಠಣ','ಫಳಫಳ','ಝಗಮಗ','ಘಮಘಮ']),dict(k='drag',**T('ಸದ್ದಿಗೆ ಸರಿಯಾದ ಚಿತ್ರ ಸೇರಿಸು!'),shuffle=1,items=[dict(p='=ಢಣಢಣ',to='k_bell',a=W('ಢಣಢಣ')),dict(p='=ಝಣಝಣ',to='k_coins',a=W('ಝಣಝಣ')),dict(p='=ಘಮಘಮ',to='k_jasmine',a=W('ಘಮಘಮ'))],targets=[dict(p='k_bell'),dict(p='k_coins'),dict(p='k_jasmine')]),write('ಫಲ')],'9.5 ಓದಿ ಬರೆ','Read words; match ಢಣಢಣ, ಝಣಝಣ, ಘಮಘಮ','Reading, matching')
lv('ನನ್ನ ಕಲಿಕೆ 9','I can do it 9',[77],'pencil_y','ಅಲೆ ಅಲೆ! ಪದಗಳ ಅಲೆ!',[make(['ಘಟ','ಫಲ','ಖಗ','ಫಲಕ'],'ಠಘಫಝಖ',hear=1),write('ಖಗ')],'9.6 ನನ್ನ ಕಲಿಕೆ','Hear a word and spell it','Listening, assessment')
# ───────────────────────── 10
VM=['ಅ','ಆ','ಇ','ಈ','ಉ','ಊ','ಋ','ಎ','ಏ','ಐ','ಒ','ಓ','ಔ','ಅಂ','ಅಃ']+list('ಕಖಗಘಙಚಛಜಝಞಟಠಡಢಣತಥದಧನಪಫಬಭಮಯರಲವಶಷಸಹಳ')
[L(c) for c in VM]
world('ಬಣ್ಣದ ತೋರಣ','Festival of Garlands','k11','ಹಬ್ಬ ಬಂತು! ತೋರಣ ಕಟ್ಟೋಣ! ಎಲ್ಲಾ ಅಕ್ಷರ ಸೇರೋಣ!')
lv('ಹೂವು ಮತ್ತು ಕೀಟ','Flower and ladybird',[78,79],'k_ladybird','ಅರ್ಧ ಕೀಟ ಮಾತ್ರ ಇದೆ! ಉಳಿದರ್ಧ ಎಲ್ಲಿ?',[col('k_five','ಹೂವಿಗೆ ಬಣ್ಣ ತುಂಬು!'),line('ಉಳಿದ ಅರ್ಧ ಚಿತ್ರ ಬರೆ!',[dict(d=['M50 22C104 20 104 96 50 94','M50 22C50 8 70 6 74 20','M66 12C74 0 90 2 88 14'],c='#e23b3b',f=0)]),col('k_ladybird','ಕೀಟಕ್ಕೆ ಬಣ್ಣ ತುಂಬು!',only='#e23b3b')],'10.1 ಚಿತ್ರ ಬಣ್ಣ · 10.2 ಓದಿ ಬರೆ','Colour a flower; finish the other half of a picture','Creative, practice')
lv('ಅಂ ಅಃ','Letters ಅಂ ಅಃ',[80],'#ಅಂ','ಅಂ ಅಂ! ಅಃ ಅಃ! ನಗು ಬಂತು!',[meet('ಅಂ','ಅಂಗಳ'),tr('ಅಂ'),dict(meet('ಅಃ','ರಥ'),w='',wa='',p=''),tr('ಅಃ'),finds(['ಅಂ','ಅಃ'],['ಅ','ಆ'])],'10.3 ಓದಿ ಬರೆ','Write ಅಂ ಅಃ in order','Letters, tracing')
lv('ಙ ಞ','Letters ಙ ಞ',[80],'#ಞ','ಕೊನೆಯ ಅಕ್ಷರಗಳು! ವಾಹ್!',[dict(meet('ಙ','ರಥ'),w='',wa='',p=''),tr('ಙ'),dict(meet('ಞ','ರಥ'),w='',wa='',p=''),tr('ಞ'),finds(['ಙ','ಞ'],['ಜ','ಇ']),read(['ಅಂಗ','ಅಂದ','ಅಂಕ','ಅಂಶ','ಅಂಕಣ','ಅಂಬರ','ಅಂತರ','ಅಂಗಳ']),write('ಅಂಕ')],'10.3 ಓದಿ ಬರೆ','Write ಙ ಞ; read words with ಅಂ','Letters, reading')
lv('ವರ್ಣಮಾಲೆ','The Kannada alphabet',[81],'#ಅ','ಅ ಆ ಇ ಈ! ಎಲ್ಲಾ ಅಕ್ಷರ ಹಾಡೋಣ!',[dict(k='chant',free=1,**T('ಅಕ್ಷರಮಾಲೆ ಹಾಡೋಣ!'),w=[dict(t=c,a=W(c)) for c in VM])],'10.4 ವರ್ಣಮಾಲೆ','Say all 49 letters in order','Song, interactive')
lv('ಬಿಟ್ಟ ಅಕ್ಷರ','Missing letters',[82],'#ಞ','ಅಯ್ಯೋ! ಮಾಲೆಯಿಂದ ಅಕ್ಷರ ಬಿದ್ದಿವೆ!',[dict(k='fill',**T('ಯಾವ ಅಕ್ಷರ ಬಿಟ್ಟಿದೆ?'),abc=VM,rows=[list(r) for r in ['ಅ_ಇ__ಊ_ _'.replace(' ','')+'_','ಐ__ಔ__','ಕ___ಙ','ಚ___ಞ','ಟ__ಢ_','ತ__ಧ_','ಪ___ಮ','ಯ____ಷ__ಳ']])],'10.5 ವರ್ಣಮಾಲೆ','Fill the missing letters of the alphabet','Game, assessment')
lv('ಚೆಂಡು ಪದಗಳು','Catch the ball words',[83],'ball','ಚೆಂಡು ಹಿಡಿ! ಅಕ್ಷರ ಹಿಡಿ! ಪದ ಮಾಡು!',[make(['ಪದ','ದಳ','ರಥ','ಕಥನ','ಪದಕ','ರಜ'] if 0 else ['ಪದ','ದಳ','ಕರ','ಪದಕ','ಫಲಕ','ಲಯ'],'ಚರಕಛತಡಬಲ')],'10.6 ಆಡಿ ನೋಡು','Make words from letters on the balls','Game')
lv('ನನ್ನ ಪದ, ನನ್ನ ಚಿತ್ರ','My words, my picture',[84,85],'pots','ಇಂದು ನೀನೇ ಗುರು! ನೀನೇ ಕಲಾವಿದ!',[dict(k='own',**T('ನಿನಗೆ ಇಷ್ಟವಾದ ಪದ ಆರಿಸು, ಬರೆ!'),o=[dict(t=w,a=W(w),s=sp(w),p=PIC[w]) for w in ['ಮರ','ಪಟ','ರಥ','ಫಲ','ಜನ','ಊಟ']]),dict(k='cover',shape='page',brush='crayon',**T('ಇಷ್ಟವಾದ ಚಿತ್ರ ಬರೆ, ಬಣ್ಣ ಹಚ್ಚು!'))],'10.7 · 10.8 ಚಟುವಟಿಕೆ/ಅಭ್ಯಾಸ','Write words of your choice; draw and colour freely','Creative, writing')
lv('ನನ್ನ ಕಲಿಕೆ 10','I can do it 10',[86],'pencil_g','ಕೊನೆಯ ಸವಾಲು! ನೀನು ತಯಾರಾ?',[make(['ಅಂಗಳ','ರಥ','ಊಟ','ಚಮಚ','ಬಸವ','ಹವಳ'],'ಓಘಐಝ',hear=1),write('ಅಂಗಳ')],'10.9 ನನ್ನ ಕಲಿಕೆ','Hear a word and spell it','Listening, assessment')
# ───────────────────────── ಪದ ಸಂಪದ
world('ಪದಗಳ ನಿಧಿ','Treasure of Words','k12','ಕೊನೆಯ ಲೋಕ! ಇಲ್ಲಿ ಪದಗಳ ನಿಧಿ ಇದೆ! ಹುಡುಕೋಣ!')
C={1:'ಅರ ಗರ ದರ ಗಜ ಮರ ಮಗ ಸಜ ಮಜ ಜಯ ಪಟ ದಡ ಉಮ ನಟ ಎಡ ತಳ',2:'ಸರ ಜವ ಜಮ ಜನ ವಜ ವನ ಮನ ಭವ ಬನ ನವ ಜಗ ಮರ ಮದ ಬರ ಕರ',3:'ದಸರ ದರಗ ಸರಸ ಅರಸ ಗದಗ ಗಗನ ವನಜ ವದನ ಸದನ ದವಸ ನಗರ ಪವನ ನಯನ ಉದರ ಚಮಚ',4:'ಕಣಜ ಚರಣ ಲವಣ ಗಣಕ ಐದಳ ಔತಣ ಔಷಧ ಶತಕ ದಶಕ ದವಳ ಹವನ ಶಯನ ಭವನ ತವಕ ಬಳಪ',5:'ಗರಗಸ ಗರಗರ ಸರಸರ ದರದರ ಅವಸರ ನವರಸ ಚಟಪಟ ಕಲರವ ಎಡಬಲ ಜನಬಲ ಕಳವಳ ಜನಮತ ಶತಪಥ ಪರವಶ ಆವರಣ',
6:'ದಳ ತಡ ಆಳ ಏಕ ಈತ ಆಟ ಶವ ವಶ ಈಶ ಆಶ ಲಯ ಹದ ಓಟ ಫಲ ಗಣ',7:'ನರ ನಗ ರಜ ರಮ ಸಜ ಸಮ ದನ ವರ ಪದ ಛಲ ಯಮ ಉಮ ಪಥ ಘಟ ಅಂಕ',8:'ವಚನ ಆಲಯ ಜಳಕ ಬಳಪ ಎರಕ ಅಗಸ ಹವಳ ಔಡಲ ಗಣಪ ಚರಣ ಮರಣ ಪಯಣ ಅಂಬರ ಅಂತರ ಅಂಗಳ',9:'ಜಳಕ ಬಳಗ ಚದರ ಕವಚ ಪದಕ ಚಲನ ವಚನ ಬಸವ ವನಜ ವದನ ಸದನ ದವಸ ಅಮರ ಚರಣ ನಮನ',10:'ತರತರ ಸಮತಳ ಮದಗಜ ಜನಮನ ಸಮರಸ ಸಡಗರ ವರನಟ ಡವಡವ ಪಟಪಟ ಊರಗಲ ಲಟಲಟ ಲಬಲಬ ಕರಕರ ಆಗಮನ ಧಗಧಗ'}
def bank(c):return dict(k='bank',**T('ಎಲ್ಲಾ ಪದ ಮುಟ್ಟಿ ಕೇಳು!'),w=[dict(t=w,a=W(w)) for w in C[c].split()])
def hunt(ws,all_):
    r=[]
    for i,w in enumerate(ws):
        o=[x for x in all_ if x!=w and len(x)==len(w)];r.append(dict(t=f'{w} ಎಲ್ಲಿದೆ? ಓದಿ ಮುಟ್ಟು!',a=A(f'{w} ಎಲ್ಲಿದೆ? ಓದಿ ಮುಟ್ಟು!'),hide=1,a_='='+w,o=['='+o[(i*5+2)%len(o)],'='+o[(i*5+3)%len(o)]]))
    return dict(k='pick',rounds=r)
def bk(n,en,ic,intro,a,b,pages,hs):
    al=C[a].split()+C[b].split();lv(n,en,pages,ic,intro,[bank(a),hunt(hs[:2],C[a].split()),bank(b),hunt(hs[2:],C[b].split())],'ಪದಸಂಪದ','Read 30 words from the word bank','Reading, revision')
bk('ಎರಡಕ್ಷರ ಪದ 1','Two-letter words 1','elephant','ಎರಡೇ ಅಕ್ಷರ! ಚಿಕ್ಕ ಚಿಕ್ಕ ಪದ!',1,2,[87],['ಗಜ','ಪಟ','ವನ','ಕರ'])
bk('ಎರಡಕ್ಷರ ಪದ 2','Two-letter words 2','k_race','ಆಟ ಓಟ! ಪದಗಳ ಜೊತೆ ಆಟ!',6,7,[88],['ಆಟ','ಫಲ','ದನ','ಘಟ'])
bk('ಮೂರಕ್ಷರ ಪದ 1','Three-letter words 1','k_king','ಒಂದು ಎರಡು ಮೂರು! ಮೂರು ಅಕ್ಷರ!',3,4,[87],['ಅರಸ','ಚಮಚ','ಐದಳ','ಬಳಪ'])
bk('ಮೂರಕ್ಷರ ಪದ 2','Three-letter words 2','k_coral','ಇನ್ನೂ ಪದಗಳು! ನಿಧಿ ಹತ್ತಿರ ಬಂತು!',8,9,[88],['ಹವಳ','ಅಂಗಳ','ಬಸವ','ನಮನ'])
bk('ನಾಲ್ಕಕ್ಷರ ಪದ','Four-letter words','k_saw','ದೊಡ್ಡ ದೊಡ್ಡ ಪದ! ನೀನು ದೊಡ್ಡ ಜಾಣ!',5,10,[87,88],['ಗರಗಸ','ಕಲರವ','ಪಟಪಟ','ಮದಗಜ'])
lv('ನಾನು ಕನ್ನಡ ಜಾಣ!','Kannada star!',[89,90],'star','ಇಂದು ನಿನ್ನ ದಿನ! ನೀನು ಗೆದ್ದೆ!',[ring([('ರಥ','ರ'),('ಫಲ','ಫ'),('ಊಟ','ಊ')],'ಮೊದಲ ಅಕ್ಷರಕ್ಕೆ ವೃತ್ತ ಹಾಕು!'),make(['ಮರ','ಚರಕ'],'ಗಪಸ'),match(['ಖಗ','ರಥ','ಪಟ','ಊಟ']),dict(k='cert',kn=1,**T('ಶಭಾಷ್! ನೀನು ಎಲ್ಲಾ ಕನ್ನಡ ಅಕ್ಷರ ಕಲಿತೆ! ನಮಗೆಲ್ಲ ತುಂಬಾ ಹೆಮ್ಮೆ!'))],'ನನ್ನ ಕಲಿಕಾ ಪಯಣ','Look back at all ten units and celebrate','Assessment, celebration')
# ───────────────────────── what Kesari says everywhere
SAY=dict(yes1='ಶಭಾಷ್!',yes2='ವಾಹ್! ಸೂಪರ್!',yes3='ತುಂಬಾ ಚೆನ್ನಾಗಿದೆ!',yes4='ಹೌದು! ಜಾಣ ಮರಿ!',try_='ಪರವಾಗಿಲ್ಲ! ಮತ್ತೆ ಪ್ರಯತ್ನಿಸು!',yay1='ಗೆದ್ದೆ! ನೀನು ಗೆದ್ದೆ!',yay2='ಹುರ್ರೇ! ನಕ್ಷತ್ರ ಸಿಕ್ಕಿತು!',yay3='ಸಿಂಹದ ಮರಿಯಂತೆ ಧೈರ್ಯ! ಶಭಾಷ್!',locked='ಮೊದಲು ಹೊಳೆಯುವ ಪಾಠ ಮುಗಿಸೋಣ!',path='ಹೊಳೆಯುವ ಪಾಠ ಮುಟ್ಟು! ಹೋಗೋಣ!',name='ನಿನ್ನ ಹೆಸರೇನು?',nice='ಎಷ್ಟು ಚೆಂದದ ಹೆಸರು!',nohear='ನನಗೆ ಕೇಳಿಸಲಿಲ್ಲ. ಸ್ವಲ್ಪ ಜೋರಾಗಿ ಹೇಳು!',heard='ನಿನ್ನ ಧ್ವನಿ ಕೇಳು!',sayit='ಜೋರಾಗಿ ಹೇಳು, ಆಮೇಲೆ ಮುಟ್ಟು!',welcome='ನಮಸ್ಕಾರ ಪುಟ್ಟ ಗೆಳೆಯ! ನಾನು ಕೇಸರಿ, ನಿನ್ನ ಸಿಂಹ ಗೆಳೆಯ! ಬಾ, ಕನ್ನಡ ಲೋಕಕ್ಕೆ ಹೋಗೋಣ!',hi='ನಮಸ್ಕಾರ! ನಾನು ಕೇಸರಿ. ಇಂದು ನಮ್ಮ ಮೊದಲ ಪಾಠ!',r_ready='ನಿಧಿ ಪೆಟ್ಟಿಗೆ ಕಾಯುತ್ತಿದೆ! ಮುಟ್ಟು!',r_tap='ಪೆಟ್ಟಿಗೆ ಮುಟ್ಟು!',r_stk='ಹೊಸ ಚಿತ್ರ ಸಿಕ್ಕಿತು!',r_coin='ಬಂಗಾರದ ನಾಣ್ಯಗಳು!',r_gold='ಇದು ಬಂಗಾರದ ಪೆಟ್ಟಿಗೆ! ಮುಟ್ಟು!',r_lock='ಪಾಠಗಳನ್ನು ಮುಗಿಸಿದರೆ ಪೆಟ್ಟಿಗೆ ತೆರೆಯುತ್ತದೆ!',r_alb='ಇದು ನಿನ್ನ ಚಿತ್ರಗಳ ಪುಸ್ತಕ!',r_hid='ಈ ಚಿತ್ರ ಇನ್ನೂ ಅಡಗಿದೆ!',r_sto='ಜೂಲಿ ಅಂಗಡಿಗೆ ಸ್ವಾಗತ!',r_buy='ಈಗ ಇದು ನಿನ್ನದು!',r_few='ಇನ್ನಷ್ಟು ನಾಣ್ಯ ಬೇಕು. ಪಾಠ ಆಡೋಣ!',r_day='ದಿನದ ನಾಣ್ಯ ಸಿಕ್ಕಿತು!')
for k,t in SAY.items():TXT['K_'+k.rstrip('_')]={'kn':t}
for i,c in enumerate(Wd):TXT[f'W_{i+1}']=TXT[c['line']];
if __name__=='__main__':
    n=N[0];used=set();al=json.dumps(Wd,ensure_ascii=False);im=sorted(set(re.findall(r'"(?:p|a_|to|pot|s|e|ic|shape)": "([a-z_0-9:A-Z]+)"',al)))
    print(n,'levels',len(TXT),'lines',sum(len(t['kn']) for t in TXT.values()),'chars',len(LETTERS),'letters',[ (w['kn'],len(w['levels'])) for w in Wd])
    import os;miss=[x for x in im if ':' not in x and not os.path.exists(f'../app/s/{x}.webp')];print('new pictures',len(miss),miss);print(sorted(set(re.findall(r'"im": "(\w+)"',al))))
    pg=set(p for w in Wd for l in w['levels'] for p in l['pages']);print('pages not used',sorted(set(range(1,93))-pg));print('letters traced',len(set(re.findall(r'"k": "trace", "L": "(.+?)"',al))),set(VM)-set(re.findall(r'"k": "trace", "L": "(.+?)"',al)))
    bad=[(l['n'],s['k'],r['w'],r['x']) for w in Wd for l in w['levels'] for s in l['steps'] if s['k']=='make' for r in s['rounds'] if not r['x']];print('no distractor',bad)
    TXT_BY={v['kn']:k for k,v in TXT.items() if 'kn' in v}
    for i in range(1,n+1):TXT[f'J_{i}']=TXT.pop(f'i_{i}')
    TXT['T_hello']={'en':'Hello, my dear friend!'};TXT['T_en']={'en':'Look! A new world is opening!'}
    kw={}
    for w,p in PIC.items():
        if p and w in TXT_BY and p not in kw: kw[p]=TXT_BY[w]
    json.dump(dict(worlds=Wd,letters=LETTERS,txt=TXT,lt=json.load(open('lt.json')),kw=kw),open('kannada.json','w'),ensure_ascii=False,separators=(',',':'))

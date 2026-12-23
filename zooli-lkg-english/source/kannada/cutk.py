import cv2,numpy as np,sys,os
from scipy import ndimage as nd
sys.path.insert(0,'/home/claude/w/v2');os.chdir('/home/claude/w/v2')
import spr
A='app/'
S={'s1':'k_juice k_king k_necklace k_dargah k_file k_saw k_namana k_people k_bull k_tree k_cow k_lizard','s2':'k_kite k_eye k_spoon k_sunrise k_clock k_bucket k_meal k_charkha k_door k_palm k_tabla k_tap','s3':'k_bath k_arrow k_coral k_race k_five k_money k_drytree k_chariot k_road k_sky k_pot k_fruit','s4':'k_eagle k_board k_bell k_coins k_jasmine k_cyclebell k_sage k_tv k_horse k_soldier k_medicine k_chalk','s5':'k_jewels k_salt k_squirrel k_duck k_pond k_forest k_city k_dasara k_feast k_yard k_ladybird k_handhen','s6':'n_ele n_drum n_palace n_horse n_doll n_top n_dosa n_idli n_pak n_tiger n_hornbill n_lotus','s7':'n_coco n_jack n_feather n_veena n_rangoli n_chariot n_light n_boat n_star n_kite n_read peta'}
def cut(a):
    H,W=a.shape[:2];w=(a.min(2)>242);l,n=nd.label(w);bg=set(np.unique(np.concatenate([l[0],l[-1],l[:,0],l[:,-1]])))-{0}
    big=[i for i in range(1,n+1) if i not in bg and (l==i).sum()>260]
    if big:
        m=spr.matte(a)
        for i in big:
            if m[l==i].mean()<.35 and nm not in ('k_sky','n_light','k_dargah','k_sunrise','k_yard'):bg.add(i)
    M=~np.isin(l,list(bg));M=nd.binary_opening(M,iterations=1);
    d=255-a.min(2).astype('float32');al=np.where(M,1.,0.);er=nd.binary_erosion(M,iterations=2);rim=M&~er;al[rim]=np.clip(d[rim]/70,.0,1)
    al=np.where(M,np.maximum(al,cv2.GaussianBlur(er.astype('float32'),(0,0),.8)),0)
    # take the white out of the soft rim
    f=a.astype('float32');q=np.clip(al,.05,1)[...,None];f=np.where(rim[...,None],np.clip((f-255*(1-q))/q,0,255),f)
    return np.dstack([f.astype('uint8'),(al*255).astype('uint8')])
T=[]
for s,names in S.items():
    a=cv2.imread(f'kn/art/{s}.webp');H,W=a.shape[:2];d=(255-a.min(2)>18).astype('uint8');d=cv2.morphologyEx(d,cv2.MORPH_CLOSE,np.ones((21,21)));n,l,st,ce=cv2.connectedComponentsWithStats(d);box={}
    for i in range(1,n):
        if st[i,4]<250:continue
        k=(int(ce[i][1]*3/H),int(ce[i][0]*4/W));b=st[i][:4];q=box.get(k);r=(b[0],b[1],b[0]+b[2],b[1]+b[3]);box[k]=r if not q else(min(r[0],q[0]),min(r[1],q[1]),max(r[2],q[2]),max(r[3],q[3]))
    for i,nm in enumerate(names.split()):
        x0,y0,x1,y1=box[divmod(i,4)];p=6;x0,y0,x1,y1=max(0,x0-p),max(0,y0-p),min(W,x1+p),min(H,y1+p);o=cut(a[y0:y1,x0:x1]);f=(A+'r/peta.webp') if nm=='peta' else A+(f'r/k_{nm}.webp' if nm[0]=='n' else f's/{nm}.webp')
        
        if nm in('k_sky','k_sunrise'):
            src=a[y0:y1,x0:x1];hh,ww=src.shape[:2];ys,xs=np.where(src.min(2)<242);cx,cy,r=(xs.min()+xs.max())/2,(ys.min()+ys.max())/2,min(np.ptp(xs),np.ptp(ys))/2-2;yy,xx=np.mgrid[:hh,:ww];o=np.dstack([src,(np.clip(r-np.hypot(xx-cx,yy-cy)+.5,0,1)*255).astype('uint8')])
        cv2.imwrite(f,o,[cv2.IMWRITE_WEBP_QUALITY,88]);T.append((nm,o))
z=150;C=[]
for nm,o in T:
    h=np.zeros((z,z,3),'uint8');h[:]=(150,190,120);k=140/max(o.shape[:2]);o=cv2.resize(o,None,fx=k,fy=k,interpolation=cv2.INTER_AREA);al=o[...,3:]/255;y,x=(z-o.shape[0])//2,(z-o.shape[1])//2;r=h[y:y+o.shape[0],x:x+o.shape[1]];r[:]=(o[...,:3]*al+r*(1-al)).astype('uint8');C.append(h)
while len(C)%12:C.append(np.zeros((z,z,3),'uint8'))
cv2.imwrite('/tmp/spk.jpg',np.vstack([np.hstack(C[i:i+12]) for i in range(0,len(C),12)]))
# story panels
def save(f,im,w=None,q=84):
    if w and im.shape[1]!=w:im=cv2.resize(im,(w,round(im.shape[0]*w/im.shape[1])),interpolation=cv2.INTER_LANCZOS4)
    cv2.imwrite(A+f,im,[cv2.IMWRITE_WEBP_QUALITY,q] if f.endswith('webp') else [cv2.IMWRITE_JPEG_QUALITY,84])
def bands(v,n,L):
    # panel limits: drop light gutter lines
    g=v>248;cuts=[];c=L/n
    out=[]
    for i in range(n):
        s,e=int(i*c),int((i+1)*c)
        while s<e and g[max(0,s-3):s+6].any() and s<i*c+22:s+=1
        while e>s and g[max(0,e-6):e+3].any() and e>(i+1)*c-22:e-=1
        out.append((s+2,e-2))
    return out
sh={'hi':'hi','cage':'cage','puplion':'pup','lion':'lion','bath':'bath','kite':'kite','frnd':'frnd','chit':'chit','kar':'kar'}
def panels(k,c,r):
    a=cv2.imread(f'kn/art/{k}.webp');m=a.min(2);X=bands(np.percentile(m,12,0),c,a.shape[1]);Y=bands(np.percentile(m,12,1),r,a.shape[0]);return[a[y0:y1,x0:x1] for y0,y1 in Y for x0,x1 in X]
P=[]
for k,b in sh.items():
    for i,p in enumerate(panels(k,2,2)):save(f'st/{b}{i+1}.webp',p,820);P.append(p)
for i,p in enumerate(panels('ajji',3,2)[:5]):save(f'st/ajji{i+1}.webp',p,700);P.append(p)
for nm,p in zip(['st/fair','st/forest','st/city','sc/kparrot'],panels('sc',2,2)):save(nm+'.webp',p,1000 if nm[1]=='c' else 820);P.append(p)
C=[cv2.copyMakeBorder(cv2.resize(p,(300,170)),3,3,3,3,cv2.BORDER_CONSTANT,value=(0,0,255)) for p in P]
while len(C)%6:C.append(C[0]*0)
cv2.imwrite('/tmp/stk.jpg',np.vstack([np.hstack(C[i:i+6]) for i in range(0,len(C),6)]))

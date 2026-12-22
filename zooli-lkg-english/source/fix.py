import cv2,numpy as np
for n in ['mother','father','grandma','grandpa','teacher','girl','boy','baby']:
    f=f'app/s/{n}.webp';o=cv2.imread(f,-1);H,W=o.shape[:2]
    w=((o[...,:3].min(2)>236)|(o[...,3]<40)).astype('uint8'); w=cv2.copyMakeBorder(w,1,1,1,1,cv2.BORDER_CONSTANT,value=1)
    _,l=cv2.connectedComponents(w,connectivity=4); bg=(l==l[0,0])[1:-1,1:-1]
    bg[:int(H*.7)]=False; k=cv2.GaussianBlur((~bg).astype('float32'),(0,0),1.2); k=np.clip((k-.55)/.4,0,1); o[...,3]=(o[...,3]*k).astype('uint8')
    ys,xs=np.where(o[...,3]>30); cv2.imwrite(f,o[ys.min():ys.max()+1,xs.min():xs.max()+1],[cv2.IMWRITE_WEBP_QUALITY,88])
f='app/s/cow.webp';o=cv2.imread(f,-1);H,W=o.shape[:2]
b=(o[...,3]<128).astype('uint8');b=cv2.copyMakeBorder(b,1,1,1,1,cv2.BORDER_CONSTANT,value=1);_,l=cv2.connectedComponents(b);hole=((b==1)&(l!=l[0,0]))[1:-1,1:-1]
hole=cv2.dilate(hole.astype('uint8'),np.ones((9,9)))>0
o[...,3]=np.where(hole,255,o[...,3]); cv2.imwrite(f,o,[cv2.IMWRITE_WEBP_QUALITY,88])
T=[]
for n in ['mother','father','grandma','grandpa','teacher','cow','girl','baby']:
    o=cv2.imread(f'app/s/{n}.webp',-1);h=np.zeros((220,220,3),'uint8');h[:]=(150,200,120)
    z=210/max(o.shape[:2]);o=cv2.resize(o,None,fx=z,fy=z,interpolation=cv2.INTER_AREA);al=o[...,3:]/255;r=h[:o.shape[0],:o.shape[1]];r[:]=(o[...,:3]*al+r*(1-al)).astype('uint8');T.append(h)
# panels sheet
import glob
P=[]
for f in sorted(glob.glob('app/st/*.webp')):
    a=cv2.imread(f);a=cv2.resize(a,(int(a.shape[1]*110/a.shape[0]),110));c=np.zeros((110,220,3),'uint8');c[:,:min(220,a.shape[1])]=a[:,:220];cv2.putText(c,f[7:-5],(4,14),0,.45,(0,0,255),1);P.append(c)
while len(P)%8:P.append(P[0]*0)
cv2.imwrite('x.jpg',np.vstack([np.hstack(T)]+[np.hstack(P[i:i+8]) for i in range(0,len(P),8)]))

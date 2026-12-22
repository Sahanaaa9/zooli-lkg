import cv2,numpy as np,json
from lip import R,F,f0,g
by={r[0]:r for r in R}; pick=[158,58,32,47,127,133,131,112]
# feathered patch: beak plus a little plumage, 150x140 around the beak
cx,cy=280,280; w,h=132,132; X,Y=cx-w//2,cy-52
yy,xx=np.mgrid[0:h,0:w]; d=np.sqrt(((xx-w/2)/(w/2))**2+((yy-54)/(np.where(yy<54,50,76)))**2); al=np.clip((1-d)/.28,0,1); al=al*al*(3-2*al)
# never cover the glasses: fade out where the lenses are
gl=np.zeros((h,w),'float32'); 
S=[]
base=cv2.GaussianBlur(f0[Y:Y+h,X:X+w].astype('float32'),(0,0),9)
for i in pick:
    p=by[i][7][Y:Y+h,X:X+w].astype('float32'); 
    ring=(al>.05)&(al<.5); p+= (f0[Y:Y+h,X:X+w].astype('float32')[ring].mean(0)-p[ring].mean(0))
    S.append(np.dstack([np.clip(p,0,255),al*255]).astype('uint8'))
sheet=np.hstack(S); cv2.imwrite('app/i/beak.webp',sheet,[cv2.IMWRITE_WEBP_QUALITY,92])
# head pose of the portrait videos, relative to f0, in f0 pixels
out={'x':X,'y':Y,'w':w,'h':h,'n':len(pick)}
for v in ('listen','clap'):
    c=cv2.VideoCapture(f'app/v/o_{v}.mp4'); fps=c.get(5); P=[];W=np.eye(2,3,dtype='float32'); prev=None
    m=np.full((235,310),255,'uint8'); x0,y0=125,90; bad=0
    a0=g(f0)[y0:y0+235,x0:x0+310]; m[175:235,120:190]=0; m[70:165,40:270]=0; m[120:168,115:195]=255  # ignore eyes and mouth
    while 1:
        ok,f=c.read()
        if not ok:break
        f=cv2.resize(f,(560,720),interpolation=cv2.INTER_CUBIC)
        try: cc,W2=cv2.findTransformECC(a0,g(f)[y0:y0+235,x0:x0+310],W.copy(),cv2.MOTION_EUCLIDEAN,(3,60,1e-4),m,5); W=W2
        except cv2.error: cc=0;bad+=1
        an=np.arctan2(W[1,0],W[0,0]); # f0 crop point → frame point; express as where the patch centre lands
        q=np.array([cx-x0,cy-y0,1.]); u=W@q; P.append([round(float(u[0]+x0),1),round(float(u[1]+y0),1),round(float(an),4),round(cc,3)])
    P=np.array(P); print(v,fps,len(P),'bad',bad,'min cc',P[:,3].min(),'x',P[:,0].min(),P[:,0].max(),'y',P[:,1].min(),P[:,1].max(),'rot',np.degrees(P[:,2]).min(),np.degrees(P[:,2]).max(),'max step',np.abs(np.diff(P[:,:2],axis=0)).max())
    from numpy import convolve
    for k in range(3): P[1:-1,k]=(P[:-2,k]+P[1:-1,k]+P[2:,k])/3
    out[v]=dict(fps=round(fps,3),p=[[round(a,1),round(b,1),round(r,3)] for a,b,r,_ in P.tolist()])
json.dump(out,open('app/i/beak.json','w'),separators=(',',':'))
# proof sheet: patches on top of moving frames
T=[]
B=cv2.imread('app/i/beak.webp',-1)
for v,fr in (('listen',[0,24,48,72,96,120,144,170]),('clap',[0,15,30,45,60,80,100,120])):
    c=cv2.VideoCapture(f'app/v/o_{v}.mp4');n=0;k=0
    while 1:
        ok,f=c.read()
        if not ok:break
        if n in fr:
            f=cv2.resize(f,(560,720)); px,py,r=out[v]['p'][n]; s=B[:,k*w:(k+1)*w]; cs,sn=np.cos(r),np.sin(r); M=np.float32([[cs,-sn,px-cs*(cx-X)+sn*(cy-Y)],[sn,cs,py-sn*(cx-X)-cs*(cy-Y)]])
            q=cv2.warpAffine(s,M,(560,720),flags=cv2.INTER_CUBIC); A=q[...,3:]/255.; f=(q[...,:3]*A+f*(1-A)).astype('uint8'); T.append(f[70:400,100:460]); k+=1
        n+=1
cv2.imwrite('x.jpg',cv2.resize(np.vstack([np.hstack(T[i:i+8]) for i in (0,8)]),None,fx=.66,fy=.66,interpolation=cv2.INTER_AREA))
